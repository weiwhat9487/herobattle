"""新手教學的遊戲截圖：python3 tools/capture_tutorial.py
自動開遊戲（1920×1080）、擺好畫面、截圖，裁出各區塊，並記錄每個標示框的位置。
輸出：
  assets/img/tutorial/*.jpg        截圖與裁切圖
  js/data/tutorial_shots.js         每張圖的標示框位置（百分比），教學頁面用來畫編號框
介面改版後重跑一次，教學圖就會跟著更新。需要 Playwright＋Chrome；會自己開一個本機伺服器。
"""
import asyncio, json, os, subprocess, sys, time
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'img', 'tutorial')
PORT = 8799
W, H = 1920, 1080

# 備戰畫面要量的區塊：名稱 → CSS 選擇器
ZONES = {
    'topbar': '#topbar', 'left': '#leftPanel', 'char': '#arena .fighter.left', 'shop': '#arena .prep-shop', 'opp': '#oppPanel',
    'lifebox': '#topbar .tb-box', 'streak': '#tStreak', 'timer': '#timer', 'round': '#topbar .tb-round',
    'gold': '#goldInfo', 'ctrl': '#topbar .ctrl',
    'skill': '#leftPanel .slot-group:nth-child(1)', 'treasure': '#leftPanel .slot-group:nth-child(2)', 'flow': '#leftPanel .slot-group:nth-child(3)',
    'bars': '#arena .fighter.left .bar2.hp', 'stats': '#arena .fighter.left .fstats', 'cards': '#shopCards',
    'random': '[data-act="random"]', 'cname': '#arena .fighter.left .cname', 'avatar': '#arena .fighter.left .avatar', 'lock': '[data-act="lock"]', 'refresh': '[data-act="refresh"]',
    'opplist': '#oppList', 'oppcur': '#oppList .opp.cur', 'opp1': '#oppList .opp:not(.cur)',
}

SETUP = """() => {
  const p = G.players[0];
  // 擺一個「中期」的樣子：兩個流派有點數、有一些金幣與連勝
  const byFlow = f => CARDS.filter(c => c.flows.length === 1 && c.flows[0] === f && c.rarity === 'common');
  const flows = Object.keys(FLOW);
  for (const c of byFlow(flows[0]).slice(0, 6)) p.cards[c.id] = 2;
  for (const c of byFlow(flows[1]).slice(0, 3)) p.cards[c.id] = 2;
  for (const c of byFlow(flows[2]).slice(0, 2)) p.cards[c.id] = 1;
  p.gold = 47; p.streak = 3; G.round = 5;
  renderAll();
  const t = document.getElementById('toast'); if (t) t.classList.add('hidden');
}"""


def rect(r, box):
    """把元素位置換成某張圖裡的百分比"""
    x, y, w, h = box
    return [round((r[0] - x) / w * 100, 2), round((r[1] - y) / h * 100, 2), round(r[2] / w * 100, 2), round(r[3] / h * 100, 2)]


async def capture():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': W, 'height': H})
        await pg.goto(f'http://localhost:{PORT}/index.html?v={int(time.time())}')
        await pg.wait_for_timeout(900)
        await pg.mouse.click(10, 10); await pg.wait_for_timeout(1100)            # 啟始畫面
        await pg.click('#diffMenu [data-diff="normal"]'); await pg.wait_for_timeout(400)
        await pg.click('#slotLever'); await pg.wait_for_timeout(300); await pg.mouse.click(300, 300); await pg.wait_for_timeout(300)   # 拉霸機：拉下後立刻停
        await pg.click('[data-reel="0"]'); await pg.wait_for_timeout(300)
        await pg.click('#btnStart'); await pg.wait_for_timeout(600)
        pick = pg.locator('#pickRow [data-pick]').first
        if await pick.count(): await pick.click(); await pg.wait_for_timeout(900)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(500)
        await pg.mouse.move(W - 5, H - 5); await pg.wait_for_timeout(200)
        rects = await pg.evaluate("""(Z) => { const o = {}; for (const [k, s] of Object.entries(Z)){ const e = document.querySelector(s); if (!e) continue;
            const r = e.getBoundingClientRect(); o[k] = [r.left, r.top, r.width, r.height]; } return o; }""", ZONES)
        os.makedirs(OUT, exist_ok=True)
        await pg.screenshot(path='/tmp/_tut_prep.png')
        await b.close()
    return rects


