/* =====================================================================
   NPC 人工智慧：初階／中階／高階，加上個性（中階、高階）
   規則來源：docs/設計文件.md「NPC」章節
   NPC 使用和玩家相同的規則：同樣的商店（含升級稀有卡商店、40 點保底）、共享卡池、價格
   ===================================================================== */
// 可調整的 NPC 參數
const NPC_PARAMS = { midReserve: 30, midAllInLife: 13, highReserve: 50, highAllInLife: 15, highAllInRound: 15, highRefresh: 1, highRefreshLv2: 1, highRefreshAllIn: 2, highStartGold: 12 };
const NPC_TIER_NAME = { novice: '初階', mid: '中階', high: '高階' };
const PERSONA_NAME = { eco: '經濟型', rush: '速攻型', steady: '穩健型' };
const DIFFICULTIES = {
  beginner: { name: '新手模式', tiers: ['mid', 'novice', 'novice', 'novice', 'novice'] },   // 玩家＋5 位 NPC（BEGINNER 設定）
  easy:   { name: '普通', tiers: ['mid', 'novice', 'novice', 'novice', 'novice', 'novice', 'novice'] },
  normal: { name: '中等', tiers: ['mid', 'mid', 'mid', 'mid', 'novice', 'novice', 'high'] },
  hard:   { name: '困難', tiers: ['high', 'high', 'high', 'mid', 'mid', 'mid', 'mid'] },
  custom: { name: '自訂', tiers: null },
};
// 高階 NPC 的角色搭配表：各角色最重視的流派（前者優先）
const CHAR_SYNERGY = {
  blade: ['atk', 'crit'], mage: ['skill', 'poison'], strong: ['life', 'heal'], panda: ['heal', 'life'], ninja: ['dodge', 'atk'],
  hammer: ['life', 'heal'], evil: ['dodge', 'crit'], tiger: ['atk', 'skill'], frank: ['poison', 'heal'], breaker: ['atk', 'dodge'],
};
// 高階選寶物用：模擬實測的寶物價值（4.5 − 持有者平均名次，越高越好；鍵＝寶物id＋階段）
// 重新測量：python3 tools/simulate.py treasures
const TREASURE_VALUE = {"amulet2": 1.11, "amulet3": 1.04, "potion3": 0.96, "gift1": 0.95, "bloodgem1": 0.93, "gift3": 0.9, "chainmail3": 0.86, "bloodgem2": 0.85, "gift2": 0.85, "deposit1": 0.81, "loser2": 0.77, "loser1": 0.71, "bundle2": 0.68, "shield3": 0.66, "farmer3": 0.61, "chest2": 0.6, "bloodgem3": 0.58, "deposit3": 0.55, "deposit2": 0.51, "chest1": 0.48, "chainmail2": 0.42, "bundle1": 0.4, "bounty1": 0.39, "bundle3": 0.38, "potion2": 0.38, "bonus3": 0.38, "sword1": 0.36, "shield2": 0.31, "sword2": 0.31, "farmer1": 0.23, "chest3": 0.22, "sword3": 0.21, "bonus2": 0.11, "farmer2": 0.09, "bounty3": 0.08, "bounty2": 0.02, "regular1": -0.06, "plate3": -0.1, "regular3": -0.14, "chainmail1": -0.15, "healgem2": -0.18, "coupon3": -0.18, "shelf3": -0.2, "vip3": -0.26, "coupon2": -0.26, "healgem3": -0.35, "coupon1": -0.38, "shelf1": -0.47, "vip1": -0.48, "shelf2": -0.49, "vip2": -0.52, "regular2": -0.58, "plate2": -0.65, "reaper1": -1.17};
// 中階不選的寶物（模擬中持有者平均名次明顯偏差）
// NPC 不選的寶物
const NPC_NEVER_T = ['blackcard', 'loyalty', 'monkey', 'dca'];
// 新寶物的價值（依 2026-12-13 模擬：三階段固定選該寶物 vs 一般高階的平均名次差估算）
Object.assign(TREASURE_VALUE, { dice1: 0.6, dice2: 0.6, dice3: 0.45, paradise2: 0.5, paradise3: 0.45, vampire1: 0.05, vampire2: 0.15, vampire3: 0.25, thief1: 0.15, thief2: 0.15, thief3: 0.1, bitter1: -0.2, bitter2: -0.2, bitter3: -0.25 });
const MID_AVOID_T = ['bitter', 'reaper', 'plate', 'regular', 'vip', 'shelf', 'coupon', 'healgem'];
const ECON_T = ['dice', 'thief', 'deposit', 'chest', 'vip', 'coupon', 'gift', 'farmer', 'sword', 'bundle', 'regular', 'bonus', 'loser', 'bounty'];
const DEF_T = ['potion', 'shield', 'chainmail', 'amulet', 'healgem'];

