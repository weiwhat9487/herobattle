"use strict";

const TREASURE = Object.fromEntries(TREASURES.map(t => [t.id, t]));
const tInfo = t => TREASURE[t.id].tiers[t.tier];           // 擁有的寶物 {id, tier, uses, earned}
const owned = (p, id) => p.treasures.filter(t => t.id === id);
const tAdd = (t, k, v) => { t.acc = t.acc || {}; t.acc[k] = Math.round(((t.acc[k] || 0) + v) * 10) / 10; };
const tName = t => TREASURE[t.id].name + ['', ' Ⅰ', ' Ⅱ', ' Ⅲ'][t.tier];

const NPC_NAMES = ['再一場就睡','毒菇求敗','山建武哲','蕉個朋友','給給','調皮炎小明','怕今生是朕','善解人衣','油脂身上依','皮炎布丁狗',
  '陽明山下智久','哈根大師','菊部癱瘓','敬酒不吃吃六九','凌晨4點牛肉麵','美鳳爽約','扭東容易紐西蘭','Lisa小','開封優格保七天','你行Nissan',
  '大佑池久','梅川內酷','山石宮分','癢哥','GodTone','早餐店帥哥','不想上班','離功殺小','木村倒頭哉','賣女孩的小火柴','查無此人'];
// 攻速超過上限時，每溢出 0.1 → 臨時攻擊力 +1（攻速下降就跟著減少）
const asOverAtk = raw => Math.max(0, Math.floor((raw - CONFIG.asCap) * 10 + 1e-6));
// 依流派點數多到少排列（同分照原本順序）
const sortedFlows = p => FLOWS.filter(f => flowPoints(p, f.id) > 0).sort((a, b) => flowPoints(p, b.id) - flowPoints(p, a.id));

/* =====================================================================
   工具
   ===================================================================== */
const $ = id => document.getElementById(id);
const rand = () => Math.random();
const randInt = n => Math.floor(Math.random() * n);
const pick = arr => arr[randInt(arr.length)];
function shuffle(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const hlNum = t => esc(t).replace(/(\d+(?:\.\d+)?\s*(?:%|點|層|秒)?)/g, '<span class="num">$1</span>');
const fmtG = n => (Math.round(n * 10) / 10).toString();
function addGold(p, v){ p.gold = Math.round((p.gold + v) * 10) / 10; }
function healLife(p, v){ const b = p.life; p.life = Math.min(p.maxLife || CONFIG.startLife, p.life + v); return p.life - b; }
const fmt = (n, d = 0) => { const v = Number(n.toFixed(d)); return d ? v.toString() : String(Math.round(n)); };
function toast(msg, ms = 2600){ const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.style.opacity = 1; clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.classList.add('hidden'), 300); }, ms); }

/* =====================================================================
   數值計算
   ===================================================================== */
const cardCount = (p, id) => p.cards[id] || 0;
function cardVal(cards, id, key = 'v'){ const n = cards[id] || 0; if (!n) return 0; const a = CARD[id][key]; return a[Math.min(n, a.length) - 1]; }
const cv = (p, id, key) => cardVal(p.cards, id, key);
function flowPoints(p, f){
  let s = (p.bonusPts && p.bonusPts[f]) || 0;
  for (const id in p.cards){ const c = CARD[id]; if (c && c.flows.includes(f)) s += RARITY[c.rarity].pts * p.cards[id]; }
  return s;
}
function flowLevel(p, f){ const pts = flowPoints(p, f); return LEVEL_PTS.filter(t => pts >= t).length; }
function charLevel(p){ return FLOWS.reduce((s, f) => s + flowLevel(p, f.id), 0); }
function lvv(p, f, key){ const l = flowLevel(p, f); return l ? FLOW_LV[f][key][l - 1] : 0; }
function distinctIn(p, f){ return Object.keys(p.cards).filter(id => p.cards[id] > 0 && CARD[id].flows.includes(f)).length; }
const canHold = (p, id) => cardCount(p, id) < RARITY[CARD[id].rarity].max;
const hasLegend = (p, f) => CARDS.some(c => c.rarity === 'legend' && c.flows.includes(f) && cardCount(p, c.id) > 0);
const hasSpiritCard = cards => Object.keys(cards).some(id => cards[id] > 0 && CARD[id].flows.includes('spirit'));

// 戰鬥外的靜態數值（面板顯示、戰鬥開始時的基礎）
function computeStats(p){
  const c = CHAR[p.charId];
  const level = charLevel(p);
  let hp = c.hp + level * CONFIG.levelHp + (p.bonusHp || 0) + cv(p, 'hpup')
    + cv(p, 'atklife') * distinctIn(p, 'atk') + cv(p, 'dodgelife') * distinctIn(p, 'dodge') + cv(p, 'critlife') * distinctIn(p, 'crit');
  if (p.charId === 'strong'){ const n = Object.keys(p.cards).filter(k => p.cards[k] > 0).length; hp += 40 * Math.min(n, 10) + 15 * Math.max(0, n - 10); }  // 猛男大壯天生：前 10 種 +40、之後每種 +15
  hp *= 1 + lvv(p, 'life', 'hpPct') / 100;          // 生命流等級：最後才乘
  const s = { level, maxHp: Math.round(hp),
    atk: c.atk + (p.bonusAtk || 0) + cv(p, 'atkup') + lvv(p, 'atk', 'atk'),
    as: c.as + level * CONFIG.levelAs, asPct: lvv(p, 'atk', 'asPct'),
    crit: c.crit + cv(p, 'critup') + lvv(p, 'crit', 'crit'),
    dodge: c.dodge + (p.bonusDodge || 0) + cv(p, 'dodgeup') + lvv(p, 'dodge', 'dodge'),
    mregen: c.mregen, critMult: CONFIG.critMult + lvv(p, 'crit', 'critMult'),
    normRed: lvv(p, 'dodge', 'normRed'), healPct: lvv(p, 'heal', 'healPct'), skillPct: lvv(p, 'skill', 'skillPct'),
    poisonPct: lvv(p, 'poison', 'poisonPct'), spiritHpPct: lvv(p, 'spirit', 'spiritHp'), share: 30 + lvv(p, 'spirit', 'share') };
  const asRaw = s.as * (1 + s.asPct / 100);
  s.asFinal = Math.min(CONFIG.asCap, asRaw);
  s.asOverAtk = asOverAtk(asRaw);
  s.atkShow = s.atk + s.asOverAtk;   // 顯示用：含攻速溢出的臨時攻擊力
  s.dodge = Math.min(s.dodge, CONFIG.dodgeCap); s.crit = Math.min(s.crit, 100);
  return s;
}
// 戰鬥外預估的精靈血量（未計入敵人的痛扁精靈）
function spiritPreview(p){
  if (!hasSpiritCard(p.cards)) return null;
  const s = computeStats(p);
  const base = 50 + cv(p, 'spirittrain') + s.atk * cv(p, 'atkspirit') + s.dodge * cv(p, 'dodgespirit') + s.crit * cv(p, 'critspirit') + Math.floor(s.maxHp / 100) * cv(p, 'lifespirit');
  const first = Math.round(base * (1 + s.spiritHpPct / 100));
  return { first, twin: cardCount(p, 'twin') ? Math.round(first * 0.4) : 0 };
}
// 結算時扣對手生命用的傷害值（含寶物，上限 8）
// 中後期加速：依回合給勝方額外傷害值
function lateDmgBonus(){ let b = 0; for (const [r, v] of CONFIG.lateDmgBonus) if (G && G.round >= r) b = v; return b; }
function totalDmgValue(p){
  if (p.isGhost) return p.dmgValue + lateDmgBonus(); // 幽靈不加寶物
  const t = owned(p, 'bounty').length; // 賞金槍：傷害值 +1
  return Math.min(CONFIG.dmgCapTotal, p.dmgValue + t) + lateDmgBonus();
}

/* =====================================================================
   戰鬥引擎（玩家觀看與 NPC 背景戰鬥共用同一套）
   時間單位：戰鬥時間（秒）。25 秒後為加速回合，實際 10 秒＝戰鬥時間 20 秒
   連鎖規則：由「命中／暴擊／閃避／受傷／回復」觸發的額外傷害與回復（noTrigger）不會再觸發其他受傷／回復效果；
             普攻、技能、中毒、持續型效果照常觸發。
   ===================================================================== */
const SIM_DT = 1 / 60;
const BATTLE_END = CONFIG.battleTime + CONFIG.otTime * CONFIG.otScale;

function makeFighter(p){
  const s = computeStats(p);
  return { p, s, cards: p.cards, charId: p.charId, name: p.name, maxHp: s.maxHp, hp: s.maxHp, mana: 0, prog: 0, casts: 0,
    buff: { atk: 0, crit: 0, dodge: 0, asPct: 0 }, tmp: [], stacks: 0, poison: 0, poisonAcc: 0, poisonSrc: null,
    stunUntil: 0, spirits: [], flags: {}, healedAcc: 0, periodic: [], red: {}, opp: null,
    st: { norm: 0, casts: 0, mana: 0, crits: 0, dodges: 0, heal: 0, poison: 0, card: 0, skill: 0, cc: 0, ccTime: 0 } };
}
function createBattle(pa, pb, onEvent){
  const b = { A: makeFighter(pa), B: makeFighter(pb), t: 0, done: false, result: null, onEvent: onEvent || null, delayed: [], started: false };
  b.A.opp = b.B; b.B.opp = b.A;
  return b;
}
const has = (f, id) => (f.cards[id] || 0) > 0;
const fv = (f, id, key) => cardVal(f.cards, id, key);
function emit(b, e){ if (b.onEvent) b.onEvent(e); }
function later(b, delay, fn){ b.delayed.push({ at: b.t + delay, fn }); }
function tmpSum(f, stat, t, tag){ let v = 0; for (const x of f.tmp) if (x.stat === stat && t < x.until && (!tag || x.tag === tag)) v += x.v; return v; }
function addTmp(f, t, stat, v, dur, tag, cap){
  if (cap != null){ v = Math.min(v, cap - tmpSum(f, stat, t, tag)); if (v <= 0) return; }
  f.tmp.push({ stat, v, until: t + dur, tag });
}
const stunned = (f, t) => t < f.stunUntil;
const minRed = (base, red) => red ? Math.max(Math.min(base, 1), base - red) : base; // 被減少的數值最低為 1
const asRawOf = (f, t) => f.s.as * (1 + (f.s.asPct + f.buff.asPct + tmpSum(f, 'asPct', t)) / 100);
const noAsCap = (f, t) => tmpSum(f, 'noAsCap', t) > 0;   // 白虎騎士：攻速突破上限期間，溢出的攻速不轉攻擊力
const curAtk = (f, t) => minRed(f.s.atk + f.buff.atk + tmpSum(f, 'atk', t) + (noAsCap(f, t) ? 0 : asOverAtk(asRawOf(f, t))), f.red.atk);
const curCrit = (f, t) => Math.min(100, minRed(f.s.crit + f.buff.crit + tmpSum(f, 'crit', t), f.red.crit));
function curDodge(f, t){ if (stunned(f, t)) return 0; return Math.min(CONFIG.dodgeCap, minRed(f.s.dodge + f.buff.dodge + tmpSum(f, 'dodge', t), f.red.dodge)); }
const curAs = (f, t) => noAsCap(f, t) ? asRawOf(f, t) : Math.min(CONFIG.asCap, asRawOf(f, t));
const aliveSpirits = f => f.spirits.filter(x => x.hp > 0).length;
const chance = p => rand() < p;

