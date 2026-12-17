"""角色圖後製：Gemini 原圖（洋紅背景）→ 去背 → 真正的像素格 → 統一畫布與腳底 → assets/img/char/角色ID/

用法（在專案根目錄）：
    python3 tools/process_sprite.py blade            # 處理 art_raw/blade/ 裡所有圖
    python3 tools/process_sprite.py blade idle attack # 只處理指定的圖
處理完會順便產生預覽圖 art_raw/角色ID/_preview.png，並更新 js/data/manifest.js。

微調（選用）：art_raw/角色ID/config.json，例如
    {
      "body_height": 64,              # 戰鬥圖身體高度（像素格），預設 64
      （files 裡每個動作可加 "fade_right": 0.2，讓超出右邊的特效最後 20% 逐漸透明）
      "portrait_height": 112,         # 立繪身體高度，預設 112
      "colors": 24,                   # 調色盤顏色數，預設 24
      "files": { "attack": {"scale": 1.05, "dx": -4, "dy": 0} }   # 個別圖的縮放倍率與位移
    }
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 圖片種類 → (畫布大小, 腳底 y, 怎麼量身體大小)
BATTLE = ['idle', 'attack', 'hurt', 'skill', 'victory', 'death']
SKILL_CANVAS = 128                     # 技能圖示大小（高解析度，畫面用平滑縮放）
SKIP = {'sheet'}                       # 設定圖只當參考


# ---------------------------------------------------------------- 去背
def remove_background(rgb, keep_pink=False):
    """回傳 alpha（bool）。洋紅色系＋接近邊框背景色的像素視為背景。
    keep_pink：角色身上有粉紅色的東西（例如精靈流的粉紅小精靈）時開啟，只把「綠色很低」的深洋紅當背景，亮粉紅留著"""
    a = rgb.astype(np.int32)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(-1))
    magenta = (np.minimum(R, B) - G)               # 洋紅程度：紅藍高、綠低
    lowG = (G < 110) if keep_pink else True
    transparent = (dist < 90) | ((magenta > 70) & lowG)
    # 邊緣反光（偏粉紅的半透明邊）：貼著背景、又有點洋紅的像素也去掉
    near_bg = ndimage.binary_dilation(transparent, iterations=2)
    transparent |= near_bg & (magenta > 35) & lowG
    alpha = ~transparent
    alpha = ndimage.binary_opening(alpha, iterations=1) | (alpha & ~ndimage.binary_erosion(alpha))  # 去雜點但保留細線
    return alpha


def remove_frames(alpha):
    """Gemini 有時會在圖示外面畫一圈方框：範圍很大、但裡面幾乎是空的區塊 → 去掉"""
    h, w = alpha.shape
    lab, n = ndimage.label(alpha, structure=np.ones((3, 3)))
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        bh, bw = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if bh > h * 0.6 and bw > w * 0.6:
            fill = (lab[sl] == i).sum() / (bh * bw)
            if fill < 0.12:
                alpha = alpha & (lab != i)
    # 方框和圖案連在一起時：把橫跨半張圖以上的直線段去掉（圖案本身不會有這麼長的直線）
    alpha = alpha.copy()
    for arr, L in ((alpha, w), (alpha.T, h)):
        n_rows = arr.shape[0]
        for r in list(range(int(n_rows * 0.2))) + list(range(int(n_rows * 0.8), n_rows)):   # 方框只會在外圍
            row = arr[r]
            if row.sum() < L * 0.5:
                continue
            d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]]))
            for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
                if b - a > L * 0.5:
                    row[a:b] = False
    return ndimage.binary_opening(alpha, structure=np.ones((3, 3))) | (alpha & ndimage.binary_dilation(ndimage.binary_opening(alpha, structure=np.ones((3, 3)))))


def remove_backdrop(rgb, alpha):
    """圖示後面如果有一整塊單色方形底（四個角顏色一樣、而且佔很大面積）→ 從邊緣把這個顏色挖掉"""
    ys, xs = np.where(alpha)
    if len(ys) == 0:
        return alpha
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    k = max(3, int(min(y1 - y0, x1 - x0) * 0.04))           # 從角落往內一點取樣（避開圓角）
    pts = [(y0 + k, x0 + k), (y0 + k, x1 - k), (y1 - k, x0 + k), (y1 - k, x1 - k)]
    cols = np.array([rgb[y, x] for y, x in pts], float)
    if not all(alpha[y, x] for y, x in pts) or cols.std(0).max() > 18:
        return alpha
    c = cols.mean(0)
    near = (np.sqrt(((rgb.astype(float) - c) ** 2).sum(-1)) < 42) & alpha
    if near[y0:y1 + 1, x0:x1 + 1].mean() < 0.25:
        return alpha
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[y0 + k], lab[y1 - k], lab[:, x0 + k], lab[:, x1 - k]]))) - {0}
    bg = np.isin(lab, list(edge))
    bg = ndimage.binary_dilation(bg, iterations=2) & alpha & (np.sqrt(((rgb.astype(float) - c) ** 2).sum(-1)) < 80)  # 邊緣過渡色
    out = alpha & ~bg
    # 方形底外面那圈邊框（比底色深或淺的一圈細線）：挖掉底色後會變成貼著外框的細環 → 用去框處理
    return out


def clean_components(alpha, icon=False, deframe=True):
    """去掉雜點、Gemini 右下角浮水印（圖示另外去外框）；回傳 (alpha, 最大區塊的 mask)
    deframe=False：圖示本身貼到圖片邊緣（例如半身像被畫面切掉），不要當成外框去掉"""
    if icon and deframe:
        alpha = remove_frames(alpha)
    h, w = alpha.shape
    # 先把距離很近的碎片（斜線、刀光的一格一格）併成同一塊再判斷
    grow = max(2, int(min(h, w) * 0.006))
    lab, n = ndimage.label(ndimage.binary_dilation(alpha, iterations=grow), structure=np.ones((3, 3)))
    lab = lab * alpha
    if n == 0:
        raise ValueError('去背後是空的，背景可能不是洋紅色')
    sizes = ndimage.sum(alpha, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    for i, s in enumerate(sizes, 1):
        if s < sizes.max() * 0.002:
            continue
        ys, xs = np.where(lab == i)
        if s < sizes.max() * 0.05 and ys.min() > h * 0.86 and xs.min() > w * 0.86:
            continue                                      # 右下角小東西 = 浮水印
        keep[i] = True
    # 身體 = 不合併時最大的一塊（量身高用，不含刀光特效）
    raw, m = ndimage.label(alpha, structure=np.ones((3, 3)))
    rs = ndimage.sum(alpha, raw, range(1, m + 1))
    return keep[lab], raw == int(np.argmax(rs)) + 1


# ---------------------------------------------------------------- 像素化
def quantize(rgb, alpha, colors):
    """整張圖統一成 colors 色的調色盤，回傳索引圖（透明 = -1）與調色盤。
    先把顏色分成小格，每格的份量用「像素數的平方根」，再做 k-means：
    大面積的顏色（例如白貓的毛）不會把調色盤佔滿，小面積但鮮豔的顏色（紅槌、黃柄）也能分到顏色。"""
    pts = rgb[alpha].astype(np.int32)
    key = (pts[:, 0] >> 3) * 1024 + (pts[:, 1] >> 3) * 32 + (pts[:, 2] >> 3)      # 每色 32 階
    uk, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
    centers = np.zeros((len(uk), 3))
    np.add.at(centers, inv, pts)
    centers /= cnt[:, None]
    w = np.sqrt(cnt)
    k = min(colors, len(uk))
    rng = np.random.default_rng(0)
    pal = [centers[np.argmax(cnt)]]                       # k-means++ 初始化
    d2 = ((centers - pal[0]) ** 2).sum(1)
    for _ in range(k - 1):
        prob = w * d2
        pal.append(centers[rng.choice(len(centers), p=prob / prob.sum())])
        d2 = np.minimum(d2, ((centers - pal[-1]) ** 2).sum(1))
    pal = np.array(pal)
    for _ in range(25):
        lab = ((centers[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
        for j in range(k):
            m = lab == j
            if m.any():
                pal[j] = (centers[m] * w[m, None]).sum(0) / w[m].sum()
    lab = ((centers[:, None, :] - pal[None]) ** 2).sum(-1).argmin(1)
    idx = np.full(alpha.shape, -1, np.int32)
    idx[alpha] = lab[inv]
    return idx, np.clip(pal.round(), 0, 255).astype(np.uint8)


def downsample(idx, pal, out_w, out_h):
    """每個目標像素取原圖對應區塊中最多的顏色（不混色，像素才乾淨）。深色（外框）加權，避免外框斷掉。"""
    h, w = idx.shape
    ys = np.linspace(0, h, out_h + 1).round().astype(int)
    xs = np.linspace(0, w, out_w + 1).round().astype(int)
    lum = pal @ np.array([0.299, 0.587, 0.114])
    weight = np.where(lum < 60, 1.6, 1.0)                 # 外框加權
    out = np.full((out_h, out_w), -1, np.int32)
    k = len(pal)
    for j in range(out_h):
        for i in range(out_w):
            blk = idx[ys[j]:max(ys[j + 1], ys[j] + 1), xs[i]:max(xs[i + 1], xs[i] + 1)].ravel()
            opaque = blk[blk >= 0]
            if len(opaque) * 2 < len(blk):                # 一半以上透明 → 透明
                continue
            cnt = np.bincount(opaque, minlength=k) * weight
            out[j, i] = int(np.argmax(cnt))
    return out


def to_rgba(idx, pal):
    h, w = idx.shape
    img = np.zeros((h, w, 4), np.uint8)
    m = idx >= 0
    img[m, :3] = pal[idx[m]]
    img[m, 3] = 255
    return img


# ---------------------------------------------------------------- 單張處理
RES = int(os.environ.get('HB_RES', '2'))   # 戰鬥圖解析度倍率：2＝192 畫布（2026-12-14 起，細節多 2 倍）；1＝舊的 96 畫布
RES_EXTRA_COLORS = {1: 0, 2: 12, 3: 16}     # 格子變多，顏色上限也多給一些


def process(path, kind, cfg):
    fcfg = cfg.get('files', {}).get(kind, {})
    im = Image.open(path)
    if 'crop' in fcfg:                                    # 只取原圖的一部分（例如設定圖中間的側面）
        W0, H0 = im.size
        c = fcfg['crop']
        im = im.crop((int(c[0] * W0), int(c[1] * H0), int(c[2] * W0), int(c[3] * H0)))
    rgba = np.array(im.convert('RGBA'))
    rgb = rgba[..., :3]
    if rgba[..., 3].min() < 128:                          # 原圖已經去背 → 直接用透明度
        alpha = rgba[..., 3] >= 128
    else:
        alpha = remove_background(rgb, cfg.get('keep_pink', False))
    if cfg.get('despill') and rgba[..., 3].min() >= 128:
        # 去除洋紅溢色：靠近背景的像素如果紅、藍都比綠高（被洋紅染到），把多出來的洋紅成分扣掉
        # （冰藍色光效的邊緣才不會變成紫粉紅；本身是紫色的角色不要開）
        near = ndimage.binary_dilation(~alpha, iterations=4) & alpha
        a = rgb.astype(np.int32)
        spill = np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, None)
        fix = (near & (spill > 0)) | (alpha & (spill > 15) & (a[..., 1] > 90))   # 邊緣，或明亮的半透明光效
        a[..., 0][fix] -= spill[fix]
        a[..., 2][fix] -= (spill[fix] * 0.5).astype(np.int32)
        rgb = np.clip(a, 0, 255).astype(np.uint8)
    if kind.startswith('skill_'):
        alpha = remove_backdrop(rgb, alpha)
    alpha, body = clean_components(alpha, icon=kind.startswith('skill_'), deframe=not fcfg.get('keep_edges'))

    ys, xs = np.where(alpha)
    by, bx = np.where(body)
    if kind.startswith('skill_'):                         # 技能圖示 SKILL_CANVAS×SKILL_CANVAS：整個圖示塞滿（config 的 dx、dy 仍以 32 格為單位）
        canvas = SKILL_CANVAS
        size = max(np.ptp(ys), np.ptp(xs)) + 1
        scale = (canvas - 2 * canvas / 32) / size * fcfg.get('scale', 1)
        cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
        foot = None
    else:
        if kind == 'portrait':
            canvas, foot_y, target = 128, 124, cfg.get('portrait_height', 112)
        else:
            canvas, foot_y, target = 96 * RES, 88 * RES, cfg.get('body_height', 64) * RES
        # 身體大小量「最大的那一塊」（不含分離的刀光特效）；倒地圖量橫向長度
        if 'height' in fcfg:                              # 直接指定：這張圖裡「站直時的身高」是原圖幾像素
            measure = fcfg['height']
        else:
            measure = (np.ptp(bx) + 1) * 0.92 if kind == 'death' else np.ptp(by) + 1
        scale = target / measure * fcfg.get('scale', 1)
        cx = (bx.min() + bx.max()) / 2
        foot = ys.max() if kind == 'death' else by.max()     # 倒地圖：連掉在地上的刀一起算

    # 從原圖裁出「會落在畫布裡」的範圍，再縮小
    src = canvas / scale
    if foot is None:
        x0, y0 = cx - src / 2, cy - src / 2
    else:
        x0 = cx - src / 2
        y0 = foot - foot_y / scale
    unit = canvas / 32 if kind.startswith('skill_') else 1
    x0 -= fcfg.get('dx', 0) * unit / scale
    y0 -= fcfg.get('dy', 0) * unit / scale

    ncol = fcfg.get('colors', cfg.get('colors', 24))
    if canvas == 96 * RES and not kind.startswith('skill_'): ncol += RES_EXTRA_COLORS.get(RES, 0)
    if kind.startswith('skill_'): ncol += 24                # 高解析度技能圖示多給一些顏色
    idx, pal = quantize(rgb, alpha, ncol)
    H, W = idx.shape
    pad = int(src) + 4
    big = np.full((H + 2 * pad, W + 2 * pad), -1, np.int32)
    big[pad:pad + H, pad:pad + W] = idx
    X0, Y0 = int(round(x0)) + pad, int(round(y0)) + pad
    S = int(round(src))
    crop = big[Y0:Y0 + S, X0:X0 + S]
    out = downsample(crop, pal, canvas, canvas)

    # 有沒有東西被切掉
    lost = ((xs < x0) | (xs >= x0 + src) | (ys < y0) | (ys >= y0 + src)).mean()
    return to_rgba(out, pal), lost


def make_avatar(portrait_rgba):
    """從 128 立繪裁 48×48 頭像（頭頂往下 2 格、以頭部為中心）"""
    a = portrait_rgba[..., 3] > 0
    ys = np.where(a.any(1))[0]
    top = ys.min()
    head_rows = a[top:top + 30]
    cols = np.where(head_rows.any(0))[0]
    cx = int(round(cols.mean())) if len(cols) else 64
    y0 = max(0, top - 2)
    x0 = min(max(0, cx - 24), 128 - 48)
    return portrait_rgba[y0:y0 + 48, x0:x0 + 48]


def preview(outputs, path):
    """把處理結果放大 3 倍排成一張（棋盤格背景）方便檢查"""
    S = 3
    cells = [(k, im) for k, im in outputs]
    cw = 128 * S + 16
    sheet = Image.new('RGBA', (cw * min(len(cells), 5), (128 * S + 16) * ((len(cells) + 4) // 5)), (40, 40, 48, 255))
    for n, (k, im) in enumerate(cells):
        img = Image.fromarray(im).resize((im.shape[1] * S, im.shape[0] * S), Image.NEAREST)
        bg = Image.new('RGBA', img.size)
        chk = (np.indices((img.size[1], img.size[0])) // (4 * S)).sum(0) % 2
        bg = Image.fromarray(np.where(chk[..., None], [90, 90, 100, 255], [70, 70, 80, 255]).astype(np.uint8))
        bg.alpha_composite(img)
        sheet.paste(bg, ((n % 5) * cw + 8, (n // 5) * (128 * S + 16) + 8))
    sheet.save(path)


# ---------------------------------------------------------------- 主程式
def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    cid = sys.argv[1]
    only = set(sys.argv[2:])
    raw = os.path.join(ROOT, 'art_raw', cid)
    out_dir = os.path.join(ROOT, 'assets', 'img', 'char', cid)
    os.makedirs(out_dir, exist_ok=True)
    cfg_path = os.path.join(raw, 'config.json')
    cfg = json.load(open(cfg_path, encoding='utf-8')) if os.path.exists(cfg_path) else {}

    outputs = []
    for name in sorted(os.listdir(raw)):
        kind, ext = os.path.splitext(name)
        if kind.startswith(cid + '_'):
            kind = kind[len(cid) + 1:]
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp') or kind in SKIP or kind.startswith('_'):
            continue
        if only and kind not in only:
            continue
        im, lost = process(os.path.join(raw, name), kind, cfg)
        fade = cfg.get('files', {}).get(kind, {}).get('fade_right', 0)
        if fade:   # 光束等特效超出畫布右邊時，最右邊這段逐漸透明（用棋盤點陣，維持像素感），不會切成一直線
            W = im.shape[1]; n = int(W * fade)
            yy, xx = np.mgrid[0:im.shape[0], 0:n]
            keep = (xx + 0.5) / n < 1 - np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])[yy % 4, xx % 4] / 16
            im[:, W - n:, 3] = np.where(keep, im[:, W - n:, 3], 0)
        Image.fromarray(im).save(os.path.join(out_dir, kind + '.png'))
        warn = f'  ⚠ {lost:.1%} 的內容超出畫布被切掉' if lost > 0.005 else ''
        print(f'{name} → assets/img/char/{cid}/{kind}.png ({im.shape[1]}×{im.shape[0]}, {len(np.unique(im[im[...,3]>0][:, :3], axis=0))} 色){warn}')
        outputs.append((kind, im))
        if kind == 'portrait':
            av = make_avatar(im)
            Image.fromarray(av).save(os.path.join(out_dir, 'avatar.png'))
            print(f'  └ 頭像 → assets/img/char/{cid}/avatar.png (48×48)')
            outputs.append(('avatar', av))
    if outputs:
        preview(outputs, os.path.join(raw, '_preview.png'))
        print(f'預覽：art_raw/{cid}/_preview.png')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