const charFlows = p => FLOWS.filter(f => CHAR[p.charId].flow.includes(f.name)).map(f => f.id);
function newAI(tier){ return { tier, persona: tier === 'novice' ? null : pick(['eco', 'rush', 'steady']), main: null, sub: null, fixed: false, allIn: 0 }; }
// 角色分配：每局（含玩家）只會是「全部不同」「1 組重複」「2 組重複」三種情況之一
// 入門模式：只從可選角色中分配，6 人不重複
function assignNpcCharacters(playerChar, n = 7, allowed = CHARACTERS.map(c => c.id)){
  const pairs = n === 7 ? pick([0, 1, 2]) : 0;
  const set = [playerChar, ...shuffle(allowed.filter(id => id !== playerChar)).slice(0, n - pairs)];
  const all = [...set, ...shuffle(set).slice(0, pairs)];
  all.splice(all.indexOf(playerChar), 1);
  return shuffle(all);
}

/* ---------- 選寶物 ---------- */
function npcPickTreasure(p, pool, tier){
  const ai = p.ai || newAI('mid');
  let opts = pool.filter(t => !NPC_NEVER_T.includes(t.id));      // NPC 不選的寶物
  if (ai.tier === 'mid'){                                        // 中階避開實測偏弱的寶物
    const f = opts.filter(t => !MID_AVOID_T.includes(t.id)); if (f.length) opts = f;
  }
  if (ai.tier === 'novice'){
    const safe = opts.filter(t => !['reaper', 'bloodgem'].includes(t.id) && !t.active);
    return pick(safe.length ? safe : opts).id;
  }
  const idx = p.treasures.length;                                // 第幾次選寶物（0 起算）
  const score = t => {
    const id = t.id; let s = 1 + rand() * 0.6;
    if (ECON_T.includes(id) && idx < 2 && p.life > 15) s += 3;   // 前兩次偏經濟型
    if (DEF_T.includes(id) && p.life <= 15) s += 4;              // 生命低偏防守、回復
    if (id === 'potion' && p.life <= 10) s += 2;
    if (DEF_T.includes(id) && ai.persona === 'steady') s += 2;   // 穩健型
    if (id === 'bloodgem' && p.life < 25) return -99;            // 鮮血寶石：生命 25 以上才選
    if (id === 'reaper'){
      if (ai.tier === 'mid' && p.life < 20) return -99;
      if (ai.tier === 'high' && !(ai.persona === 'rush' && p.life >= 28)) return -99;
    }
    if (ai.tier === 'high'){                                     // 依實測價值＋狀況
      s = 1 + rand() * 0.3 + (TREASURE_VALUE[id + tier] || 0) * 3;
      if (DEF_T.includes(id) && p.life <= 15) s += 2;
      if (DEF_T.includes(id) && ai.persona === 'steady') s += 0.5;
      if (id === 'bloodgem' && p.life < 25) return -99;
    }
    return s;
  };
  const best = opts.map(t => [t, score(t)]).sort((a, b) => b[1] - a[1])[0][0];
  if (best.id === 'reaper') ai.allIn = G.round;                  // 選死神契約：這回合把錢花光
  return best.id;
}