def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1)
        R = asyncio.run(capture())
    finally:
        srv.terminate()
    full = Image.open('/tmp/_tut_prep.png').convert('RGB')
    shots = {}

    def save(name, img, marks):
        img.save(os.path.join(OUT, name + '.jpg'), quality=88)
        shots[name] = {'img': 'tutorial/' + name, 'w': img.width, 'h': img.height, 'marks': marks}

    def pad(r, m=6):
        return [r[0] - m, r[1] - m, r[2] + 2 * m, r[3] + 2 * m]

    # 1) 全畫面：5 大區
    box = (0, 0, W, H)
    save('prep', full, {k: rect(pad(R[k], 2), box) for k in ('topbar', 'left', 'char', 'shop', 'opp') if k in R})

    # 2) 上方列：左半（生命／傷害值、連勝、倒數）與右半（回合、金幣、按鈕）上下疊成一張
    tb = R['topbar']
    a = (R['lifebox'][0] - 12, tb[1], R['timer'][0] + R['timer'][2] + 12 - (R['lifebox'][0] - 12), tb[3])
    bx = (R['round'][0] - 30, tb[1], R['ctrl'][0] + R['ctrl'][2] + 12 - (R['round'][0] - 30), tb[3])
    cw = int(max(a[2], bx[2])); ch = int(a[3] + bx[3] + 10)
    img = Image.new('RGB', (cw, ch), (24, 20, 16))
    img.paste(full.crop((int(a[0]), int(a[1]), int(a[0] + a[2]), int(a[1] + a[3]))), (0, 0))
    img.paste(full.crop((int(bx[0]), int(bx[1]), int(bx[0] + bx[2]), int(bx[1] + bx[3]))), (0, int(a[3]) + 10))
    def moved(k, src, dy):
        r = R[k]; return [r[0] - src[0], r[1] - src[1] + dy, r[2], r[3]]
    marks = {k: rect(pad(moved(k, a, 0), 3), (0, 0, cw, ch)) for k in ('lifebox', 'streak', 'timer') if k in R}
    marks.update({k: rect(pad(moved(k, bx, a[3] + 10), 3), (0, 0, cw, ch)) for k in ('round', 'gold', 'ctrl') if k in R})
    save('prep_top', img, marks)

    # 3) 左側欄
    lb = pad(R['left'], 4)
    save('prep_left', full.crop(tuple(int(v) for v in (lb[0], lb[1], lb[0] + lb[2], lb[1] + lb[3]))),
         {k: rect(pad(R[k], 2), lb) for k in ('skill', 'treasure', 'flow') if k in R})

    # 4) 中間：角色＋商店
    parts = [R[k] for k in ('cname', 'avatar', 'bars', 'stats', 'cards', 'random', 'lock', 'refresh') if k in R]
    x0 = min(r[0] for r in parts) - 30; y0 = min(r[1] for r in parts) - 30
    x1 = max(r[0] + r[2] for r in parts) + 30; y1 = max(r[1] + r[3] for r in parts) + 30
    ar = [x0, y0, x1 - x0, y1 - y0]
    save('prep_mid', full.crop(tuple(int(v) for v in (ar[0], ar[1], ar[0] + ar[2], ar[1] + ar[3]))),
         {k: rect(pad(R[k], 4), ar) for k in ('bars', 'stats', 'cards', 'random', 'lock', 'refresh') if k in R})

    # 5) 對手欄
    ob = pad(R['opplist'], 10)
    save('prep_opp', full.crop(tuple(int(v) for v in (ob[0], ob[1], ob[0] + ob[2], ob[1] + ob[3]))),
         {k: rect(pad(R[k], 2), ob) for k in ('oppcur', 'opp1') if k in R})

    js = '// 新手教學截圖的標示框位置（百分比：左、上、寬、高）。由 tools/capture_tutorial.py 產生，不要手改\n'
    js += 'const TUT_SHOTS = ' + json.dumps(shots, ensure_ascii=False, indent=1) + ';\n'
    open(os.path.join(ROOT, 'js', 'data', 'tutorial_shots.js'), 'w', encoding='utf-8').write(js)
    for k, v in shots.items():
        print(f"{k}.jpg  {v['w']}×{v['h']}  標示 {len(v['marks'])} 個")
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build_manifest.py')], check=True)


if __name__ == '__main__':
    main()