function gainMana(f, amt){
  const lm = Math.min(fv(f, 'lifemana', 'cap'), Math.floor(f.maxHp / 300) * fv(f, 'lifemana'));
  const v = amt * (1 + lm / 100) * (1 - (f.red.mana || 0) / 100);
  f.mana += v; f.st.mana += v;
}
function heal(b, f, amt, o = {}){
  if (f.hp <= 0 || amt <= 0) return 0;
  amt *= (1 + f.s.healPct / 100) * (1 - (f.red.heal || 0) / 100);
  const before = f.hp; f.hp = Math.min(f.maxHp, f.hp + amt);
  const got = f.hp - before; f.st.heal += got;
  if (got >= 1) emit(b, { type: 'heal', target: f, amount: Math.round(got) });
  if (got > 0 && has(f, 'drain')){ // 敵減我增
    f.healedAcc += got;
    while (f.healedAcc >= 150){ f.healedAcc -= 150; const e = f.opp; e.maxHp = Math.max(1, e.maxHp - fv(f, 'drain')); e.hp = Math.min(e.hp, e.maxHp); }
  }
  if (got > 0 && !o.noTrigger){
    if (has(f, 'healhit') && chance(0.3)) dealDamage(b, f, f.opp, fv(f, 'healhit'), 'extra', { noTrigger: true });
    if (has(f, 'healpoison') && chance(0.3)) applyPoison(b, f, f.opp, fv(f, 'healpoison'));
  }
  return got;
}
function applyPoison(b, src, tgt, stacks){
  stacks = Math.round(stacks * (1 + src.s.poisonPct / 100) * (1 - fv(tgt, 'antidote') / 100));
  if (stacks <= 0 || tgt.hp <= 0) return;
  if (tgt.poison <= 0) tgt.poisonAcc = 0;
  tgt.poison += stacks; tgt.poisonSrc = src;
  emit(b, { type: 'poison', target: tgt, stacks });
}
function poisonTick(b, f){
  if (f.poison <= 0) return;
  const dmg = f.poison * CONFIG.poisonDmgPerStack;
  f.poison = Math.floor(f.poison * (1 - CONFIG.poisonDecayPct / 100));
  dealDamage(b, f.poisonSrc, f, dmg, 'poison');
}
function summonSpirit(b, f, hp, raw){
  if (!raw) hp *= (1 + f.s.spiritHpPct / 100) * (1 - (f.red.spirit || 0) / 100);
  hp = Math.max(1, Math.round(hp));
  const sp = { hp, max: hp }; f.spirits.push(sp);
  emit(b, { type: 'spirit', target: f, hp });
  return sp;
}
function spiritDied(b, owner, sp){
  emit(b, { type: 'spiritDie', target: owner });
  if (has(owner, 'spiritdeath')){
    const dmg = fv(owner, 'spiritdeath') + sp.max * fv(owner, 'spiritdeath', 'pct') / 100;
    later(b, 0.5, () => dealDamage(b, owner, owner.opp, dmg, 'extra', { noTrigger: true }));
  }
}
function dealDamage(b, src, tgt, amt, kind, o = {}){
  if (tgt.hp <= 0 || amt <= 0) return 0;
  if (src) amt *= 1 + Math.floor(src.maxHp / 400) * fv(src, 'bulk') / 100; // 我是壯壯
  if (!o.trueDmg){
    if (kind === 'norm' || kind === 'crit') amt *= 1 - tgt.s.normRed / 100; // 閃避流等級：普攻減傷
    amt *= 1 - fv(tgt, 'armor') / 100;                                     // 硬漢裝甲
  }
  amt = Math.round(amt); if (amt <= 0) return 0;
  let rest = amt;
  const alive = tgt.spirits.filter(x => x.hp > 0);
  if (!o.trueDmg && alive.length){ // 精靈分擔
    const share = amt * Math.min(100, tgt.s.share) / 100, each = share / alive.length;
    rest = amt - share;
    for (const sp of alive){ sp.hp -= each; if (sp.hp <= 0){ rest += -sp.hp; sp.hp = 0; spiritDied(b, tgt, sp); } }
  }
  tgt.hp -= rest;
  if (src) src.st[kind === 'norm' || kind === 'crit' ? 'norm' : kind === 'poison' ? 'poison' : kind === 'skill' ? 'skill' : 'card'] += amt;
  emit(b, { type: 'dmg', src, target: tgt, amount: amt, kind });
  checkThresholds(b, tgt);
  // 角色被動
  if (tgt.charId === 'panda' && tgt.hp > 0 && chance(0.40)) heal(b, tgt, tgt.s.level * 2 + 7, { noTrigger: true });
  if (kind === 'poison' && src && src.charId === 'frank') heal(b, src, Math.max(2, amt * 0.30), { noTrigger: true });
  if (!o.noTrigger){
    if (has(tgt, 'toxiccoat') && src && chance(0.5)) applyPoison(b, tgt, src, fv(tgt, 'toxiccoat'));
    if (src){
      if (has(src, 'vamp') && chance(0.3)) heal(b, src, fv(src, 'vamp'), { noTrigger: true });
      if (has(src, 'dmgmana') && chance(0.5)) gainMana(src, fv(src, 'dmgmana'));
      if (kind !== 'poison' && has(src, 'extrahit') && chance(0.3)) dealDamage(b, src, tgt, fv(src, 'extrahit'), 'extra', { noTrigger: true });
    }
  }
  return amt;
}
// 「首次低於 X%」的效果
function checkThresholds(b, f){
  if (f.hp <= 0) return;
  const r = f.hp / f.maxHp;
  if (r < 0.2 && has(f, 'bigheal') && !f.flags.bigheal){
    f.flags.bigheal = true; emit(b, { type: 'legend', target: f, name: '治癒大法' }); heal(b, f, 500);
    for (let i = 1; i <= 12; i++) later(b, 0.5 * i, () => heal(b, f, 90));
  }
  if (r < 0.5 && has(f, 'dragon') && !f.flags.dragon){
    f.flags.dragon = true; emit(b, { type: 'legend', target: f, name: '大毒龍' }); applyPoison(b, f, f.opp, 300); poisonTick(b, f.opp);
  }
  if (r < 0.5 && has(f, 'rescue') && !f.flags.rescue){
    f.flags.rescue = true; const n = fv(f, 'rescue');
    for (let i = 0; i < n; i++){ if (i === 0) summonSpirit(b, f, 200); else later(b, 0.5 * i, () => { if (f.hp > 0) summonSpirit(b, f, 200); }); }
  }
}
function normalAttack(b, f, o, depth = 0){
  if (f.hp <= 0) return;
  const t = b.t;
  emit(b, { type: 'attack', src: f });
  if (rand() * 100 < curDodge(o, t)){
    emit(b, { type: 'miss', target: o }); o.st.dodges++;
    // 閃避方的觸發
    if (has(o, 'dodgeatk')) addTmp(o, t, 'atk', fv(o, 'dodgeatk'), 1.5, 'dodgeatk', fv(o, 'dodgeatk', 'cap'));
    if (has(o, 'perfectdodge') && chance(0.5)){ emit(b, { type: 'legend', target: o, name: '完美閃避' }); dealDamage(b, o, f, curAtk(f, t), 'extra', { noTrigger: true }); }
    if (has(o, 'dodgehit') && chance(0.5)) dealDamage(b, o, f, fv(o, 'dodgehit'), 'extra', { noTrigger: true });
    if (has(o, 'dodgeheal') && chance(0.3)) heal(b, o, fv(o, 'dodgeheal'), { noTrigger: true });
    if (has(o, 'dodgepoison')) applyPoison(b, o, f, fv(o, 'dodgepoison'));
    if (has(o, 'dodgemana') && chance(0.6)) gainMana(o, fv(o, 'dodgemana'));
  } else {
    const isCrit = rand() * 100 < curCrit(f, t);
    if (isCrit) f.st.crits++;
    dealDamage(b, f, o, curAtk(f, t) * (isCrit ? f.s.critMult : 1), isCrit ? 'crit' : 'norm');
    // 命中觸發
    if (has(f, 'atkleech') && chance(0.3)) heal(b, f, fv(f, 'atkleech'), { noTrigger: true });
    if (has(f, 'poisonblade') && chance(0.3)) applyPoison(b, f, o, fv(f, 'poisonblade'));
    if (has(f, 'atkmana') && chance(0.35)) gainMana(f, fv(f, 'atkmana'));
    if (f.charId === 'breaker') o.mana = Math.max(0, o.mana - 1);
    if (isCrit){
      if (has(f, 'critatk')) addTmp(f, t, 'atk', fv(f, 'critatk'), 1.5, 'critatk', fv(f, 'critatk', 'cap'));
      if (has(f, 'critdmg') && chance(0.5)) dealDamage(b, f, o, fv(f, 'critdmg'), 'extra', { noTrigger: true });
      if (has(f, 'critpct')) dealDamage(b, f, o, o.maxHp * fv(f, 'critpct') / 100, 'extra', { noTrigger: true });
      if (has(f, 'critheal')) heal(b, f, fv(f, 'critheal'), { noTrigger: true });
      if (has(f, 'critpoison')) applyPoison(b, f, o, fv(f, 'critpoison'));
      if (has(f, 'critmana') && chance(0.6)) gainMana(f, fv(f, 'critmana'));
    }
  }
  if (has(f, 'quickblade') && depth < 20 && chance(0.4)){ emit(b, { type: 'legend', target: f, name: '快刀亂麻' }); normalAttack(b, f, o, depth + 1); } // 快刀亂麻
}
// 主動技能：不會暴擊、不能被閃避；技能流等級與精靈增技提升傷害／回復／中毒層數
function castSkill(b, f, o){
  if (f.hp <= 0) return;
  const m = 1 + (f.s.skillPct + (aliveSpirits(f) ? fv(f, 'spiritskill') : 0)) / 100;
  const t = b.t;
  emit(b, { type: 'cast', src: f, name: CHAR[f.charId].active.name });
  const D = v => dealDamage(b, f, o, v * m, 'skill');
  switch (f.charId){
    case 'blade': D(120 + curAtk(f, t) * 4); break;
    case 'mage': D((250 + f.s.level * 20) * (1 + Math.min(f.casts, 5) * 0.5)); break;
    case 'strong': D(200 + (f.s.level + o.s.level) * 20); break;
    case 'panda': heal(b, f, 250 * m); D(230); break;
    case 'ninja': D(110); D(110); addTmp(f, t, 'dodge', 5, 3); break;
    case 'hammer': D(150 + f.maxHp * 0.20); break;
    case 'evil': D((curDodge(f, t) + curCrit(f, t)) * 4); break;
    case 'tiger': D(190); f.buff.atk += 5; break;
    case 'frank': heal(b, f, 150 * m); applyPoison(b, f, o, 150 * m); break;
    case 'breaker': D(200 + Math.max(0, curDodge(f, t) - curDodge(o, t)) * 4); break;
  }
  if (f.charId === 'tiger'){ addTmp(f, t, 'asPct', 30, 3); addTmp(f, t, 'noAsCap', 1, 3); } // 白虎騎士天生：持續時間內攻速可突破上限
  if (has(f, 'skillheal')) heal(b, f, fv(f, 'skillheal'));
  if (has(f, 'skillpoison')) applyPoison(b, f, o, fv(f, 'skillpoison'));
  if (has(f, 'stun') && o.hp > 0){ const end = t + fv(f, 'stun'); f.st.ccTime += Math.max(0, end - Math.max(o.stunUntil, t)); f.st.cc++; o.stunUntil = Math.max(o.stunUntil, end); emit(b, { type: 'stun', target: o }); }
  if (has(f, 'skillmana')) for (let i = 1; i <= 10; i++) later(b, 0.2 * i, () => gainMana(f, fv(f, 'skillmana')));
  f.casts++; f.st.casts++;
}
// 戰鬥開始時的效果與持續型效果
function setupFighter(b, f, actions){
  const o = f.opp;
  f.red = { atk: fv(o, 'taunt'), dodge: fv(o, 'bind'), crit: fv(o, 'critdown'), heal: fv(o, 'antiheal'), mana: fv(o, 'antimana'), spirit: fv(o, 'antispirit') };
  const P = (start, every, fn) => f.periodic.push({ next: start, every, fn });
  if (has(f, 'frenzy')) P(1.5, 1, () => { f.buff.asPct = Math.min(fv(f, 'frenzy', 'max'), f.buff.asPct + fv(f, 'frenzy', 'pct')); });
  if (has(f, 'veteran')) P(1.5, 1, () => { if ((f.flags.vet || 0) < fv(f, 'veteran', 'max')){ const g = Math.min(fv(f, 'veteran'), fv(f, 'veteran', 'max') - (f.flags.vet || 0)); f.flags.vet = (f.flags.vet || 0) + g; f.buff.dodge += g; } });
  if (has(f, 'warcry')) later(b, 0.5, () => addTmp(f, b.t, 'atk', fv(f, 'warcry'), 5));
  if (has(f, 'oil')) later(b, 0.5, () => addTmp(f, b.t, 'dodge', fv(f, 'oil'), 5));
  if (has(f, 'rage')) later(b, 0.5, () => addTmp(f, b.t, 'crit', fv(f, 'rage'), 5));
  if (has(f, 'sneak')) P(0.5, 1, () => dealDamage(b, f, o, Math.max(fv(f, 'sneak', 'min'), (curAtk(f, b.t) - curAtk(o, b.t)) * fv(f, 'sneak', 'm')), 'extra'));
  if (has(f, 'dodgecrit')) P(0.5, 1, () => dealDamage(b, f, o, Math.max(fv(f, 'dodgecrit', 'min'), (curDodge(f, b.t) + curCrit(f, b.t)) * fv(f, 'dodgecrit', 'm')), 'extra'));
  if (has(f, 'regen')) P(0.5, 0.5, () => heal(b, f, fv(f, 'regen')));
  if (has(f, 'pctregen')) P(0.5, 1, () => heal(b, f, f.maxHp * fv(f, 'pctregen') / 100));
  if (has(f, 'spiritheal')) P(1, 1, () => { const n = aliveSpirits(f); if (n) heal(b, f, n * fv(f, 'spiritheal')); });
  if (has(f, 'manaregen')) P(0.5, 0.5, () => gainMana(f, fv(f, 'manaregen')));
  if (has(f, 'lifehit')) P(1.5, 1.5, () => dealDamage(b, f, o, f.maxHp * fv(f, 'lifehit') / 100, 'extra'));
  if (has(f, 'lifepoison')) P(1.5, 1.5, () => applyPoison(b, f, o, Math.max(fv(f, 'lifepoison', 'min'), (f.maxHp - f.hp) * fv(f, 'lifepoison') / 100)));
  if (has(f, 'dot')) P(0.5, 1, () => applyPoison(b, f, o, fv(f, 'dot')));
  if (has(f, 'poisonspirit')) P(2, 2, () => { const n = aliveSpirits(f); if (n) applyPoison(b, f, o, n * fv(f, 'poisonspirit')); });
  if (has(f, 'spirithit')) P(2, 2, () => { if (aliveSpirits(f)) dealDamage(b, f, o, fv(f, 'spirithit'), 'extra'); });
  if (f.charId === 'evil') P(1.5, 1.5, () => { if (f.stacks < 8){ f.stacks++; f.buff.crit++; f.buff.dodge++; } });
}
function startEffects(b, actions){
  const F = [b.A, b.B];
  for (const f of F) setupFighter(b, f, actions);
  // 生命偷取（以雙方原始最大血量計算）
  const steals = F.map(f => has(f, 'hpsteal') ? Math.min(fv(f, 'hpsteal', 'cap'), Math.floor(f.opp.maxHp / 1000) * fv(f, 'hpsteal')) : 0);
  F.forEach((f, i) => { const v = steals[i]; if (v){ f.opp.maxHp -= v; f.opp.hp = Math.min(f.opp.hp, f.opp.maxHp); f.maxHp += v; f.hp += v; } });
  // 精靈
  for (const f of F){
    if (!hasSpiritCard(f.cards)) continue;
    const t = 0;
    const base = 50 + fv(f, 'spirittrain') + curAtk(f, t) * fv(f, 'atkspirit') + curDodge(f, t) * fv(f, 'dodgespirit')
      + curCrit(f, t) * fv(f, 'critspirit') + Math.floor(f.maxHp / 100) * fv(f, 'lifespirit');
    const first = summonSpirit(b, f, base);
    if (has(f, 'twin')){ emit(b, { type: 'legend', target: f, name: '雙子精靈' }); summonSpirit(b, f, first.max * 0.4, true); }
  }
  for (const f of F){
    if (has(f, 'crittrap')){ const x = f.opp.maxHp * 0.3; actions.push(() => { emit(b, { type: 'legend', target: f, name: '暴擊陷阱' }); f.opp.maxHp -= x; dealDamage(b, f, f.opp, x, 'extra', { trueDmg: true }); }); }
    if (has(f, 'prepoison')) actions.push(() => applyPoison(b, f, f.opp, fv(f, 'prepoison')));
    if (has(f, 'precast')) actions.push(() => { emit(b, { type: 'legend', target: f, name: '偷放技能' }); castSkill(b, f, f.opp); });
  }
}
function stepBattle(b, dt){
  if (b.done) return;
  const actions = [];
  if (!b.started){ b.started = true; startEffects(b, actions); }
  b.t += dt;
  const t = b.t;
  for (const f of [b.A, b.B]){
    const o = f.opp;
    if (f.hp <= 0) continue;
    gainMana(f, f.s.mregen * dt);
    if (f.poison > 0){
      f.poisonAcc += dt;
      if (f.poisonAcc >= CONFIG.poisonTick){ f.poisonAcc -= CONFIG.poisonTick; actions.push(() => poisonTick(b, f)); }
    }
    for (const pe of f.periodic) while (t >= pe.next){ pe.next += pe.every; actions.push(pe.fn); }
    if (!stunned(f, t)){
      if (f.mana >= CONFIG.maxMana){ f.mana = 0; actions.push(() => castSkill(b, f, o)); }
      f.prog += dt * curAs(f, t);
      if (f.prog >= 1){ f.prog -= 1; actions.push(() => normalAttack(b, f, o)); }
    }
  }
  if (b.delayed.length){
    const due = b.delayed.filter(d => t >= d.at);
    if (due.length){ b.delayed = b.delayed.filter(d => t < d.at); for (const d of due) actions.push(d.fn); }
  }
  // 同一時間點的動作全部執行完，才判定死亡（雙方同時死亡＝和局）
  for (const a of actions) a();
  for (const f of [b.A, b.B]){ // 想活下去：首次歸 0 時復活
    if (f.hp <= 0 && has(f, 'revive') && !f.flags.revived){
      f.flags.revived = true; f.hp = f.maxHp * 0.2; f.poison = 0; f.stunUntil = 0;
      emit(b, { type: 'revive', target: f });
    }
  }
  const aDead = b.A.hp <= 0, bDead = b.B.hp <= 0;
  if (aDead || bDead){ b.done = true; b.result = aDead && bDead ? 'draw' : (aDead ? 'B' : 'A'); }
  else if (b.t >= BATTLE_END - 1e-9){ b.done = true; b.result = 'draw'; }
  if (b.done) emit(b, { type: 'end', result: b.result });
}
function simulateInstant(pa, pb){
  const b = createBattle(pa, pb);
  while (!b.done) stepBattle(b, SIM_DT);
  return b.result;
}

/* =====================================================================
   遊戲狀態
   ===================================================================== */
const SAVE_VERSION = 5;  // 存檔格式版本（流派系統改版後舊存檔無法沿用）
let G = null;          // 目前遊戲狀態（會存檔）
let RT = {};           // 執行中暫存（不存檔）
let selectedChar = 'blade';

function newPlayer(id, name, charId, human){
  return { id, name, charId, isHuman: human, life: CONFIG.startLife, gold: CONFIG.startGold, dmgValue: CONFIG.dmgStart,
    streak: 0, cards: {}, treasures: [], bonusAtk: 0, bonusDodge: 0, bonusHp: 0, maxLife: CONFIG.startLife, freeRefresh: 0, rs: {}, shop: null, shopSpecial: false, shopQueue: [], alive: true, rank: null, played: {}, elimRound: null };
}
// difficulty：easy / normal / hard / custom；custom＝[{charId:'random'|id, tier}] × 7
function newGame(charId, difficulty = 'normal', custom = null){
  const names = shuffle(NPC_NAMES);
  const players = [newPlayer(0, '你', charId, true)];
  let slots;
  if (difficulty === 'custom' && custom) slots = custom.map(c => ({ charId: c.charId === 'random' ? pick(CHARACTERS).id : c.charId, tier: c.tier }));
  else {
    const tiers = shuffle(DIFFICULTIES[difficulty].tiers);
    const chars = difficulty === 'beginner' ? assignNpcCharacters(charId, tiers.length, beginnerChars()) : assignNpcCharacters(charId);
    slots = chars.map((c, i) => ({ charId: c, tier: tiers[i] }));
  }
  slots.forEach((sl, i) => { const p = newPlayer(i + 1, names[i], sl.charId, false); p.ai = newAI(sl.tier); if (sl.tier === 'high') p.gold += NPC_PARAMS.highStartGold; players.push(p); });
  const pool = {};
  for (const c of CARDS) pool[c.id] = difficulty !== 'beginner' ? RARITY[c.rarity].pool
    : c.flows.every(f => BEGINNER.flows.includes(f)) ? BEGINNER.pool[c.rarity] : 0;   // 入門：沒開放的流派卡池為 0
  return { version: SAVE_VERSION, round: 1, players, pool, history: [], difficulty };
}
const me = () => G.players[0];
// 入門模式
const isBeginner = () => !!(G && G.difficulty === 'beginner');
const beginnerChars = () => CHARACTERS.map(c => c.id).filter(id => !BEGINNER.excludeChars.includes(id));
const activeFlows = () => isBeginner() ? BEGINNER.flows : FLOWS.map(f => f.id);

/* =====================================================================
   流程控制
   ===================================================================== */
function startRound(){
  RT.paused = false; updatePauseBtns();
  if (CONFIG.pickRounds[G.round] && me().treasures.length < CONFIG.maxTreasures && RT.pickedRound !== G.round) startPick();
  else startPrep();
}

/* ---------- 選取寶物 ---------- */
// 這個階段能出現的寶物（入門模式：第 1 階段只出經濟型，全程不出死神契約、鮮血寶石）
function treasurePool(tier){
  let pool = TREASURES.filter(t => t.tiers[tier] && !t.disabled);
  if (isBeginner()) pool = pool.filter(t => !BEGINNER.excludeT.includes(t.id) && (tier !== 1 || BEGINNER.stage1.includes(t.id)));
  return pool;
}
function startPick(){
  AUDIO.bgm('pick', ['prep', 'lobby']);
  const tier = CONFIG.pickRounds[G.round];
  const pool = treasurePool(tier);
  const first = shuffle(pool).slice(0, 3);
  RT.phase = 'pick'; RT.timeLeft = CONFIG.pickTime;
  RT.pick = { tier, pool, options: first.map(t => t.id), rerolled: [false, false, false], seen: new Set(first.map(t => t.id)) };
  // NPC 也選寶物
  for (const p of G.players) if (!p.isHuman && p.alive) { acquireTreasure(p, npcPickTreasure(p, pool, tier), tier); npcPickBonus(p); }
  $('pickTitle').textContent = `選取寶物　${['', '初階', '中階', '高階'][tier]}`;
  renderPick(); $('pickOverlay').classList.remove('hidden');
  renderAll();
}
function renderPick(){
  const P = RT.pick;
  $('pickRow').innerHTML = P.options.map((id, i) => { const t = TREASURE[id]; return `
    <div class="pick-col">
      <div class="pick-card wood-clean t${P.tier}" data-pick="${i}">
        ${iconImg('treasure/' + id, 'pick-ico')}<div class="nm px">${esc(t.name)}</div><div class="ds">${esc(t.tiers[P.tier].desc)}</div>
      </div>
      <button class="pick-reroll wood-clean" data-reroll="${i}" ${P.rerolled[i] ? 'disabled' : ''}>${iconImg('ui/btn_refresh', 'reroll-ico')}<span class="px">${P.rerolled[i] ? '已重新選擇' : '重新選擇'}</span></button>
    </div>`; }).join('');
}
$('pickRow').addEventListener('click', e => {
  if (RT.phase !== 'pick') return;
  const pb = e.target.closest('[data-pick]'), rb = e.target.closest('[data-reroll]');
  if (rb){
    const i = +rb.dataset.reroll, P = RT.pick;
    if (P.rerolled[i]) return;
    const left = P.pool.filter(t => !P.seen.has(t.id)); // 同一次選取不會出現重複寶物
    if (!left.length){ toast('沒有其他寶物可以選了'); return; }
    const t = pick(left); P.options[i] = t.id; P.seen.add(t.id); P.rerolled[i] = true; renderPick(); AUDIO.sfx('reroll');
  } else if (pb) choosePick(+pb.dataset.pick);
});
function choosePick(i){
  AUDIO.sfx('pick_treasure');
  acquireTreasure(me(), RT.pick.options[i], RT.pick.tier);
  RT.pickedRound = G.round;
  $('pickOverlay').classList.add('hidden');
  toast(`獲得寶物：${TREASURE[RT.pick.options[i]].name}`);
  startPrep();
}

