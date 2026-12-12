"""背景圖後製：art_raw/bg/ 的原圖 → 縮成真正的像素格 → assets/img/bg/

用法（在專案根目錄）：python3 tools/process_bg.py [檔名（不含副檔名）...]
不給檔名就處理全部。
  lobby          → 大廳背景（640×360，16:9，畫面放大時保持像素感）
  arena_01、02…  → 對戰場地背景，整備與戰鬥共用（512×512 正方形）；每局隨機選一張
  其他名稱        → 寬 640，維持原比例
處理完更新 manifest。
"""
import os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art_raw', 'bg')
OUT = os.path.join(ROOT, 'assets', 'img', 'bg')


def fit(im, w, h):
    """裁成目標比例（置中）再縮小；BOX 縮小會平均每一格，像素圖比較乾淨"""
    W, H = im.size
    r = w / h
    if W / H > r:
        nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
    elif W / H < r:
        nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    return im.resize((w, h), Image.BOX)


def main():
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[1:])
    for f in sorted(os.listdir(RAW)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp') or name.startswith('_') or (only and name not in only):
            continue
        im = Image.open(os.path.join(RAW, f)).convert('RGB')
        if name == 'lobby':
            out = fit(im, 640, 360)
        elif name.startswith('arena_'):
            out = fit(im, 512, 512)
        else:
            out = im.resize((640, round(640 * im.size[1] / im.size[0])), Image.BOX)
        out = out.quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
        out.save(os.path.join(OUT, name + '.png'))
        print(f'{f} → assets/img/bg/{name}.png（{out.size[0]}×{out.size[1]}）')
    os.system(f'cd "{ROOT}" && python3 tools/build_manifest.py')


if __name__ == '__main__':
    main()