// 高階加成：每次選寶物，額外獲得 1 張角色建議流派的普通卡（從公共卡池）
function npcPickBonus(p){
  if (!p.ai || p.ai.tier !== 'high') return;
  const fl = charFlows(p);
  const ids = CARDS.filter(c => c.rarity === 'common' && c.flows.some(f => fl.includes(f)) && cardAvail(p, c.id)).map(c => c.id);
  if (ids.length) gainCard(p, weightedCard(ids));
}

/* ---------- 商店操作（與玩家相同的規則） ---------- */
function npcBuy(p, i){
  const e = p.shop[i]; if (!entryBuyable(p, e)) return false;
  const cost = cardPrice(p, e.id); if (p.gold < cost) return false;
  addGold(p, -cost); p.rs.buys = (p.rs.buys || 0) + 1; gainCard(p, e.id, e.temp, 'buy');
  p.shop = makeShop(p); return true;
}
function npcRefresh(p){
  const pr = refreshPrice(p); if (p.gold < pr.cost) return false;
  if (pr.by === 'vip') p.rs.vipUsed++; else if (pr.by === 'coupon') p.freeRefresh--; else addGold(p, -pr.cost);
  afterRefresh(p); p.shop = makeShop(p); return true;
}
function npcPlate(p){
  const t = p.treasures.find(t => t.id === 'plate' && t.uses < tInfo(t).max); if (!t || p.gold < tInfo(t).v) return false;
  addGold(p, -tInfo(t).v); t.uses++; p.rs.buys = (p.rs.buys || 0) + 1;
  for (const e of p.shop) if (entryBuyable(p, e)){ gainCard(p, e.id, e.temp, 'buy'); tAdd(t, 'cards', 1); }
  p.shop = makeShop(p); return true;
}
function npcAmulet(p, reserve){
  for (const t of p.treasures) if (t.id === 'amulet'){
    const v = tInfo(t);
    while (t.uses < v.max && p.life < p.maxLife && p.gold - v.v >= reserve){ addGold(p, -v.v); tAdd(t, 'heal', healLife(p, v.heal)); t.uses++; }
  }
}
// 商店中買得起（扣掉要保留的錢後）的格子
const affordIdx = (p, reserve, pred) => p.shop.map((e, i) => [e, i]).filter(([e]) => e && entryBuyable(p, e) && p.gold - cardPrice(p, e.id) >= reserve && (!pred || pred(e))).map(([, i]) => i);
const inFlow = (p, i, f) => !!f && CARD[p.shop[i].id].flows.includes(f);
// 主流派優先於副流派；同一組裡先買買過的卡，再隨機
function pickMainSub(p, idxs){
  const m = idxs.filter(i => inFlow(p, i, p.ai.main)), s = idxs.filter(i => inFlow(p, i, p.ai.sub));
  const set = m.length ? m : s; if (!set.length) return null;
  const ownedFirst = set.filter(i => cardCount(p, p.shop[i].id) > 0);
  return pick(ownedFirst.length ? ownedFirst : set);
}