/* ---------- 寶物效果 ---------- */
function acquireTreasure(p, id, tier){
  const t = { id, tier, uses: 0, earned: 0, round: G.round };
  p.treasures.push(t);
  const v = tInfo(t);
  switch (id){
    case 'potion': tAdd(t, 'heal', healLife(p, v.v)); break;
    case 'deposit': addGold(p, v.v); tAdd(t, 'gold', v.v); break;
    case 'chest': addGold(p, v.v); tAdd(t, 'gold', v.v); break;
    case 'bloodgem': { addGold(p, v.v); tAdd(t, 'gold', v.v); const b = p.life; p.life = Math.max(1, p.life - v.life); tAdd(t, 'lost', b - p.life); break; } // 暫定：不會因此死亡，最低留 1
    case 'coupon': p.freeRefresh = (p.freeRefresh || 0) + v.v; tAdd(t, 'refresh', v.v); break;
    case 'reaper': addGold(p, v.v); tAdd(t, 'gold', v.v); p.life = 1; p.maxLife = 7; break;
    case 'gift': for (let k = 0; k < v.v; k++){ const e = drawSlot(p); if (!e) break; gainCard(p, e.id); tAdd(t, 'cards', 1); } break;
    case 'dice': { const g = Math.floor(rand() * (v.v + 1)); addGold(p, g); tAdd(t, 'gold', g); if (p.isHuman) toast(`🎲 大質變：獲得 ${g} 金幣！`, 2200); break; }
    case 'thief': t.left = v.n; t.losses = 0; break;
    case 'paradise': t.done = []; for (const f of FLOWS) if (flowLevel(p, f.id) >= v.lv) paradiseHeal(p, t, f.id); break;
  }
}
// 親熱天堂：每個流派只觸發一次
function paradiseHeal(p, t, f){
  t.done = t.done || [];
  if (t.done.includes(f)) return;
  t.done.push(f); const h = healLife(p, tInfo(t).v); tAdd(t, 'heal', h); tAdd(t, 'trig', 1);
  if (p.isHuman) toast(`💗 親熱天堂：${FLOW[f].name}達到 Lv${tInfo(t).lv}，回復 ${h} 點生命`, 2000);
}
// 從公共卡池抽 1 張該流派的普通卡（寶物獎勵用）；沒有可拿的就不給
function rewardCommon(p, flows){
  const ids = CARDS.filter(c => c.rarity === 'common' && c.flows.some(f => flows.includes(f)) && cardAvail(p, c.id)).map(c => c.id);
  if (!ids.length) return null;
  const id = weightedCard(ids); gainCard(p, id, false, 'reward'); return id;
}
// 品牌忠誠：連續獲得的卡都包含同一個流派（取交集），達到張數就獎勵；獎勵的卡不算在連續裡
function loyaltyCheck(p, id){
  for (const t of owned(p, 'loyalty')){
    const fl = CARD[id].flows, cur = (t.chain || []).filter(f => fl.includes(f));
    if (t.n && cur.length){ t.chain = cur; t.n++; } else { t.chain = fl.slice(); t.n = 1; }
    if (t.n >= tInfo(t).v){
      const f = pick(t.chain), got = rewardCommon(p, [f]);
      t.chain = []; t.n = 0;
      if (got){ tAdd(t, 'cards', 1); if (p.isHuman) toast(`🎫 品牌忠誠：獲得 ${CARD[got].name}`, 2000); }
    }
  }
}
// 苦盡甘來：購買稀有卡時觸發
function bitterCheck(p, id){
  if (CARD[id].rarity !== 'rare') return;
  for (const t of owned(p, 'bitter')){
    if ((t.uses || 0) >= tInfo(t).v) continue;
    const got = rewardCommon(p, [pick(CARD[id].flows)]);
    if (got){ t.uses = (t.uses || 0) + 1; tAdd(t, 'cards', 1); if (p.isHuman) toast(`🍊 苦盡甘來：獲得 ${CARD[got].name}`, 2000); }
  }
}
// 猴子魔法：商店刷新，並隨機出現 3 張稀有卡（剩下的格子照一般方式抽）
function monkeyShop(p){
  const ex = new Set(), shop = [];
  const rares = shuffle(CARDS.filter(c => c.rarity === 'rare' && cardAvail(p, c.id)).map(c => c.id));
  for (const id of rares.slice(0, 3)){ shop.push({ id }); ex.add(id); }
  return fillShop(p, shop);
}
function roundStartTreasures(p){
  p.rs = { refresh: 0, buys: 0, healGem: 0, vipUsed: 0 };
  for (const t of owned(p, 'deposit')) if (t.round !== G.round){ addGold(p, tInfo(t).v); tAdd(t, 'gold', tInfo(t).v); } // 選取當回合已經給過
}
function vipFreeLeft(p){ return owned(p, 'vip').reduce((s, t) => s + tInfo(t).v, 0) - (p.rs.vipUsed || 0); }
function refreshPrice(p){ return vipFreeLeft(p) > 0 ? { cost: 0, by: 'vip' } : p.freeRefresh > 0 ? { cost: 0, by: 'coupon' } : { cost: CONFIG.refreshCost, by: null }; }
function buyDiscount(p){ return (p.rs.buys || 0) === 2 ? owned(p, 'bundle').reduce((s, t) => s + tInfo(t).v, 0) : 0; }
function shopSlots(p){ return 3 + owned(p, 'shelf').length; }
// 獲得流派卡（購買、隨機、禮包、大盤子都走這裡），處理農夫、升級獎勵與升級商店
function gainCard(p, id, temp, src){
  const c = CARD[id];
  const lvBefore = charLevel(p), isNew = !p.cards[id];
  const fBefore = Object.fromEntries(c.flows.map(f => [f, flowLevel(p, f)]));
  p.cards[id] = (p.cards[id] || 0) + 1;
  if (!temp) G.pool[id]--;                       // 黑卡直達的臨時額度不扣公共卡池
  if (isNew) for (const t of owned(p, 'farmer')){
    const v = tInfo(t); let g = v.v;
    if (v.cap) g = Math.max(0, Math.min(g, v.cap - t.earned));
    t.earned += g; addGold(p, g); tAdd(t, 'gold', g);
  }
  const up = charLevel(p) - lvBefore;
  if (up > 0){
    for (const t of owned(p, 'regular')){ p.freeRefresh += tInfo(t).v * up; tAdd(t, 'refresh', tInfo(t).v * up); }
    for (const t of owned(p, 'bonus')){ addGold(p, tInfo(t).v * up); tAdd(t, 'gold', tInfo(t).v * up); }
  }
  for (const f of c.flows){ const la = flowLevel(p, f); for (let L = fBefore[f] + 1; L <= la; L++) onFlowLevelUp(p, f, L); }
  if (src !== 'reward') loyaltyCheck(p, id);       // 寶物獎勵的卡不算在品牌忠誠的連續張數裡
  if (src === 'buy') bitterCheck(p, id);
}
function afterRefresh(p){
  p.rs.refresh = (p.rs.refresh || 0) + 1;
  for (const t of owned(p, 'healgem')){
    const v = tInfo(t);
    if (p.rs.refresh % v.v === 0 && (t.healedRound !== G.round || t.healedCount < v.cap)){
      if (t.healedRound !== G.round){ t.healedRound = G.round; t.healedCount = 0; }
      if (t.healedCount < v.cap && healLife(p, 1) > 0){ t.healedCount++; tAdd(t, 'heal', 1); if (p.isHuman) toast('治癒寶石：回復 1 點生命'); }
    }
  }
}
function useTreasure(p, idx){
  const t = p.treasures[idx]; if (!t) return false;
  const v = tInfo(t);
  if (t.id === 'amulet'){
    if (t.uses >= v.max || p.gold < v.v || p.life >= p.maxLife) return false;
    addGold(p, -v.v); tAdd(t, 'heal', healLife(p, v.heal)); t.uses++; return true;
  }
  if (t.id === 'monkey'){
    if (RT.phase !== 'prep' || t.uses >= v.max || RT.timeLeft <= CONFIG.shopLockLast || RT.shopBusy > 0) return false;
    t.uses++; tAdd(t, 'used', 1);
    p.shopLocked = false; p.shopSpecial = false;   // 不算手動刷新（治癒寶石不計）
    RT.shopBusy = CONFIG.shopRefreshAnim; p.shop = monkeyShop(p); return true;
  }
  if (t.id === 'plate'){
    if (RT.phase !== 'prep' || t.uses >= v.max || p.gold < v.v || RT.timeLeft <= CONFIG.shopLockLast || RT.shopBusy > 0) return false;
    addGold(p, -v.v); t.uses++; p.rs.buys = (p.rs.buys || 0) + 1;   // 大盤子也算有購買（定期定額）
    for (const e of p.shop) if (entryBuyable(p, e)){ gainCard(p, e.id, e.temp, 'buy'); tAdd(t, 'cards', 1); }
    RT.shopBusy = CONFIG.shopRefreshAnim; p.shop = makeShop(p); return true;
  }
  return false;
}
// 戰敗時的玩家傷害減免：先判定免死金牌，再判定鎖子甲
function applyDefense(p, d){
  for (const t of owned(p, 'shield')) if (t.uses < tInfo(t).v){ t.uses++; tAdd(t, 'blocked', d); return { d: 0, note: '免死金牌' }; }
  let note = '';
  for (const t of owned(p, 'chainmail')){ const v = tInfo(t); if (d >= v.min && d > 0){ const b = d; d = Math.max(0, d - v.v); tAdd(t, 'blocked', b - d); note = '鎖子甲'; } }
  return { d, note };
}

/* ---------- 整備 ---------- */
function startPrep(){
  AUDIO.bgm('prep', ['lobby']);
  RT.phase = 'prep'; RT.timeLeft = CONFIG.prepTime; RT.shopBusy = 0;
  for (const p of G.players) if (p.alive) roundStartTreasures(p);
  for (const p of G.players) if (!p.isHuman && p.alive) npcTurn(p); // NPC 先買，玩家商店才不會出現已被買光的卡
  const P = me();
  if (P.shopLocked && P.shop){
    P.shop = P.shop.map(e => e && entryBuyable(P, e) ? e : null);   // 鎖定：保留上回合的卡（已被買光的變空格）
    P.shopLocked = false;                                           // 鎖定只維持到這回合開始，之後自動解除
  } else {
    // 升級觸發的特殊商店會保留，直到玩家購買或手動刷新
    if (!P.shopSpecial || !P.shop) P.shop = makeShop(P);
    else P.shop = P.shop.filter(e => e && entryBuyable(P, e)); // 保留的商店中已被買光的卡移除
    fillShop(P, P.shop);
  }
  RT.opponentId = null;
  renderAll();
}
const cardAvail = (p, id) => G.pool[id] > 0 && canHold(p, id);
function weightedCard(ids){
  const total = ids.reduce((s, id) => s + Math.max(0, G.pool[id]), 0);
  let r = rand() * total;
  for (const id of ids){ r -= Math.max(0, G.pool[id]); if (r < 0) return id; }
  return ids[ids.length - 1] || null;
}
// 商店一格：先抽流派（機率相同）→ 依該流派等級擲稀有度 → 依公共卡池剩餘張數抽卡
function drawSlot(p, ex){
  let flows = activeFlows().slice();
  while (flows.length){
    const f = pick(flows);
    const inFlow = CARDS.filter(c => c.flows.includes(f) && cardAvail(p, c.id) && !(ex && ex.has(c.id)));
    if (!inFlow.length){ flows = flows.filter(x => x !== f); continue; }
    const odds = RARITY_ODDS[flowLevel(p, f)], r = rand() * 100;
    const rar = r < odds[0] ? 'common' : r < odds[0] + odds[1] ? 'rare' : 'legend';
    const order = rar === 'legend' ? ['legend', 'rare', 'common'] : rar === 'rare' ? ['rare', 'common'] : ['common', 'rare'];
    for (const rr of order){ const ids = inFlow.filter(c => c.rarity === rr).map(c => c.id); if (ids.length) return { id: weightedCard(ids) }; }
    flows = flows.filter(x => x !== f);
  }
  return null;
}
// 同一個商店不會出現重複的卡
function fillShop(p, shop){ const ex = new Set(shop.filter(Boolean).map(e => e.id)); while (shop.length < shopSlots(p)){ const e = drawSlot(p, ex); if (e) ex.add(e.id); shop.push(e); } return shop; }
function drawShop(p){ return fillShop(p, []); }
function commonOf(p, f, ex){ const ids = CARDS.filter(c => c.flows.includes(f) && c.rarity === 'common' && cardAvail(p, c.id) && !ex.has(c.id)).map(c => c.id); return ids.length ? { id: weightedCard(ids) } : drawSlot(p, ex); }
// 產生下一個商店：有排隊中的特殊商店（升級稀有卡／傳說卡）就先顯示
function makeShop(p){
  p.shopQueue = p.shopQueue || [];
  while (p.shopQueue.length){
    const q = p.shopQueue.shift(), shop = [];
    if (q.type === 'legend'){
      const lg = CARDS.find(c => c.flows.includes(q.flow) && c.rarity === 'legend');
      if (lg && canHold(p, lg.id) && (G.pool[lg.id] > 0 || q.temp)) shop.push({ id: lg.id, temp: G.pool[lg.id] <= 0, special: true });
    } else if (q.type === 'rare'){
      const ex = new Set(CARDS.filter(c => c.flows.includes(q.flow) && c.rarity === 'rare' && cardAvail(p, c.id)).map(c => c.id));
      for (const c of CARDS.filter(c => c.flows.includes(q.flow) && c.rarity === 'rare')){
        const e = cardAvail(p, c.id) ? { id: c.id, special: true } : commonOf(p, q.flow, ex);
        if (e) ex.add(e.id); shop.push(e);
      }
    }
    if (!shop.length) continue;
    fillShop(p, shop);
    p.shopSpecial = true;
    if (p.isHuman && q.type === 'legend') AUDIO.sfx('legend_appear');
    if (p.isHuman) toast(q.type === 'legend' ? `✨ ${FLOW[q.flow].name}：傳說卡出現了！` : `✨ ${FLOW[q.flow].name}升級：稀有卡商店`);
    return shop;
  }
  p.shopSpecial = false;
  return drawShop(p);
}
// 流派升級時排入特殊商店
function onFlowLevelUp(p, f, L){
  if (p.isHuman) AUDIO.sfx('flow_levelup');
  for (const t of owned(p, 'paradise')) if (L === tInfo(t).lv) paradiseHeal(p, t, f);
  p.shopQueue = p.shopQueue || [];
  if (L === 3 && owned(p, 'blackcard').length && !hasLegend(p, f)){ p.shopQueue.push({ type: 'legend', flow: f, temp: true }); owned(p, 'blackcard').forEach(t => tAdd(t, 'trig', 1)); } // 黑卡直達
  if (L === 2 || L === 3) p.shopQueue.push({ type: 'rare', flow: f });
  if (L === 4 && !hasLegend(p, f)) p.shopQueue.push({ type: 'legend', flow: f });                                      // 40 點保底
}
function cardPrice(p, id){ return Math.max(0, RARITY[CARD[id].rarity].price - buyDiscount(p)); }
function entryBuyable(p, e){ return e && canHold(p, e.id) && (G.pool[e.id] > 0 || e.temp); }

function shopAction(kind, idx){
  if (RT.phase !== 'prep' || RT.paused || RT.shopBusy > 0 || RT.timeLeft <= CONFIG.shopLockLast) return;
  const p = me();
  if (kind === 'buy'){
    const e = p.shop[idx];
    if (!entryBuyable(p, e)) return;
    const cost = cardPrice(p, e.id);
    if (p.gold < cost) return;
    if (buyDiscount(p)) owned(p, 'bundle').forEach(t => tAdd(t, 'gold', Math.min(tInfo(t).v, RARITY[CARD[e.id].rarity].price)));
    addGold(p, -cost); p.rs.buys++; gainCard(p, e.id, e.temp, 'buy'); AUDIO.sfx(CARD[e.id].rarity === 'common' ? 'buy_card' : 'buy_rare');
    toast(`獲得：${CARD[e.id].name}（${RARITY[CARD[e.id].rarity].name}）`, 1500);
  } else if (kind === 'random'){
    const ids = CARDS.filter(c => c.rarity === 'common' && cardAvail(p, c.id)).map(c => c.id); // 只會抽到普通卡
    const cost = Math.max(0, CONFIG.randomCost - buyDiscount(p));
    if (p.gold < cost || !ids.length) return;
    if (buyDiscount(p)) owned(p, 'bundle').forEach(t => tAdd(t, 'gold', Math.min(tInfo(t).v, CONFIG.randomCost)));
    addGold(p, -cost); p.rs.buys++; const id = weightedCard(ids); gainCard(p, id, false, 'buy'); AUDIO.sfx('buy_card');
    toast(`隨機獲得：${CARD[id].name}`, 1500);
  } else if (kind === 'refresh'){
    const pr = refreshPrice(p);
    if (p.gold < pr.cost) return;
    if (pr.by === 'vip') p.rs.vipUsed++; else if (pr.by === 'coupon') p.freeRefresh--; else addGold(p, -pr.cost);
    afterRefresh(p); AUDIO.sfx('refresh');
  } else if (kind === 'plate' || kind === 'monkey'){
    if (!useTreasure(p, idx)) return;
    if (kind === 'monkey'){ AUDIO.sfx('refresh'); toast('🐒 猴子魔法：稀有卡出現了！', 1500); }
    renderAll(); return;
  }
  // 任何操作後選取區都會刷新，並有 0.5 秒動畫（防止連點）
  // 鎖定中：購買商店卡片或手動刷新 → 自動解除鎖定並刷新；隨機抽卡不影響商店，維持鎖定
  RT.shopBusy = CONFIG.shopRefreshAnim;
  if (p.shopLocked && kind === 'random'){ renderAll(); return; }
  if (p.shopLocked){ p.shopLocked = false; toast('🔓 已解除鎖定', 1200); }
  p.shop = makeShop(p);
  renderAll();
}
function toggleShopLock(){ const p = me(); p.shopLocked = !p.shopLocked; toast(p.shopLocked ? '🔒 商店已鎖定：下回合開始時保留這些卡（購買或刷新會解除鎖定）' : '🔓 已解除鎖定', 1800); renderShop(); }

