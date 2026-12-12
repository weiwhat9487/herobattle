"""像素數字字型：python3 tools/build_pixel_font.py → assets/font/hbnum.ttf

每個字畫在 6×8 的格子（# = 有像素），筆畫 2 格粗，跟遊戲的像素美術一致。
只做數字和常用符號，CSS 用 unicode-range 讓中文字維持原本的字型。
字型大小設成 10 的倍數（20px、30px、50px…）時，每一格剛好是整數像素，最清楚。
要改字形就改下面的 GLYPHS 再重跑。
"""
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PX = 100            # 一格 = 100 單位；字高 8 格 = 800；em = 1000
ADV = 7             # 字寬 6 格＋1 格間距

GLYPHS = {
    '0': ['.####.', '##..##', '##.###', '##..##', '###.##', '##..##', '##..##', '.####.'],
    '1': ['..##..', '.###..', '####..', '..##..', '..##..', '..##..', '..##..', '######'],
    '2': ['.####.', '##..##', '....##', '...##.', '..##..', '.##...', '##....', '######'],
    '3': ['.####.', '##..##', '....##', '..###.', '....##', '....##', '##..##', '.####.'],
    '4': ['...##.', '..###.', '.####.', '##.##.', '######', '...##.', '...##.', '...##.'],
    '5': ['######', '##....', '#####.', '....##', '....##', '....##', '##..##', '.####.'],
    '6': ['.####.', '##....', '##....', '#####.', '##..##', '##..##', '##..##', '.####.'],
    '7': ['######', '....##', '...##.', '...##.', '..##..', '..##..', '.##...', '.##...'],
    '8': ['.####.', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '.####.'],
    '9': ['.####.', '##..##', '##..##', '##..##', '.#####', '....##', '...##.', '.###..'],
    '/': ['....##', '....##', '...##.', '..##..', '..##..', '.##...', '##....', '##....'],
    '.': ['..', '..', '..', '..', '..', '..', '##', '##'],
    ':': ['..', '##', '##', '..', '..', '##', '##', '..'],
    '-': ['......', '......', '......', '######', '######', '......', '......', '......'],
    '+': ['......', '..##..', '..##..', '######', '######', '..##..', '..##..', '......'],
    '%': ['##...#', '##..##', '...##.', '..##..', '.##...', '##..##', '#...##', '......'],
    ' ': ['....', '....', '....', '....', '....', '....', '....', '....'],
}
NAMES = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight',
         '9': 'nine', '/': 'slash', '.': 'period', ':': 'colon', '-': 'hyphen', '+': 'plus', '%': 'percent', ' ': 'space'}


def glyph(rows):
    pen = TTGlyphPen(None)
    h = len(rows)
    for r, line in enumerate(rows):
        y1 = (h - r) * PX
        c = 0
        while c < len(line):                       # 同一列連續的像素合成一個長方形
            if line[c] != '#':
                c += 1; continue
            c0 = c
            while c < len(line) and line[c] == '#':
                c += 1
            x0, x1, y0 = c0 * PX, c * PX, y1 - PX
            pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
    return pen.glyph()


def main():
    order = ['.notdef'] + [NAMES[ch] for ch in GLYPHS]
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({ord(ch): NAMES[ch] for ch in GLYPHS})
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    metrics = {'.notdef': (ADV * PX, 0)}
    for ch, rows in GLYPHS.items():
        glyphs[NAMES[ch]] = glyph(rows)
        metrics[NAMES[ch]] = ((len(rows[0]) + 1) * PX, 0)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-100)
    fb.setupNameTable({'familyName': 'HBNum', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-100, usWinAscent=900, usWinDescent=100)
    fb.setupPost()
    os.makedirs(os.path.join(ROOT, 'assets', 'font'), exist_ok=True)
    out = os.path.join(ROOT, 'assets', 'font', 'hbnum.ttf')
    fb.save(out)
    print('→', out, os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    main()
