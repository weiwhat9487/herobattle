// 遊戲設定：之後調整數值主要改這裡
/* =====================================================================
   設定（之後調整數值主要改這裡）
   ===================================================================== */
const CONFIG = {
  players: 8,
  startLife: 30,
  startGold: 30,
  pickTime: 30,
  prepTime: 30,
  shopLockLast: 2,        // 整備最後幾秒關閉選取區
  shopRefreshAnim: 0.5,   // 購買後刷新動畫秒數
  battleTime: 25,
  otTime: 10,             // 加速回合（實際秒數）
  otScale: 2,             // 加速倍率
  settleTime: 15,
  pickRounds: {1: 1, 6: 2, 11: 3}, // 回合開始前選寶物：回合 → 寶物階級
  maxTreasures: 3,
  buyCost: 10, randomCost: 9, refreshCost: 1.5,
  baseIncomeEarly: 20, baseIncomeLate: 30, lateFromRound: 11,
  interestPer: 10, interestCap: 5,
  winGold: 2, lossGold: 2, lossGoldPerLife: 5,
  dmgStart: 1, dmgCapBase: 6, dmgCapTotal: 8,
  lateDmgBonus: [[11, 1], [16, 2], [20, 3]], // 中後期加速：第 N 回合起，勝方傷害值額外 +X（不受總上限 8 限制）
  drawLifeLoss: 1,
  critMult: 1.5,
  asCap: 5.0,
  dodgeCap: 75,           // 所有角色閃避率上限
  poisonTick: 0.7,        // 中毒每 0.7 秒結算一次
  poisonDmgPerStack: 1,   // 每層造成 1 傷害
  poisonDecayPct: 30,     // 每次結算後層數減少 30%（無條件捨去）
  maxMana: 100,
  levelHp: 150, levelAs: 0.1,
};

// 入門模式（難度 beginner）：規則見 docs/設計文件.md「入門模式」
const BEGINNER = {
  flows: ['atk', 'dodge', 'crit', 'heal', 'life'],          // 只開放這 5 個流派；其他流派的卡（含雙流派卡）不出現
  excludeChars: ['mage', 'frank'],                           // 小法師（技能流）、科學怪人（中毒流）不能選
  pool: { common: 24, rare: 12, legend: 3 },                 // 每種卡的卡池張數
  stage1: ['deposit', 'chest', 'loser', 'farmer', 'sword', 'bundle', 'dice', 'thief', 'dca'],  // 第 1 階段只出經濟型寶物
  excludeT: ['reaper', 'bloodgem'],                          // 第 2、3 階段也不出（用生命換錢）
  cycle: 5,                                                  // 配對每 5 回合一個循環
};