/* ---------- 配對 ---------- */
function sortByLife(list){ return shuffle(list).sort((a, b) => b.life - a.life); }
function makeGhost(src){
  return { id: 'ghost', isGhost: true, sourceId: src.id, name: '幽靈·' + src.name, charId: src.charId, cards: clone(src.cards),
    treasures: clone(src.treasures), bonusAtk: src.bonusAtk, bonusDodge: src.bonusDodge, bonusHp: src.bonusHp || 0, dmgValue: src.dmgValue, life: src.life };
}
// 循環賽程（圓桌法）：n 人（偶數）排出 n−1 回合，每人和其他人各打一次
function roundRobin(ids){
  const n = ids.length, rounds = [], arr = ids.slice();
  for (let r = 0; r < n - 1; r++){
    const pr = []; for (let i = 0; i < n / 2; i++) pr.push([arr[i], arr[n - 1 - i]]);
    rounds.push(pr); arr.splice(1, 0, arr.pop());
  }
  return rounds;
}
// 每 7 回合一個循環（1～7、8～14、15～21…），循環內盡量不打重複的對手；入門模式 5 回合一個循環
const cycleLen = () => isBeginner() ? BEGINNER.cycle : 7;
const cycleOf = r => Math.floor((r - 1) / cycleLen());
function makePairs(){
  const alive = G.players.filter(p => p.alive);
  const cyc = cycleOf(G.round);
  if (G.cycle !== cyc){ // 新循環：交手紀錄歸零，並排好一份循環賽程（每人各打一次）
    G.cycle = cyc; for (const p of G.players) p.cyclePlayed = {};
    G.cycleSchedule = roundRobin(shuffle(alive.map(p => p.id)).concat(alive.length % 2 ? ['ghost'] : []));
  }
  for (const p of alive) if (!p.cyclePlayed) p.cyclePlayed = {};
  const cnt = (a, b) => a.cyclePlayed[b.id] || 0;
  let ghost = null;
  if (alive.length % 2 === 1) ghost = makeGhost(sortByLife(alive)[0]);
  // 列舉所有配法（最多 8 人，105 種），取整體重複最少的；同分的配法隨機挑一個
  // 重複程度＝每組本循環已交手次數的平方和（避免同一組打很多次）；打到自己的幽靈 +1000
  const nodes = shuffle(alive).concat(ghost ? [ghost] : []);
  const plan = (G.cycleSchedule || [])[(G.round - 1) % cycleLen()] || [];
  const inPlan = (a, b) => plan.some(([x, y]) => (x === a.id && y === b.id) || (x === b.id && y === a.id));
  const cost = (a, b) => (inPlan(a, b) ? 0 : 0.001) + base(a, b);   // 同分時照賽程走
  const base = (a, b) => b.isGhost ? (b.sourceId === a.id ? 1000 : 0) : a.isGhost ? (a.sourceId === b.id ? 1000 : 0) : cnt(a, b) ** 2;
  let best = [], bestScore = Infinity;
  (function rec(rest, pairs, score){
    if (score > bestScore) return;
    if (!rest.length){
      if (score < bestScore){ bestScore = score; best = [pairs.slice()]; } else best.push(pairs.slice());
      return;
    }
    const a = rest[0];
    for (let k = 1; k < rest.length; k++){
      const b = rest[k];
      pairs.push(b.isGhost ? [a, b] : a.isGhost ? [b, a] : [a, b]);
      rec(rest.filter((_, x) => x !== 0 && x !== k), pairs, score + cost(a, b));
      pairs.pop();
    }
  })(nodes, [], 0);
  return pick(best);
}

/* ---------- 戰鬥 ---------- */
function startBattle(){
  AUDIO.bgm('battle'); AUDIO.sfx('battle_start'); RT.otStarted = false;
  RT.phase = 'battle'; RT.shopBusy = 0;
  const pairs = makePairs();
  RT.matches = pairs.map(([a, b]) => ({ a, b, result: null }));
  let mine = null;
  for (const m of RT.matches){
    if (m.a.isHuman || m.b.isHuman){ if (m.b.isHuman) [m.a, m.b] = [m.b, m.a]; mine = m; }
    else m.result = simulateInstant(m.a, m.b); // NPC 之間在背景計算
  }
  RT.myMatch = mine; RT.dmgCounted = false;
  RT.opponentId = mine.b.id;
  RT.battle = createBattle(mine.a, mine.b, onBattleEvent);
  RT.simAcc = 0;
  renderAll(); buildArena();
}
function onBattleEvent(e){
  if (!RT.arenaEls) return;
  const side = f => f === RT.battle.A ? 'L' : 'R';
  if (e.type === 'attack'){ fx(RT.arenaEls[side(e.src)].avatar, 'atkfx', 300); setAnim(side(e.src), 'attack', 300); }
  else if (e.type === 'dmg'){
    floatText(side(e.target), (e.kind === 'crit' ? '暴擊 ' : '') + e.amount, e.kind === 'skill' ? 'skdmg' : e.kind, e.kind === 'poison' ? 'R' : 'L');
    if (e.kind !== 'poison'){ setAnim(side(e.target), 'hurt', 200); const av = RT.arenaEls[side(e.target)].avatar; av.classList.remove('hurtfx'); void av.offsetWidth; av.classList.add('hurtfx'); }
    AUDIO.sfx(e.kind === 'crit' ? 'crit' : e.kind === 'norm' ? 'hit' : e.kind === 'poison' ? 'poison' : 'hit', e.kind === 'poison' ? 250 : 40);
  }
  else if (e.type === 'miss'){ floatText(side(e.target), '閃避', 'miss'); AUDIO.sfx('miss'); }
  else if (e.type === 'heal'){ floatText(side(e.target), '+' + e.amount, 'heal', 'M'); AUDIO.sfx('heal', 300); }
  else if (e.type === 'cast'){ floatText(side(e.src), e.name, 'skill'); setAnim(side(e.src), 'skill', 500); fx(RT.arenaEls[side(e.src)].avatar, 'skillfx', 650); AUDIO.has('sfx_skill_' + e.src.charId) ? AUDIO.sfx('skill_' + e.src.charId) : AUDIO.sfx('skill_cast'); }
  else if (e.type === 'poison') floatText(side(e.target), '中毒 +' + e.stacks, 'poison');
  else if (e.type === 'stun'){ floatText(side(e.target), '暈眩', 'stun'); AUDIO.sfx('stun'); }
  else if (e.type === 'spirit'){ floatText(side(e.target), '召喚精靈', 'spirit'); AUDIO.sfx('spirit_summon'); }
  else if (e.type === 'spiritDie'){ floatText(side(e.target), '精靈陣亡', 'spirit'); AUDIO.sfx('spirit_death'); }
  else if (e.type === 'revive'){ floatText(side(e.target), '★ 想活下去！復活', 'legend'); AUDIO.sfx('revive'); }
  else if (e.type === 'legend'){ floatText(side(e.target), '★ ' + e.name, 'legend'); AUDIO.sfx('legend_trigger', 300); }
  else if (e.type === 'end'){
    if (e.result === 'draw'){ AUDIO.sfx('battle_draw'); }
    else { const w = e.result === 'A' ? 'L' : 'R'; setAnim(w, 'victory'); setAnim(w === 'L' ? 'R' : 'L', 'death'); AUDIO.sfx(e.result === 'A' ? 'battle_win' : 'battle_lose'); }
  }
}
// 跳字：col＝'L'（普攻＋技能傷害）、'M'（治癒）、'R'（中毒傷害）三行；沒給 col 的提示字（閃避、技能名稱…）在中間上方
const FLOAT_COL = { L: -0.26, M: 0, R: 0.26 };   // 相對角色框寬度的水平位置
function floatText(s, text, cls, col){
  const E = RT.arenaEls[s], box = E.box, av = E.avatar;
  const d = document.createElement('div'); d.className = 'float ' + cls + (col ? ' col' : '');
  d.textContent = text;
  if (col){
    const k = s + col; RT.floatN = RT.floatN || {}; const n = RT.floatN[k] = ((RT.floatN[k] || 0) + 1) % 4;   // 同一行連續跳字往下錯開
    d.style.left = `calc(50% + ${FLOAT_COL[col] * box.clientWidth}px)`;
    d.style.top = (av.offsetTop + av.offsetHeight * 0.18 + n * 26) + 'px';
  } else {
    d.style.marginLeft = (randInt(60) - 30) + 'px';
    d.style.top = (av.offsetTop - 10) + 'px';
  }
  box.appendChild(d); setTimeout(() => d.remove(), cls === 'legend' ? 1300 : 900);
}
function tickBattle(realDt){
  const b = RT.battle;
  const scale = b.t >= CONFIG.battleTime ? CONFIG.otScale : 1;
  if (scale > 1 && !RT.otStarted){ RT.otStarted = true; AUDIO.bgm('overtime', 'battle'); AUDIO.sfx('overtime_start'); }
  RT.simAcc += realDt * scale;
  while (RT.simAcc >= SIM_DT && !b.done){ stepBattle(b, SIM_DT); RT.simAcc -= SIM_DT; }
  updateArena();
  if (b.done && !RT.battleEndAt){
    RT.battleEndAt = performance.now();
    RT.myMatch.result = b.result === 'A' ? 'A' : b.result === 'B' ? 'B' : 'draw';
    showKO(b.result);
    setTimeout(() => { RT.battleEndAt = null; startSettle(); }, 2200);
  }
}

// 戰鬥結束大字：贏＝K.O.、輸＝DEFEAT、和局＝DRAW；1 秒放大出現＋1 秒淡出
function showKO(result){
  const [txt, cls] = result === 'A' ? ['K.O.', 'win'] : result === 'B' ? ['DEFEAT', 'lose'] : ['DRAW', 'draw'];
  const img = ASSETS.img('ui/banner_' + cls);
  const el = document.createElement('div');
  el.className = 'ko-banner ' + cls;
  el.innerHTML = img ? `<img src="${img}" alt="${txt}">` : txt;
  $('arena').appendChild(el);
  setTimeout(() => el.remove(), 2100);
}

/* ---------- 結算 ---------- */
function startSettle(){
  if (AUDIO.has('bgm_settle')) AUDIO.bgm('settle'); // 有結算音樂才切換，沒有就延續戰鬥音樂
  RT.phase = 'settle'; RT.timeLeft = CONFIG.settleTime;
  if (RT.battle && RT.battle.A && !RT.dmgCounted){   // 結算畫面的「造成傷害」：整場累計（普攻＋技能＋中毒＋卡片）
    const st = RT.battle.A.st; me().dmgDealt = (me().dmgDealt || 0) + Math.round(st.norm + st.skill + st.poison + st.card);
    RT.dmgCounted = true;
  }
  const out = {}; // 每位真實玩家的結果
  const lines = [];
  for (const m of RT.matches){
    const { a, b } = m;
    let res = m.result; // 'A' | 'B' | 'draw'
    const rec = (p, r, lost) => { if (!p.isGhost) out[p.id] = { res: r, lost }; };
    if (res === 'draw'){
      for (const p of [a, b]) if (!p.isGhost) p.life -= CONFIG.drawLifeLoss;
      rec(a, 'draw', CONFIG.drawLifeLoss); rec(b, 'draw', CONFIG.drawLifeLoss);
      lines.push({ a, b, text: '和局', dmg: CONFIG.drawLifeLoss });
    } else {
      const W = res === 'A' ? a : b, L = res === 'A' ? b : a;
      let dmg = totalDmgValue(W), note = '';
      if (L.isGhost) dmg = 0; else { const r = applyDefense(L, dmg); dmg = r.d; note = r.note; L.life -= dmg; }
      // 嗜血者：吸取對方玩家生命（打幽靈沒有效果）
      if (!L.isGhost) for (const t of owned(W, 'vampire')){
        const v = tInfo(t); if (rand() >= v.chance) continue;
        L.life -= v.v; dmg += v.v; W.maxLife += v.v; W.life += v.v; tAdd(t, 'heal', v.v);
        note = (note ? note + '、' : '') + `嗜血者吸取 ${v.v}`;
      }
      rec(W, 'win', 0); rec(L, 'loss', dmg);
      lines.push({ a, b, winner: W, text: W.name + ' 勝', dmg, note });
    }
    if (!a.isGhost && !b.isGhost){ a.played[b.id] = (a.played[b.id] || 0) + 1; b.played[a.id] = (b.played[a.id] || 0) + 1;
      for (const [x, y] of [[a, b], [b, a]]){ x.cyclePlayed = x.cyclePlayed || {}; x.cyclePlayed[y.id] = (x.cyclePlayed[y.id] || 0) + 1; } }
  }
  // 金錢、傷害值、連勝、角色被動
  let myGold = null;
  for (const p of G.players){
    const o = out[p.id]; if (!o) continue;
    const interest = Math.min(Math.floor(p.gold / CONFIG.interestPer), CONFIG.interestCap); // 先算利息（拿收入前的餘額）
    const base = G.round >= CONFIG.lateFromRound ? CONFIG.baseIncomeLate : CONFIG.baseIncomeEarly;
    let result = 0;
    if (o.res === 'win'){
      p.streak++;
      result = CONFIG.winGold + (p.streak >= 2 ? Math.min(2 * p.streak, 10) : 0);
    } else {
      p.streak = 0;
      result = CONFIG.lossGold + o.lost * CONFIG.lossGoldPerLife;
    }
    let tGold = 0;
    if (o.res === 'win'){
      for (const t of owned(p, 'sword')){ tGold += tInfo(t).v; tAdd(t, 'gold', tInfo(t).v); }
      for (const t of owned(p, 'bounty')){ const g = totalDmgValue(p); tGold += g; tAdd(t, 'gold', g); }
    } else for (const t of owned(p, 'loser')){ tGold += tInfo(t).v; tAdd(t, 'gold', tInfo(t).v); } // 暫定：和局也算
    if (!(p.rs && p.rs.buys)) for (const t of owned(p, 'dca')){ tGold += tInfo(t).v; tAdd(t, 'gold', tInfo(t).v); } // 定期定額：本回合沒買卡
    for (const t of owned(p, 'thief')) if (t.left > 0){           // 妙手神偷：倒數結束時拿錢
      if (o.res === 'loss') t.losses++;
      if (--t.left === 0){ const g = Math.max(0, tInfo(t).v - 10 * t.losses); tGold += g; tAdd(t, 'gold', g); }
    }
    addGold(p, base + interest + result + tGold);
    p.dmgValue = o.res === 'win' ? Math.min(CONFIG.dmgCapBase, p.dmgValue + 1) : Math.max(1, p.dmgValue - 1);
    const gr = PASSIVE_GROW[p.charId];
    if (gr) p[gr.key] = Math.min(gr.cap, (p[gr.key] || 0) + gr.step);
    if (p.isHuman) myGold = { base, interest, result, tGold, res: o.res, lost: o.lost };
  }
  // 淘汰：同一回合淘汰的人名次相同
  const newlyOut = G.players.filter(p => p.alive && p.life <= 0);
  newlyOut.forEach(p => {
    p.alive = false;
    // 淘汰返還：普通與稀有卡返還一半（無條件進位）到公共卡池，傳說卡不返還
    for (const id in p.cards) if (CARD[id].rarity !== 'legend') G.pool[id] += Math.ceil(p.cards[id] / 2);
  });
  const aliveCount = G.players.filter(p => p.alive).length;
  newlyOut.forEach(p => { p.rank = aliveCount + 1; p.elimRound = G.round; });
  RT.settleInfo = { lines, myGold, newlyOut };
  AUDIO.sfx('gold'); if (myGold && myGold.lost) setTimeout(() => AUDIO.sfx('life_lost'), 250); if (newlyOut.length) setTimeout(() => AUDIO.sfx('eliminated'), 500);
  renderSettle(); $('settleOverlay').classList.remove('hidden');
  renderAll();
}
// 戰鬥統計：左右對照（只列有數字的項目），中間是項目名稱，兩側長條比大小
function battleStatsHtml(){
  const b = RT.battle; if (!b) return '';
  const rows = [['普通傷害', 'norm'], ['技能傷害', 'skill'], ['施放次數', 'casts'], ['回復魔力', 'mana'], ['暴擊次數', 'crits'], ['閃避次數', 'dodges'], ['回復血量', 'heal'], ['中毒傷害', 'poison'], ['流派卡傷害', 'card'], ['暈眩次數', 'cc'], ['暈眩時間', 'ccTime']];
  const f = (k, v) => k === 'ccTime' ? v.toFixed(1) + ' 秒' : Math.round(v).toLocaleString();
  const side = (x, cls) => `<div class="sb-side ${cls}">${charPic(x.charId, 'avatar', 'sb-ava')}<span>${esc(x.name)}</span></div>`;
  const body = rows.filter(([, k]) => b.A.st[k] || b.B.st[k]).map(([n, k]) => {
    const a = b.A.st[k], c = b.B.st[k], m = Math.max(a, c) || 1;
    return `<div class="sb-row"><span class="sb-v l ${a > c ? 'hi' : ''}">${f(k, a)}</span><span class="sb-bar l"><i style="width:${a / m * 100}%"></i></span>
      <span class="sb-n">${n}</span><span class="sb-bar r"><i style="width:${c / m * 100}%"></i></span><span class="sb-v r ${c > a ? 'hi' : ''}">${f(k, c)}</span></div>`;
  }).join('');
  return `<div class="sb-head">${side(b.A, 'l')}<span class="sb-vs">VS</span>${side(b.B, 'r')}</div>${body || '<div class="sb-none">沒有戰鬥紀錄</div>'}`;
}
function renderSettle(){
  const { lines, myGold, newlyOut } = RT.settleInfo;
  $('settleTitle').textContent = `第 ${G.round} 回合結算`;
  const g = myGold, total = g.base + g.interest + g.result + g.tGold;
  const resText = { win: '勝利', loss: '失敗', draw: '和局' }[g.res];
  const gl = (n, v) => `<div class="rc-line"><span>${n}</span><i></i><b>${v}</b></div>`;
  const rowHtml = l => {
    const isMe = l.a.isHuman || l.b.isHuman, draw = l.text === '和局';
    const cls = isMe ? (draw ? 'draw' : l.winner.isHuman ? 'win' : 'loss') : '';
    const nm = p => `<span class="${!draw && l.winner === p ? 'w' : 'lz'}">${esc(p.name)}</span>`;
    return `<div class="mt-row ${cls}">${nm(l.a)}<span class="mt-vs">vs</span>${nm(l.b)}<span class="mt-dmg">${draw ? '雙方 -' + l.dmg : (l.dmg ? '-' + l.dmg : '—')}${l.note ? `<small>（${l.note}）</small>` : ''}</span></div>`;
  };
  $('settleBody').innerHTML = `<div class="settle-grid">
    <section class="st-me"><h3>你的結果</h3>
      <div class="st-res ${g.res}">${resText}</div>
      <div class="st-lost">${g.lost ? `失去 <b>${g.lost}</b> 生命` : '生命沒有損失'}</div>
      <h3>獲得金幣</h3>
      <div class="receipt">${gl('本金', g.base)}${gl('利息', g.interest)}${gl(g.res === 'win' ? '勝利金' : '失敗金', g.result)}${gl('寶物金', fmtG(g.tGold))}
        <div class="rc-total">${uiIco('gold')}<b>+${fmtG(total)}</b></div></div></section>
    <section class="st-stats"><h3>戰鬥統計</h3>${battleStatsHtml()}</section>
    <section class="st-all"><h3>所有對戰</h3>${lines.map(rowHtml).join('')}
      ${newlyOut.length ? `<div class="st-out">淘汰：${newlyOut.map(p => esc(p.name) + `（第 ${p.rank} 名）`).join('、')}</div>` : ''}</section>
  </div>`;
  setImgBtn('settleNext', 'btn_go', '繼續');
}
async function endSettle(){
  if (RT.phase !== 'settle') return;
  RT.phase = 'transition';
  $('settleOverlay').classList.add('hidden');
  if (!me().alive){ return finishGame(false); }
  if (!G.players.some(p => !p.isHuman && p.alive)){ me().rank = 1; return finishGame(true); }
  G.round++;
  await autoSave();
  startRound();
}
$('settleNext').onclick = endSettle;

