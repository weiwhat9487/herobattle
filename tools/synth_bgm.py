"""晶片風格背景音樂合成器：python3 tools/synth_bgm.py [prep] [pick]
不給名稱就全部重做。輸出 assets/audio/bgm_名稱.wav（22050 Hz 單聲道，頭尾無縫循環），並更新 manifest。

每首曲子＝和弦進行＋主旋律（手寫）＋自動產生的伴奏：
  主旋律：25% 脈衝波（帶顫音）    和聲：12.5% 脈衝波快速琶音
  低音：三角波                     鼓：雜訊（鈸、小鼓）＋三角波往下滑（大鼓）
旋律記法：每個音是 (音名, 長度)，長度以 8 分音符為單位；音名 '.' 是休止符。
"""
import os, subprocess, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth_sfx import SR, tone, noise, note, write_wav, ROOT   # 共用同一套音色

CHORD_TONES = {   # 和弦組成音（相對根音的半音數）
    '': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'sus': [0, 5, 7],
}


def chord_notes(name, octave):
    """'Dm' → 根音與組成音的頻率（指定八度）"""
    root = name[:2] if len(name) > 1 and name[1] in '#b' else name[:1]
    kind = name[len(root):]
    base = note(root + str(octave))
    return [base * 2 ** (s / 12) for s in CHORD_TONES[kind]]


class Song:
    def __init__(self, bpm, bars):
        self.bpm = bpm
        self.e8 = 60 / bpm / 2                     # 一個 8 分音符幾秒
        self.bar = self.e8 * 8
        self.len = int(round(self.bar * bars * SR))
        self.buf = np.zeros(self.len + int(SR * 2))  # 多留一點尾巴，最後繞回開頭

    def add(self, t, sig):
        s = int(round(t * SR))
        self.buf[s:s + len(sig)] += sig[:max(0, len(self.buf) - s)]

    # ---- 各聲部 ----
    def melody(self, start_bar, notes, vol=0.5, octave_shift=0, duty=0.25, echo=0.0):
        t = start_bar * self.bar
        for n, d in notes:
            dur = d * self.e8
            if n != '.':
                f = note(n) * 2 ** octave_shift
                sig = tone(f, dur * 0.95, 'pulse', duty, vol, vib=0.005 if d >= 3 else 0, vib_rate=5.5,
                           attack=0.005, decay=0.25, sustain=0.65, release=0.03)
                self.add(t, sig)
                if echo:
                    self.add(t + self.e8 * 1.5, sig * echo)
            t += dur

    def arp(self, start_bar, chords, vol=0.12, octave=5, pattern=(0, 1, 2, 3, 2, 1), duty=0.125, wave='pulse'):
        """每小節一個和弦，16 分音符快速琶音"""
        step = self.e8 / 2
        for b, ch in enumerate(chords):
            tones = chord_notes(ch, octave)
            tones = tones + [tones[0] * 2]
            for i in range(16):
                f = tones[pattern[i % len(pattern)] % len(tones)]
                self.add((start_bar + b) * self.bar + i * step,
                         tone(f, step * 0.9, wave, duty, vol, decay=0.06, sustain=0.4, release=0.01))

    def bass(self, start_bar, chords, vol=0.55, style='bounce'):
        for b, ch in enumerate(chords):
            root = chord_notes(ch, 2)[0]
            fifth = root * 1.5
            t0 = (start_bar + b) * self.bar
            if style == 'bounce':        # 根音／高八度交替的 8 分音符
                for i in range(8):
                    f = root * (2 if i % 2 else 1)
                    self.add(t0 + i * self.e8, tone(f, self.e8 * 0.85, 'triangle', vol=vol, decay=0.2, sustain=0.6, release=0.02))
            elif style == 'walk':        # 四分音符：根音、五度、八度、五度
                for i, f in enumerate([root, fifth, root * 2, fifth]):
                    self.add(t0 + i * 2 * self.e8, tone(f, self.e8 * 1.8, 'triangle', vol=vol, decay=0.3, sustain=0.5, release=0.03))
            elif style == 'long':        # 二分音符
                for i in range(2):
                    self.add(t0 + i * 4 * self.e8, tone(root, self.e8 * 3.8, 'triangle', vol=vol, decay=0.6, sustain=0.5, release=0.05))

    def drums(self, start_bar, bars, hat=0.06, kick=0.5, snare=0.18, pattern='basic'):
        for b in range(bars):
            t0 = (start_bar + b) * self.bar
            for i in range(8):
                t = t0 + i * self.e8
                if hat and (pattern != 'light' or i % 2 == 1):
                    self.add(t, noise(0.03, hat * (1.0 if i % 2 == 0 else 0.7), rate=11000, decay=0.01, release=0.005))
                if kick and i in (0, 4 if pattern == 'basic' else 0):
                    self.add(t, tone(140, 0.12, 'triangle', vol=kick, slide=45, decay=0.05))
                if snare and i in (2, 6):
                    self.add(t, noise(0.12, snare, rate=7000, decay=0.04))

    def render(self, target_db=-14.0):
        y = self.buf[:self.len].copy()
        tail = self.buf[self.len:]
        y[:len(tail)] += tail[:self.len]              # 尾巴（餘音）繞回開頭 → 無縫循環
        y -= y.mean()
        # 柔和低通（約 6.5 kHz）：去掉方波折疊回來的刺耳高頻，聽久了比較不累。
        # 把三份接在一起濾波再取中間，循環接縫也一樣平順
        from scipy.signal import butter, sosfiltfilt
        sos = butter(2, 6500, btype='low', fs=SR, output='sos')
        y = sosfiltfilt(sos, np.concatenate([y, y, y]))[len(y):2 * len(y)]
        rms = np.sqrt((y ** 2).mean())
        y *= 10 ** (target_db / 20) / rms
        y = np.tanh(y / 0.9) * 0.9                   # 柔和限幅
        return y


