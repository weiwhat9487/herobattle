"""血條、魔力條外框：art_raw/bar/bars.* → assets/img/ui/bar_hp.png、bar_mp.png ＋ css/bars.css

原圖上下兩條：上面血條、下面魔力條。每條去背、縮成像素格，找出中間「凹槽」的範圍，
產生 CSS border-image（九宮格）：左右兩端不變形、中段可以任意拉長；凹槽裡的紅色／藍色填滿、
每 500 血的分格線和數字由遊戲程式畫。顯示時放大 2 倍。

用法：python3 tools/process_bars.py
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from process_sprite import ROOT, remove_background, quantize, downsample, to_rgba

# 每條縮成幾格高（顯示時 ×2）
HEIGHT = {'hp': 15, 'mp': 11}
SCALE = 2


def main():
    raw = os.path.join(ROOT, 'art_raw', 'bar')
    f = [x for x in os.listdir(raw) if x.startswith('bars') and x.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))][0]
    rgb = np.array(Image.open(os.path.join(raw, f)).convert('RGB'))
    alpha = remove_background(rgb)
    lab, n = ndimage.label(ndimage.binary_dilation(alpha, iterations=6))
    sizes = ndimage.sum(alpha, lab, range(1, n + 1))
    big = sorted(range(1, n + 1), key=lambda i: -sizes[i - 1])[:2]
    big.sort(key=lambda i: ndimage.center_of_mass(alpha, lab, i)[0])      # 上：血條、下：魔力條
    css = ['/* 自動產生：python3 tools/process_bars.py（血條、魔力條外框，九宮格） */']
    for kind, li in zip(('hp', 'mp'), big):
        m = (lab == li) & alpha
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        h = HEIGHT[kind]
        w = round((x1 - x0) * h / (y1 - y0))
        sub_rgb, sub_a = rgb[y0:y1, x0:x1], m[y0:y1, x0:x1]
        idx, pal = quantize(sub_rgb, sub_a, 20)
        out = to_rgba(downsample(idx, pal, w, h), pal)
        # 凹槽：從正中央往上下、左右逐格掃描，顏色跟中央差不多的連續範圍就是凹槽
        cy, cx = h // 2, w // 2
        c = out[cy, cx, :3].astype(int)
        near = lambda y, x: out[y, x, 3] > 0 and np.abs(out[y, x, :3].astype(int) - c).sum() < 36
        t = cy
        while t - 1 >= 0 and near(t - 1, cx): t -= 1
        b = cy
        while b + 1 < h and near(b + 1, cx): b += 1
        l = cx
        while l - 1 >= 0 and near(cy, l - 1): l -= 1
        r = cx
        while r + 1 < w and near(cy, r + 1): r += 1
        top, bottom, left, right = t, h - b - 1, l, w - r - 1
        ch = np.zeros((h, w), bool); ch[t:b + 1, l:r + 1] = True
        out[ch] = [0, 0, 0, 0]                      # 凹槽挖空：底色和填滿由 CSS 畫
        path = os.path.join(ROOT, 'assets', 'img', 'ui', f'bar_{kind}.png')
        Image.fromarray(out).save(path)
        print(f'{kind}: {w}×{h} 格，凹槽邊界 上{top} 右{right} 下{bottom} 左{left} → assets/img/ui/bar_{kind}.png')
        S = SCALE
        css.append(f"""#arena .fighter .bar2.{kind}.framed {{ border-style: solid; border-width: {top * S}px {right * S}px {bottom * S}px {left * S}px;
  border-image: url('../assets/img/ui/bar_{kind}.png') {top} {right} {bottom} {left} fill / {top * S}px {right * S}px {bottom * S}px {left * S}px stretch;
  height: {h * S}px; border-radius: 0; box-shadow: none; background-clip: content-box; image-rendering: pixelated; overflow: visible; }}
#arena .fighter .bar2.{kind}.framed i, #arena .fighter .bar2.{kind}.framed .grid {{ position: absolute; left: 0; top: 0; bottom: 0; }}
#arena .fighter .bar2.{kind}.framed .grid {{ right: 0; }}""")
        css.append(f"#arena .fighter .bar2.{kind}.framed span {{ line-height: {(h - top - bottom) * S}px; }}")
    open(os.path.join(ROOT, 'css', 'bars.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
    print('→ css/bars.css')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