/* ---------- 遊戲結束 ---------- */
async function finishGame(win){
  AUDIO.bgm(win ? 'victory' : 'defeat', ['lobby']);
  RT.phase = 'over';
  const p = me();
  const c = CHAR[p.charId];
  const rk = win ? 1 : p.rank;
  const trophy = win ? 'trophy' : rk === 2 ? 'medal_silver' : rk === 3 ? 'medal_bronze' : 'defeat';
  const tIco = ASSETS.img('ui/' + trophy) ? `<img class="res-ico" src="${ASSETS.img('ui/' + trophy)}" alt="">` : `<span class="res-emo">${win ? '🏆' : rk <= 3 ? '🏅' : '💀'}</span>`;
  // 錦旗（ui/result_banner）：名次、角色、回合、造成傷害、寶物、流派
  const art = ASSETS.img('ui/result_banner');
  $('result').querySelector('.modal').classList.toggle('banner-art', !!art);
  if (art) $('result').querySelector('.modal').style.borderImageSource = `url('${art}')`;   // 寫在 inline：路徑相對於網頁
  $('resultTitle').innerHTML = `${tIco}<span class="res-txt ${win ? 'win' : ''}">${win ? '勝利！' : '遊戲結束'}</span><span class="res-rank">第 ${rk} 名</span>`;
  const flows = sortedFlows(p).filter(f => flowPoints(p, f.id) > 0);
  const flowRow = f => {
    const pts = flowPoints(p, f.id), lv = flowLevel(p, f.id), next = LEVEL_PTS[lv], prev = lv ? LEVEL_PTS[lv - 1] : 0;
    const pct = next ? (pts - prev) / (next - prev) * 100 : 100;
    return `<div class="rf-row">${iconImg('flow/' + f.id, 'rf-ico')}<span class="rf-name" style="color:${f.color}">${esc(f.name)}</span><span class="rf-lv">Lv${lv}</span>
      <span class="rf-bar"><i style="width:${pct}%;background:${next ? f.color : '#f5c542'}"></i><b>${next ? `${pts}/${next}` : pts}</b></span></div>`;
  };
  $('resultBody').innerHTML = `
    <div class="res-char">${charPic(p.charId, 'avatar')}<div><div class="res-cname">${esc(c.name)}</div><div class="res-lv">Lv<b>${charLevel(p)}</b></div></div>
      <div class="res-nums"><div><span class="px">遊戲回合</span><b>${G.round}</b></div><div><span class="px">造成傷害</span><b>${(p.dmgDealt || 0).toLocaleString()}</b></div></div></div>
    <div class="res-sec px">寶物</div>
    <div class="res-tr">${p.treasures.map(t => `<span class="res-tri" data-tip="${esc(tName(t))}">${iconImg('treasure/' + (t.id || t), 'rt-ico') || '🎁'}<small>${esc(tName(t))}</small></span>`).join('') || '<span class="dim">無</span>'}</div>
    <div class="res-sec px">流派</div>
    <div class="res-flows">${flows.map(flowRow).join('') || '<span class="dim">無</span>'}</div>
    <div class="res-diff dim">難度：${(DIFFICULTIES[G.difficulty] || DIFFICULTIES.normal).name}</div>`;
  $('result').classList.remove('hidden');
  G = null; await autoSave(); // 結束後清除進行中的存檔
}
$('resultBack').onclick = () => { $('result').classList.add('hidden'); showLobby(); };

/* =====================================================================
   主迴圈 / 計時（用真實時間差計算，切到背景會自動暫停）
   ===================================================================== */