/* ---------- 流派決定 ---------- */
function rankFlows(p, bonus){ return FLOWS.map(f => f.id).sort((a, b) => (flowPoints(p, b) + (bonus(b) || 0)) - (flowPoints(p, a) + (bonus(a) || 0)) || rand() - 0.5); }
function decideFlows(p){
  const ai = p.ai, sug = charFlows(p);
  if (ai.tier === 'mid'){
    if (ai.fixed) return;
    if (G.round <= 3){ ai.main = sug[0]; ai.sub = sug[1] || rankFlows(p, f => f === sug[0] ? -99 : 0)[0]; }
    else { const r = rankFlows(p, f => sug.includes(f) ? 0.5 : 0); ai.main = r[0]; ai.sub = r[1]; ai.fixed = true; } // 前 3 回合後固定
  } else if (ai.tier === 'high'){
    const syn = CHAR_SYNERGY[p.charId] || sug;
    if (G.round <= 2){ ai.main = syn[0]; ai.sub = syn[1]; return; }
    if (!ai.fixed){ const r = rankFlows(p, f => syn.includes(f) ? 3 : 0); ai.main = r[0]; ai.sub = r[1]; ai.fixed = true; return; }
    // 另一個流派累積得更快（比主流派多 4 點以上）就轉換
    const r = rankFlows(p, () => 0);
    if (r[0] !== ai.main && flowPoints(p, r[0]) >= flowPoints(p, ai.main) + 4){ ai.sub = ai.main; ai.main = r[0]; }
  }
}
// 高階的卡片評分
function cardScore(p, id){
  const c = CARD[id], ai = p.ai; let s = 0;
  const m = c.flows.includes(ai.main), sb = c.flows.includes(ai.sub);
  if (m) s += 3; if (sb) s += 2; if (m && sb) s += 2;                          // 同時屬於主、副流派的雙流派卡
  if (c.flows.some(f => (CHAR_SYNERGY[p.charId] || []).includes(f))) s += 1;  // 角色搭配表
  s += { common: 0, rare: 2, legend: 4 }[c.rarity];
  for (const f of c.flows) if (f === ai.main || f === ai.sub){               // 剛好買到等級門檻
    const pts = flowPoints(p, f), nxt = LEVEL_PTS.find(t => t > pts);
    if (nxt && pts + RARITY[c.rarity].pts >= nxt) s += 3;
  }
  if (cardCount(p, id) > 0) s += 1;
  if (cardCount(p, id) >= RARITY[c.rarity].max - 1) s -= 1;
  return s;
}
const personaReserve = (p, base) => base + (p.ai.persona === 'eco' ? 10 : p.ai.persona === 'rush' ? -20 : 0);

