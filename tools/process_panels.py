"""自訂難度（招募卷軸）、回合結算（羊皮紙）、退出遊戲（布告欄）的圖：python3 tools/process_panels.py

art_raw/ui/ 的原圖 → 去背 → 縮成像素格 → assets/img/ui/
2×2 的圖（recruit_01、recruit_02、parchment_row）依「東西的重心落在哪個象限」切開。
PIECES：輸出檔名: (原圖, 象限 0左上 1右上 2左下 3右下／None 整張, 縮成幾格寬, 幾色, 去粉紅光暈)
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, quantize, downsample, to_rgba
from process_icons import split_quadrants, despill_edges

PIECES = {
    'recruit_scroll':  ('recruit_scroll', None, 320, 32, False),
    'recruit_frame':   ('recruit_01', 0, 48, 16, False),
    'recruit_frame_p': ('recruit_01', 1, 48, 16, False),
    'recruit_q':       ('recruit_01', 2, 28, 16, True),
    'recruit_arrow':   ('recruit_01', 3, 12, 10, False),
    'tier_novice':     ('recruit_02', 0, 56, 14, False),
    'tier_mid':        ('recruit_02', 1, 56, 14, False),
    'tier_high':       ('recruit_02', 2, 56, 14, False),
    'tier_off':        ('recruit_02', 3, 56, 14, False),
    'parchment_panel': ('parchment_panel', None, 240, 24, False),
    'parch_divider':   ('parchment_row', 0, 160, 8, False),
    'parch_row':       ('parchment_row', 1, 80, 8, False),
    'parch_row_win':   ('parchment_row', 2, 80, 8, False),
    'parch_row_lose':  ('parchment_row', 3, 80, 8, False),
    'notice_quit':     ('notice_quit', None, 200, 28, False),
}
RAW = os.path.join(ROOT, 'art_raw', 'ui')
OUT = os.path.join(ROOT, 'assets', 'img', 'ui')


def pix(rgb, m, W, colors):
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    H = max(1, round((y1 - y0) * W / (x1 - x0)))
    idx, pal = quantize(rgb[y0:y1, x0:x1], m[y0:y1, x0:x1], colors)
    return to_rgba(downsample(idx, pal, W, H), pal)


def main():
    cache = {}
    for out, (src, q, W, colors, despill) in PIECES.items():
        f = [x for x in os.listdir(RAW) if x.split('.')[0] == src]
        if not f:
            continue
        if src not in cache:
            rgb = np.array(Image.open(os.path.join(RAW, f[0])).convert('RGB'))
            cache[src] = (rgb, remove_background(rgb))
        rgb, a = cache[src]
        if q is None:
            lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=6))
            sizes = ndimage.sum(a, lab, range(1, n + 1))
            m = np.isin(lab, 1 + np.where(sizes >= sizes.max() * 0.002)[0]) & a
        else:
            m = split_quadrants(a)[q]
        m = ndimage.binary_fill_holes(m) if q is None or out.startswith('recruit_frame') or out.startswith('tier') or out.startswith('parch_row') else m
        r2 = rgb
        if despill:
            r2, m = despill_edges(rgb, m)
        im = pix(r2, m, W, colors)
        if out == 'parchment_panel':     # 九宮格：紙面中間的小墨點去掉（拉長、重複時才不會一直出現）
            lum = im[..., :3].astype(int) @ np.array([299, 587, 114]) // 1000
            inner = np.zeros(lum.shape, bool); inner[12:-12, 12:-12] = True
            med = np.median(im[inner][:, :3], axis=0).astype(np.uint8)
            dots = inner & (lum < np.median(lum[inner]) - 45)
            im[dots, :3] = med
        if out == 'recruit_q':           # 問號外圍被洋紅染成粉紅的光暈去掉
            r, g, b = (im[..., k].astype(int) for k in range(3))
            im[(r - g > 40) & (b - g > 10) & (im[..., 3] > 0), 3] = 0
        Image.fromarray(im).save(os.path.join(OUT, out + '.png'))
        print(f'{out}: {im.shape[1]}×{im.shape[0]} 格')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