let lastTs = performance.now();
function loop(ts){
  const dt = Math.min(0.1, (ts - lastTs) / 1000); lastTs = ts;
  if (G && !RT.paused){
    if (RT.phase === 'pick'){
      RT.timeLeft -= dt;
      if (RT.timeLeft <= 0) choosePick(0); // 時間到選最左邊
    } else if (RT.phase === 'prep'){
      RT.timeLeft -= dt;
      if (RT.shopBusy > 0){ RT.shopBusy -= dt; if (RT.shopBusy <= 0) renderShop(); }
      if (RT.timeLeft <= CONFIG.shopLockLast && !RT.shopLocked){ RT.shopLocked = true; renderShop(); }
      if (RT.timeLeft <= 0){ RT.shopLocked = false; startBattle(); }
    } else if (RT.phase === 'battle'){
      tickBattle(dt);
    } else if (RT.phase === 'settle'){
      RT.timeLeft -= dt;
      if (RT.timeLeft <= 0) endSettle();
    }
  }
  if (G) updateTimers();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('visibilitychange', () => { if (document.hidden && G && ['pick', 'prep', 'battle', 'settle'].includes(RT.phase)){ RT.paused = true; updatePauseBtns(); } });

function togglePause(){ if (!G) return; RT.paused = !RT.paused; AUDIO.sfx(RT.paused ? 'pause' : 'resume'); updatePauseBtns(); renderShop(); }
function updatePauseBtns(){ const ic = uiIco(RT.paused ? 'resume' : 'pause'), t = RT.paused ? `${ic}<span class="px"> 繼續倒數</span>` : `${ic}<span class="px"> 暫停</span>`; $('btnPause').innerHTML = RT.paused ? `${ic}<span class="btn-lbl"> 繼續</span>` : `${ic}<span class="btn-lbl"> 暫停</span>`; $('pickPause').innerHTML = t; setImgBtn('settlePause', RT.paused ? 'btn_resume' : 'btn_pause', t); }
// 木牌圖片按鈕（ui/btn_xxx）：有圖用圖，沒有就用原本的文字
function setImgBtn(id, art, fallback){
  const u = ASSETS.img('ui/' + art), b = $(id);
  b.classList.toggle('has-art', !!u);
  b.innerHTML = u ? `<img src="${u}" alt="">` : fallback;
}
$('settlePause').onclick = () => togglePause();
$('btnPause').onclick = togglePause; $('pickPause').onclick = togglePause;
// 快進：直接開始戰鬥；暫停中按快進也會解除暫停（戰鬥不會停在暫停狀態）
$('btnFast').onclick = () => { if (RT.phase === 'prep'){ RT.shopLocked = false; if (RT.paused){ RT.paused = false; updatePauseBtns(); } startBattle(); } };
// 設定視窗：音量、文字大小、退出遊戲（遊戲中開啟會自動暫停）
function openSettings(){
  if (G){ RT.pauseBeforeSettings = RT.paused; RT.paused = true; updatePauseBtns(); }
  $('btnExitGame').classList.toggle('hidden', !G);
  $('settingsOverlay').classList.remove('hidden');
}
function closeSettings(){ $('settingsOverlay').classList.add('hidden'); if (G){ RT.paused = RT.pauseBeforeSettings; updatePauseBtns(); } }
$('btnSettings').onclick = openSettings; $('btnSettingsLobby').onclick = openSettings; $('btnSettingsTitle').onclick = openSettings; $('settingsClose').onclick = closeSettings;
// 確認視窗（木製布告欄 ui/notice_quit）：askConfirm(標題, 說明) → Promise<true/false>
let confirmCb = null;
function askConfirm(title, msg){
  $('confirmTitle').textContent = title; $('confirmMsg').textContent = msg;
  setImgBtn('confirmNo', 'btn_cancel', '取消'); setImgBtn('confirmYes', 'btn_confirm', '確認');
  $('confirmOverlay').classList.remove('hidden');
  return new Promise(res => { confirmCb = res; });
}
const closeConfirm = ok => { $('confirmOverlay').classList.add('hidden'); const cb = confirmCb; confirmCb = null; if (cb) cb(ok); };
$('confirmNo').onclick = () => closeConfirm(false);
$('confirmYes').onclick = () => closeConfirm(true);
$('btnExitGame').onclick = async () => {
  if (!G) return;
  $('settingsOverlay').classList.add('hidden'); const before = RT.pauseBeforeSettings; RT.paused = true; updatePauseBtns();
  if (!await askConfirm('確定要退出遊戲嗎？', '退出後這場遊戲會結束，並回到大廳。')){ RT.paused = before; updatePauseBtns(); return; }
  ['pickOverlay', 'settleOverlay'].forEach(id => $(id).classList.add('hidden'));
  G = null; RT = {}; await autoSave(); showLobby();
};

/* =====================================================================
   畫面
   ===================================================================== */
function phaseName(){ return { pick: '選取寶物', prep: '整備', battle: '戰鬥', settle: '結算' }[RT.phase] || ''; }
function updateTimers(){
  const pl = $('phaseLabel'), tm = $('timer');
  pl.textContent = phaseName() + (RT.paused ? '（暫停）' : '');
  let t = '';
  if (['pick', 'prep', 'settle'].includes(RT.phase)) t = Math.max(0, Math.ceil(RT.timeLeft));
  else if (RT.phase === 'battle' && RT.battle){ const b = RT.battle; t = b.t < CONFIG.battleTime ? Math.ceil(CONFIG.battleTime - b.t) : Math.max(0, Math.ceil(CONFIG.otTime - (b.t - CONFIG.battleTime) / CONFIG.otScale)); }
  tm.textContent = t; tm.classList.toggle('urgent', t !== '' && t <= 10);
  const isOT = RT.phase === 'battle' && RT.battle && RT.battle.t >= CONFIG.battleTime && !RT.battle.done;
  tm.classList.toggle('ot', !!isOT);
  if (isOT) pl.textContent = '⚡ 加速回合' + (RT.paused ? '（暫停）' : '');
  if ((RT.phase === 'prep' || RT.phase === 'pick') && !RT.paused && t !== '' && t <= 10 && t > 0 && RT.lastTick !== t){ RT.lastTick = t; AUDIO.sfx('countdown'); }
  if (RT.phase === 'pick') $('pickTimer').textContent = Math.max(0, Math.ceil(RT.timeLeft));
  if (RT.phase === 'settle') $('settleTimer').textContent = RT.paused ? '已暫停' : `${Math.max(0, Math.ceil(RT.timeLeft))} 秒後自動繼續`;
  $('btnFast').disabled = RT.phase !== 'prep';
}
function renderAll(){ if (!G) return; if (G.arenaBg === undefined || (G.arenaBg && !ASSETS.img(G.arenaBg))) G.arenaBg = pickArenaBg(); applyArenaBg(G.arenaBg); renderTop(); renderLeft(); renderMe(); renderShop(); renderOpps(); if (RT.phase !== 'battle') renderArenaIdle(); }
function renderTop(){
  const p = me();
  $('tRound').textContent = G.round; $('tGold').textContent = fmtG(p.gold); $('tLife').textContent = p.life + (p.maxLife !== CONFIG.startLife ? '/' + p.maxLife : '');
  const interest = Math.min(Math.floor(p.gold / CONFIG.interestPer), CONFIG.interestCap);
  // 入門模式：金幣旁顯示利息提示
  const ih = $('tInterest');
  if (ih){
    ih.classList.toggle('hidden', !isBeginner());
    if (isBeginner()) ih.innerHTML = interest >= CONFIG.interestCap ? `利息 <b>+${interest}</b>（已達上限）`
      : `利息 <b>+${interest}</b>｜再存 <b>${fmtG(CONFIG.interestPer - p.gold % CONFIG.interestPer)}</b> 金 → <b>+${interest + 1}</b>`;
  }
  $('goldInfo').dataset.tip = `<b>每回合戰鬥結束後的結算金</b><br>
    ① 本金：第 1～10 回合 ${CONFIG.baseIncomeEarly} 金，第 ${CONFIG.lateFromRound} 回合起 ${CONFIG.baseIncomeLate} 金<br>
    ② 利息：結算前每持有 ${CONFIG.interestPer} 金給 1 金，最多 ${CONFIG.interestCap} 金<br>
    ③ 勝利：${CONFIG.winGold} 金＋連勝獎金（2 連勝 4、3 連勝 6、4 連勝 8、5 連勝以上 10）<br>
    ④ 失敗：${CONFIG.lossGold} 金＋失去的生命 × ${CONFIG.lossGoldPerLife}<br>
    ⑤ 和局：與失敗相同（失去 ${CONFIG.drawLifeLoss} 生命）<br>
    <hr style="border-color:#333">目前利息：${interest} 金（再存 ${interest >= CONFIG.interestCap ? 0 : fmtG(CONFIG.interestPer - p.gold % CONFIG.interestPer)} 金可多 1 金）<br>目前連勝：${p.streak} 場`;
  $('tDmg').textContent = totalDmgValue(p);
  $('tDmg').parentElement.dataset.tip = `<b>傷害值</b>：戰鬥勝利時扣對手的生命<br>起始 1，勝利 +1（上限 6）、失敗或和局 −1（最低 1），寶物加成後上限 8<br>中後期加速：第 11 回合起 +1、第 16 回合起 +2、第 20 回合起 +3（不受上限限制）${lateDmgBonus() ? `<br>目前加速加成：+${lateDmgBonus()}` : ''}`; $('tStreak').innerHTML = p.streak >= 2 ? `${uiIco('streak', 'ui-ico streak-ico')}<b>${p.streak}</b>連勝` : '';
}
// 會成長的天生技能：目前增加多少
function passiveNow(p){
  const gr = PASSIVE_GROW[p.charId]; if (!gr) return '';
  const v = p[gr.key] || 0;
  return `<br><span class="num">目前已增加 ${v} ${gr.unit}</span>${v >= gr.cap ? '（已達上限）' : `（上限 +${gr.cap}）`}`;
}
function tipAttr(html){ return `data-tip="${esc(html)}"`; }
function renderLeft(){
  const p = me(), c = CHAR[p.charId];
  $('skillSlots').innerHTML = [['天生', c.passive, 'skill_passive'], ['主動', c.active, 'skill_active']].map(([k, s, img]) => {
    const ico = iconImg(`char/${p.charId}/${img}`, 'slot-ico');
    return `<div class="slot skill-slot" ${tipAttr(`<b>${esc(s.name)}</b>（${k}技能）<br>${esc(s.desc)}${k === '天生' ? passiveNow(p) : ''}`)}>${ico ? ico + `<span class="sk-tag">${k}</span>` : `${k}<br>${esc(s.name)}`}</div>`;
  }).join('');
  let ts = '';
  for (let i = 0; i < CONFIG.maxTreasures; i++){
    const t = p.treasures[i];
    if (!t){ ts += `<div class="slot empty">空</div>`; continue; }
    const v = tInfo(t), def = TREASURE[t.id];
    let extra = '';
    extra = `<hr style="border-color:#333"><b>目前累積</b>：${tAccText(p, t)}`;
    const usable = def.active && t.uses < v.max;
    ts += `<div class="slot t${t.tier} ${usable ? 'usable' : ''}" ${usable ? `data-use="${i}"` : ''} ${tipAttr(`<b>${esc(tName(t))}</b><br>${esc(v.desc)}${extra}`)}>${ASSETS.img('treasure/' + t.id) ? iconImg('treasure/' + t.id, 'slot-ico') : esc(def.name)}${def.active ? `<br><small>${v.max - t.uses}次</small>` : ''}</div>`;
  }
  $('treasureSlots').innerHTML = ts;
  const list = sortedFlows(p);
  $('flowSlots').innerHTML = list.length ? list.map(f => {
    const pts = flowPoints(p, f.id), lv = flowLevel(p, f.id);
    const next = LEVEL_PTS[lv], prev = lv ? LEVEL_PTS[lv - 1] : 0;
    const lvDesc = FLOW_LEVEL_DESC[f.id];
    const cardsHtml = CARDS.filter(c => c.flows.includes(f.id) && p.cards[c.id]).sort((a, b) => p.cards[b.id] - p.cards[a.id]).map(c =>
      `<span class="r-${c.rarity}">【${RARITY[c.rarity].name}】${esc(c.name)}</span> ×${p.cards[c.id]}：${hlNum(c.desc[Math.min(p.cards[c.id], c.desc.length) - 1])}`).join('<br>');
    const tip = `${flowTag(f.id)}　${lvTag(lv)}｜${pts} 點<br>`
      + (lv ? `目前效果：${hlNum(lvDesc[lv - 1])}<br>` : '') + (next ? `下一級（${next} 點）：${hlNum(lvDesc[lv])}<br>` : '已達最高等級<br>')
      + `<hr style="border-color:#333">${cardsHtml}`;
    const pct = next ? (pts - prev) / (next - prev) * 100 : 100;
    return `<div class="flow-row c${next ? '' : ' maxed'}" style="border-left-color:${f.color}" data-tip-cls="big" ${tipAttr(tip)}>
      <span class="nm">${iconImg('flow/' + f.id, 'ico-s')}${flowTag(f.id)}</span>
      <div class="pb"><i style="width:${pct}%;background:${next ? f.color : '#f5c542'}"></i><span>${next ? `${pts}/${next}` : pts}</span></div>
      <span class="lv">${lvTag(lv)}</span></div>`;
  }).join('') : '<div class="dim" style="font-size:12px">尚未擁有流派</div>';
}
function tAccText(p, t){
  const a = t.acc || {}, v = tInfo(t), g = a.gold || 0;
  const G_ = x => `<span class="num">${fmtG(x)}</span>`;
  switch (t.id){
    case 'potion': return `回復 ${G_(a.heal || 0)} 點生命`;
    case 'vip': return `本回合免費刷新剩 ${G_(Math.max(0, vipFreeLeft(p)))} 次`;
    case 'deposit': case 'chest': case 'reaper': case 'loser': case 'sword': case 'bonus': return `已獲得 ${G_(g)} 金幣`;
    case 'bloodgem': return `已獲得 ${G_(g)} 金幣，失去 ${G_(a.lost || 0)} 點生命`;
    case 'shelf': return `商店目前 ${G_(shopSlots(p))} 格`;
    case 'bounty': return `傷害值 +1，已獲得 ${G_(g)} 金幣`;
    case 'farmer': return `已獲得 ${G_(g)}${v.cap ? ' / ' + v.cap : ''} 金幣`;
    case 'shield': return `已抵擋 ${G_(t.uses)} / ${v.v} 次（免除 ${G_(a.blocked || 0)} 點生命損失）`;
    case 'blackcard': return `已觸發 ${G_(a.trig || 0)} 次`;
    case 'gift': return `已獲得 ${G_(a.cards || 0)} 張流派卡`;
    case 'chainmail': return `已減少 ${G_(a.blocked || 0)} 點玩家傷害`;
    case 'coupon': return `共獲得 ${G_(a.refresh || 0)} 次，免費刷新剩 ${G_(p.freeRefresh)} 次（與其他寶物合計）`;
    case 'amulet': return `已使用 ${G_(t.uses)} / ${v.max} 次，回復 ${G_(a.heal || 0)} 點生命`;
    case 'healgem': return `已回復 ${G_(a.heal || 0)} 點生命`;
    case 'bundle': return `已折抵 ${G_(g)} 金幣`;
    case 'regular': return `已獲贈 ${G_(a.refresh || 0)} 次免費刷新`;
    case 'plate': return `已使用 ${G_(t.uses)} / ${v.max} 次，獲得 ${G_(a.cards || 0)} 張流派卡`;
    case 'loyalty': return `目前連續 ${G_(t.n || 0)} / ${v.v} 張${t.n ? `（${(t.chain || []).map(f => FLOW[f].name).join('、')}）` : ''}，已獎勵 ${G_(a.cards || 0)} 張`;
    case 'monkey': return `已使用 ${G_(t.uses)} / ${v.max} 次`;
    case 'vampire': return `已吸取 ${G_(a.heal || 0)} 點生命`;
    case 'paradise': return `已觸發 ${G_(a.trig || 0)} 次，回復 ${G_(a.heal || 0)} 點生命`;
    case 'dice': return `獲得 ${G_(g)} 金幣`;
    case 'bitter': return `已生效 ${G_(t.uses || 0)} / ${v.v} 次`;
    case 'thief': return t.left > 0 ? `還剩 ${G_(t.left)} 回合，目前戰敗 ${G_(t.losses)} 次（預計 ${G_(Math.max(0, v.v - 10 * t.losses))} 金幣）` : `已獲得 ${G_(g)} 金幣`;
    case 'dca': return `已獲得 ${G_(g)} 金幣${RT.phase === 'prep' ? (p.rs.buys ? '（本回合已購買）' : '（本回合尚未購買）') : ''}`;
  }
  return '—';
}
function renderMe(){
  const p = me(), c = CHAR[p.charId], s = computeStats(p), sp = spiritPreview(p);
  $('mePanel').innerHTML = `<div class="avatar">${charPic(c.id, 'portrait')}</div><h2>${esc(c.name)}</h2>
    <div class="me-stats">
      <div><span>等級</span><b>${s.level}</b></div>
      <div><span>血量</span><b>${fmt(s.maxHp)}</b></div>
      <div ${tipAttr(`魔力回復：每秒 ${fmt(s.mregen, 1)}`)}><span>魔量</span><b>${CONFIG.maxMana}（+${fmt(s.mregen, 1)}/秒）</b></div>
      <div><span>攻擊力</span><b>${fmt(s.atkShow)}</b></div>
      <div><span>攻擊速度</span><b>${fmt(s.asFinal, 2)}/秒</b></div>
      <div ${tipAttr(`暴擊傷害倍率 ×${fmt(s.critMult, 2)}`)}><span>暴擊率</span><b>${fmt(s.crit, 1)}%</b></div>
      <div ${tipAttr('閃避率上限 75%')}><span>閃避率</span><b>${fmt(s.dodge, 1)}%</b></div>
      <div ${tipAttr('擁有任何一張精靈流卡片時，戰鬥開始會召喚精靈，分擔 ' + s.share + '% 傷害')}><span>精靈血量</span><b>${sp ? sp.first + (sp.twin ? `（＋${sp.twin}）` : '') : '—'}</b></div>
    </div>`;
}
function renderShop(){
  if (!G) return;
  const p = me(), body = $('shopBody'), closed = $('shopClosed');
  const open = RT.phase === 'prep' && RT.timeLeft > CONFIG.shopLockLast;
  body.classList.toggle('hidden', !open); closed.classList.toggle('hidden', open);
  if (!open){ closed.innerHTML = RT.phase === 'prep' ? '即將進入戰鬥<br>選取區已關閉' : RT.phase === 'battle' ? '戰鬥中' : '整備階段才能購買'; renderShopCards(); return; }
  body.classList.toggle('refreshing', RT.shopBusy > 0);
  const lock = RT.paused;
  const rCost = Math.max(0, CONFIG.randomCost - buyDiscount(p)), rp = refreshPrice(p);
  const plateIdx = p.treasures.findIndex(t => t.id === 'plate' && t.uses < tInfo(t).max);
  const monkeyIdx = p.treasures.findIndex(t => t.id === 'monkey' && t.uses < tInfo(t).max);
  RT.shopCardsHtml = p.shop.map((e, i) => {
    if (!e) return `<div class="tcg empty"><div class="tcg-name">（沒有可出現的卡）</div></div>`;
    const cd = CARD[e.id], n = cardCount(p, e.id), max = RARITY[cd.rarity].max;
    const cost = cardPrice(p, e.id);
    const can = !lock && p.gold >= cost && entryBuyable(p, e);
    const nextDesc = cd.desc[Math.min(n, cd.desc.length - 1)];
    const tip = `<b>${esc(cd.name)}</b>（${cd.flows.map(f => flowTag(f)).join('＋')}｜${RARITY[cd.rarity].name}｜每張 +${RARITY[cd.rarity].pts} 流派點數）<br>` + cd.desc.map((d, k) => `${k + 1 === n ? '▶ ' : ''}第 ${k + 1} 張：${hlNum(d)}`).join('<br>');
    return tcgCard(cd, { attrs: `data-buy="${i}" ${tipAttr(tip)}`, cls: can ? '' : 'disabled', desc: (n ? '下一張：' : '') + hlNum(nextDesc),
      foot: `<span>${n ? `已有 ${n}/${max}` : ''}${e.special ? ' ✨' : ''}</span><span class="tcg-cost">${uiIco('gold')} ${cost}</span>` });
  }).join('');
  // 商店下方的工具按鈕：圖示＋簡短文字；詳細說明滑鼠停留 1 秒後才出現
  const left = vipFreeLeft(p) + p.freeRefresh;
  RT.shopToolsHtml = [
    toolBtn('random', 'ui/btn_random', '🎲', '隨機', `${uiIco('gold')} ${rCost}`, lock || p.gold < rCost,
      `<b>隨機抽卡</b><br>花 ${rCost} 金幣，隨機獲得 1 張普通流派卡（不影響商店上的卡）`),
    toolBtn('lock', p.shopLocked ? 'ui/btn_lock' : 'ui/btn_unlock', p.shopLocked ? '🔒' : '🔓', p.shopLocked ? '已鎖定' : '鎖定', p.shopLocked ? '點擊解除' : '免費', false,
      `<b>${p.shopLocked ? '商店已鎖定' : '鎖定商店'}</b><br>鎖定後，下回合開始時保留目前這些卡<br>購買商店的卡或手動刷新會自動解除鎖定`, p.shopLocked ? 'on' : ''),
    toolBtn('refresh', 'ui/btn_refresh', '🔄', '刷新', rp.cost === 0 ? `免費 ${left}` : `${uiIco('gold')} ${rp.cost}`, lock || p.gold < rp.cost,
      `<b>刷新商店</b><br>${rp.cost === 0 ? `免費刷新（剩 ${left} 次）` : `花 ${rp.cost} 金幣`}，換一批新的流派卡`),
    plateIdx >= 0 ? toolBtn('plate', 'treasure/plate', '🍽️', '大盤子', `${uiIco('gold')} 40`, lock || p.gold < 40,
      `<b>大盤子</b><br>花 40 金幣，買下商店上全部的流派卡<br>剩 ${tInfo(p.treasures[plateIdx]).max - p.treasures[plateIdx].uses} 次`, '', `data-idx="${plateIdx}"`) : '',
    monkeyIdx >= 0 ? toolBtn('monkey', 'treasure/monkey', '🐒', '猴子魔法', `剩 ${tInfo(p.treasures[monkeyIdx]).max - p.treasures[monkeyIdx].uses} 次`, lock,
      `<b>猴子魔法</b><br>免費刷新商店，並隨機出現 3 張稀有卡`, '', `data-idx="${monkeyIdx}"`) : '',
  ].join('');
  RT.shopNote = (buyDiscount(p) ? `本次購買折扣 -${buyDiscount(p)}　` : '') + (lock ? '暫停中無法購買' : '');
  body.innerHTML = '';
  renderShopCards();
}
// TCG 卡片：上方插圖（右上角流派圖示）、中間卡名、下方說明；卡色依流派（雙流派兩色）、邊框依稀有度
function tcgCard(cd, o = {}){
  const c1 = FLOW_COLOR[cd.flows[0]], c2 = FLOW_COLOR[cd.flows[1] || cd.flows[0]];
  const art = iconImg('card/' + cd.id, 'tcg-img') || iconImg('flow/' + cd.flows[0], 'tcg-img');
  return `<div class="tcg rc-${cd.rarity} ${o.cls || ''}" style="--c1:${c1};--c2:${c2}" ${o.attrs || ''}>
    <div class="tcg-art">${art}<span class="tcg-flows">${cd.flows.map(f => iconImg('flow/' + f, 'tcg-fico') || flowTag(f, FLOW[f].name[0])).join('')}</span><span class="tcg-rar">${RARITY[cd.rarity].name}</span></div>
    <div class="tcg-name">${esc(cd.name)}</div>
    <div class="tcg-sub">${cd.flows.map(f => FLOW[f].name).join('＋')}</div>
    <div class="tcg-desc">${o.desc != null ? o.desc : hlNum(cd.desc[0])}</div>
    ${o.foot ? `<div class="tcg-foot">${o.foot}</div>` : ''}</div>`;
}
function toolBtn(act, img, emoji, label, sub, disabled, tip, cls = '', attrs = ''){
  const ico = iconImg(img, 'tool-ico') || `<span class="tool-emo">${emoji}</span>`;
  return `<button class="tool-btn ${cls}" data-act="${act}" ${attrs} ${disabled ? 'disabled' : ''} data-tip-delay="1" ${tipAttr(tip)}>${ico}<span class="tool-lb">${label}</span><span class="tool-sub">${sub}</span></button>`;
}
// 整備階段：場地左邊站自己的角色，右邊（戰鬥時對手的位置）是卡牌商店，商店下方是工具按鈕
// 角色用跟戰鬥畫面完全相同的排版（.fighters／.fighter），大小與腳底位置才會一致
function renderShopCards(){
  if (!G || RT.phase !== 'prep' || RT.arenaEls) return;
  const p = me(), open = RT.timeLeft > CONFIG.shopLockLast;
  const fr = charFrames(p.charId, 'idle');
  const st = computeStats(p), sp = spiritPreview(p);
  const detail = `<b>${esc(CHAR[p.charId].name)}</b>　等級 ${st.level}<br>血量 ${fmt(st.maxHp)}｜魔量 ${CONFIG.maxMana}（每秒 +${fmt(st.mregen, 1)}）<br>攻擊力 ${fmt(st.atkShow)}｜攻擊速度 ${fmt(st.asFinal, 2)}/秒${st.asOverAtk ? `（溢出轉攻擊力 +${st.asOverAtk}）` : ''}<br>暴擊率 ${fmt(st.crit, 1)}%（暴擊傷害 ×${fmt(st.critMult, 2)}）<br>閃避率 ${fmt(st.dodge, 1)}%（上限 75%）<br>精靈血量 ${sp ? sp.first + (sp.twin ? `（＋${sp.twin}）` : '') : '—'}`;
  const framed = k => ASSETS.img('ui/bar_' + k) ? ' framed' : '';
  const fighter = (side, hide) => `<div class="fighter ${side}" ${hide ? 'style="visibility:hidden"' : ''}><div class="spirits"></div>
      <div class="name">${esc(p.name || '你')}</div><div class="cname">${esc(CHAR[p.charId].name)}<span class="lv">Lv<b>${charLevel(p)}</b></span></div>
      <div class="avatar">${fr.length ? `<img class="spr" src="${fr[0]}" alt="">` : `<span class="emo">${CHAR[p.charId].icon}</span>`}</div>
      <div class="bar2 hp${framed('hp')}" style="--seg:${500 / st.maxHp * 100}%;--sub:${50 / st.maxHp * 100}%"><i style="width:100%"></i><b class="grid"></b><span>${fmt(st.maxHp)} / ${fmt(st.maxHp)}</span></div>
      <div class="bar2 mp${framed('mp')}"><i style="width:0%"></i><b class="grid"></b></div>
      <div class="fstats" ${tipAttr(detail)}>${statsHtml(fmt(st.atkShow), fmt(st.asFinal, 2), fmt(st.crit) + '%', fmt(st.dodge) + '%')}</div><div class="fstatus"></div></div>`;
  const shop = open
    ? `<div id="shopCards" class="${RT.shopBusy > 0 ? 'refreshing' : ''}">${RT.shopCardsHtml || ''}</div>
       <div class="shop-tools">${RT.shopToolsHtml || ''}</div>
       <div class="shop-hint">${RT.shopNote || '整備中｜倒數結束後進入戰鬥'}</div>`
    : `<div id="arenaMsg">即將進入戰鬥<br><span style="font-size:14px">卡牌商店已關閉</span></div>`;
  const many = open && p.shop.length >= 4 ? ' many' : '';
  $('arena').innerHTML = `<div id="battleClock" style="visibility:hidden">25</div><div class="fighters prep${many}">${fighter('left')}${fighter('right', true)}</div>
    <div class="prep-shop${many}"><div class="prep-shop-in">${shop}</div></div>`;
  fitPrepShop();
}
// 商店塞不下時（小螢幕、卡片多）整組等比例縮小
function fitPrepShop(){
  const box = document.querySelector('#arena .prep-shop'), inn = box && box.firstElementChild;
  if (!inn) return;
  inn.style.transform = '';
  const s = Math.min(1, (box.clientHeight - 12) / inn.scrollHeight, (box.clientWidth - 8) / inn.scrollWidth);
  if (s < 1) inn.style.transform = `scale(${s.toFixed(3)})`;
}
window.addEventListener('resize', () => fitPrepShop());
$('arena').addEventListener('click', e => {
  const c = e.target.closest('[data-buy]'), a = e.target.closest('[data-act]');
  if (c && !c.classList.contains('disabled')) shopAction('buy', +c.dataset.buy);
  else if (a && a.dataset.act === 'lock') toggleShopLock();
  else if (a && !a.disabled) shopAction(a.dataset.act, a.dataset.idx !== undefined ? +a.dataset.idx : undefined);
});
$('treasureSlots').addEventListener('click', e => {
  const u = e.target.closest('[data-use]'); if (!u || !G || RT.paused) return;
  const i = +u.dataset.use, t = me().treasures[i];
  if (t.id === 'plate' || t.id === 'monkey') return shopAction(t.id, i);
  if (t.id === 'amulet' && RT.phase !== 'prep' && RT.phase !== 'pick'){ toast('只能在整備階段使用'); return; }
  if (useTreasure(me(), i)){ toast(`使用 ${TREASURE[t.id].name}`); renderAll(); } else toast('目前無法使用（金幣不足、次數用完或生命已滿）');
});
$('shopBody').addEventListener('click', e => {
  const c = e.target.closest('[data-buy]'), a = e.target.closest('[data-act]');
  if (c && !c.classList.contains('disabled')) shopAction('buy', +c.dataset.buy);
  else if (a && a.dataset.act === 'lock') toggleShopLock();
  else if (a && !a.disabled) shopAction(a.dataset.act, a.dataset.idx !== undefined ? +a.dataset.idx : undefined);
});
function renderOpps(){
  const list = G.players.filter(p => !p.isHuman).sort((a, b) => (b.alive - a.alive) || (b.life - a.life));
  $('oppList').innerHTML = list.map(p => {
    const c = CHAR[p.charId];
    return `<div class="opp ${p.alive ? '' : 'out'} ${RT.opponentId === p.id ? 'cur' : ''}" data-tip-cls="big" ${tipAttr(`<b>${esc(p.name)}</b>｜${esc(c.name)}｜等級 ${charLevel(p)}<br>生命 ${p.life}｜傷害值 ${totalDmgValue(p)}<br>寶物：${p.treasures.map(t => esc(tName(t))).join('、') || '無'}<hr style="border-color:#333">${sortedFlows(p).map(f => `${flowTag(f.id)} ${lvTag(flowLevel(p, f.id))}（${flowPoints(p, f.id)} 點）`).join('<br>') || '尚未擁有流派'}`)}>
      <div class="opp-row">${charPic(p.charId, 'avatar', 'opp-ava')}
        <div class="opp-mid"><div class="opp-name">${esc(p.name)}</div><div class="opp-sub">${p.alive ? `<span class="od">${uiIco('dmg')} ${totalDmgValue(p)}　</span>${uiIco('life')} ${p.life}` : '第 ' + p.rank + ' 名'}</div>${RT.opponentId === p.id ? '<div class="loss opp-cur">本回合對手</div>' : ''}</div>
        <div class="opp-lv">Lv<b>${charLevel(p)}</b></div></div>
      <div class="lifebar"><i style="width:${Math.max(0, p.life) / CONFIG.startLife * 100}%"></i></div></div>`;
  }).join('') + (RT.opponentId === 'ghost' ? `<div class="opp cur"><div class="top"><span>👻 ${esc(RT.myMatch.b.name)}</span></div><div class="dim">本回合對手（幽靈）</div></div>` : '');
}
function renderArenaIdle(){
  RT.arenaEls = null;
  if (RT.phase === 'prep') return renderShopCards();
  const msg = RT.phase === 'pick' ? '選擇寶物中…' : RT.phase === 'prep' ? '整備中<br><span style="font-size:14px">倒數結束後進入戰鬥</span>' : RT.phase === 'settle' ? '結算中…' : '';
  $('arena').innerHTML = `<div id="arenaMsg">${msg}</div>`;
}
function buildArena(){
  const b = RT.battle;
  const fh = (f, side) => `<div class="fighter ${side}${charFrames(f.charId, 'death').length ? '' : ' fall'}" id="f${side}"><div class="spirits"></div>
      <div class="name">${esc(f.name)}${f.p.isGhost ? ' 👻' : ''}</div>
      <div class="cname">${esc(CHAR[f.charId].name)}<span class="lv">Lv<b>${f.s.level}</b></span></div>
      <div class="avatar">${charFrames(f.charId, 'idle').length ? `<img class="spr" src="${charFrames(f.charId, 'idle')[0]}" alt="">` : `<span class="emo">${CHAR[f.charId].icon}</span>`}</div>
      <div class="bar2 hp${ASSETS.img('ui/bar_hp') ? ' framed' : ''}"><i></i><b class="grid"></b><span></span></div><div class="bar2 mp${ASSETS.img('ui/bar_mp') ? ' framed' : ''}"><i></i><b class="grid"></b></div><div class="fstats"></div><div class="fstatus"></div></div>`;
  applyArenaBg(G.arenaBg);   // 戰鬥與整備共用同一張場地背景
  RT.anim = { L: { state: 'idle', since: performance.now(), until: 0 }, R: { state: 'idle', since: performance.now(), until: 0 } };
  $('arena').innerHTML = `<div id="battleClock">25</div><div class="fighters">${fh(b.A, 'left')}${fh(b.B, 'right')}</div>`;
  const get = side => { const el = $('f' + side); return { box: el, hpBar: el.querySelector('.bar2.hp'), avatar: el.querySelector('.avatar'), spr: el.querySelector('.spr'), hp: el.querySelector('.hp i'), hpt: el.querySelector('.hp span'), mp: el.querySelector('.mp i'), st: el.querySelector('.fstatus'), sp: el.querySelector('.spirits'), fs: el.querySelector('.fstats') }; };
  RT.arenaEls = { L: get('left'), R: get('right') };
  updateArena();
}
// 角色動作：idle / attack / hurt / skill / victory / death
// 程式動作效果（衝刺、技能發光）：重新加上 class 讓動畫從頭播放，播完移除
function fx(el, cls, ms){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); }
function setAnim(s, state, ms){ if (!RT.anim) return; const a = RT.anim[s]; if (a.state === 'death' || a.state === 'victory') return; a.state = state; a.since = performance.now(); a.until = ms ? a.since + ms : 0; }
function updateSprites(){
  const b = RT.battle, E = RT.arenaEls, now = performance.now();
  for (const [f, s] of [[b.A, 'L'], [b.B, 'R']]){
    const el = E[s].spr, a = RT.anim[s]; if (!el) continue;
    if (a.until && now > a.until){ a.state = 'idle'; a.since = now; a.until = 0; }
    const fr = charFrames(f.charId, a.state); if (!fr.length) continue;
    let i = Math.floor((now - a.since) / 83);
    i = (a.state === 'idle') ? i % fr.length : Math.min(i, fr.length - 1);
    if (el.getAttribute('src') !== fr[i]) el.setAttribute('src', fr[i]);
  }
}
// 戰鬥數值：圖示（比文字大一倍）＋像素數字
function statsHtml(atk, as, crit, dodge){
  return [['atk', atk], ['as', as], ['crit', crit], ['dodge', dodge]].map(([k, v]) => `<span class="st">${statIco(k)}<b>${v}</b></span>`).join('');
}
function updateArena(){
  const b = RT.battle, E = RT.arenaEls; if (!E) return;
  updateSprites();
  for (const [f, el, side] of [[b.A, E.L, 'left'], [b.B, E.R, 'right']]){
    el.hp.style.width = Math.max(0, f.hp / f.maxHp * 100) + '%';
    // 每 500 血一大格、每 50 血一小格；所有角色血條一樣長，血越多格子越密
    if (el.hpMax !== f.maxHp){ el.hpMax = f.maxHp; el.hpBar.style.setProperty('--seg', (500 / f.maxHp * 100) + '%'); el.hpBar.style.setProperty('--sub', (50 / f.maxHp * 100) + '%'); }
    el.hpt.textContent = `${Math.max(0, Math.ceil(f.hp))} / ${fmt(f.maxHp)}`;
    const sp = f.spirits;                                     // 陣亡的精靈也保留位置（隱藏），角色才不會上下移動
    el.sp.innerHTML = sp.map(x => `<div class="sp${x.hp > 0 ? '' : ' gone'}">${iconImg('flow/spirit', 'sp-ico') || '🧚'}<div class="bar2"><i style="width:${x.hp / x.max * 100}%"></i><span>${Math.ceil(x.hp)}/${x.max}</span></div></div>`).join('');
    el.fs.innerHTML = statsHtml(Math.round(curAtk(f, b.t)), curAs(f, b.t).toFixed(2), Math.round(curCrit(f, b.t)) + '%', Math.round(curDodge(f, b.t)) + '%');
    const stTxt = (f.poison > 0 ? `<span class="fs-poison">${iconImg('ui/status_poison', 'fs-ico') || iconImg('flow/poison', 'fs-ico') || '☠️'}<b>${f.poison}</b><span class="px">層</span></span>` : '') + (stunned(f, b.t) ? '<span class="fs-stun px">💫 暈眩</span>' : '');
    if (el.stHtml !== stTxt){ el.stHtml = stTxt; el.st.innerHTML = stTxt; }
    el.mp.style.width = (f.mana / CONFIG.maxMana * 100) + '%';
    el.box.classList.toggle('dead', f.hp <= 0);
  }
  const clock = $('battleClock');
  if (b.done){ clock.textContent = b.result === 'draw' ? '和局' : (b.result === 'A' ? '勝利！' : '失敗'); clock.className = ''; return; }
  const ot = b.t >= CONFIG.battleTime;
  // 倒數統一顯示在上方；場地只在加速回合時顯示提示
  clock.className = ot ? 'ot' : '';
  clock.textContent = ot ? '⚡ 加速回合' : '';
}

