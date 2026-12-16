"""index.html 裡的 css、js 加上版本號（?v=檔案內容的雜湊），檔案有改，瀏覽器就會重新下載，不會用到舊的快取。
用法：python3 tools/stamp_version.py（build_manifest.py 也會自動執行；每次推上 GitHub 前跑一次）
"""
import hashlib, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(ROOT, 'index.html')
html = open(p, encoding='utf-8').read()

def stamp(m):
    attr, path = m.group(1), m.group(2)
    f = os.path.join(ROOT, path)
    if not os.path.exists(f):
        return m.group(0)
    h = hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]
    return f'{attr}="{path}?v={h}"'

new = re.sub(r'(href|src)="((?:css|js)/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"', stamp, html)
if new != html:
    open(p, 'w', encoding='utf-8').write(new)
print('index.html 版本號已更新')
