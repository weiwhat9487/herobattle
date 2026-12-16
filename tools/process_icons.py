"""圖示後製：Gemini 的 2×2 圖示表 → 切成 4 個 → 去背 → 像素化 → assets/img/類別/ID.png

用法（在專案根目錄）：
    python3 tools/process_icons.py              # 處理 treasure、flow、card、ui 全部
    python3 tools/process_icons.py card         # 只處理一類
    python3 tools/process_icons.py card card_05 # 只處理某一張圖示表
每張圖示表對應哪 4 個 ID，寫在 art_raw/類別/sheets.json（由 tools/build_icon_prompts.py 產生）。
單張重做的圖（檔名直接用 ID，例如 art_raw/card/quickblade.png）會蓋過圖示表裡的那一個。
處理完產生預覽 art_raw/類別/_preview.png，並更新 manifest。
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, remove_backdrop, quantize, downsample, to_rgba

# 外圍光暈被洋紅染成粉紅、需要去掉光暈的圖示（只能個別指定：粉紅小精靈這類本身是粉紅色的圖示不能套用）
DESPILL_IDS = {'shield', 'dice'}

# 類別 → (輸出大小, 顏色數)
KINDS = {'treasure': (128, 48), 'flow': (64, 24), 'card': (128, 48), 'ui': (32, 16)}


def load(path):
    rgba = np.array(Image.open(path).convert('RGBA'))
    rgb = rgba[..., :3]
    alpha = rgba[..., 3] >= 128 if rgba[..., 3].min() < 128 else remove_background(rgb)
    return rgb, alpha


def despill_edges(rgb, alpha):
    """外圍光暈被洋紅背景染成粉紅：靠近背景、偏洋紅的光暈直接去掉，稍微偏洋紅的扣掉洋紅成分。
    只處理靠近背景的一圈，小精靈、愛心本身的粉紅不受影響。回傳 (rgb, alpha)"""
    band = ndimage.binary_dilation(~alpha, iterations=max(4, int(min(alpha.shape) * 0.03))) & alpha
    a = rgb.astype(np.int32)
    spill = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    glow = band & (spill > 12) & (a[..., 1] > 90)          # 明亮又偏洋紅 → 光暈被染色的部分
    alpha = alpha & ~glow
    fix = band & (spill > 0) & ~glow
    a[..., 0][fix] -= spill[fix]
    a[..., 2][fix] -= (spill[fix] * 0.6).astype(np.int32)
    return np.clip(a, 0, 255).astype(np.uint8), alpha


def split_quadrants(alpha):
    """把圖上的東西依「重心落在哪個象限」分成 4 份（東西稍微跨過中線也沒關係）"""
    h, w = alpha.shape
    grow = max(2, int(min(h, w) * 0.006))
    lab, n = ndimage.label(ndimage.binary_dilation(alpha, iterations=grow), structure=np.ones((3, 3)))
    lab = lab * alpha
    sizes = ndimage.sum(alpha, lab, range(1, n + 1))
    cents = ndimage.center_of_mass(alpha, lab, range(1, n + 1))
    quads = [np.zeros_like(alpha) for _ in range(4)]
    big = sizes.max() if len(sizes) else 0
    for i, (s, (cy, cx)) in enumerate(zip(sizes, cents), 1):
        if s < big * 0.003:                             # 雜點
            continue
        if s < big * 0.05 and cy > h * 0.9 and cx > w * 0.9:   # 右下角浮水印
            continue
        q = (cy >= h / 2) * 2 + (cx >= w / 2)
        quads[q] |= lab == i
    return quads


def make_icon(rgb, alpha, size, colors):
    """裁到內容範圍 → 正方形置中 → 縮小成 size×size 的像素圖（四周留 1 格）"""
    ys, xs = np.where(alpha)
    if len(ys) == 0:
        return None
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    side = max(y1 - y0, x1 - x0)
    side = int(side * size / (size - 2))                # 留邊
    cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
    idx, pal = quantize(rgb, alpha, colors)
    H, W = idx.shape
    pad = side
    big = np.full((H + 2 * pad, W + 2 * pad), -1, np.int32)
    big[pad:pad + H, pad:pad + W] = idx
    Y0, X0 = cy - side // 2 + pad, cx - side // 2 + pad
    crop = big[Y0:Y0 + side, X0:X0 + side]
    return to_rgba(downsample(crop, pal, size, size), pal)


def preview(items, path, size):
    S = max(2, 128 // size)
    cell = size * S + 10
    n = len(items)
    cols = 8
    sheet = Image.new('RGBA', (cell * cols, cell * ((n + cols - 1) // cols)), (60, 60, 70, 255))
    for i, (cid, im) in enumerate(items):
        img = Image.fromarray(im).resize((size * S, size * S), Image.NEAREST)
        sheet.alpha_composite(img, ((i % cols) * cell + 5, (i // cols) * cell + 5))
    sheet.save(path)


def process_kind(kind, only=None):
    size, colors = KINDS[kind]
    raw = os.path.join(ROOT, 'art_raw', kind)
    out_dir = os.path.join(ROOT, 'assets', 'img', kind)
    os.makedirs(out_dir, exist_ok=True)
    sheets = json.load(open(os.path.join(raw, 'sheets.json'), encoding='utf-8'))
    files = {os.path.splitext(f)[0]: f for f in os.listdir(raw) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))}
    done = {}
    for name, ids in sheets.items():
        if only and name not in only or name not in files:
            continue
        rgb, alpha = load(os.path.join(raw, files[name]))
        for cid, q in zip(ids, split_quadrants(alpha)):
            if cid in files:                            # 有單張重做的圖，等一下用單張
                continue
            c, a = rgb, remove_backdrop(rgb, q)
            if cid in DESPILL_IDS:
                c, a = despill_edges(c, a)
            im = make_icon(c, a, size, colors)
            if im is None:
                print(f'  ⚠ {name} 的 {cid} 位置是空的'); continue
            done[cid] = im
    for cid in [i for ids in sheets.values() for i in ids]:
        if cid in files and (not only or cid in only):  # 單張重做
            rgb, alpha = load(os.path.join(raw, files[cid]))
            c, a = rgb, remove_backdrop(rgb, alpha)
            if cid in DESPILL_IDS:
                c, a = despill_edges(c, a)
            im = make_icon(c, a, size, colors)
            if im is not None:
                done[cid] = im
    for cid, im in done.items():
        Image.fromarray(im).save(os.path.join(out_dir, cid + '.png'))
    order = [i for ids in sheets.values() for i in ids if i in done]
    if order:
        preview([(c, done[c]) for c in order], os.path.join(raw, '_preview.png'), size)
    print(f'{kind}：{len(done)} 個 → assets/img/{kind}/（{size}×{size}），預覽 art_raw/{kind}/_preview.png')


def main():
    args = sys.argv[1:]
    kinds = [a for a in args if a in KINDS] or list(KINDS)
    only = set(a for a in args if a not in KINDS) or None
    for k in kinds:
        process_kind(k, only)
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
