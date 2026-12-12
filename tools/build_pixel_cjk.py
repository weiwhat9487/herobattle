"""像素中文字型：python3 tools/build_pixel_cjk.py → assets/font/hbpix.ttf

把遊戲裡用到的中文字（掃描 js/ 和 index.html）加上英數字，
用 Noto Sans CJK TC Medium 在 16×16 的格子上重新描成黑白像素（不留灰階），做成字型檔。
字型大小設成 16 的倍數（16px、32px…）時，每一格剛好是整數像素，最清楚。
新增角色或文字後，重新執行這個工具就會補上新的字。
"""
import glob, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = '/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
SRC_INDEX = 3            # Noto Sans CJK TC
CELL = 16                # 像素格大小
PX = 100                 # 一格 = 100 單位


def chars():
    txt = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(ROOT, 'js', '**', '*.js'), recursive=True))
    txt += open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    cj = set(re.findall(r'[㐀-鿿！-～　-〿]', txt))
    cj |= set(chr(c) for c in range(0x20, 0x7f))           # 英數字與符號
    return sorted(cj)


def main():
    font = ImageFont.truetype(SRC, CELL, index=SRC_INDEX)
    cs = chars()
    # 先畫在比較高的畫布上，找出所有字共同的上下範圍
    H = CELL + 8
    bitmaps = {}
    for ch in cs:
        w = max(1, round(font.getlength(ch)))
        im = Image.new('1', (w, H), 0)
        d = ImageDraw.Draw(im); d.fontmode = '1'
        d.text((0, 0), ch, font=font, fill=1)
        bitmaps[ch] = np.array(im, bool)
    rows = np.concatenate([np.where(b.any(1))[0] for b in bitmaps.values() if b.any()])
    top, bot = int(rows.min()), int(rows.max()) + 1
    base = int(round(font.getmetrics()[0]))                 # 基線在畫布的第幾列
    asc_rows, desc_rows = base - top, bot - base

    order = ['.notdef']
    cmap, glyphs, metrics = {}, {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (CELL * PX, 0)}
    for i, ch in enumerate(cs):
        name = f'u{ord(ch):04X}' if ch != ' ' else 'space'
        order.append(name); cmap[ord(ch)] = name
        b = bitmaps[ch]
        pen = TTGlyphPen(None)
        for r in range(top, bot):
            y1 = (base - r) * PX
            line = b[r]
            c = 0
            while c < len(line):
                if not line[c]: c += 1; continue
                c0 = c
                while c < len(line) and line[c]: c += 1
                pen.moveTo((c0 * PX, y1 - PX)); pen.lineTo((c0 * PX, y1)); pen.lineTo((c * PX, y1)); pen.lineTo((c * PX, y1 - PX)); pen.closePath()
        glyphs[name] = pen.glyph()
        metrics[name] = (b.shape[1] * PX, 0)
    fb = FontBuilder(CELL * PX, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=asc_rows * PX, descent=-desc_rows * PX)
    fb.setupNameTable({'familyName': 'HBPix', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=asc_rows * PX, sTypoDescender=-desc_rows * PX, usWinAscent=asc_rows * PX, usWinDescent=desc_rows * PX)
    fb.setupPost()
    out = os.path.join(ROOT, 'assets', 'font', 'hbpix.ttf')
    fb.save(out)
    print(f'{len(cs)} 個字 → {out}（{os.path.getsize(out) // 1024} KB）')


if __name__ == '__main__':
    main()
