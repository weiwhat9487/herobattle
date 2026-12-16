"""平衡與 NPC 等級測試（需要 playwright 與 Chrome）。
用法：
  python3 tools/simulate.py chars 100     每個角色跑 100 場（座位 0 用指定等級 AI，預設中階）
  python3 tools/simulate.py tiers 300     4 位高階＋4 位初階混戰，以及 3 種等級混戰，比較名次
  python3 tools/simulate.py diff 200      各難度下，座位 0 由中階 AI 代打的平均名次
  python3 tools/simulate.py force 200 vip  8 位高階，座位 0 三個階段的寶物固定選指定寶物（和一般高階比較）
  python3 tools/simulate.py forcechars 200 vip  同上，但座位 0 依序用每個角色各跑 N 局（寶物 ID 填 none＝一般選法、random＝隨機選；最後加 rec＝主流派固定為推薦流派）
"""
import json, asyncio, json, sys, os, statistics as st
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODE = sys.argv[1] if len(sys.argv) > 1 else 'tiers'
N = int(sys.argv[2]) if len(sys.argv) > 2 else 100
HARNESS = r'''
renderSettle = () => {}; renderAll = () => {}; toast = () => {};
// tiers: 8 個座位的 AI 等級；chars: 8 個角色（null＝依規則分配）
window.FORCE_T = null;   // 座位 0 固定選的寶物 ID；'random'＝從該階段寶物池平均隨機
window.FORCE_REC = false; // 座位 0 的主流派一定是角色推薦流派之一
const _decideFlows = decideFlows;
decideFlows = function(p){
  _decideFlows(p);
  if (!FORCE_REC || p !== G.players[0] || !p.ai) return;
  const sug = charFlows(p), ai = p.ai;
  if (!sug.includes(ai.main)){
    const best = sug.slice().sort((a, b) => flowPoints(p, b) - flowPoints(p, a))[0];
    if (ai.sub === best) ai.sub = ai.main;
    ai.main = best;
  }
};
// 座位 0 有猴子魔法時：每回合整備一開始就用（AI 本身不會用主動寶物）
const _npcTurn = npcTurn;
npcTurn = function(p){
  if (p === G.players[0] && FORCE_T){
    const i = p.treasures.findIndex(t => t.id === 'monkey' && t.uses < tInfo(t).max);
    if (i >= 0){ RT.phase = 'prep'; RT.timeLeft = 99; RT.shopBusy = 0; useTreasure(p, i); p.shopSpecial = true; RT.phase = null; }
  }
  _npcTurn(p);
};
// 記錄座位 0 每場戰鬥的實際秒數（加速回合以 2 倍速計）
simulateInstant = function(pa, pb){
  const b = createBattle(pa, pb);
  while (!b.done) stepBattle(b, SIM_DT);
  if (G && (pa === G.players[0] || pb === G.players[0])){
    const t = b.t; (G._bt = G._bt || []).push(t <= CONFIG.battleTime ? t : CONFIG.battleTime + (t - CONFIG.battleTime) / CONFIG.otScale);
  }
  return b.result;
};
window.simGame = function(tiers, chars, difficulty){
  if (difficulty){ G = newGame(pick(difficulty === 'beginner' ? beginnerChars() : CHARACTERS.map(c => c.id)), difficulty); G.players[0].ai = newAI(tiers[0]); G.players[0].gold = CONFIG.startGold; }
  else {
    const c0 = (chars && chars[0]) || pick(CHARACTERS).id;
    G = newGame(c0, 'normal');
    G.players.forEach((p, i) => { p.ai = newAI(tiers[i]); p.gold = CONFIG.startGold + (tiers[i] === 'high' ? NPC_PARAMS.highStartGold : 0); if (chars && chars[i]) p.charId = chars[i]; });
  }
  G.players[0].isHuman = false; RT = { phase: null };
  while (true){
    const tier = CONFIG.pickRounds[G.round];
    if (tier){ const pool = treasurePool(tier); for (const p of G.players) if (p.alive) { acquireTreasure(p, (FORCE_T === 'random' && p === G.players[0]) ? pick(pool).id : (FORCE_T && FORCE_T !== 'random' && p === G.players[0] && TREASURE[FORCE_T].tiers[tier]) ? FORCE_T : npcPickTreasure(p, pool, tier), tier); npcPickBonus(p); } }
    for (const p of G.players) if (p.alive) roundStartTreasures(p);
    for (const p of G.players) if (p.alive) npcTurn(p);
    RT.matches = makePairs().map(([a, b]) => ({ a, b, result: simulateInstant(a, b) }));
    startSettle();
    const alive = G.players.filter(p => p.alive);
    if (alive.length <= 1){ alive.forEach(p => { p.rank = 1; p.elimRound = G.round; }); break; }
    G.round++; if (G.round > 300) break;
  }
  return G.players.map(p => ({ tier: p.ai.tier, persona: p.ai.persona, char: CHAR[p.charId].name, rank: p.rank, survived: p.elimRound, level: charLevel(p), len: G.round, main: p.ai.main, rec: charFlows(p).includes(p.ai.main), treasures: p.treasures.map(t => t.id + t.tier), bt: (G._bt || []).reduce((s, x) => s + x, 0) / Math.max(1, (G._bt || []).length), nb: (G._bt || []).length }));
};
0;
'''
async def run(pg, expr, n):
    out = []
    while len(out) < n:
        k = min(10, n - len(out))
        out += await pg.evaluate(f'Array.from({{length:{k}}},()=>{expr})')
    return out
