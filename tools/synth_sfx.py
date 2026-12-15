"""8-bit／晶片風格音效合成器：python3 tools/synth_sfx.py [音效名稱 ...]
不給名稱就全部重做。輸出 assets/audio/sfx_名稱.wav（22050 Hz、16-bit 單聲道），並更新 manifest。
另外輸出 audio_raw/_sfx_preview.mp3：全部音效依序串在一起，方便一次試聽。

音色都由簡單波形組成（方波／脈衝波、三角波、雜訊），跟 SNES／紅白機時代的音效同一套做法。
要調整某個音效，改下面 SOUNDS 裡對應的函式再重跑。
"""
import os, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 22050
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- 基本音色
def note(n):
    """音名 → 頻率，例如 'C5'、'F#4'、'Eb4'"""
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    k = names[n[0]]
    i = 1
    if n[i] == '#': k += 1; i += 1
    elif n[i] == 'b': k -= 1; i += 1
    octave = int(n[i:])
    return 440.0 * 2 ** ((k + 12 * (octave + 1) - 69) / 12)


def env(n, attack=0.004, decay=None, sustain=1.0, release=0.02):
    """音量包絡：attack 秒淡入、decay 為指數衰減的時間常數（None = 不衰減），release 秒淡出"""
    t = np.arange(n) / SR
    e = np.ones(n)
    a = max(1, int(attack * SR))
    e[:a] = np.linspace(0, 1, a)
    if decay:
        e *= sustain + (1 - sustain) * np.exp(-t / decay)
    r = max(1, int(release * SR))
    if r < n:
        e[-r:] *= np.linspace(1, 0, r)
    return e