/* ---------- 每回合整備 ---------- */
function npcTurn(p){
  if (!p.ai) p.ai = newAI('mid');
  if (!p.shopSpecial || !p.shop) p.shop = makeShop(p);
  else p.shop = p.shop.filter(e => e && entryBuyable(p, e));
  fillShop(p, p.shop);
  if (p.ai.tier === 'novice') npcNovice(p);
  else if (p.ai.tier === 'mid') npcMid(p);
  else npcHigh(p);
}
// 初階
function npcNovice(p){
  const flows = charFlows(p);
  const reserve = G.round === 1 ? 0 : G.round <= 7 ? 10 + randInt(10) : 0; // 第 1 回合花光；2～7 回合留 10～19；第 8 回合起花光
  for (let g = 0; g < 40; g++){
    const af = affordIdx(p, reserve); if (!af.length) break;
    let c = null;
    const rl = af.filter(i => CARD[p.shop[i].id].rarity !== 'common');
    if (rl.length && chance(0.7)) c = pick(rl);                               // 稀有、傳說 70% 購買
    else if (chance(0.2)) c = pick(af);                                       // 20% 隨機
    else {
      const main = af.filter(i => CARD[p.shop[i].id].flows.some(f => flows.includes(f))), other = af.filter(i => !main.includes(i));
      c = chance(0.5) ? (other.length ? pick(other) : pick(af)) : (main.length ? pick(main) : pick(af)); // 50% 買其他流派
    }
    if (!npcBuy(p, c)) break;
  }
}
// 中階
function npcMid(p){
  decideFlows(p);
  const allIn = p.life <= NPC_PARAMS.midAllInLife || p.ai.allIn === G.round;
  const reserve = allIn ? 0 : Math.max(0, personaReserve(p, NPC_PARAMS.midReserve));
  const good = e => CARD[e.id].flows.includes(p.ai.main) || CARD[e.id].flows.includes(p.ai.sub);
  if (p.shop.filter(e => e && entryBuyable(p, e) && good(e)).length >= 2 && p.gold >= 40 && (allIn || p.gold - 40 >= reserve)) npcPlate(p);
  let refreshes = 0;
  for (let g = 0; g < 40; g++){
    const af = affordIdx(p, reserve); if (!af.length) break;
    const ms = af.filter(i => good(p.shop[i]));
    let c = null;
    if (ms.length){ c = chance(0.75) ? pickMainSub(p, ms) : pick(af); }       // 75% 買主／副流派
    else if (p.gold > 40 && refreshes < 2 && p.gold - refreshPrice(p).cost >= reserve){ npcRefresh(p); refreshes++; continue; }
    else if (chance(0.25)) c = pick(af);
    if (c == null || !npcBuy(p, c)) break;
  }
  npcAmulet(p, p.life <= 15 ? 0 : reserve);
}
// 高階
function npcHigh(p){
  decideFlows(p);
  const mainPts = flowPoints(p, p.ai.main), nxt = LEVEL_PTS.find(t => t > mainPts);
  const allIn = p.life <= NPC_PARAMS.highAllInLife || G.round >= NPC_PARAMS.highAllInRound || (!NPC_PARAMS.noGap && nxt && nxt - mainPts <= 2) || p.ai.allIn === G.round;
  const reserve = allIn ? 0 : Math.max(0, personaReserve(p, NPC_PARAMS.highReserve));
  const lv = flowLevel(p, p.ai.main);
  const maxRefresh = allIn ? NPC_PARAMS.highRefreshAllIn : lv >= 2 ? NPC_PARAMS.highRefreshLv2 : NPC_PARAMS.highRefresh; // 付費刷新上限（免費次數另計，一定用完）
  const isGood = e => cardScore(p, e.id) >= 4;
  // 主／副流派的傳說卡：不管存錢都買
  for (const i of affordIdx(p, 0, e => CARD[e.id].rarity === 'legend' && (CARD[e.id].flows.includes(p.ai.main) || CARD[e.id].flows.includes(p.ai.sub)))) npcBuy(p, i);
  if (p.shop.filter(e => e && entryBuyable(p, e) && isGood(e)).length >= 2 && p.gold >= 40 && (allIn || p.gold - 40 >= reserve)) npcPlate(p);
  let refreshes = 0;
  for (let g = 0; g < 60; g++){
    const af = affordIdx(p, reserve);
    const ms = af.filter(i => inFlow(p, i, p.ai.main) || inFlow(p, i, p.ai.sub));
    let c = null;
    if (ms.length && chance(0.85)){                                          // 85% 買主／副流派，依評分
      const best = Math.max(...ms.map(i => cardScore(p, p.shop[i].id)));
      c = pickMainSub(p, ms.filter(i => cardScore(p, p.shop[i].id) === best));
    } else if (!ms.length || !ms.some(i => isGood(p.shop[i]))){
      const pr = refreshPrice(p);                                             // 沒好卡就刷新（免費次數一定用完）
      if (refreshes < maxRefresh || pr.cost === 0){
        if (pr.cost === 0 || p.gold - pr.cost >= reserve){ if (npcRefresh(p)){ refreshes++; continue; } }
      }
      // 刷新次數用完：超過保留金額的錢，買評分最高的卡（不浪費金錢）
      if (af.length){ const best = Math.max(...af.map(i => cardScore(p, p.shop[i].id))); c = pick(af.filter(i => cardScore(p, p.shop[i].id) === best)); }
    } else if (af.length) c = pick(af);                                       // 15% 其他卡
    if (c == null || !npcBuy(p, c)) break;
  }
  npcAmulet(p, allIn || p.life <= 15 ? 0 : reserve);
}
