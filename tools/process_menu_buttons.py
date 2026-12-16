"""標題畫面難度按鈕：art_raw/ui/btn_easy、btn_normal、btn_hard、btn_custom → assets/img/ui/（同尺寸像素圖）

Gemini 產生的 4 張木板大小、文字位置都不一樣，這裡統一：
1. 每張去背、切出木板
2. 用 BASE 那張木板當共同底板：把上面的字和圖示抹掉（inpaint），4 個按鈕都用同一塊木板
3. 從每張原圖取出「圖示＋文字」，縮放到相同高度，放在木板正中間
4. 縮成像素格（W 格寬），輸出 btn_easy.png 等
用法：python3 tools/process_menu_buttons.py
"""
import os, sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, quantize, downsample, to_rgba

IDS = ['btn_continue', 'btn_beginner', 'btn_easy', 'btn_normal', 'btn_hard', 'btn_custom',
       'btn_cancel', 'btn_confirm', 'btn_next', 'btn_pause', 'btn_resume', 'btn_go']
CHARS = {'btn_continue': 4, 'btn_beginner': 4, 'btn_next': 3}   # 其他都是 2 個字
BASE = 'btn_custom'          # 共同底板用哪一張（圖示顏色跟木頭差最多的，抹得最乾淨）
PLANK = (1680, 500)          # 高解析度工作尺寸（寬、高）
INSET = (0.07, 0.17)         # 木板內框（左右、上下比例）：這裡面才找字和圖示
ICON = (0.20, 0.60)          # 圖示：中心 x 位置（木板寬的比例）、高度（木板高的比例）
TEXT = (0.60, 0.62, 0.20)    # 文字：中心 x 位置、最大高度、每個字的寬度（字數×每字寬，上限 TEXT_MAXW；字看起來才一樣大）
TEXT_MAXW = 0.56
ICON4, TEXT4X = (0.155, 0.50), 0.585   # 4 個字的：圖示靠左一點、縮小一點
W_CELLS = 300                # 最後縮成幾格寬（約等於顯示大小，畫面用平滑縮放，字才清楚）
COLORS = 64
RAW = os.path.join(ROOT, 'art_raw', 'ui')
OUT = os.path.join(ROOT, 'assets', 'img', 'ui')


def load_plank(name):
    f = [x for x in os.listdir(RAW) if x.split('.')[0] == name][0]
    rgb = np.array(Image.open(os.path.join(RAW, f)).convert('RGB'))
    a = remove_background(rgb)
    lab, n = ndimage.label(a)
    big = 1 + int(np.argmax(ndimage.sum(a, lab, range(1, n + 1))))
    m = ndimage.binary_fill_holes(lab == big)
    ys, xs = np.where(m)
    crop = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    alpha = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.uint8) * 255
    crop = cv2.resize(crop, PLANK, interpolation=cv2.INTER_AREA)
    alpha = cv2.resize(alpha, PLANK, interpolation=cv2.INTER_NEAREST)
    return crop, alpha


def content_mask(img, thr=38):
    """木板內框裡，跟木頭顏色差很多的像素＝字或圖示"""
    h, w = img.shape[:2]
    x0, x1 = int(w * INSET[0]), int(w * (1 - INSET[0]))
    y0, y1 = int(h * INSET[1]), int(h * (1 - INSET[1]))
    inner = img[y0:y1, x0:x1].astype(np.float32)
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(np.float32)
    wood = np.median(lab[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    d = np.sqrt(((lab - wood) ** 2).sum(-1))
    m = np.zeros((h, w), bool)
    m[y0:y1, x0:x1] = d[y0:y1, x0:x1] > thr
    m = ndimage.binary_opening(m, iterations=2)
    lab_, n = ndimage.label(ndimage.binary_dilation(m, iterations=10))
    sizes = ndimage.sum(m, lab_, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    for i, s in enumerate(sizes, 1):
        keep[i] = s > 1500
    m = keep[lab_] & ndimage.binary_dilation(m, iterations=3)
    return m


def main():
    planks = {n: load_plank(n) for n in IDS}
    base, base_a = planks[BASE]
    bm = content_mask(base, thr=22)        # 底板抹得寬一點，連陰影一起抹掉
    clean = cv2.inpaint(base, (ndimage.binary_dilation(bm, iterations=16) * 255).astype(np.uint8), 9, cv2.INPAINT_TELEA)
    Image.fromarray(clean).save('/tmp/_btn_clean.png')
    H, Wd = PLANK[1], PLANK[0]
    for n in IDS:
        img, _ = planks[n]
        m = content_mask(img)
        # 左邊的圖示和右邊的文字分開：找欄投影裡最寬的空隙
        cols = m.any(0); xs = np.where(cols)[0]
        gaps = [(xs[i + 1] - xs[i], xs[i], xs[i + 1]) for i in range(len(xs) - 1)]
        g = max(gaps)
        out = clean.copy()
        four = CHARS.get(n, 2) >= 3
        for (x0, x1), spec in (((xs[0], g[1] + 1), ICON4 if four else ICON), ((g[2], xs[-1] + 1), (TEXT4X,) + TEXT[1:] if four else TEXT)):
            cx, hh = spec[0], spec[1]
            part = np.zeros_like(m); part[:, x0:x1] = m[:, x0:x1]
            ys2, xs2 = np.where(part)
            c = img[ys2.min():ys2.max() + 1, xs2.min():xs2.max() + 1]
            cm = part[ys2.min():ys2.max() + 1, xs2.min():xs2.max() + 1].astype(np.uint8) * 255
            sc = H * hh / c.shape[0]
            if len(spec) > 2: sc = min(sc, Wd * min(spec[2] * CHARS.get(n, 2), TEXT_MAXW) / c.shape[1])   # 文字：寬度對齊，高度不超過上限
            nw, nh = int(c.shape[1] * sc), int(c.shape[0] * sc)
            c = cv2.resize(c, (nw, nh), interpolation=cv2.INTER_AREA)
            cm = cv2.resize(cm, (nw, nh), interpolation=cv2.INTER_AREA)
            ox, oy = int(Wd * cx - nw / 2), (H - nh) // 2
            al = (cm.astype(np.float32) / 255)[..., None]
            out[oy:oy + nh, ox:ox + nw] = (c * al + out[oy:oy + nh, ox:ox + nw] * (1 - al)).astype(np.uint8)
        # 縮成像素格
        hc = round(W_CELLS * H / Wd)
        small = cv2.resize(out, (W_CELLS, hc), interpolation=cv2.INTER_AREA)
        sa = cv2.resize(base_a, (W_CELLS, hc), interpolation=cv2.INTER_AREA) > 127
        idx, pal = quantize(small, sa, COLORS)
        q = np.where(idx[..., None] >= 0, pal[np.clip(idx, 0, None)], 0)
        rgba = np.dstack([q.astype(np.uint8), (sa * 255).astype(np.uint8)])
        Image.fromarray(rgba).save(os.path.join(OUT, n + '.png'))
        Image.fromarray(out).save(f'/tmp/_{n}_hi.png')
        print(f'{n}.png  {W_CELLS}×{hc} 格')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