# ---------------------------------------------------------------- 整備：F 大調、100 BPM、平穩帶點策略感
def prep():
    s = Song(100, 32)
    A_ch = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C']
    B_ch = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Bb', 'C', 'Csus']
    A = [('C5', 2), ('A4', 1), ('C5', 1), ('F5', 3), ('E5', 1),
         ('D5', 4), ('A4', 2), ('F4', 2),
         ('Bb4', 2), ('D5', 2), ('F5', 2), ('D5', 2),
         ('E5', 3), ('D5', 1), ('C5', 4),
         ('C5', 2), ('A4', 1), ('C5', 1), ('F5', 2), ('G5', 2),
         ('A5', 3), ('G5', 1), ('E5', 4),
         ('F5', 2), ('D5', 2), ('Bb4', 2), ('D5', 2),
         ('C5', 6), ('.', 2)]
    B = [('A4', 1), ('D5', 1), ('F5', 2), ('E5', 2), ('D5', 2),
         ('F5', 2), ('D5', 2), ('Bb4', 4),
         ('A4', 1), ('C5', 1), ('F5', 2), ('E5', 2), ('C5', 2),
         ('E5', 2), ('G5', 2), ('E5', 4),
         ('D5', 2), ('Bb4', 2), ('G4', 2), ('Bb4', 2),
         ('D5', 2), ('F5', 2), ('Bb5', 4),
         ('A5', 2), ('G5', 2), ('E5', 2), ('C5', 2),
         ('G5', 4), ('E5', 2), ('.', 2)]
    # 第一輪：只有鈸，比較安靜；第二輪：加上大鼓小鼓、旋律高八度的回音
    s.melody(0, A, 0.42); s.melody(8, B, 0.42)
    s.melody(16, A, 0.42); s.melody(16, A, 0.12, octave_shift=1, duty=0.5)
    s.melody(24, B, 0.42); s.melody(24, B, 0.12, octave_shift=1, duty=0.5)
    for i, ch in enumerate([A_ch, B_ch, A_ch, B_ch]):
        s.arp(i * 8, ch, vol=0.10, octave=4)
        s.bass(i * 8, ch, vol=0.5, style='walk' if i < 2 else 'bounce')
    s.drums(0, 16, hat=0.05, kick=0, snare=0, pattern='light')
    s.drums(16, 16, hat=0.05, kick=0.35, snare=0.12)
    return s.render(-14.5)