/* tooltip */
const tipEl = $('tooltip');
let tipTimer = null, tipFor = null;
window.LAST_TOUCH = 0;
document.addEventListener('mouseover', e => {
  if (Date.now() - window.LAST_TOUCH < 1200) return;   // 觸控點擊後瀏覽器模擬的滑鼠事件：不顯示（手機用長按）
  const t = e.target.closest('[data-tip]');
  if (t === tipFor) return;
  tipFor = t; clearTimeout(tipTimer);
  if (!t){ tipEl.classList.add('hidden'); return; }
  const show = () => { if (tipFor === t){ tipEl.innerHTML = t.dataset.tip; tipEl.className = t.dataset.tipCls || ''; placeTip(); } };
  if (t.dataset.tipDelay){ tipEl.classList.add('hidden'); tipTimer = setTimeout(show, 1000); } else show();   // 工具按鈕：停留 1 秒才出現
});
const mouse = { x: 0, y: 0 };
function placeTip(){
  if (tipEl.classList.contains('hidden')) return;
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  // 舞台有縮放：把滑鼠位置換算成舞台座標
  const r = $('stage').getBoundingClientRect(), z = STAGE_SCALE || 1;
  const sw = r.width / z, sh = r.height / z;
  const x = (mouse.x - r.left) / z, y = (mouse.y - r.top) / z;
  if (tipEl.dataset.touch){   // 長按：放在手指上方，避免被手指擋住；上方放不下才放下方
    tipEl.style.left = Math.max(8, Math.min(x - w / 2, sw - w - 8)) + 'px';
    tipEl.style.top = (y - h - 28 >= 8 ? y - h - 28 : Math.min(y + 28, sh - h - 8)) + 'px';
    return;
  }
  tipEl.style.left = Math.min(x + 14, sw - w - 8) + 'px';
  tipEl.style.top = Math.max(8, Math.min(y + 14, sh - h - 8)) + 'px';
}
document.addEventListener('mousemove', e => { if (Date.now() - window.LAST_TOUCH < 1200) return; mouse.x = e.clientX; mouse.y = e.clientY; placeTip(); });

/* =====================================================================
   標題畫面、選擇角色、遊戲資訊（圖鑑）
   ===================================================================== */
let selectedDiff = 'normal';
let customNpcs = Array.from({ length: 7 }, () => ({ charId: 'random', tier: 'mid' }));
const DIFF_DESC = { beginner: '第一次玩建議從這裡開始', easy: 'NPC：1 位中階＋6 位初階', normal: 'NPC：4 位中階＋2 位初階＋1 位高階', hard: 'NPC：3 位高階＋4 位中階', custom: '自由選擇 7 位 NPC 的角色與等級' };
const showScreen = id => ['title', 'lobby', 'game'].forEach(s => $(s).classList.toggle('hidden', s !== id));

// ---- 標題畫面 ----
function renderTitle(){
  $('diffMenu').innerHTML = Object.entries(DIFFICULTIES).map(([k, d]) => (ASSETS.img('ui/btn_' + k)
      ? `<button class="menu-btn art-btn" data-diff="${k}" title="${DIFF_DESC[k]}"><img src="${ASSETS.img('ui/btn_' + k)}" alt="${d.name}"></button>`
      : `<button class="menu-btn wood-clean ${k === 'beginner' ? 'beginner-btn' : ''}" data-diff="${k}" title="${DIFF_DESC[k]}"><b class="px">${d.name}</b>${k === 'beginner' ? `<small>${DIFF_DESC[k]}</small>` : ''}</button>`)).join('');
  const saved = SAVE.data && SAVE.data.game;
  $('btnContinue').classList.toggle('hidden', !saved);
  if (saved) {
    const info = `第 ${saved.round} 回合｜${esc(CHAR[saved.players[0].charId].name)}｜${(DIFFICULTIES[saved.difficulty] || DIFFICULTIES.normal).name}`;
    const art = ASSETS.img('ui/btn_continue');
    $('btnContinue').classList.toggle('art-btn', !!art);
    $('btnContinue').classList.toggle('wood-clean', !art);
    $('btnContinue').innerHTML = art ? `<img src="${art}" alt="繼續遊戲"><small class="cont-info">${info}</small>` : `<b>繼續遊戲</b><small>${info}</small>`;
  }
  const ico = (el, html) => { $(el).innerHTML = html; };
  ico('bookIcoChar', charPic(pick(CHARACTERS).id, 'avatar'));
  ico('bookIcoTre', iconImg('treasure/gift', 'pic') || '🎁');
  ico('bookIcoFlow', iconImg('flow/atk', 'pic') || '📜');
  // 圖鑑分頁按鈕用跟左側選單相同的圖示
  ico('tabIcoChar', $('bookIcoChar').innerHTML); ico('tabIcoTre', $('bookIcoTre').innerHTML); ico('tabIcoFlow', $('bookIcoFlow').innerHTML);
  // 遊戲名稱：有 LOGO 圖（ui/logo）就用圖
  const logo = ASSETS.img('ui/logo');
  $('titleLogo').innerHTML = logo ? `<img src="${logo}" alt="練武室 Auto Dojo">` : '練武室';
  updateSaveStatus();
  startTitleHero();
}
// 中間的角色：隨機一隻，持續備戰、攻擊
let heroTimer = null;
function startTitleHero(){
  clearInterval(heroTimer);
  const withArt = CHARACTERS.filter(c => charFrames(c.id, 'idle').length);
  const c = pick(withArt.length ? withArt : CHARACTERS);
  $('titleHeroName').textContent = c.name;
  const el = $('titleHero');
  if (!charFrames(c.id, 'idle').length){ el.innerHTML = `<span class="emo">${c.icon}</span>`; return; }
  el.innerHTML = '<img class="spr" alt="">';
  const img = el.querySelector('img');
  // 動作表：待機 → 攻擊 → 待機 → 攻擊 → 待機 → 技能
  const seq = [['idle', 1600], ['attack', 450], ['idle', 1400], ['attack', 450], ['idle', 1600], ['skill', 800]];
  let k = 0, since = performance.now();
  heroTimer = setInterval(() => {
    if ($('title').classList.contains('hidden')) return;
    const now = performance.now();
    if (now - since > seq[k][1]){ k = (k + 1) % seq.length; since = now; }
    const fr = charFrames(c.id, seq[k][0]);
    const i = seq[k][0] === 'idle' ? Math.floor((now - since) / 83) % fr.length : Math.min(Math.floor((now - since) / 83), fr.length - 1);
    if (img.getAttribute('src') !== fr[i]) img.setAttribute('src', fr[i]);
    el.classList.toggle('atk', seq[k][0] === 'attack');
  }, 50);
}
$('diffMenu').addEventListener('click', e => {
  const b = e.target.closest('[data-diff]'); if (!b) return;
  selectedDiff = b.dataset.diff;
  if (selectedDiff === 'custom'){ renderCustom(); $('customOverlay').classList.remove('hidden'); }
  else showCharSelect();
});
// 自訂難度（招募卷軸）：8 格＝玩家＋7 位 NPC；點頭像依序換角色（？＝隨機），下方箭頭切換等級
let customPlayer = 'random';
const TIERS = ['novice', 'mid', 'high'];
function renderCustom(){
  const cell = (i, c) => {
    const isP = i < 0, id = isP ? customPlayer : c.charId, rnd = id === 'random';
    const face = rnd ? (iconImg('ui/recruit_q', 'rc-q') || '<span class="rc-q emo">？</span>') : charPic(id, 'avatar', 'rc-ava');
    const tier = isP ? `<div class="rc-tier"><span class="tier-tag t-off">你</span></div>`
      : `<div class="rc-tier"><button class="rc-arr l" data-ci="${i}" data-step="-1"></button><span class="tier-tag t-${c.tier}">${NPC_TIER_NAME[c.tier]}</span><button class="rc-arr" data-ci="${i}" data-step="1"></button></div>`;
    return `<div class="rc"><div class="rc-lbl">${isP ? '玩家' : 'NPC ' + (i + 1)}</div>
      <button class="rc-frame ${isP ? 'p' : ''}" data-ci="${i}" data-cycle="1" title="點擊換下一位">${face}<span class="rc-name">${rnd ? '隨機' : esc(CHAR[id].name)}</span></button>${tier}</div>`;
  };
  $('customPanel').innerHTML = cell(-1) + customNpcs.map((c, i) => cell(i, c)).join('');
  setImgBtn('customCancel', 'btn_cancel', '取消');
  setImgBtn('customOk', 'btn_next', customPlayer === 'random' ? '下一步：抽角色' : '開始遊戲');
}
$('customPanel').addEventListener('click', e => {
  const b = e.target.closest('[data-ci]'); if (!b) return;
  const i = +b.dataset.ci;
  if (b.dataset.cycle){
    const ids = ['random', ...CHARACTERS.map(c => c.id)];
    const cur = i < 0 ? customPlayer : customNpcs[i].charId, nx = ids[(ids.indexOf(cur) + 1) % ids.length];
    if (i < 0) customPlayer = nx; else customNpcs[i].charId = nx;
  } else if (b.dataset.step){
    const t = customNpcs[i];
    t.tier = TIERS[(TIERS.indexOf(t.tier) + +b.dataset.step + TIERS.length) % TIERS.length];
  }
  renderCustom();
});
$('customCancel').onclick = () => $('customOverlay').classList.add('hidden');
// 玩家格選了角色就直接開始；還是「？」就去拉霸機抽
$('customOk').onclick = () => {
  $('customOverlay').classList.add('hidden');
  if (customPlayer === 'random') showCharSelect(); else { selectedChar = customPlayer; startNewGame(customPlayer); }
};
$('btnContinue').onclick = () => enterGame(clone(SAVE.data.game));

