/* =====================================================================
   角色資料
   ===================================================================== */
const CHARACTERS = [
  { id:'blade', name:'男刀', icon:'🗡️', flow:'普攻流', hp:1200, atk:26, as:1.7, crit:16, dodge:16, mregen:10,
    passive:{name:'越戰越勇', desc:'每進行完一次戰鬥，增加自身 2 點攻擊力（上限 +40）。'},
    active:{name:'對你耍劍', desc:'對敵人造成 120 + 自身攻擊力 × 4 的傷害。'} },
  { id:'mage', name:'小法師', icon:'🔮', flow:'技能流', hp:1150, atk:19, as:2.0, crit:13, dodge:15, mregen:13,
    passive:{name:'基少成痛', desc:'每場戰鬥中，每施放一次主動技能，下次主動技能傷害提升 50%，最多提升 250%。'},
    active:{name:'炸你老家', desc:'對敵人造成 250 + 角色等級 × 20 的傷害。'} },
  { id:'strong', name:'猛男大壯', icon:'💪', flow:'生命流', hp:1400, atk:23, as:1.8, crit:16, dodge:16, mregen:9,
    passive:{name:'我是健人', desc:'每擁有一種不同的流派卡片，增加最大血量：前 10 種每種 +40，之後每種 +15。'},
    active:{name:'壯漢互懟', desc:'對敵人造成 200 + 雙方等級和 × 20 的傷害。'} },
  { id:'panda', name:'馬來貘貘', icon:'🐾', flow:'回復流', hp:1300, atk:23, as:2.2, crit:17, dodge:18, mregen:12,
    passive:{name:'你打我回', desc:'每次受到傷害時，40% 機率回復（角色等級 × 2 + 7）血量。'},
    active:{name:'貘貘強大', desc:'立刻回復 250 血量，並對敵人造成 230 的傷害。'} },
  { id:'ninja', name:'甲賀捲菸', icon:'🥷', flow:'閃避流', hp:1000, atk:18, as:2.1, crit:16, dodge:14, mregen:10,
    passive:{name:'一閃一閃', desc:'每次戰鬥結束，閃避率 +1（上限 +20）。'},
    active:{name:'忍術快斬', desc:'對敵人瞬間造成 2 次各 110 的傷害，同時獲得臨時閃避率 +5，持續 3 秒。'} },
  { id:'hammer', name:'北歐大槌', icon:'🔨', flow:'生命流', hp:1300, atk:21, as:1.8, crit:15, dodge:14, mregen:10,
    passive:{name:'百戰大勝利', desc:'每次戰鬥結束，增加自身 25 點最大血量（上限 +800）。'},
    active:{name:'垂你老母', desc:'對敵人造成 150 + 自身最大血量 × 20% 的傷害。'} },
  { id:'evil', name:'飛天邪魔', icon:'🦇', flow:'閃避流、暴擊流', hp:1000, atk:19, as:2.1, crit:15, dodge:15, mregen:9,
    passive:{name:'亦邪亦正', desc:'戰鬥開始後每過 1.5 秒，臨時暴擊率 +1、臨時閃避率 +1，持續到本場戰鬥結束，每場最多 8 點。'},
    active:{name:'颳起陣風', desc:'對敵人造成（自身閃避率 + 暴擊率）× 4 的傷害。'} },
  { id:'tiger', name:'白虎騎士', icon:'🐯', flow:'普攻流', hp:1000, atk:17, as:2.5, crit:16, dodge:17, mregen:10,
    passive:{name:'天助我也', desc:'施放主動技能時，攻擊速度提升 30%，持續 3 秒；持續時間內攻擊速度可以突破上限。'},
    active:{name:'快打旋風', desc:'對敵人造成 190 的傷害，同時自身攻擊力 +5（可疊加），持續到本場戰鬥結束。'} },
  { id:'frank', name:'科學怪人', icon:'🧪', flow:'回復流、中毒流', hp:1100, atk:18, as:2.0, crit:15, dodge:16, mregen:12,
    passive:{name:'八嘎NONO', desc:'敵人受到中毒傷害時，自身回復該傷害 30% 的血量，至少回復 2 點。'},
    active:{name:'疫情散布', desc:'立刻回復自身 150 血量，並對敵人施加 150 層中毒。'} },
  { id:'breaker', name:'魔法破壞者', icon:'💥', flow:'普攻流、閃避流', hp:1050, atk:18, as:2.3, crit:14, dodge:22, mregen:9,
    passive:{name:'消消達人', desc:'每次普通攻擊命中時，減少對方 1 點魔力。'},
    active:{name:'能量轟擊', desc:'對敵人造成 200 +（自身閃避率 − 敵人閃避率）× 4 的傷害。'} },
];
// 所有角色共通：閃避率上限 75%、攻擊速度上限 5.0
CHARACTERS.find(c => c.id === 'ninja').passive.desc += '（閃避率仍受上限 75% 限制）';
// 會成長的天生技能：每場戰鬥結束增加的數值與上限（顯示目前增加多少）
const PASSIVE_GROW = { blade: { key: 'bonusAtk', step: 2, cap: 40, unit: '點攻擊力' }, ninja: { key: 'bonusDodge', step: 1, cap: 20, unit: '% 閃避率' }, hammer: { key: 'bonusHp', step: 25, cap: 800, unit: '點最大血量' } };
const CHAR = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));

// 即將推出的角色（美術已完成、還沒加入遊戲）：圖鑑裡半透明＋「Coming Soon」，啟始畫面也會出來走動
const COMING_SOON = [
  // 數值已定（2026-12-18），天生技能、主動技能待補；技能定案後再移到 CHARACTERS
  { id: 'dealer',   name: '卡牌精算師',   concept: '用撲克牌戰鬥的魔術師：普攻一次丟出 4 張撲克牌，主動技能射出魔性的粉色極光。',
    flow: '暴擊流', hp: 1150, atk: 18, as: 2.1, crit: 18, dodge: 17, mregen: 11 },
  { id: 'platypus', name: '甲鳥嘴獸長老', concept: '拿著古老藤蔓權杖的鴨嘴獸長老，和精靈是好朋友，能用儀式召喚精靈。',
    flow: '精靈流', hp: 1250, atk: 17, as: 2.0, crit: 15, dodge: 17, mregen: 11 },
];

// 手機版圖鑑名字換行位置（「/」換行）：一行最多放 4 個字
const NAME_BREAK = { breaker: '魔法/破壞者', platypus: '甲鳥嘴獸/長老', dealer: '卡牌/精算師' };
