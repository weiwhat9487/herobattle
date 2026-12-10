"""平衡測試：每個角色自動跑 N 場完整遊戲（8 個座位都用 NPC 邏輯），輸出名次統計。
用法：python3 tools/simulate.py 100（需要 playwright 與 Chrome）"""
import asyncio, json, time, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 100
HARNESS = r'''
renderSettle = () => {}; renderAll = () => {}; toast = () => {};
window.simGame = function(charId){
  G = newGame(charId); G.players[0].isHuman = false; RT = { phase: null };
  while (true){
    const tier = CONFIG.pickRounds[G.round];
    if (tier){ const pool = TREASURES.filter(t => t.tiers[tier] && !t.disabled); for (const p of G.players) if (p.alive) acquireTreasure(p, pick(pool).id, tier); }
    for (const p of G.players) if (p.alive) roundStartTreasures(p);
    for (const p of G.players) if (p.alive) npcShop(p);
    RT.matches = makePairs().map(([a, b]) => ({ a, b, result: simulateInstant(a, b) }));
    startSettle();
    const alive = G.players.filter(p => p.alive);
    if (alive.length <= 1){ alive.forEach(p => { p.rank = 1; p.elimRound = G.round; }); break; }
    G.round++; if (G.round > 300) break;
  }
  const P = G.players[0];
  return { rank: P.rank, survived: P.elimRound, gameLen: G.round, level: charLevel(P) };
};
0;
'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.join(ROOT, 'index.html'))
        await pg.evaluate(HARNESS)
        chars = await pg.evaluate('CHARACTERS.map(c=>[c.id,c.name])')
        out={}
        t0=time.time()
        for cid,name in chars:
            res=[]
            while len(res)<N:
                k=min(10,N-len(res))
                res += await pg.evaluate(f'Array.from({{length:{k}}},()=>simGame("{cid}"))')
            out[name]=res
            print(name, 'done', round(time.time()-t0), 's', flush=True)
        json.dump(out, open(os.path.join(ROOT, 'tools', 'sim_results.json'),'w'), ensure_ascii=False)
        print('ERR', errs[:3]); await b.close()
asyncio.run(main())