def tone(freq, dur, wave='square', duty=0.5, vol=1.0, slide=None, vib=0.0, vib_rate=6.0, **envkw):
    """一個音：wave = square／pulse（duty 控制粗細）／triangle／saw；slide = 結束時的頻率（滑音）"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.full(n, float(freq)) if slide is None else np.geomspace(freq, slide, n)
    if vib:
        f = f * (1 + vib * np.sin(2 * np.pi * vib_rate * t))
    phase = np.cumsum(f) / SR % 1.0
    if wave in ('square', 'pulse'):
        y = np.where(phase < duty, 1.0, -1.0)
    elif wave == 'triangle':
        y = 4 * np.abs(phase - 0.5) - 1
        y = np.round(y * 7.5) / 7.5                        # 紅白機三角波只有 16 階，帶一點顆粒感
    elif wave == 'saw':
        y = 2 * phase - 1
    else:
        raise ValueError(wave)
    return y * env(n, **envkw) * vol


def noise(dur, vol=1.0, rate=8000, slide=None, **envkw):
    """紅白機式雜訊：每隔一段時間取一個隨機值（rate 越高越「嘶」、越低越「轟」）"""
    n = int(dur * SR)
    r = np.full(n, float(rate)) if slide is None else np.geomspace(rate, slide, n)
    idx = np.floor(np.cumsum(r / SR)).astype(int)
    vals = rng.uniform(-1, 1, idx.max() + 2)
    return vals[idx] * env(n, **envkw) * vol


def mix(length, *parts):
    """parts = (開始秒數, 訊號)；混在一起"""
    out = np.zeros(int(length * SR))
    for start, sig in parts:
        s = int(start * SR)
        e = min(len(out), s + len(sig))
        out[s:e] += sig[:e - s]
    return out


def echo(y, delay=0.09, fb=0.35, times=3):
    out = np.concatenate([y, np.zeros(int(delay * SR * times))])
    for k in range(1, times + 1):
        d = int(delay * SR * k)
        out[d:d + len(y)] += y * fb ** k
    return out


def seq(notes, step, wave='square', duty=0.5, vol=1.0, gap=0.0, **kw):
    """依序演奏音列，每個音 step 秒；回傳 (訊號, 總長)"""
    parts = [(i * step, tone(note(n), step - gap, wave, duty, vol, **kw)) for i, n in enumerate(notes)]
    total = step * len(notes)
    return mix(total + 0.05, *parts), total


# ---------------------------------------------------------------- 各個音效
def ui_click():
    # 很短的柔和「嗶」：方波往下滑一點
    return tone(1500, 0.035, 'pulse', 0.25, slide=900, decay=0.012, release=0.005)


def buy_card():
    # 經典投幣音：兩個往上的音＋一點閃亮回音
    a = tone(note('B5'), 0.07, 'pulse', 0.25, release=0.005)
    b = tone(note('E6'), 0.32, 'pulse', 0.25, decay=0.12)
    y = mix(0.45, (0, a), (0.07, b))
    return echo(y, 0.07, 0.25, 2)


def refresh():
    # 洗牌：往上掃的雜訊＋快速上行琶音
    swish = noise(0.16, 0.5, rate=2500, slide=11000, attack=0.02, decay=0.06, release=0.03)
    arp, _ = seq(['C5', 'E5', 'G5', 'C6'], 0.035, 'triangle', vol=0.9, release=0.008)
    return mix(0.3, (0, swish), (0.08, arp))


def battle_start():
    # 開戰號角：四個上行音＋最後一個和弦長音與小鼓
    lead, t = seq(['G4', 'C5', 'E5', 'G5'], 0.085, 'pulse', 0.25, vol=0.8, gap=0.012, release=0.01)
    hold = (tone(note('C6'), 0.45, 'pulse', 0.25, 0.8, decay=0.25, vib=0.004)
            + tone(note('E5'), 0.45, 'pulse', 0.5, 0.45, decay=0.25)
            + tone(note('G5'), 0.45, 'pulse', 0.5, 0.35, decay=0.25))
    bass = tone(note('C3'), 0.5, 'triangle', vol=1.0, decay=0.3)
    snare = noise(0.18, 0.6, rate=9000, decay=0.05)
    kick = tone(150, 0.12, 'triangle', vol=1.0, slide=45, decay=0.05)
    return mix(t + 0.55, (0, lead), (t, hold), (t, bass), (t, snare), (t, kick))


def hit():
    # 普攻命中：短促的「啪」＝雜訊爆一下＋往下掉的低音
    burst = noise(0.07, 0.8, rate=6000, slide=1500, decay=0.02, release=0.01)
    thump = tone(220, 0.09, 'square', vol=0.6, slide=60, decay=0.03, release=0.01)
    return mix(0.1, (0, burst), (0, thump))


def crit():
    # 暴擊：比普攻更重的衝擊＋高頻金屬「鏘」
    burst = noise(0.12, 1.0, rate=9000, slide=1200, decay=0.04)
    thump = tone(180, 0.14, 'square', vol=0.8, slide=40, decay=0.05)
    ring = mix(0.38, (0, tone(2093, 0.38, 'square', vol=0.22, decay=0.12)),
               (0, tone(2794, 0.38, 'square', vol=0.16, decay=0.09)),
               (0, tone(3520, 0.3, 'pulse', 0.25, vol=0.10, decay=0.07)))
    return mix(0.45, (0, burst), (0, thump), (0.02, ring))


def skill_cast():
    # 施放技能：快速上行、帶顫音的閃爍琶音＋高音星光
    arp, t = seq(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.04, 'pulse', 0.25, vol=0.7, vib=0.01, vib_rate=18, release=0.006)
    arp = echo(arp, 0.06, 0.3, 3)
    sparkle = sum(tone(note(n), 0.12, 'triangle', vol=0.5, decay=0.05) for n in ['C7'])
    sparkle2 = tone(note('G7'), 0.12, 'triangle', vol=0.4, decay=0.05)
    whoosh = noise(0.3, 0.18, rate=3000, slide=12000, attack=0.05, decay=0.12)
    return mix(0.6, (0, arp), (0, whoosh), (t, sparkle), (t + 0.07, sparkle2))


def battle_win():
    # 單場勝利：明亮的大調上行旋律＋收尾和弦
    lead, t = seq(['C5', 'E5', 'G5', 'C6'], 0.1, 'pulse', 0.25, vol=0.75, gap=0.015, release=0.01)
    lead2, t2 = seq(['A5', 'B5'], 0.1, 'pulse', 0.25, vol=0.75, gap=0.015, release=0.01)
    chord = (tone(note('C6'), 0.6, 'pulse', 0.25, 0.75, decay=0.35, vib=0.005)
             + tone(note('G5'), 0.6, 'pulse', 0.5, 0.35, decay=0.35)
             + tone(note('E5'), 0.6, 'pulse', 0.5, 0.3, decay=0.35))
    bass, _ = seq(['C3', 'G3', 'C3', 'G3', 'F3', 'G3'], 0.1, 'triangle', vol=0.9, gap=0.02, release=0.01)
    bass_end = tone(note('C3'), 0.6, 'triangle', vol=0.9, decay=0.3)
    T = t + t2
    return mix(T + 0.65, (0, lead), (t, lead2), (T, chord), (0, bass), (T, bass_end))


def battle_lose():
    # 單場失敗：緩慢下行的小調旋律，最後一個低音往下垂
    lead, t = seq(['G4', 'F4', 'Eb4', 'D4'], 0.18, 'pulse', 0.5, vol=0.6, gap=0.03, decay=0.15, release=0.02)
    last = tone(note('C4'), 0.7, 'pulse', 0.5, 0.6, slide=note('C4') * 0.94, decay=0.35, vib=0.01, vib_rate=5)
    bass = tone(note('C3'), 1.4, 'triangle', vol=0.8, decay=0.6)
    return mix(t + 0.75, (0, lead), (t, last), (0, bass))


def pick_treasure():
    # 選擇寶物：「拿到寶物」的閃亮琶音＋鈴聲
    arp, t = seq(['A5', 'C#6', 'E6', 'A6'], 0.045, 'pulse', 0.25, vol=0.65, release=0.008)
    bell = tone(note('E7'), 0.4, 'triangle', vol=0.6, decay=0.14) + tone(note('A6'), 0.4, 'pulse', 0.125, vol=0.25, decay=0.12)
    return echo(mix(t + 0.42, (0, arp), (t, bell)), 0.08, 0.3, 2)


def legend_appear():
    # 傳說卡出現：低音轟鳴＋神秘感的兩個八度上行琶音＋顫動的鐘聲和弦
    rumble = noise(0.7, 0.35, rate=350, attack=0.08, decay=0.35) + tone(note('D2'), 0.7, 'triangle', vol=0.6, attack=0.05, decay=0.4)
    arp, t = seq(['D5', 'F#5', 'A5', 'C#6', 'E6', 'G#6', 'A6'], 0.05, 'pulse', 0.25, vol=0.6, vib=0.012, vib_rate=16, release=0.006)
    chord = sum(tone(note(n), 0.75, 'pulse', d, v, decay=0.4, vib=0.008, vib_rate=7)
                for n, d, v in [('D6', 0.25, 0.5), ('F#6', 0.5, 0.3), ('A6', 0.5, 0.3)])
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 9 * np.arange(len(chord)) / SR)
    sparkle = tone(note('A7'), 0.15, 'triangle', vol=0.4, decay=0.06)
    return echo(mix(t + 0.85, (0, rumble), (0.05, arp), (t + 0.05, chord * trem), (t + 0.15, sparkle)), 0.11, 0.25, 2)


def flow_levelup():
    # 流派升級：經典的快速上行音階＋高音收尾
    scale, t = seq(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'], 0.038, 'pulse', 0.25, vol=0.65, release=0.006)
    end = (tone(note('C6'), 0.35, 'pulse', 0.25, 0.7, decay=0.18, vib=0.006)
           + tone(note('E6'), 0.35, 'pulse', 0.5, 0.35, decay=0.18)
           + tone(note('G6'), 0.35, 'pulse', 0.5, 0.25, decay=0.18))
    bass = tone(note('C4'), 0.4, 'triangle', vol=0.7, decay=0.2)
    return mix(t + 0.4, (0, scale), (t, end), (t, bass))


def countdown():
    # 倒數：清楚但不刺耳的短「嘀」，每秒響一次
    return tone(note('A5'), 0.07, 'pulse', 0.25, vol=1.0, decay=0.03, release=0.01) + \
           tone(note('A6'), 0.07, 'triangle', vol=0.3, decay=0.02, release=0.01)


def pause():
    # 暫停：兩聲往下的「嘟－嗯」，像把東西按停
    a = tone(note('E6'), 0.06, 'pulse', 0.5, 0.8, release=0.008)
    b = tone(note('A5'), 0.14, 'pulse', 0.5, 0.8, decay=0.06, release=0.02)
    return mix(0.21, (0, a), (0.065, b))


def resume():
    # 繼續：跟暫停相反，兩聲往上
    a = tone(note('A5'), 0.06, 'pulse', 0.5, 0.8, release=0.008)
    b = tone(note('E6'), 0.14, 'pulse', 0.5, 0.8, decay=0.06, release=0.02)
    return mix(0.21, (0, a), (0.065, b))


def eliminated():
    # 有人被淘汰：往下墜落的滑音（帶顫音）→ 低音爆炸 → 下行小調收尾
    fall = tone(note('C6'), 0.45, 'pulse', 0.25, 0.7, slide=note('C4'), vib=0.03, vib_rate=14, decay=0.5, release=0.02)
    boom = noise(0.45, 0.9, rate=1800, slide=250, decay=0.14) + tone(110, 0.45, 'triangle', vol=1.0, slide=35, decay=0.15)
    tail, t = seq(['Eb4', 'C4', 'A3'], 0.14, 'pulse', 0.5, vol=0.45, gap=0.02, decay=0.1, release=0.02)
    last = tone(note('F#3'), 0.4, 'pulse', 0.5, 0.45, slide=note('F#3') * 0.95, decay=0.2)
    return mix(1.55, (0, fall), (0.42, boom), (0.6, tail), (0.6 + t, last))


def page_flip():
    # 翻書：紙張「唰」一聲（中高頻雜訊先升後降）＋落下時很輕的「啪」
    swish = noise(0.22, 0.6, rate=1800, slide=7000, attack=0.05, decay=0.08, release=0.06)
    tap = noise(0.04, 0.35, rate=3000, slide=1200, decay=0.012, release=0.01)
    return mix(0.3, (0, swish), (0.19, tap))


def slot_lever():
    # 拉霸：金屬棘輪「喀喀喀」往下＋底部「鏗」一聲
    parts = [(i * 0.045, noise(0.025, 0.55, rate=5200 - i * 300, decay=0.008, release=0.005)) for i in range(6)]
    parts.append((0.29, tone(180, 0.18, 'square', 0.3, vol=0.6, slide=90, decay=0.05)))
    parts.append((0.29, noise(0.08, 0.5, rate=2500, slide=600, decay=0.03)))
    return mix(0.5, *parts)


def slot_tick():
    # 捲軸轉動時一格一格的「嗒」（程式會連續播放，越轉越慢）
    return mix(0.06, (0, tone(1320, 0.035, 'pulse', 0.25, vol=0.45, slide=990, decay=0.01)), (0, noise(0.02, 0.25, rate=7000, decay=0.006)))


def slot_stop():
    # 一格停下：「咚」＋短短的鈴聲
    return mix(0.45, (0, tone(140, 0.16, 'square', 0.4, vol=0.7, slide=70, decay=0.05)), (0, noise(0.05, 0.4, rate=1800, decay=0.02)),
               (0.05, tone(1568, 0.3, 'square', 0.5, vol=0.28, decay=0.09)), (0.05, tone(2093, 0.3, 'square', 0.5, vol=0.16, decay=0.07)))


def slot_win():
    # 三格都停：拉霸機的「叮叮叮～」小號角
    notes = [523, 659, 784, 1047, 784, 1047, 1319]
    parts = [(i * 0.075, tone(f, 0.13 if i < 6 else 0.5, 'square', 0.5, vol=0.42, decay=0.06 if i < 6 else 0.25)) for i, f in enumerate(notes)]
    parts += [(0.45 + i * 0.05, tone(2637 + i * 220, 0.08, 'triangle', vol=0.18, decay=0.03)) for i in range(5)]
    return mix(1.1, *parts)


# 名稱 → (合成函式, 目標響度 dBFS RMS)；點擊和倒數這種常常響的放小聲一點
SOUNDS = {
    'ui_click': (ui_click, -17), 'buy_card': (buy_card, -15), 'refresh': (refresh, -16),
    'battle_start': (battle_start, -14), 'hit': (hit, -15), 'crit': (crit, -13), 'skill_cast': (skill_cast, -15),
    'battle_win': (battle_win, -14), 'battle_lose': (battle_lose, -15),
    'pick_treasure': (pick_treasure, -15), 'legend_appear': (legend_appear, -14),
    'flow_levelup': (flow_levelup, -15), 'countdown': (countdown, -19),
    'pause': (pause, -17), 'resume': (resume, -17), 'eliminated': (eliminated, -14),
    'page_flip': (page_flip, -20),
    'slot_lever': (slot_lever, -16),
    'slot_tick': (slot_tick, -22),
    'slot_stop': (slot_stop, -17),
    'slot_win': (slot_win, -16),
}


def finish(y, target_db):
    """去頭尾空白、統一響度、限制峰值、頭尾極短淡入淡出"""
    th = np.abs(y).max() * 0.002
    nz = np.where(np.abs(y) > th)[0]
    y = y[nz[0]:nz[-1] + 1]
    rms = np.sqrt((y ** 2).mean())
    y = y * (10 ** (target_db / 20) / rms)
    peak = np.abs(y).max()
    if peak > 0.89:                                      # 峰值上限約 -1 dBFS
        y = np.tanh(y / 0.89) * 0.89 if peak > 1.3 else y * (0.89 / peak)
    f = min(len(y) // 4, int(0.003 * SR))
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def write_wav(path, y):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())


def main():
    names = sys.argv[1:] or list(SOUNDS)
    out_dir = os.path.join(ROOT, 'assets', 'audio')
    preview = []
    for name in names:
        fn, db = SOUNDS[name]
        y = finish(fn(), db)
        write_wav(os.path.join(out_dir, f'sfx_{name}.wav'), y)
        print(f'sfx_{name}.wav  {len(y) / SR:.2f} 秒  峰值 {20 * np.log10(np.abs(y).max()):.1f} dBFS')
        preview += [y, np.zeros(int(0.8 * SR))]
    # 試聽檔：全部依序串起來
    tmp = os.path.join(ROOT, 'audio_raw', '_sfx_preview.wav')
    write_wav(tmp, np.concatenate(preview))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '128k',
                    os.path.join(ROOT, 'audio_raw', '_sfx_preview.mp3')], check=True)
    os.remove(tmp)
    subprocess.run(['python3', os.path.join(ROOT, 'tools', 'build_manifest.py')], check=True)


if __name__ == '__main__':
    main()
