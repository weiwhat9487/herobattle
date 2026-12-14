"""木板框、吊掛招牌、戰鬥結束大字：python3 tools/process_ui_art.py

art_raw/wood/wood_panel、wood_sign、wood_frame → assets/img/ui/ ＋ css/wood.css（九宮格，可以任意拉長）
art_raw/ui/notice_board → assets/img/ui/notice_board.png（選取寶物的大告示牌，九宮格）
wood_panel → 另外產生 wood_panel_clean.png（去掉木紋雜點的乾淨版，給選取寶物的寶物框用）
art_raw/ui/banner_win、banner_lose、banner_draw → assets/img/ui/（戰鬥結束的 K.O.／DEFEAT／DRAW）

九宮格切線（SLICE）是看過像素圖後量的：上 右 下 左（單位：像素格）。顯示時放大 2 倍。
換了新的木板圖、邊框粗細不同時，調整 SLICE 再重跑。
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, quantize, downsample, to_rgba

#           縮成幾格高, 切線(上,右,下,左), 中段重複方式
WOOD = {
    'wood_panel': (36, (5, 5, 5, 5), 'round stretch'),    # 實心木板：中間木紋用「重複」比較自然
    'wood_sign': (40, (21, 12, 4, 12), 'stretch'),        # 吊掛招牌：上方含麻繩
    'wood_frame': (48, (6, 6, 6, 6), 'stretch'),          # 木框：中間深色
}
PICS = {'logo': (220, 32), 'book_open': (240, 28)}   # 整張圖（不切九宮格）：縮成幾格寬、幾色。logo＝遊戲名稱，book_open＝新手教學書本
NOTICE = (128, (24, 24, 24, 24), 'round stretch')   # 告示牌：縮成幾格寬、切線（上含屋頂、下含立柱、左右含立柱）
BANNER_W = 140          # 戰鬥結束大字縮成幾格寬（顯示時約 4 倍）
SCALE = 2


def pixelize(path, H=None, W=None, colors=24):
    rgb = np.array(Image.open(path).convert('RGB'))
    a = remove_background(rgb)
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=6))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    big = sizes.max()
    for i, s in enumerate(sizes, 1):
        if s >= big * 0.002:
            keep[i] = True
    m = keep[lab] & a
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    if H: W = round((x1 - x0) * H / (y1 - y0))
    else: H = round((y1 - y0) * W / (x1 - x0))
    idx, pal = quantize(rgb[y0:y1, x0:x1], m[y0:y1, x0:x1], colors)
    return to_rgba(downsample(idx, pal, W, H), pal)


def main():
    out_dir = os.path.join(ROOT, 'assets', 'img', 'ui')
    css = ['/* 自動產生：python3 tools/process_ui_art.py（木板框、吊掛招牌，九宮格；顯示放大 2 倍） */']
    for name, (H, (t, r, b, l), rep) in WOOD.items():
        src = [f for f in os.listdir(os.path.join(ROOT, 'art_raw', 'wood')) if f.startswith(name + '.')]
        if not src:
            continue
        im = pixelize(os.path.join(ROOT, 'art_raw', 'wood', src[0]), H=H)
        Image.fromarray(im).save(os.path.join(out_dir, name + '.png'))
        S = SCALE
        cls = name.replace('_', '-')
        css.append(f""".{cls} {{ border-style: solid; border-width: {t * S}px {r * S}px {b * S}px {l * S}px;
  border-image: url('../assets/img/ui/{name}.png') {t} {r} {b} {l} fill / {t * S}px {r * S}px {b * S}px {l * S}px {rep};
  background: none; border-radius: 0; image-rendering: pixelated; }}""")
        print(f'{name}: {im.shape[1]}×{im.shape[0]} 格 → assets/img/ui/{name}.png')
    # 乾淨版木板：中間填單色、四邊每一行（列）統一成同一色，拉長時不會有雜點
    wp = os.path.join(out_dir, 'wood_panel.png')
    if os.path.exists(wp):
        a = np.array(Image.open(wp).convert('RGBA'))
        t, r, b, l = WOOD['wood_panel'][1]
        h, w = a.shape[:2]
        def mode(px):
            px = px.reshape(-1, 4); px = px[px[:, 3] > 0]
            if not len(px): return np.array([0, 0, 0, 0], np.uint8)
            u, c = np.unique(px, axis=0, return_counts=True); return u[c.argmax()]
        for y in list(range(t)) + list(range(h - b, h)): a[y, l:w - r] = mode(a[y, l:w - r])
        for x in list(range(l)) + list(range(w - r, w)): a[t:h - b, x] = mode(a[t:h - b, x])
        a[t:h - b, l:w - r] = mode(a[t:h - b, l:w - r])
        Image.fromarray(a).save(os.path.join(out_dir, 'wood_panel_clean.png'))
        S = SCALE
        css.append(f""".wood-clean {{ border-style: solid; border-width: {t * S}px {r * S}px {b * S}px {l * S}px;
  border-image: url('../assets/img/ui/wood_panel_clean.png') {t} {r} {b} {l} fill / {t * S}px {r * S}px {b * S}px {l * S}px stretch;
  background: none; border-radius: 0; image-rendering: pixelated; }}""")
        print('wood_panel_clean：乾淨版木板')
    src = [f for f in os.listdir(os.path.join(ROOT, 'art_raw', 'ui')) if f.startswith('notice_board.')]
    if src:
        W, (t, r, b, l), rep = NOTICE
        im = pixelize(os.path.join(ROOT, 'art_raw', 'ui', src[0]), W=W, colors=24)
        Image.fromarray(im).save(os.path.join(out_dir, 'notice_board.png'))
        S = SCALE
        css.append(f""".notice-board {{ border-style: solid; border-width: {t * S}px {r * S}px {b * S}px {l * S}px;
  border-image: url('../assets/img/ui/notice_board.png') {t} {r} {b} {l} fill / {t * S}px {r * S}px {b * S}px {l * S}px {rep};
  background: none; border-radius: 0; image-rendering: pixelated; }}""")
        print(f'notice_board: {im.shape[1]}×{im.shape[0]} 格')
    for name, (W, ncol) in PICS.items():
        src = [f for f in os.listdir(os.path.join(ROOT, 'art_raw', 'ui')) if f.split('.')[0] == name]
        if not src: continue
        im = pixelize(os.path.join(ROOT, 'art_raw', 'ui', src[0]), W=W, colors=ncol)
        Image.fromarray(im).save(os.path.join(out_dir, name + '.png'))
        print(f'{name}: {im.shape[1]}×{im.shape[0]} 格')
    open(os.path.join(ROOT, 'css', 'wood.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
    for k in ('win', 'lose', 'draw'):
        src = [f for f in os.listdir(os.path.join(ROOT, 'art_raw', 'ui')) if f.startswith(f'banner_{k}.')]
        if not src:
            continue
        im = pixelize(os.path.join(ROOT, 'art_raw', 'ui', src[0]), W=BANNER_W, colors=20)
        Image.fromarray(im).save(os.path.join(out_dir, f'banner_{k}.png'))
        print(f'banner_{k}: {im.shape[1]}×{im.shape[0]} 格')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