// ---- 選擇角色：拉霸機 ----
// 玩家拉下拉霸 → 3 格轉 5 秒（第 1、2、3 格依序停下；轉的時候點任何地方立刻出結果）
// 3 格各出現 1 個不重複的角色；每格可以「重選」1 次（那一格往上捲 2 格，換成新角色）；點一格選定，再按開始遊戲
const SLOT = { state: 'idle', reels: [null, null, null], rerolled: [false, false, false], sel: -1, timers: [] };
const SLOT_TIME = [3000, 4000, 5000];      // 三格各自停下的時間（毫秒）
function showCharSelect(){
  showScreen('lobby');
  Object.assign(SLOT, { state: 'idle', reels: [null, null, null], rerolled: [false, false, false], sel: -1 });
  selectedChar = null;
  renderLobby();
}
function slotTile(id){
  if (!id) return `<div class="slot-tile empty"><span>?</span></div>`;
  return `<div class="slot-tile" data-tile="${id}">${charPic(id, 'idle', 'slot-spr')}<b class="px">${esc(CHAR[id].name)}</b></div>`;
}
const SLOT_ART = () => !!ASSETS.img('ui/slot_machine');
function renderSlot(){
  const st = SLOT.state, art = SLOT_ART();
  $('slotMachine').classList.toggle('art', art);
  if (art) $('slotMachine').style.backgroundImage = `url('${ASSETS.img('ui/slot_machine')}')`;
  const rbArt = SLOT_ART();   // 機台有美術圖時：金牌上已畫好刷新圖示，重選按鈕是蓋在金牌上的透明按鈕
  $('slotReels').innerHTML = SLOT.reels.map((id, i) => {
    const off = st !== 'done' || SLOT.rerolled[i];
    const rb = rbArt ? '' : `${iconImg('ui/btn_refresh', 'reroll-ico')}<span class="px">${SLOT.rerolled[i] ? '已重選' : '重選'}</span>`;
    return `
    <div class="slot-col">
      <div class="slot-name px" ${id ? `style="--n:${[...CHAR[id].name].length}"` : ''}>${id && st !== 'spin' ? esc(CHAR[id].name) : ''}</div>
      <div class="slot-window ${SLOT.sel === i ? 'sel' : ''}" data-reel="${i}" ${id && st === 'done' ? `data-tip-cls="big" ${tipAttr(slotTip(id))}` : ''}><div class="slot-strip">${slotTile(id)}</div></div>
      <button class="slot-reroll ${rbArt ? 'art' : 'wood-clean'}" data-reroll="${i}" ${off ? 'disabled' : ''} title="${SLOT.rerolled[i] ? '已重選' : '重選這一格（1 次）'}">${rb}</button>
    </div>`; }).join('');
  const lv = $('slotLever');
  if (ASSETS.img('ui/slot_lever_up') && !lv.classList.contains('art')){
    lv.classList.add('art');
    lv.innerHTML = `<img class="lv-up" src="${ASSETS.img('ui/slot_lever_up')}" alt=""><img class="lv-down" src="${ASSETS.img('ui/slot_lever_down')}" alt="">`;
  }
  lv.disabled = st !== 'idle';
  lv.classList.toggle('ready', st === 'idle');
}
// 窗格的滑鼠提示（手機長按）：角色名稱、天生與主動技能
function slotTip(id){
  const c = CHAR[id], sk = (s, label) => `<div style="margin-top:6px"><b>${esc(s.name)}</b>（${label}）<br>${hlNum(s.desc)}</div>`;
  return `<b>${esc(c.name)}</b>${sk(c.passive, '天生')}${sk(c.active, '主動')}`;
}
// 轉動時的「嗒嗒嗒」：越接近停下越慢
function slotTicks(total){
  const t0 = performance.now();
  const step = () => {
    if (SLOT.state !== 'spin' && SLOT.state !== 'reroll') return;
    const k = (performance.now() - t0) / total; if (k >= 1) return;
    AUDIO.sfx('slot_tick');
    SLOT.timers.push(setTimeout(step, 70 + 230 * k * k));
  };
  step();
}
function renderLobby(){
  renderSlot();
  $('slotStartRow').innerHTML = SLOT.state === 'done' || SLOT.state === 'reroll'
    ? `<button class="wood-clean cs-start px" id="btnStart" ${selectedChar ? '' : 'disabled'}>${selectedChar ? `用「${esc(CHAR[selectedChar].name)}」開始遊戲` : '點一格選擇角色'}</button>` : '';
  if ($('btnStart')) $('btnStart').onclick = () => { if (selectedChar) startNewGame(selectedChar); };
}
async function startNewGame(charId){
  if (SAVE.data && SAVE.data.game && !await askConfirm('要開始新遊戲嗎？', '開始新遊戲會覆蓋目前的存檔進度。')) return;
  enterGame(newGame(charId, selectedDiff, selectedDiff === 'custom' ? customNpcs : null));
}
// 隨機挑角色：exclude 裡的不要
// 拉霸機能抽到的角色（入門模式排除小法師、科學怪人）
const lobbyChars = () => selectedDiff === 'beginner' ? beginnerChars() : CHARACTERS.map(c => c.id);
const slotPick = exclude => pick(lobbyChars().filter(id => !exclude.includes(id)));
// 讓第 i 格的捲軸從目前畫面捲到最後一張（ids＝從上到下的角色；捲完停在最後一個）
function slotRoll(i, ids, ms, ease){
  const win = $('slotReels').querySelector(`[data-reel="${i}"]`), strip = win.querySelector('.slot-strip');
  strip.innerHTML = ids.map(slotTile).join('');
  strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
  void strip.offsetHeight;
  const h = win.clientHeight;
  strip.style.transition = `transform ${ms}ms ${ease}`;
  strip.style.transform = `translateY(${-(ids.length - 1) * h}px)`;
  win.classList.toggle('blur', ms > 1500);
}
function slotStart(){
  if (SLOT.state !== 'idle') return;
  SLOT.state = 'spin'; AUDIO.sfx('slot_lever');
  $('slotLever').classList.add('pulled'); setTimeout(() => $('slotLever').classList.remove('pulled'), 500);
  setTimeout(() => slotTicks(SLOT_TIME[2]), 250);
  const final = [];
  for (let i = 0; i < 3; i++) final.push(slotPick(final));
  renderSlot();
  final.forEach((id, i) => {
    const n = 18 + i * 6, ids = [null];                 // 轉越久的那格，捲軸越長
    for (let k = 0; k < n; k++) ids.push(pick(lobbyChars()));
    ids.push(id);
    slotRoll(i, ids, SLOT_TIME[i], 'cubic-bezier(.15,.6,.2,1.04)');
    SLOT.timers.push(setTimeout(() => { $('slotReels').querySelector(`[data-reel="${i}"]`).classList.remove('blur'); AUDIO.sfx('slot_stop'); }, SLOT_TIME[i] - 350));
  });
  SLOT.reels = final;
  SLOT.timers.push(setTimeout(slotFinish, SLOT_TIME[2] + 50));
}
function slotFinish(){
  if (SLOT.state !== 'spin') return;
  SLOT.timers.forEach(clearTimeout); SLOT.timers = [];
  SLOT.state = 'done'; AUDIO.sfx('slot_win');
  renderLobby();
}
function slotReroll(i){
  if (SLOT.state !== 'done' || SLOT.rerolled[i]) return;
  const old = SLOT.reels[i], nid = slotPick(SLOT.reels);
  SLOT.rerolled[i] = true; AUDIO.sfx('slot_tick');
  if (SLOT.sel === i){ SLOT.sel = -1; selectedChar = null; }
  SLOT.reels[i] = nid;
  SLOT.state = 'reroll';
  renderSlot();
  slotRoll(i, [old, slotPick([old, nid]), nid], 900, 'cubic-bezier(.3,.7,.3,1.15)');   // 往上捲 2 格
  slotTicks(800);
  setTimeout(() => { AUDIO.sfx('slot_stop'); }, 760);
  setTimeout(() => { SLOT.state = 'done'; renderLobby(); }, 950);
}
$('slotLever').onclick = slotStart;
$('lobby').addEventListener('pointerdown', e => { if (SLOT.state === 'spin' && !e.target.closest('#slotLever, #btnBackTitle, #btnSettingsLobby')) slotFinish(); }, true);
$('slotReels').addEventListener('click', e => {
  const rb = e.target.closest('[data-reroll]'); if (rb){ slotReroll(+rb.dataset.reroll); return; }
  const w = e.target.closest('[data-reel]');
  if (w && SLOT.state === 'done'){ SLOT.sel = +w.dataset.reel; selectedChar = SLOT.reels[SLOT.sel]; AUDIO.sfx('ui_click'); renderLobby(); }
});
document.addEventListener('keydown', e => {
  if ($('lobby').classList.contains('hidden')) return;
  if (e.code === 'Space'){ e.preventDefault(); SLOT.state === 'idle' ? slotStart() : slotFinish(); }
});
// 建議流派：每個流派前面加流派圖示、文字用流派顏色
function suggestFlowsHtml(c){
  return c.flow.split(/[、,，]/).map(n => n.trim()).filter(Boolean).map(n => {
    const f = FLOWS.find(x => x.name === n);
    return f ? `<span class="sf" style="color:${f.color}">${iconImg('flow/' + f.id, 'sf-ico')}${esc(n)}</span>` : esc(n);
  }).join('');
}
function charDetailHtml(id){
  const c = CHAR[id];
  const sk = (k, s, label) => `<div class="cd-skill">${iconImg(`char/${id}/skill_${k}`, 'cd-sico')}<div><b>${esc(s.name)}</b><small>（${label}）</small><div class="dim">${hlNum(s.desc)}</div></div></div>`;
  return `<div class="cd-top"><div class="cd-pic">${charPic(id, 'portrait')}</div>
      <div><h2>${esc(c.name)}</h2><div class="tag cd-flows"><span class="cd-sug">建議：</span>${suggestFlowsHtml(c)}</div>
      <div class="cd-stats"><span>血量 <b>${c.hp}</b></span><span>攻擊力 <b>${c.atk}</b></span><span>攻擊速度 <b>${c.as}/秒</b></span>
      <span>魔力回復 <b>${c.mregen}/秒</b></span><span>暴擊率 <b>${c.crit}%</b></span><span>閃避率 <b>${c.dodge}%</b></span></div></div></div>
    ${sk('passive', c.passive, '天生技能')}${sk('active', c.active, '主動技能')}`;
}
$('btnBackTitle').onclick = () => { SLOT.timers.forEach(clearTimeout); SLOT.timers = []; SLOT.state = 'idle'; showLobby(); };
// 「回到大廳」＝回到標題畫面
// 標題畫面音樂：有 bgm_title（聖誕風，從啟始畫面點擊後開始播）就用它，沒有就用 bgm_lobby
function showLobby(){ AUDIO.bgm(ASSETS.audio('bgm_title') ? 'title' : 'lobby'); G = null; RT = {}; showScreen('title'); renderTitle(); }

// ---- 遊戲資訊（圖鑑）：角色、寶物、流派 ----
let bookTab = 'char', bookSel = null;
function openBook(tab){ bookTab = tab; bookSel = null; renderBook(); $('bookOverlay').classList.remove('hidden'); }
function bookItems(){
  if (bookTab === 'char') return [...CHARACTERS.map(c => ({ id: c.id, name: c.name, ico: charPic(c.id, 'avatar') })),
    ...COMING_SOON.map(c => ({ id: c.id, name: c.name, ico: charPic(c.id, 'avatar'), soon: true }))];
  if (bookTab === 'treasure') return TREASURES.map(t => ({ id: t.id, name: t.name, ico: iconImg('treasure/' + t.id, 'pic') || '🎁' }));
  return FLOWS.map(f => ({ id: f.id, name: f.name, ico: iconImg('flow/' + f.id, 'pic') || '📜', color: f.color }));
}
function renderBook(){
  const items = bookItems();
  if (!bookSel || !items.some(x => x.id === bookSel)) bookSel = items[0].id;
  $('bookTabs').querySelectorAll('[data-book]').forEach(b => b.classList.toggle('primary', b.dataset.book === bookTab));
  // 名字較長的角色：手機版在指定位置換行（兩行置中），電腦版照常一行
  const nm = x => bookTab === 'char' && NAME_BREAK[x.id] ? `<span class="bl-nm">${NAME_BREAK[x.id].split('/').map(t => `<span>${esc(t)}</span>`).join('')}</span>` : esc(x.name);
  $('bookList').innerHTML = items.map(x => `<div class="bl-item ${x.id === bookSel ? 'sel' : ''} ${x.soon ? 'soon' : ''}" data-bid="${x.id}"><span class="bl-ico">${x.ico}</span><span ${x.color ? `style="color:${x.color}"` : ''}>${nm(x)}${x.soon ? '<small class="soon-tag">Coming Soon</small>' : ''}</span></div>`).join('');
  $('bookPage').innerHTML = bookTab === 'char' ? bookChar(bookSel) : bookTab === 'treasure' ? bookTreasure(bookSel) : bookFlow(bookSel);
  $('bookPage').scrollTop = 0;
}
function bookChar(id){
  const soon = COMING_SOON.find(c => c.id === id);
  if (soon) return `<div class="bp-char bp-soon"><div class="soon-pic">${charPic(id, 'portrait')}<div class="soon-txt">Coming Soon</div></div>
    <h2>${esc(soon.name)}</h2><div class="dim">${esc(soon.concept)}</div><div class="dim">能力數值與技能即將公開。</div></div>`;
  return `<div class="bp-char">${charDetailHtml(id)}</div>`;
}
function bookTreasure(id){
  const t = TREASURE[id], roman = ['', 'Ⅰ（初階）', 'Ⅱ（中階）', 'Ⅲ（高階）'];
  return `<div class="bp-head"><div class="bp-big">${iconImg('treasure/' + id, 'pic') || '<span class="emo">🎁</span>'}</div><div><h2>${esc(t.name)}</h2>
      <div class="dim">出現在：${Object.keys(t.tiers).map(k => ['', '第 1 回合', '第 6 回合', '第 11 回合'][k]).join('、')} 的寶物選取${t.active ? '｜<b>主動寶物</b>（點擊使用）' : ''}</div></div></div>
    ${Object.entries(t.tiers).map(([k, v]) => `<div class="bp-row"><b class="bp-tier">${roman[k]}</b><div>${hlNum(v.desc)}</div></div>`).join('')}`;
}
function bookFlow(id){
  const f = FLOW[id], lv = FLOW_LEVEL_DESC[id];
  const cards = ['legend', 'rare', 'common'].map(r => {
    const list = CARDS.filter(c => c.flows.includes(id) && c.rarity === r);
    return `<h3 class="r-${r}" style="margin:16px 0 6px">${RARITY[r].name}卡（${RARITY[r].price} 金｜每張 +${RARITY[r].pts} 點｜最多 ${RARITY[r].max} 張）</h3>` + list.map(c => `
      <div class="bp-card">${iconImg('card/' + c.id, 'bp-cimg')}<div><b>${esc(c.name)}</b>${c.flows.length > 1 ? `<small class="dim">（${c.flows.map(x => flowTag(x)).join('＋')}）</small>` : ''}
        <div class="dim">${c.desc.map((d, k) => c.desc.length > 1 ? `第 ${k + 1} 張：${hlNum(d)}` : hlNum(d)).join('<br>')}</div></div></div>`).join('');
  }).join('');
  return `<div class="bp-head"><div class="bp-big">${iconImg('flow/' + id, 'pic') || '<span class="emo">📜</span>'}</div><div><h2 style="color:${f.color}">${esc(f.name)}</h2>
      <div class="dim">累積流派點數提升流派等級，角色等級＝所有流派等級總和</div></div></div>
    ${lv.map((d, k) => `<div class="bp-row">${lvTag(k + 1)}<small class="dim">${LEVEL_PTS[k]} 點</small><div>${hlNum(d)}</div></div>`).join('')}
    ${cards}`;
}
document.querySelectorAll('.book-btn').forEach(b => b.onclick = () => openBook(b.dataset.book));
$('bookTabs').addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b){ bookTab = b.dataset.book; bookSel = null; renderBook(); } });
$('bookList').addEventListener('click', e => { const it = e.target.closest('[data-bid]'); if (it){ bookSel = it.dataset.bid; renderBook(); } });
$('bookClose').onclick = () => $('bookOverlay').classList.add('hidden');
// 按 Esc 關閉圖鑑（以及設定視窗）
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('bookOverlay').classList.contains('hidden')){ $('bookOverlay').classList.add('hidden'); e.preventDefault(); return; }
  if (!$('settingsOverlay').classList.contains('hidden')){ closeSettings(); e.preventDefault(); }
});

function enterGame(state){
  for (const p of state.players){
    p.treasures = (p.treasures || []).filter(t => t && typeof t === 'object' && TREASURE[t.id]); // 舊版測試寶物移除
    if (p.maxLife == null) p.maxLife = CONFIG.startLife;
    if (p.freeRefresh == null) p.freeRefresh = 0;
    if (!p.rs) p.rs = {};
    if (!p.isHuman && !p.ai) p.ai = newAI('mid');
  }
  if (!state.difficulty) state.difficulty = 'normal';
  G = state; RT = { phase: null, paused: false };
  showScreen('game');
  startRound();
}

/* =====================================================================
   存檔（網頁版：存在這個瀏覽器的儲存空間，可匯出／匯入存檔檔案）
   ===================================================================== */
const SAVE_KEY = 'autoBattle.save';
const SAVE = { data: null };
try { SAVE.data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { SAVE.data = null; }
if (SAVE.data && SAVE.data.game && SAVE.data.game.version !== SAVE_VERSION) SAVE.data.game = null; // 舊版存檔不相容
if (!SAVE.data) SAVE.data = { version: 1, game: null };

async function autoSave(){
  SAVE.data = { version: 1, game: G ? clone(G) : null, savedAt: new Date().toISOString() };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE.data)); }
  catch (e) { toast('存檔失敗：瀏覽器儲存空間不足或被停用，請使用「匯出存檔」'); }
}
function updateSaveStatus(){
  const g = SAVE.data.game;
  $('saveStatus').innerHTML = (g ? `目前進度：第 ${g.round} 回合（${esc(CHAR[g.players[0].charId].name)}）。` : '目前沒有進行中的遊戲。')
    + '<br>進度會在每回合結算後自動存在這個瀏覽器。換電腦、換瀏覽器或清除瀏覽資料前，請先「匯出存檔」。';
}
$('btnImport').onclick = () => $('importInput').click();
$('importInput').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let data = null;
  try { data = JSON.parse(await f.text()); } catch (err) { data = null; }
  if (!data || !data.game){ toast('這個檔案不是有效的存檔'); return; }
  if (data.game.version !== SAVE_VERSION){ toast('這是舊版的存檔，無法沿用'); return; }
  SAVE.data = data; try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (err) {}
  toast('已匯入存檔（第 ' + data.game.round + ' 回合）'); renderLobby();
};
$('btnExport').onclick = () => {
  if (!SAVE.data.game){ toast('目前沒有進行中的遊戲可以匯出'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(SAVE.data)], { type: 'application/json' }));
  a.download = `存檔_第${SAVE.data.game.round}回合.json`; a.click();
};
// 音量設定
function initAudioUI(){
  const S = AUDIO.settings;
  $('volBgm').value = S.bgm; $('volSfx').value = S.sfx; $('muteChk').checked = S.muted;
  $('volBgm').oninput = e => AUDIO.set('bgm', +e.target.value);
  $('volSfx').oninput = e => AUDIO.set('sfx', +e.target.value);
  $('muteChk').onchange = e => { AUDIO.set('muted', e.target.checked); updateMuteBtn(); };
}
function updateMuteBtn(){}
// 文字大小（整體縮放），存在瀏覽器
const UI_KEY = 'autoBattle.ui';
let UI_SET = { scale: 1 };
try { Object.assign(UI_SET, JSON.parse(localStorage.getItem(UI_KEY) || '{}')); } catch (e) {}
// 畫面固定在「舞台」裡，依視窗大小自動縮放（不會出現瀏覽器捲軸）；文字大小＝整體放大倍率
const STAGE_MIN = { w: 1280, h: 760 };
const STAGE_MIN_M = { w: 960, h: 480 };   // 手機橫向版的最小邏輯尺寸（js/mobile.js、css/mobile.css）
let STAGE_SCALE = 1;
// 介面模式：auto（觸控＋小螢幕＝手機版）／desktop／mobile
function isMobileUI(){
  const m = UI_SET.ui || 'auto';
  if (m === 'mobile') return true;
  if (m === 'desktop') return false;
  return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 600;
}
// 可用區域（扣掉 iPhone 瀏海、圓角的安全區域）
function safeRect(){
  const pr = $('saProbe'), W = document.documentElement.clientWidth || innerWidth, H = document.documentElement.clientHeight || innerHeight;
  if (!pr) return { x: 0, y: 0, w: W, h: H };
  const r = pr.getBoundingClientRect();
  return r.width > 100 && r.height > 100 ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: 0, y: 0, w: W, h: H };
}
function fitStage(){
  const mob = isMobileUI();
  document.body.classList.toggle('mobile', mob);
  const st = $('stage'), k = UI_SET.scale || 1, min = mob ? STAGE_MIN_M : STAGE_MIN;
  const sa = mob ? safeRect() : { x: 0, y: 0, w: document.documentElement.clientWidth || innerWidth, h: document.documentElement.clientHeight || innerHeight };
  const W = sa.w, H = sa.h;
  let lw = Math.max(min.w, W / k), lh = Math.max(min.h, H / k);
  STAGE_SCALE = Math.min(W / lw, H / lh);
  if (mob){ lw = W / STAGE_SCALE; lh = H / STAGE_SCALE; }   // 手機：填滿整個螢幕，不留黑邊
  st.style.width = lw + 'px'; st.style.height = lh + 'px';
  st.style.transform = `scale(${STAGE_SCALE})`;
  st.style.left = sa.x + (W - lw * STAGE_SCALE) / 2 + 'px'; st.style.top = sa.y + (H - lh * STAGE_SCALE) / 2 + 'px';
}
window.addEventListener('resize', fitStage);
window.addEventListener('orientationchange', () => setTimeout(fitStage, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', fitStage);
function applyScale(){
  fitStage();
  document.querySelectorAll('#scaleBtns [data-scale]').forEach(b => b.classList.toggle('primary', +b.dataset.scale === UI_SET.scale));
}
$('scaleBtns').addEventListener('click', e => { const b = e.target.closest('[data-scale]'); if (!b) return; UI_SET.scale = +b.dataset.scale; try { localStorage.setItem(UI_KEY, JSON.stringify(UI_SET)); } catch (err) {} applyScale(); });
applyScale();

window.addEventListener('beforeunload', e => { if (G && RT.phase !== 'over'){ e.preventDefault(); e.returnValue = ''; } });

applyBackgrounds();
initAudioUI();
showLobby();
