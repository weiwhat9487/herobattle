/* =====================================================================
   啟始畫面：背景＋10 個角色在地面上走動、攻擊、施放技能
   上方遊戲名稱 LOGO（緩慢縮放＋浮動），下方「點擊任意地方開始」
   - 背景：assets/img/bg/Start_01、Start_02…（多張隨機；沒有就用 bg/lobby）
   - LOGO：assets/img/ui/logo（沒有就用文字）
   - 點空白處（或按任意鍵）進入標題畫面；同時解鎖瀏覽器聲音
   - 角色可以按住拖曳、甩出去（放開會掉回地面）；點一下角色會出招。
     第一次碰角色就會開始播音樂（瀏覽器規定要有點擊才能放聲音），但不會離開啟始畫面
   ===================================================================== */
const SPLASH = (() => {
  const el = document.getElementById('splash');
  let actors = [], raf = 0, last = 0, done = false;
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const GROUND = [0.60, 0.86];   // 角色可以走的範圍：畫面高度的 60%～86%（不要蓋到下方文字）
  const STATES = { attack: 0.7, skill: 1.1, victory: 1.0 };

  function build(){
    const list = ASSETS.list('bg/Start_').concat(ASSETS.list('bg/start_'), ASSETS.list('bg/splash'));   // 有多張就隨機一張
    const bg = list.length ? ASSETS.img(list[Math.floor(Math.random() * list.length)]) : ASSETS.img('bg/lobby');
    if (bg) el.style.backgroundImage = `url('${bg}')`;
    const logo = ASSETS.img('ui/logo');
    el.querySelector('.splash-logo').innerHTML = logo
      ? `<img src="${logo}" alt="練武室 Auto Dojo">`
      : `<div class="splash-logo-txt"><span class="zh px">練武室</span><span class="en">AUTO DOJO</span></div>`;
    const field = el.querySelector('.splash-field'); field.innerHTML = '';
    const ids = [...CHARACTERS, ...(typeof COMING_SOON !== 'undefined' ? COMING_SOON : [])].map(c => c.id);   // 即將推出的角色也一起出來走動
    actors = ids.map((id, i) => {
      const d = document.createElement('div'); d.className = 'sp-actor';
      d.innerHTML = `<img class="sp-spr" alt=""><div class="sp-fx"></div>`;
      field.appendChild(d);
      const a = { id, el: d, img: d.querySelector('.sp-spr'),
        x: (i + 0.5) / ids.length, y: rnd(...GROUND), dir: Math.random() < 0.5 ? 1 : -1,
        tx: 0, ty: 0, speed: rnd(0.035, 0.06), state: 'walk', t: rnd(0, 2), phase: rnd(0, 6) };
      newTarget(a); setFrame(a, 'idle');
      return a;
    });
  }
  function newTarget(a){ a.tx = Math.min(0.95, Math.max(0.05, a.x + rnd(-0.3, 0.3))); a.ty = rnd(...GROUND); a.t = rnd(1.8, 4); }
  function setFrame(a, s){ const fr = charFrames(a.id, s); if (fr[0] && a.img.getAttribute('src') !== fr[0]) a.img.src = fr[0]; }
  function act(a){
    const r = Math.random();
    a.state = r < 0.5 ? 'attack' : r < 0.85 ? 'skill' : 'victory';
    a.t = STATES[a.state]; setFrame(a, a.state);
    a.el.classList.remove('do-attack', 'do-skill', 'do-victory'); void a.el.offsetWidth;
    a.el.classList.add('do-' + a.state);
  }
  function tick(now){
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const w = W(), h = H();
    for (const a of actors){
      a.t -= dt; a.phase += dt;
      if (a.state === 'drag'){
        // 被抓著：位置跟著手指（在 pointermove 裡更新）
      } else if (a.state === 'fall'){
        // 被甩出去：拋物線落回地面，碰到左右邊會反彈
        a.vy += 2.6 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x < 0.03 || a.x > 0.97){ a.vx = -a.vx * 0.6; a.x = Math.min(0.97, Math.max(0.03, a.x)); }
        if (a.vx) a.dir = a.vx > 0 ? 1 : -1;
        if (a.y >= a.groundY && a.vy > 0){
          a.y = a.groundY;
          if (a.vy > 0.9){ a.vy = -a.vy * 0.35; a.vx *= 0.5; AUDIO.sfx('hit', 60); }   // 摔得重就彈一下
          else { a.state = 'land'; a.t = 0.45; a.vx = a.vy = 0; setFrame(a, 'hurt'); }
        }
      } else if (a.state === 'land'){
        if (a.t <= 0){ a.state = 'walk'; setFrame(a, 'idle'); newTarget(a); }
      } else if (a.state === 'walk'){
        const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx * w, dy * h);
        if (dist > 4){
          const v = a.speed * w * dt;             // 這一幀走幾像素
          a.x += (dx * w / dist) * v / w;         // 換回畫面比例
          a.y += (dy * h / dist) * v / h;
          if (Math.abs(dx) > 0.002) a.dir = dx > 0 ? 1 : -1;
        }
        if (a.t <= 0 || dist <= 4){ Math.random() < 0.6 ? act(a) : newTarget(a); }
      } else if (a.t <= 0 && STATES[a.state]){ a.state = 'walk'; setFrame(a, 'idle'); a.el.classList.remove('do-attack', 'do-skill', 'do-victory'); newTarget(a); }
      // 越下面（越靠近畫面）越大、越前面
      const gy = a.state === 'drag' || a.state === 'fall' ? a.groundY : a.y;   // 被抓起來時大小照原本站的位置
      const depth = (gy - GROUND[0]) / (GROUND[1] - GROUND[0]);
      const sc = 0.8 + depth * 0.4;            // 角色圖是 192 格，0.8～1.2 倍
      const bob = a.state === 'walk' ? Math.abs(Math.sin(a.phase * 7)) * -6 : 0;
      a.el.style.transform = `translate(${a.x * w}px, ${a.y * h + bob}px) scale(${sc})`;
      a.el.style.zIndex = a.state === 'drag' || a.state === 'fall' ? 1500 : Math.round(a.y * 1000);
      a.img.style.transform = `scaleX(${a.dir})`; a.el.style.setProperty('--dir', a.dir);
    }
    raf = requestAnimationFrame(tick);
  }
  // ---- 拖曳角色 ----
  let grab = null;   // { a, id, ox, oy, sx, sy, moved, hist: [[t, x, y]...] }
  const toLocal = e => {   // 螢幕座標 → 畫面比例（手機版整個畫面有縮放）
    const r = el.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  function hitActor(x, y){
    const w = W(), h = H(); let best = null;
    for (const a of actors){
      const gy = a.state === 'drag' || a.state === 'fall' ? a.groundY : a.y;
      const sc = 0.8 + (gy - GROUND[0]) / (GROUND[1] - GROUND[0]) * 0.4;
      const dx = (x - a.x) * w, dy = (a.y - y) * h;              // 相對腳底（像素）
      if (Math.abs(dx) < 34 * sc && dy > -6 && dy < 140 * sc && (!best || a.y > best.y)) best = a;   // 身體範圍；重疊時抓前面的
    }
    return best;
  }
  function onDown(e){
    if (done) return;
    AUDIO.unlock();
    const [x, y] = toLocal(e), a = hitActor(x, y);
    if (!a){ start(); return; }            // 點空白處：進入標題畫面
    e.preventDefault();
    if (a.state !== 'drag' && a.state !== 'fall') a.groundY = a.y;
    a.state = 'drag'; a.vx = a.vy = 0; setFrame(a, 'hurt');
    a.el.classList.remove('do-attack', 'do-skill', 'do-victory');
    grab = { a, id: e.pointerId, ox: a.x - x, oy: a.y - y, sx: x, sy: y, moved: false, hist: [[performance.now(), x, y]] };
    el.classList.add('grabbing');
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(e){
    if (!grab || e.pointerId !== grab.id) return;
    const [x, y] = toLocal(e), a = grab.a;
    if (Math.hypot((x - grab.sx) * W(), (y - grab.sy) * H()) > 8) grab.moved = true;
    a.x = Math.min(0.97, Math.max(0.03, x + grab.ox));
    a.y = Math.min(GROUND[1], Math.max(0.12, y + grab.oy));       // 可以往上抓起來；在地面範圍內放開就站在那裡
    if (grab.moved && Math.abs(x - grab.hist[grab.hist.length - 1][1]) > 0.002) a.dir = x > grab.hist[grab.hist.length - 1][1] ? 1 : -1;
    grab.hist.push([performance.now(), x, y]); if (grab.hist.length > 6) grab.hist.shift();
  }
  function onUp(e){
    if (!grab || e.pointerId !== grab.id) return;
    const a = grab.a, h = grab.hist, now = performance.now();
    el.classList.remove('grabbing');
    if (!grab.moved){ a.y = a.groundY; act(a); AUDIO.sfx(a.state === 'skill' ? 'skill_cast' : a.state === 'attack' ? 'hit' : 'pick_treasure'); grab = null; return; }   // 只是點一下：出招
    // 放開：用最後一小段移動算出甩出去的速度
    const [t0, x0, y0] = h[0], dtS = Math.max(0.016, (now - t0) / 1000);
    a.vx = Math.max(-1.2, Math.min(1.2, (h[h.length - 1][1] - x0) / dtS));
    a.vy = Math.max(-1.5, Math.min(1.5, (h[h.length - 1][2] - y0) / dtS));
    if (a.y >= GROUND[0]) a.groundY = a.y;                         // 放在地面範圍內：就落在這一排
    if (a.y < a.groundY - 0.01 || Math.abs(a.vx) > 0.05){ a.state = 'fall'; }
    else { a.state = 'land'; a.t = 0.3; }
    grab = null;
  }
  function start(){
    if (done) return; done = true; grab = null;
    cancelAnimationFrame(raf);
    AUDIO.unlock(); AUDIO.sfx('ui_click');
    el.classList.add('leaving');   // 0.5 秒過場：期間啟始畫面還蓋著，擋住連點（手機點一下不會直接點到後面的按鈕）
    setTimeout(() => {
      el.classList.add('hidden'); el.querySelector('.splash-field').innerHTML = '';
      // 再多擋 0.3 秒：手指離開螢幕時補發的 click 不會點到標題畫面
      const block = e => { e.stopPropagation(); e.preventDefault(); };
      for (const t of ['click', 'pointerdown', 'pointerup', 'touchend']) document.addEventListener(t, block, true);
      setTimeout(() => { for (const t of ['click', 'pointerdown', 'pointerup', 'touchend']) document.removeEventListener(t, block, true); }, 300);
    }, 500);
  }
  return {
    show(){
      build(); el.classList.remove('hidden', 'leaving'); done = false; last = 0;
      raf = requestAnimationFrame(tick);
      el.onpointerdown = onDown; el.onpointermove = onMove; el.onpointerup = el.onpointercancel = onUp;
      const key = e => { if (!el.classList.contains('hidden')){ start(); } document.removeEventListener('keydown', key); };
      document.addEventListener('keydown', key);
    },
  };
})();