def summary(rows, key):
    groups = {}
    for r in rows: groups.setdefault(r[key], []).append(r)
    print(f"{'':<10}{'場次':>6}{'平均名次':>8}{'第1名%':>8}{'前3名%':>8}{'第7-8名%':>9}{'平均存活回合':>11}{'最終等級':>8}")
    for g, rs in sorted(groups.items(), key=lambda x: st.mean(r['rank'] for r in x[1])):
        n = len(rs)
        print(f"{str(g):<10}{n:>6}{st.mean(r['rank'] for r in rs):>8.2f}{sum(r['rank']==1 for r in rs)/n*100:>8.1f}{sum(r['rank']<=3 for r in rs)/n*100:>8.1f}{sum(r['rank']>=7 for r in rs)/n*100:>9.1f}{st.mean(r['survived'] for r in rs):>11.1f}{st.mean(r['level'] for r in rs):>8.1f}")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.join(ROOT, 'index.html'))
        await pg.evaluate(HARNESS)
        if MODE == 'tiers':
            rows = [r for g in await run(pg, 'simGame(["high","high","high","high","novice","novice","novice","novice"])', N) for r in g]
            print('【4 位高階＋4 位初階】'); summary(rows, 'tier')
            rows = [r for g in await run(pg, 'simGame(["high","high","high","mid","mid","novice","novice","novice"])', N) for r in g]
            print('\n【3 高階＋2 中階＋3 初階】'); summary(rows, 'tier')
            print('\n（中階、高階的個性）'); summary([r for r in rows if r['persona']], 'persona')
            rows = [r for g in await run(pg, 'simGame(["mid","mid","mid","mid","novice","novice","novice","novice"])', N) for r in g]
            print('\n【4 位中階＋4 位初階】'); summary(rows, 'tier')
            rows = [r for g in await run(pg, 'simGame(["high","high","high","high","mid","mid","mid","mid"])', N) for r in g]
            print('\n【4 位高階＋4 位中階】'); summary(rows, 'tier')
        elif MODE == 'force':
            tid = sys.argv[3] if len(sys.argv) > 3 else 'vip'
            all8 = '["high","high","high","high","high","high","high","high"]'
            await pg.evaluate(f'FORCE_T = "{tid}"')
            forced = [dict(g[0], k=f'固定{tid}') for g in await run(pg, f'simGame({all8})', N)]
            await pg.evaluate('FORCE_T = null')
            base = [dict(g[0], k='一般高階') for g in await run(pg, f'simGame({all8})', N)]
            summary(forced + base, 'k')
            print('座位 0 名次分布（固定）：', [sum(r['rank'] == k for r in forced) for k in range(1, 9)])
            print('座位 0 名次分布（一般）：', [sum(r['rank'] == k for r in base) for k in range(1, 9)])
        elif MODE == 'forcechars':
            tid = sys.argv[3] if len(sys.argv) > 3 else 'vip'
            await pg.evaluate('FORCE_T = null' if tid == 'none' else f'FORCE_T = "{tid}"')
            if 'rec' in sys.argv[4:]: await pg.evaluate('FORCE_REC = true')
            all8 = '["high","high","high","high","high","high","high","high"]'
            chars = await pg.evaluate('CHARACTERS.map(c=>c.id)')
            rows = []
            for c in chars:
                rows += [g[0] for g in await run(pg, f'simGame({all8},["{c}"])', N)]
            print(f'【8 位高階，座位 0 寶物：{tid}】')
            summary(rows, 'char')
            print('次數（第1名／前3名／第7-8名）：')
            for c in sorted({r['char'] for r in rows}):
                rs = [r for r in rows if r['char'] == c]
                print(f"  {c}: {sum(r['rank']==1 for r in rs)} / {sum(r['rank']<=3 for r in rs)} / {sum(r['rank']>=7 for r in rs)}　主流派為推薦流派 {sum(r['rec'] for r in rs)}/{len(rs)}")
            if 'rec' in sys.argv[4:] or tid == 'random':
                import collections
                tr = collections.defaultdict(list)
                for r in rows:
                    for t in r['treasures']: tr[t].append(r['rank'])
                print('寶物（持有者平均名次，取樣 ≥ 30 次）：')
                for t, rs in sorted(tr.items(), key=lambda x: st.mean(x[1])):
                    if len(rs) >= 30: print(f"  {t:<12}{len(rs):>5} 次  平均名次 {st.mean(rs):.2f}")
            json.dump(rows, open('/tmp/forcechars_rows.json', 'w'), ensure_ascii=False)
        elif MODE == 'beginner':
            # 入門模式（6 人）：座位 0 分別由初階／中階／高階 AI 代打
            allrows = []
            for t in ['novice', 'mid', 'high']:
                rows = [dict(g[0], k=f'玩家={t}') for g in await run(pg, f'simGame(["{t}"],null,"beginner")', N)]
                allrows += rows
                npc = [r for g in await run(pg, f'simGame(["{t}"],null,"beginner")', 1) for r in g[1:]]
            summary(allrows, 'k')
            lens = [r['len'] for r in allrows]
            print(f"整局回合數：平均 {st.mean(lens):.1f}、最短 {min(lens)}、最長 {max(lens)}")
            surv = [r['survived'] for r in allrows]; bt = [r['bt'] for r in allrows]
            print(f"玩家存活回合：平均 {st.mean(surv):.1f}；玩家每場戰鬥平均 {st.mean(bt):.1f} 秒")
            for settle in (15, 5):
                per = 30 + st.mean(bt) + settle
                total = st.mean(surv) * per + 3 * 15
                print(f"  估計玩家一局時間（整備 30 秒、結算 {settle} 秒、選寶物 3 次各 15 秒）：約 {total/60:.1f} 分鐘")
        elif MODE == 'diff':
            for d, name in [('easy', '簡單'), ('normal', '中等'), ('hard', '困難')]:
                rows = [g[0] for g in await run(pg, f'simGame(["mid"],null,"{d}")', N)]
                rows = [dict(r, d=name) for r in rows]
                summary(rows, 'd')
        elif MODE == 'chars':
            tier = sys.argv[3] if len(sys.argv) > 3 else 'mid'
            chars = await pg.evaluate('CHARACTERS.map(c=>c.id)')
            rows = []
            for c in chars:
                rows += [g[0] for g in await run(pg, f'simGame(["{tier}","mid","mid","mid","mid","mid","mid","mid"],["{c}"])', N)]
            summary(rows, 'char')
        print('ERR', errs[:3]); await b.close()
asyncio.run(main())
