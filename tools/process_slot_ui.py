"""拉霸機、設定卷軸、結算錦旗等介面圖：python3 tools/process_slot_ui.py
art_raw/ui/ 的原圖 → assets/img/ui/，並產生 css/slot_ui.css（窗格位置、九宮格切線）。

- slot_machine：機台。窗格裡的洋紅色去背後變透明；量出 3 個窗格與 3 塊金牌的位置（百分比）
- slot_lever：左右兩支（拉起／拉下）→ slot_lever_up.png、slot_lever_down.png（同畫布，底座對齊）
- slot_reroll：上下兩顆（可按／不能按）→ 把刷新圖示移到正中間 → slot_reroll.png、slot_reroll_off.png
- scroll_paper：牛皮紙卷軸（九宮格：上下木軸不拉伸）
- ui_slider：軌道＋把手 → ui_slider_track.png、ui_slider_knob.png
- ui_check：未勾／已勾 → ui_check_off.png、ui_check_on.png
- result_banner：錦旗
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, quantize, downsample, to_rgba

RAW = os.path.join(ROOT, 'art_raw', 'ui')
HIRES_MACHINE = -1     # 拉霸機清晰版：-1＝原圖解析度（高解析度螢幕也清楚）；正數＝縮成幾像素寬；0＝像素格版
NAME_GAP, NAME_H = 5.2, 5.6   # 名牌：窗格上緣往上多少（機台高度 %）、名牌高度
OUT = os.path.join(ROOT, 'assets', 'img', 'ui')
CSS = []


def load(name):
    f = [x for x in os.listdir(RAW) if x.split('.')[0] == name][0]
    rgb = np.array(Image.open(os.path.join(RAW, f)).convert('RGB'))
    a = remove_background(rgb)
    a = ndimage.binary_opening(a, iterations=1)
    return rgb, a


def groups(a, dil=8, min_frac=0.002):
    """把相鄰的色塊組成一組（一個物件），回傳每組的遮罩，依左→右、上→下排序"""
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=dil))
    out = []
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    for i, s in enumerate(sizes, 1):
        if s < sizes.max() * min_frac: continue
        m = (lab == i) & a
        ys, xs = np.where(m)
        out.append((ys.min(), xs.min(), m))
    return out


def pix(rgb, m, scale, colors=24, box=None):
    """把遮罩 m 的範圍（或指定 box）縮小 scale 倍成像素圖"""
    if box is None:
        ys, xs = np.where(m); box = (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)
    y0, y1, x0, x1 = box
    H, W = max(1, round((y1 - y0) / scale)), max(1, round((x1 - x0) / scale))
    idx, pal = quantize(rgb[y0:y1, x0:x1], m[y0:y1, x0:x1], colors)
    return to_rgba(downsample(idx, pal, W, H), pal)


def save(im, name):
    Image.fromarray(im).save(os.path.join(OUT, name + '.png'))
    print(f'{name}.png  {im.shape[1]}×{im.shape[0]}')


def slot_machine():
    rgb, a = load('slot_machine')
    a = ndimage.binary_fill_holes(a) & a          # 窗格是洞，保持透明
    ys, xs = np.where(a); w = xs.max() - xs.min() + 1
    if HIRES_MACHINE:
        # 清晰版：不轉像素格，直接去背後縮成 HIRES_MACHINE 像素寬（顯示時平滑縮放）
        ys2, xs2 = np.where(a)
        y0, y1, x0, x1 = ys2.min(), ys2.max() + 1, xs2.min(), xs2.max() + 1
        al = ndimage.binary_erosion(a, iterations=2)          # 往內縮 2 像素，去掉洋紅色的邊
        rgba = np.dstack([rgb, (al * 255).astype(np.uint8)])[y0:y1, x0:x1]
        # 透明像素的顏色換成旁邊不透明像素的顏色，縮小時邊緣才不會透出洋紅
        idx = ndimage.distance_transform_edt(~al[y0:y1, x0:x1], return_distances=False, return_indices=True)
        rgba[..., :3] = rgba[..., :3][idx[0], idx[1]]
        img = Image.fromarray(rgba)
        if HIRES_MACHINE > 0:
            sc = HIRES_MACHINE / (x1 - x0)
            img = img.resize((HIRES_MACHINE, round((y1 - y0) * sc)), Image.LANCZOS)
        im = np.array(img)
        im[..., 3] = np.where(im[..., 3] > 128, 255, 0)
    else:
        im = pix(rgb, a, w / 240, 32)   # 像素格版：240 格
    if HIRES_MACHINE:
        old = os.path.join(OUT, 'slot_machine.png')
        if os.path.exists(old): os.remove(old)
        Image.fromarray(im).save(os.path.join(OUT, 'slot_machine.webp'), lossless=True, method=6)
        print(f'slot_machine.webp  {im.shape[1]}×{im.shape[0]}  {os.path.getsize(os.path.join(OUT, "slot_machine.webp")) // 1024} KB')
    else:
        save(im, 'slot_machine')
    al = im[..., 3] > 0
    holes = ndimage.binary_fill_holes(al) & ~al
    lab, n = ndimage.label(holes)
    objs = ndimage.find_objects(lab)
    wins = sorted([objs[i - 1] for i in range(1, n + 1) if (lab == i).sum() > (200 if not HIRES_MACHINE else 5000)], key=lambda s: s[1].start)
    H, W = al.shape
    rule = [f'.slot-machine.art {{ aspect-ratio: {W} / {H}; --ar: {W / H:.4f}; }}']
    for k, (sy, sx) in enumerate(wins[:3]):
        rule.append(f'.slot-machine.art .slot-col:nth-child({k + 1}) .slot-window {{ left: {sx.start / W * 100:.2f}%; top: {sy.start / H * 100:.2f}%; '
                    f'width: {(sx.stop - sx.start) / W * 100:.2f}%; height: {(sy.stop - sy.start) / H * 100:.2f}%; }}')
        # 窗格下方的金牌：窗格底下往下找第一段金黃色
        r, g, b = im[..., 0].astype(int), im[..., 1].astype(int), im[..., 2].astype(int)
        gold = (r > 150) & (g > 100) & (b < 120) & (r - b > 60) & al
        cx0, cx1 = sx.start + 2, sx.stop - 2
        cc = (sx.start + sx.stop) // 2
        K = W / 240                                   # 以 240 格寬為基準的比例（清晰版會大很多）
        band = gold[:, cc - int(6 * K):cc + int(6 * K)].mean(1)
        runs, y = [], sy.stop + int(2 * K)
        while y < H:                                  # 找窗格下方「金色連續列」的區段：第 1 段是金框，第 2 段是金牌
            if band[y] > 0.4:
                y0r = y
                while y < H and band[y] > 0.4: y += 1
                runs.append((y0r, y - 1))
            y += 1
        runs = [r for r in runs if r[1] - r[0] >= 3 * K]      # 金牌至少 4 列高（金框在中間那幾欄不是金色，會被濾掉）
        rows = list(range(runs[0][0], runs[0][1] + 1)) if runs else []
        cx0, cx1 = cc - int(30 * K), cc + int(30 * K)
        if rows:
            y0 = rows[0]; y1 = y0
            while y1 + 1 < H and gold[y1 + 1, cx0:cx1].mean() > 0.3: y1 += 1
            cols = np.where(gold[y0:y1 + 1].any(0))[0]
            cols = cols[(cols > sx.start - 10) & (cols < sx.stop + 10)]
            rule.append(f'.slot-machine.art .slot-col:nth-child({k + 1}) .slot-plate {{ left: {cols.min() / W * 100:.2f}%; top: {y0 / H * 100:.2f}%; '
                        f'width: {(cols.max() + 1 - cols.min()) / W * 100:.2f}%; height: {(y1 + 1 - y0) / H * 100:.2f}%; }}')
    plates = [r for r in rule if 'slot-plate' in r]
    import re
    p0 = [float(v) for v in re.findall(r'([\d.]+)%', plates[0])] if plates else None
    w0 = wins[0]
    rule = [r for r in rule if 'slot-plate' not in r]
    for k, (sy, sx) in enumerate(wins[:3]):
        wl, wt, ww = sx.start / W * 100, sy.start / H * 100, (sx.stop - sx.start) / W * 100
        # 名牌：窗格上方（窗格金框與上方招牌之間）
        if k == 0:   # 捲軸一格的高度＝窗格高度（以機台寬度的 cqw 表示）、角色圖大小
            rule.append(f'.slot-machine.art {{ --tile-h: {(sy.stop - sy.start) / W * 100:.2f}cqw; --win-w: {ww:.2f}cqw; }}')
        rule.append(f'.slot-machine.art .slot-col:nth-child({k + 1}) .slot-name {{ left: {wl - 1:.2f}%; width: {ww + 2:.2f}%; top: {wt - NAME_GAP:.2f}%; height: {NAME_H}%; }}')
        # 重選：原本窗格下方金牌的位置（寬度＝金牌寬）
        if p0:
            dx = (sx.start - w0[1].start) / W * 100
            rule.append(f'.slot-machine.art .slot-col:nth-child({k + 1}) .slot-reroll {{ left: {wl + ww / 2:.2f}%; width: {p0[2]:.2f}%; top: {p0[1]:.2f}%; height: {max(p0[3], 3.6):.2f}%; }}')
    CSS.extend(rule)
    print('  窗格', len(wins))


def slot_lever():
    rgb, a = load('slot_lever')
    gs = sorted(groups(a), key=lambda g: g[1])
    # 左右兩群
    mid = a.shape[1] // 2
    left = np.zeros_like(a); right = np.zeros_like(a)
    for y, x, m in gs:
        (left if np.where(m)[1].mean() < mid else right)[...] |= m
    # 兩張用同一個比例、底座（金屬盒）左上角對齊：直接用同大小的框
    boxes = []
    for m in (left, right):
        ys, xs = np.where(m); boxes.append((ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))
    # 底座＝最左邊的金屬盒，用它的位置對齊
    def mount(m):
        ys, xs = np.where(m); x0 = xs.min()
        col = m[:, x0:x0 + 40].any(1); yy = np.where(col)[0]
        return yy.min(), x0
    (my0, mx0), (my1, mx1) = mount(left), mount(right)
    dy, dx = my1 - my0, mx1 - mx0
    top = min(boxes[0][0], boxes[1][0] - dy); bot = max(boxes[0][1], boxes[1][1] - dy)
    lft = min(boxes[0][2], boxes[1][2] - dx); rgt = max(boxes[0][3], boxes[1][3] - dx)
    scale = (bot - top) / 96
    up = pix(rgb, left, scale, 20, (top, bot, lft, rgt))
    dn = pix(rgb, right, scale, 20, (top + dy, bot + dy, lft + dx, rgt + dx))
    save(up, 'slot_lever_up'); save(dn, 'slot_lever_down')


def slot_reroll():
    rgb, a = load('slot_reroll')
    gs = sorted(groups(a), key=lambda g: g[0])[:2]
    for (y, x, m), name in zip(gs, ('slot_reroll', 'slot_reroll_off')):
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = rgb[y0:y1, x0:x1].copy(); sm = m[y0:y1, x0:x1]
        h, w = sm.shape
        # 按鈕底色＝內部中位數；圖示＝左半邊跟底色差很多的
        inner = sub[int(h * .3):int(h * .7), int(w * .55):int(w * .9)].reshape(-1, 3)
        base = np.median(inner, 0)
        diff = np.abs(sub.astype(int) - base).sum(-1) > 90
        ico = np.zeros_like(sm); ico[int(h * .12):int(h * .88), int(w * .04):int(w * .45)] = True
        ico &= diff
        ico = ndimage.binary_closing(ico, iterations=3)
        iy, ix = np.where(ico)
        by0, by1, bx0, bx1 = iy.min() - 4, iy.max() + 5, ix.min() - 4, ix.max() + 5
        patch = sub[by0:by1, bx0:bx1].copy(); pm = ico[by0:by1, bx0:bx1]
        # 抹掉原圖示：用同一列右邊的底色補
        fill = sub[by0:by1, int(w * .6):int(w * .6) + (bx1 - bx0)]
        sub[by0:by1, bx0:bx1] = np.where(ndimage.binary_dilation(pm, iterations=3)[..., None], fill, sub[by0:by1, bx0:bx1])
        # 貼到正中間
        cy, cx = (by0 + by1) // 2, w // 2
        ty0, tx0 = cy - (by1 - by0) // 2, cx - (bx1 - bx0) // 2
        reg = sub[ty0:ty0 + patch.shape[0], tx0:tx0 + patch.shape[1]]
        reg[pm] = patch[pm]
        full = rgb.copy(); full[y0:y1, x0:x1] = sub
        im = pix(full, m, (x1 - x0) / 100, 20)
        save(im, name)
        if name == 'slot_reroll':
            g = im.copy(); lum = (im[..., :3] @ [0.3, 0.59, 0.11]) * 0.62 + 18
            g[..., 0] = g[..., 1] = lum; g[..., 2] = np.clip(lum * 1.08, 0, 255)
            save(g, 'slot_reroll_off')
            break


def scroll_paper():
    rgb, a = load('scroll_paper')
    ys, xs = np.where(a)
    im = pix(rgb, a, (xs.max() - xs.min() + 1) / 150, 28)
    save(im, 'scroll_paper')
    al = im[..., 3] > 0; H, W = al.shape
    # 上下木軸：每一列的寬度比紙張中段寬（木軸兩端有金蓋凸出來）
    widths = al.sum(1); paper = np.median(widths[H // 3: 2 * H // 3])
    top = next(y for y in range(H // 2, 0, -1) if widths[y] > paper + 4) + 3
    bot = next(y for y in range(H // 2, H) if widths[y] > paper + 4) - 3
    side = int((W - paper) / 2) + 6
    t, b = top, H - bot
    S = 4
    CSS.append(f""".scroll-paper {{ border-style: solid; border-width: {t * S}px {side * S}px {b * S}px {side * S}px;
  border-image: url('../assets/img/ui/scroll_paper.png') {t} {side} {b} {side} fill / {t * S}px {side * S}px {b * S}px {side * S}px stretch;
  background: none; border-radius: 0; image-rendering: pixelated; box-shadow: none; }}""")
    print(f'  卷軸切線 上 {t} 下 {b} 左右 {side}')


def ui_slider():
    rgb, a = load('ui_slider')
    gs = sorted(groups(a), key=lambda g: g[0])
    (_, _, track), (_, _, knob) = gs[0], gs[-1]
    ys, xs = np.where(track)
    tr = pix(rgb, track, (ys.max() - ys.min() + 1) / 12, 16)
    ys, xs = np.where(knob)
    kn = pix(rgb, knob, (ys.max() - ys.min() + 1) / 16, 12)
    save(tr, 'ui_slider_track'); save(kn, 'ui_slider_knob')
    h, w = tr.shape[:2]
    CSS.append(f"/* 滑桿軌道 {w}×{h}，左右兩端各 {h} 格不拉伸 */")


def ui_check():
    rgb, a = load('ui_check')
    gs = sorted(groups(a), key=lambda g: g[1])[:2]
    for (y, x, m), name in zip(gs, ('ui_check_off', 'ui_check_on')):
        ys, xs = np.where(m)
        save(pix(rgb, m, (ys.max() - ys.min() + 1) / 16, 16), name)


def result_banner():
    rgb, a = load('result_banner')
    ys, xs = np.where(a)
    save(pix(rgb, a, (xs.max() - xs.min() + 1) / 128, 28), 'result_banner')


def main():
    for f in (slot_machine, slot_lever, slot_reroll, scroll_paper, ui_slider, ui_check, result_banner):
        name = f.__name__
        if not any(x.split('.')[0] == name for x in os.listdir(RAW)): continue
        f()
    open(os.path.join(ROOT, 'css', 'slot_ui.css'), 'w', encoding='utf-8').write(
        '/* 自動產生：python3 tools/process_slot_ui.py（拉霸機窗格位置、卷軸九宮格） */\n' + '\n'.join(CSS) + '\n')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
