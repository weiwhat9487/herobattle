/* =====================================================================
   素材與音效管理
   - 素材清單在 js/data/manifest.js（由 tools/build_manifest.py 自動產生）
   - 有素材就顯示圖片／播放聲音；沒有就沿用原本的樣式（emoji、文字、無聲）
   - 檔名不用寫副檔名：png、webp、jpg、gif 都可以；mp3、ogg、wav 都可以
   ===================================================================== */
const ASSETS = (() => {
  const files = (window.ASSET_MANIFEST || []);
  const map = {};               // 'img/char/blade/portrait' -> 'assets/img/char/blade/portrait.png'
  const ver = window.ASSET_VER || {};   // 版本號：同檔名換了新圖，瀏覽器也會重新下載
  for (const f of files){ const base = f.replace(/\.[a-z0-9]+$/i, ''); if (!map[base]) map[base] = 'assets/' + f + (ver[f] ? '?v=' + ver[f] : ''); }
  const img = base => map['img/' + base] || null;
  const audio = base => map['audio/' + base] || null;
  // 連續畫格：base_01, base_02, ...
  const frames = base => { const out = []; for (let i = 1; i <= 60; i++){ const u = img(`${base}_${String(i).padStart(2, '0')}`); if (!u) break; out.push(u); } return out; };
  // 列出某個前綴的所有圖片，例如 list('bg/arena_') → ['bg/arena_01', 'bg/arena_02']
  const list = prefix => Object.keys(map).filter(k => k.startsWith('img/' + prefix)).map(k => k.slice(4)).sort();
  return { img, audio, frames, list, count: files.length };
})();

// 角色某個狀態的畫格（沒有連續畫格就用單張；沒有該狀態就退回待機，再退回立繪）
function charFrames(charId, state){
  for (const s of [state, 'idle']){
    const fr = ASSETS.frames(`char/${charId}/${s}`); if (fr.length) return fr;
    const one = ASSETS.img(`char/${charId}/${s}`); if (one) return [one];
  }
  const p = ASSETS.img(`char/${charId}/portrait`);
  return p ? [p] : [];
}
// 頭像／立繪的 HTML：有圖用圖，沒有就用 emoji
function charPic(charId, kind = 'portrait', cls = ''){
  // 還沒有立繪時先用待機圖
  const url = ASSETS.img(`char/${charId}/${kind}`) || ASSETS.img(`char/${charId}/portrait`) || ASSETS.img(`char/${charId}/idle`);
  return url ? `<img class="pic ${cls}" src="${url}" alt="">` : `<span class="emo ${cls}">${CHAR[charId].icon}</span>`;
}
function iconImg(base, cls = 'ico'){ const u = ASSETS.img(base); return u ? `<img class="${cls}" src="${u}" alt="">` : ''; }
// 介面小圖示：有圖用圖（assets/img/ui/名稱），沒有就用 emoji
const UI_EMO = { gold: '💰', life: '❤️', dmg: '⚔️', pause: '⏸', resume: '▶', fast: '⏩', settings: '⚙️', streak: '🔥' };
function uiIco(name, cls = 'ui-ico'){ const u = ASSETS.img('ui/' + name); return u ? `<img class="${cls}" src="${u}" alt="">` : UI_EMO[name]; }
// 戰鬥數值圖示：有 ui/stat_xxx 用它；沒有就先借流派圖示；再沒有就顯示文字
const STAT_FALLBACK = { atk: ['flow/atk', '攻擊'], as: [null, '攻速'], crit: ['flow/crit', '暴擊'], dodge: ['flow/dodge', '閃避'] };
function statIco(k){
  const u = ASSETS.img('ui/stat_' + k) || (STAT_FALLBACK[k][0] && ASSETS.img(STAT_FALLBACK[k][0]));
  return u ? `<img class="st-ico" src="${u}" alt="" title="${STAT_FALLBACK[k][1]}">` : `<span class="st-lb">${STAT_FALLBACK[k][1]}</span>`;
}
function applyUiIcons(){ document.querySelectorAll('[data-ui]').forEach(el => { el.innerHTML = uiIco(el.dataset.ui); }); }
function applyBackgrounds(){
  const set = (el, base) => { const u = ASSETS.img(base); if (el && u) el.style.backgroundImage = `linear-gradient(rgba(10,12,18,.55),rgba(10,12,18,.55)), url("${u}")`; };
  applyUiIcons();
  set(document.getElementById('lobby'), 'bg/lobby');
  { const u = ASSETS.img('bg/lobby'); const t = document.getElementById('title'); if (t && u) t.style.backgroundImage = `linear-gradient(90deg, rgba(10,12,18,.65), rgba(10,12,18,.15) 35%, rgba(10,12,18,.15) 65%, rgba(10,12,18,.7)), url("${u}")`; }
  if (!ASSETS.list('bg/arena_').length) set(document.getElementById('game'), 'bg/prep');   // 舊的整頁背景（沒有場地背景時才用；有場地背景時由 applyArenaBg 設定）
  const logo = ASSETS.img('ui/logo');
  if (logo){ const h = document.querySelector('#title h1'); if (h) h.innerHTML = `<img src="${logo}" alt="自走卡牌對戰" style="max-height:140px">`; }
}