# ---------------------------------------------------------------- 選寶物：A 小調、90 BPM、打開寶箱前的期待感
def pick():
    s = Song(90, 16)
    ch1 = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E']
    ch2 = ['Am', 'F', 'C', 'G', 'Dm', 'F', 'E', 'E']
    M1 = [('E5', 2), ('A5', 2), ('B5', 1), ('C6', 1), ('B5', 2),
          ('A5', 4), ('F5', 2), ('A5', 2),
          ('G5', 2), ('E5', 2), ('C5', 2), ('E5', 2),
          ('D5', 4), ('G5', 2), ('B4', 2),
          ('E5', 2), ('A5', 2), ('C6', 2), ('B5', 1), ('A5', 1),
          ('F5', 2), ('A5', 2), ('C6', 4),
          ('D6', 2), ('C6', 2), ('A5', 2), ('F5', 2),
          ('G#5', 4), ('E5', 2), ('B4', 2)]
    M2 = [('C6', 3), ('B5', 1), ('A5', 2), ('E5', 2),
          ('F5', 2), ('A5', 2), ('C6', 2), ('A5', 2),
          ('G5', 3), ('F5', 1), ('E5', 2), ('C5', 2),
          ('D5', 2), ('G5', 2), ('B5', 4),
          ('A5', 2), ('F5', 2), ('D5', 2), ('F5', 2),
          ('A5', 2), ('C6', 2), ('F6', 4),
          ('E6', 2), ('D6', 2), ('B5', 2), ('G#5', 2),
          ('E5', 4), ('.', 4)]
    # 音樂盒感：旋律用三角波＋細脈衝波疊在一起，帶回音
    for start, m in ((0, M1), (8, M2)):
        t = start * s.bar
        for n, d in m:
            dur = d * s.e8
            if n != '.':
                f = note(n)
                bell = tone(f, dur * 0.95, 'triangle', vol=0.5, decay=0.35, sustain=0.3, release=0.04) + \
                       tone(f * 2, dur * 0.95, 'pulse', 0.125, 0.10, decay=0.12, sustain=0.1, release=0.03)
                s.add(t, bell); s.add(t + s.e8 * 1.5, bell * 0.28)
            t += dur
    s.arp(0, ch1, vol=0.09, octave=4, pattern=(0, 1, 2, 3)); s.arp(8, ch2, vol=0.09, octave=4, pattern=(0, 1, 2, 3))
    s.bass(0, ch1, vol=0.45, style='long'); s.bass(8, ch2, vol=0.45, style='long')
    s.drums(0, 16, hat=0.035, kick=0, snare=0, pattern='light')
    return s.render(-15)


SONGS = {'prep': prep, 'pick': pick}


def main():
    names = sys.argv[1:] or list(SONGS)
    for name in names:
        y = SONGS[name]()
        path = os.path.join(ROOT, 'assets', 'audio', f'bgm_{name}.wav')
        write_wav(path, y)
        print(f'bgm_{name}.wav  {len(y) / SR:.1f} 秒  峰值 {20 * np.log10(np.abs(y).max()):.1f} dBFS  {os.path.getsize(path) / 1e6:.1f} MB')
        # 試聽檔：循環兩次，聽得出接縫是否順
        tmp = os.path.join(ROOT, 'audio_raw', f'_bgm_{name}_x2.wav')
        write_wav(tmp, np.concatenate([y, y]))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '160k',
                        os.path.join(ROOT, 'audio_raw', f'_bgm_{name}_試聽.mp3')], check=True)
        os.remove(tmp)
    subprocess.run(['python3', os.path.join(ROOT, 'tools', 'build_manifest.py')], check=True)


if __name__ == '__main__':
    main()
