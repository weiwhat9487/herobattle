"""掃描 assets/ 資料夾，產生 js/data/manifest.js（遊戲用來知道有哪些圖片和音效）。
用法：在專案根目錄執行  python3 tools/build_manifest.py
"""
import os, json, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.svg', '.mp3', '.ogg', '.wav', '.m4a'}
files = []
for base, _, names in os.walk(os.path.join(ROOT, 'assets')):
    for n in names:
        if os.path.splitext(n)[1].lower() in EXT:
            files.append(os.path.relpath(os.path.join(base, n), os.path.join(ROOT, 'assets')).replace(os.sep, '/'))
files.sort()
with open(os.path.join(ROOT, 'js', 'data', 'manifest.js'), 'w', encoding='utf-8') as f:
    f.write('// 自動產生，請勿手動修改：python3 tools/build_manifest.py\n')
    f.write('window.ASSET_MANIFEST = ' + json.dumps(files, ensure_ascii=False, indent=1) + ';\n')
    # 每個素材的版本號（內容雜湊）：同檔名換了新圖，瀏覽器也會重新下載
    ver = {x: hashlib.md5(open(os.path.join(ROOT, 'assets', x), 'rb').read()).hexdigest()[:6] for x in files}
    f.write('window.ASSET_VER = ' + json.dumps(ver, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(f'manifest: {len(files)} 個素材')
os.system(f'python3 "{os.path.join(ROOT, "tools", "stamp_version.py")}"')
