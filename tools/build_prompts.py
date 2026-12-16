"""從 docs/美術風格指南.md 產生每隻角色「已經組好」的完整提示詞：docs/提示詞/角色名_ID.md
每張圖一個程式碼區塊，在 GitHub 上按複製按鈕就能直接貼給 Gemini。

用法（在專案根目錄）：python3 tools/build_prompts.py
修改提示詞時改美術風格指南，再重新執行這個工具。
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GUIDE = os.path.join(ROOT, 'docs', '美術風格指南.md')
OUT = os.path.join(ROOT, 'docs', '提示詞')

text = open(GUIDE, encoding='utf-8').read()
style = re.search(r'### 4\.1[^\n]*\n+```\n(.*?)\n```', text, re.S).group(1).strip()

sections = re.split(r'\n(?=### 4\.\d+ )', text)
os.makedirs(OUT, exist_ok=True)
made = []
for sec in sections:
    m = re.match(r'### 4\.\d+ (?:第一隻角色：)?(.+?)（ID：`(\w+)`）', sec)
    if not m:
        continue
    name, cid = m.group(1), m.group(2)
    desc = re.search(r'角色描述段落\*\*[^\n]*\n```\n(.*?)\n```', sec, re.S).group(1).strip()
    setting = re.search(r'\*\*角色設定\*\*[^\n]*\n(.*?)\n\n', sec, re.S)
    lines = [f'# {name}（`{cid}`）完整提示詞', '',
             f'> 由 `tools/build_prompts.py` 從美術風格指南自動產生，請不要直接修改這個檔案。',
             '> 每段都已經組好（動作＋角色描述＋共用風格），按右上角複製按鈕直接貼給 Gemini。',
             '> 除了設定圖以外，每張都要附上這隻角色的設定圖；設定圖本身附男刀的立繪當畫風參考。', '']
    if setting:
        lines += ['## 角色設定', '', setting.group(1).strip(), '']
    lines += ['## 提示詞', '']
    # 每個「**標題**」後面接的程式碼區塊
    for title, body in re.findall(r'\*\*([^*\n]+)\*\*[^\n]*\n```\n(.*?)\n```', sec, re.S):
        if title.startswith(('角色描述段落', '角色設定', '⑨')):
            continue
        body = body.replace('[角色描述段落]', desc).replace('[共用風格段落]', style)
        body = '\n'.join(l for l in body.split('\n') if l.strip())
        lines += [f'### {title.strip()}', '```', body, '```', '']
    # 技能圖示（標題下有兩個程式碼區塊）
    icon = re.search(r'\*\*⑨ 技能圖示\*\*[^\n]*\n((?:```\n.*?\n```\n?)+)', sec, re.S)
    if icon:
        blocks = re.findall(r'```\n(.*?)\n```', icon.group(1), re.S)
        labels = [f'天生技能圖示 `{cid}_skill_passive`', f'主動技能圖示 `{cid}_skill_active`']
        for lab, b in zip(labels, blocks):
            lines += [f'### ⑨ {lab}', '```', b.strip(), '```', '']
    fn = f'{name}_{cid}.md'
    open(os.path.join(OUT, fn), 'w', encoding='utf-8').write('\n'.join(lines))
    made.append(fn)

idx = ['# 角色提示詞索引', '', '由 `tools/build_prompts.py` 產生。上傳原圖到 `art_raw/角色ID/`，檔名用 `角色ID_動作`（例如 `mage_idle.png`）。', '']
idx += [f'- [{f[:-3]}]({f})' for f in made]
idx += ['- [音樂音效_P1（P1 必要的背景音樂與音效）](音樂音效_P1.md)', '- [寶物圖示（22 個）](寶物圖示.md)', '- [流派圖示（8 個）](流派圖示.md)', '- [流派卡插圖（76 張）](流派卡插圖.md)', '- [背景（大廳、對戰場地）](背景.md)', '- [介面圖示（商店按鈕、上方列、戰鬥數值、獎盃，19 個）](介面按鈕圖示.md)', '- [血條、魔力條外框](血條魔力條.md)', '- [木板框與吊掛招牌（備戰介面）](木板框與招牌.md)', '- [啟始畫面與新手教學（LOGO 4 款、教學書本）](啟始畫面與教學.md)', '- [聖誕音樂、拉霸機、設定卷軸、結算旗幟](拉霸機_設定_結算.md)', '- [回合結算（牛皮紙）與補齊 emoji 圖示](回合結算與補圖示.md)']
open(os.path.join(OUT, 'README.md'), 'w', encoding='utf-8').write('\n'.join(idx) + '\n')
print('產生：', '、'.join(made))
