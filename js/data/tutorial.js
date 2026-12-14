/* =====================================================================
   新手教學內容（書本：一次一個跨頁，左頁圖、右頁文字）
   - 每章一個書籤；ready: false 的章節顯示「準備中」
   - 數字盡量直接讀遊戲設定（CONFIG、RARITY、LEVEL_PTS…），數值改了教學會自動跟著改
   - 左頁圖片種類：
       shot(名稱, 標示)      遊戲截圖（tools/capture_tutorial.py 產生）＋編號框
       lineup / html         用遊戲現有素材排出來的畫面
   - 文字裡 **粗體** 會變成金色強調；①②③… 對應左頁的編號框
   ===================================================================== */
const TUT_CHAPTERS = [
  { id: 'intro', tab: '簡介', title: '認識練武室', color: '#e0a83a', ready: true },
  { id: 'flow', tab: '流程', title: '一局的流程', color: '#5fae5a', ready: true },
  { id: 'prep', tab: '備戰', title: '備戰畫面解析', color: '#4f8fd6', ready: true },
  { id: 'shop', tab: '商店', title: '商店與流派卡', color: '#c2683b', ready: false },
  { id: 'flows', tab: '流派', title: '流派', color: '#9b6bd1', ready: false },
  { id: 'stats', tab: '數值', title: '角色與數值', color: '#d14f5f', ready: false },
  { id: 'battle', tab: '戰鬥', title: '戰鬥畫面解析', color: '#c94a2e', ready: false },
  { id: 'treasure', tab: '寶物', title: '寶物', color: '#d6b13a', ready: false },
  { id: 'eco', tab: '經濟', title: '經濟', color: '#e8c547', ready: false },
  { id: 'life', tab: '生命', title: '生命與傷害值', color: '#e05a6a', ready: false },
  { id: 'tips', tab: '技巧', title: '新手小技巧', color: '#5ab0b0', ready: false },
];