// 對戰場地背景：整備與戰鬥共用。assets/img/bg/arena_01、arena_02…，每局隨機選一張（存在 G.arenaBg）
function pickArenaBg(){ const l = ASSETS.list('bg/arena_'); return l.length ? l[Math.floor(Math.random() * l.length)] : null; }
function applyArenaBg(key){
  const el = document.getElementById('game'), u = key && ASSETS.img(key);   // 背景鋪滿整個遊戲畫面
  const v = u ? `linear-gradient(rgba(10,12,18,.25),rgba(10,12,18,.35)), url("${u}")` : '';
  if (el && el.dataset.bg !== (u || '')){ el.style.backgroundImage = v; el.dataset.bg = u || ''; }
}

/* ---------- 音效 ---------- */
const AUDIO = (() => {
  const KEY = 'autoBattle.audio';
  let st = { bgm: 0.5, sfx: 0.7, muted: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  let cur = null, curName = null, wanted = null, unlocked = false;
  const last = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  function startBgm(name){
    const url = ASSETS.audio('bgm_' + name);
    if (cur){ cur.pause(); cur = null; }
    curName = name;
    if (!url) return;
    cur = new Audio(url); cur.loop = !['victory', 'defeat'].includes(name); cur.volume = st.muted ? 0 : st.bgm;
    // 還沒點擊過也先試著播：常來玩的人，有些瀏覽器（例如電腦版 Chrome）會直接允許；不允許就等第一次點擊
    const a = cur;
    a.play().then(() => { unlocked = true; }).catch(() => { if (cur === a && !unlocked){ cur = null; } });
  }
  return {
    get settings(){ return st; },
    // 背景音樂：找不到時依序改用備用名稱（例如 pick → prep → lobby）
    bgm(name, fallback){
      const list = [name].concat(fallback || []);
      const n = list.find(x => ASSETS.audio('bgm_' + x)) || name;
      wanted = n; if (curName === n && cur) return; startBgm(n);
    },
    sfx(name, gapMs = 40){
      const url = ASSETS.audio('sfx_' + name); if (!url || st.muted || !unlocked) return;
      const now = performance.now(); if (last[name] && now - last[name] < gapMs) return; last[name] = now;
      const a = new Audio(url); a.volume = st.sfx; a.play().catch(() => {});
    },
    has: name => !!ASSETS.audio(name),
    set(k, v){ st[k] = v; save(); if (cur) cur.volume = st.muted ? 0 : st.bgm; },
    unlock(){ if (unlocked) return; unlocked = true; if (wanted) startBgm(wanted); },
  };
})();
// 瀏覽器規定要先點擊一次才能播放聲音
document.addEventListener('pointerdown', () => AUDIO.unlock(), { once: true });
// 一般按鈕播點擊聲；有自己音效的按鈕（例如暫停）加 data-sfx="own" 就不重複播
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.sfx !== 'own') AUDIO.sfx('ui_click'); });
