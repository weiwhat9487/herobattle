/* =====================================================================
   啟始畫面：背景＋10 個角色在地面上走動、攻擊、施放技能
   上方遊戲名稱 LOGO（緩慢縮放＋浮動），下方「點擊任意地方開始」
   - 背景：assets/img/bg/Start_01、Start_02…（多張隨機；沒有就用 bg/lobby）
   - LOGO：assets/img/ui/logo（沒有就用文字）
   - 點一下（或按任意鍵）進入標題畫面；同時解鎖瀏覽器聲音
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
      if (a.state === 'walk'){
        const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx * w, dy * h);
        if (dist > 4){
          const v = a.speed * w * dt;             // 這一幀走幾像素
          a.x += (dx * w / dist) * v / w;         // 換回畫面比例
          a.y += (dy * h / dist) * v / h;
          if (Math.abs(dx) > 0.002) a.dir = dx > 0 ? 1 : -1;
        }
        if (a.t <= 0 || dist <= 4){ Math.random() < 0.6 ? act(a) : newTarget(a); }
      } else if (a.t <= 0){ a.state = 'walk'; setFrame(a, 'idle'); a.el.classList.remove('do-attack', 'do-skill', 'do-victory'); newTarget(a); }
      // 越下面（越靠近畫面）越大、越前面
      const depth = (a.y - GROUND[0]) / (GROUND[1] - GROUND[0]);
      const sc = 0.8 + depth * 0.4;            // 角色圖是 192 格，0.8～1.2 倍
      const bob = a.state === 'walk' ? Math.abs(Math.sin(a.phase * 7)) * -6 : 0;
      a.el.style.transform = `translate(${a.x * w}px, ${a.y * h + bob}px) scale(${sc})`;
      a.el.style.zIndex = Math.round(a.y * 1000);
      a.img.style.transform = `scaleX(${a.dir})`; a.el.style.setProperty('--dir', a.dir);
    }
    raf = requestAnimationFrame(tick);
  }
  function start(){
    if (done) return; done = true;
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
      el.addEventListener('pointerdown', start, { once: true });
      const key = e => { if (!el.classList.contains('hidden')){ start(); } document.removeEventListener('keydown', key); };
      document.addEventListener('keydown', key);
    },
  };
})();