// 每個跨頁：{ ch: 章節 id, left: 左頁 HTML, title: 右頁標題, body: 右頁內文（陣列，一項一段） }
function TUT_SPREADS(){
  const C = CONFIG, N = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  const pts = LEVEL_PTS.join('／');
  const ico = (base, emo) => iconImg(base, 'tut-ico') || `<span class="tut-emo">${emo}</span>`;
  const firstTreasure = Object.keys(TREASURE)[0], firstCard = CARDS[0].id, firstFlow = Object.keys(FLOW)[0];
  const lineup = ids => `<div class="tut-lineup">${ids.map(id => `<div class="tl-ch">${charPic(id, 'idle', 'tl-pic')}<span>${esc(CHAR[id].name)}</span></div>`).join('')}</div>`;
  const step = (icon, label, sub) => `<div class="tut-step">${icon}<b class="px">${label}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const arrow = '<span class="tut-arrow px">▶</span>';
  // 截圖＋編號框：marks = [[區塊名稱, 編號], ...]
  const shot = (name, marks) => {
    const s = TUT_SHOTS[name], url = s && ASSETS.img(s.img);
    if (!url) return `<div class="tut-missing">（截圖尚未產生：執行 tools/capture_tutorial.py）</div>`;
    return `<div class="tut-shot"><img src="${url}" alt="">${marks.map(([k, n]) => {
      const r = s.marks[k]; if (!r) return '';
      return `<div class="tut-mark" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"><span>${n}</span></div>`; }).join('')}</div>`;
  };
  const diffs = Object.entries(DIFFICULTIES).map(([k, d]) => `**${d.name}**：${DIFF_DESC[k]}`);

  return [
    // ---------------- 第 1 章：認識練武室
    { ch: 'intro', left: lineup(CHARACTERS.map(c => c.id)), title: '歡迎來到練武室',
      body: [
        `一局有 **${C.players} 位玩家**：你和 ${C.players - 1} 位電腦對手（NPC）。`,
        '每回合大家兩兩對戰，角色會**自動戰鬥**，你不需要操作出招。',
        '你要做的，是在戰鬥前**買流派卡、選寶物**，把角色養得更強。',
        `每人有 **${C.startLife} 點生命**，輸掉戰鬥會被扣，歸 0 就淘汰。`,
        '撐到最後只剩你一人，就是 **第 1 名**！',
      ] },
    { ch: 'intro', left: `<div class="tut-steps">${step(ico('treasure/' + firstTreasure, '🎁'), '選寶物')}${arrow}${step(ico('card/' + firstCard, '🃏'), '買流派卡')}${arrow}${step(ico('flow/' + firstFlow, '📜'), '升流派等級')}</div>`,
      title: '你要做的三件事',
      body: [
        `**① 選寶物**：第 ${Object.keys(C.pickRounds).join('、')} 回合開始前，從 3 個寶物中選 1 個，效果整場有效。`,
        '**② 買流派卡**：每張卡都有自己的效果，也會給它所屬流派「流派點數」。',
        `**③ 升流派等級**：流派點數到 ${pts} 點會升級，獲得更強的流派效果。角色等級＝所有流派等級加總。`,
        '戰鬥開始後只要觀看就好，隨時可以按 **暫停**。',
      ] },

    // ---------------- 第 2 章：一局的流程
    { ch: 'flow', left: `<div class="tut-steps">${step(uiIco('settings', 'tut-ico'), '選難度', '標題畫面')}${arrow}${step(charPic(CHARACTERS[0].id, 'avatar', 'tut-ico'), '選角色', '角色畫面')}${arrow}${step(uiIco('fast', 'tut-ico'), '開始遊戲')}</div>`,
      title: '開局：難度與角色',
      body: [
        '在標題畫面選 **難度**，再挑一個 **角色**，按「開始遊戲」。',
        ...diffs,
        '每個角色都有自己的數值、**天生技能** 和 **主動技能**，可以先在「角色」圖鑑裡比較。',
        `開局時：生命 **${C.startLife}**、金幣 **${C.startGold}**。`,
      ] },
    { ch: 'flow', left: `<div class="tut-cycle">${step(ico('treasure/' + firstTreasure, '🎁'), '選寶物', `第 ${Object.keys(C.pickRounds).join('、')} 回合`)}${arrow}${step(uiIco('gold', 'tut-ico'), '整備', `${C.prepTime} 秒`)}${arrow}${step(uiIco('dmg', 'tut-ico'), '戰鬥', `${C.battleTime}＋${C.otTime} 秒`)}${arrow}${step(uiIco('life', 'tut-ico'), '結算', '扣生命、拿金幣')}</div><div class="tut-loop px">↻ 重複，直到剩最後一人</div>`,
      title: '每一回合的循環',
      body: [
        `**選寶物**：第 ${Object.entries(C.pickRounds).map(([r, t]) => `${r} 回合（${['', '初階', '中階', '高階'][t]}）`).join('、')}開始前。`,
        `**整備（${C.prepTime} 秒）**：買卡、刷新商店。最後 ${C.shopLockLast} 秒商店關閉；可以暫停，也可以按「快進」直接開戰。`,
        `**戰鬥（${C.battleTime} 秒）**：時間到還沒分勝負，進入 ${C.otTime} 秒「加速回合」（${C.otScale} 倍速），再不分勝負就是和局。`,
        '**結算**：贏的人用自己的「傷害值」扣對手生命，大家都會拿到金幣。',
        '沒有回合上限，一直打到只剩最後一人。',
      ] },

    // ---------------- 第 3 章：備戰畫面解析
    { ch: 'prep', left: shot('prep', [['topbar', N[0]], ['left', N[1]], ['char', N[2]], ['shop', N[3]], ['opp', N[4]]]),
      title: '備戰畫面一覽',
      body: [
        '**① 上方列**：生命、傷害值、連勝、倒數、回合、金幣與控制按鈕。',
        '**② 左側欄**：角色技能、寶物、流派。',
        '**③ 你的角色**：血條、魔力條與戰鬥數值。',
        '**④ 卡牌商店**：買流派卡，下方有隨機抽、鎖定、刷新。',
        '**⑤ 對手欄**：另外 7 位玩家的狀況。',
        '下面幾頁會一區一區說明。',
      ] },
    { ch: 'prep', left: shot('prep_top', [['lifebox', N[0]], ['streak', N[1]], ['timer', N[2]], ['round', N[3]], ['gold', N[4]], ['ctrl', N[5]]]),
      title: '① 上方列',
      body: [
        `**① 生命／傷害值**：生命歸 0 就淘汰。傷害值是你打贏時扣對手的生命，從 ${C.dmgStart} 開始，贏了會增加、輸了會減少。`,
        '**② 連勝**：連勝 2 場以上會顯示，連勝越多，結算拿的金幣越多。',
        '**③ 倒數**：整備剩下的秒數，最後 10 秒變紅。',
        '**④ 回合**：目前是第幾回合。',
        `**⑤ 金幣**：用來買卡和刷新。存著不花會有利息（每 ${C.interestPer} 金 +1，最多 +${C.interestCap}）。`,
        '**⑥ 暫停／快進／設定**：快進會直接進入戰鬥。',
      ] },
    { ch: 'prep', left: shot('prep_left', [['skill', N[0]], ['treasure', N[1]], ['flow', N[2]]]),
      title: '② 左側欄',
      body: [
        '**① 角色技能**：「天生」技能一直有效；「主動」技能在魔力滿時自動施放。',
        `**② 寶物**：已經擁有的寶物（最多 ${C.maxTreasures} 個）。有些寶物可以點擊使用。`,
        `**③ 流派**：每一列是一個流派，進度條上寫「目前點數／下一級需要的點數」，升級門檻是 ${pts} 點，滿級後進度條變金色。`,
        '滑鼠停在任何一格上，都會顯示詳細說明。',
      ] },
    { ch: 'prep', left: shot('prep_mid', [['bars', N[0]], ['stats', N[1]], ['cards', N[2]], ['random', N[3]], ['lock', N[4]], ['refresh', N[5]]]),
      title: '③ 角色 與 ④ 卡牌商店',
      body: [
        '**① 血條**：每一大格代表 500 血量。下面是魔力條，戰鬥中集滿就施放主動技能。',
        '**② 戰鬥數值**：攻擊、攻速、暴擊率、閃避率。滑鼠移上去可以看完整數值。',
        `**③ 流派卡**：點一下就購買。普通 ${RARITY.common.price} 金、稀有 ${RARITY.rare.price} 金、傳說 ${RARITY.legend.price} 金，分別給 ${RARITY.common.pts}／${RARITY.rare.pts}／${RARITY.legend.pts} 點流派點數。`,
        `**④ 隨機**：花 ${C.randomCost} 金，隨機抽 1 張普通卡。`,
        '**⑤ 鎖定**：下一回合保留現在這排卡片。',
        `**⑥ 刷新**：花 ${C.refreshCost} 金換一批卡片。每回合整備開始時會免費刷新一次。`,
      ] },
    { ch: 'prep', left: shot('prep_opp', [['opp1', N[0]]]),
      title: '⑤ 對手欄',
      body: [
        '**① 對手資訊**：每一格是一位對手，可以看到他的角色、傷害值、生命與等級；被淘汰的會變暗。',
        '戰鬥開始後，**本回合對手** 那一格會變成紅色底。',
        '滑鼠移到對手上，可以看他的寶物和流派，提前了解對手的打法。',
        '每 7 回合為一輪，同一輪裡會盡量和還沒打過的人對戰。',
      ] },
  ];
}
