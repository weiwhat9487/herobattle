/* =====================================================================
   手機橫向版：長按顯示說明、直拿提示、介面模式、全螢幕、加入主畫面
   （排版在 css/mobile.css，只在 body.mobile 時生效，電腦版不受影響）
   ===================================================================== */
(function(){
  const isStandalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- 長按顯示說明（取代滑鼠移過去） ---------- */
  const LP_MS = 400;
  let lpTimer = null, lpShown = false, lpStart = null;
  function hideTip(){ tipEl.classList.add('hidden'); delete tipEl.dataset.touch; tipFor = null; }
  document.addEventListener('touchstart', e => {
    window.LAST_TOUCH = Date.now();
    clearTimeout(lpTimer); lpShown = false;
    if (!tipEl.classList.contains('hidden')) hideTip();
    const t = e.target.closest('[data-tip]'); if (!t || e.touches.length > 1) return;
    const p = e.touches[0]; lpStart = { x: p.clientX, y: p.clientY };
    lpTimer = setTimeout(() => {
      mouse.x = lpStart.x; mouse.y = lpStart.y;
      tipFor = t; tipEl.innerHTML = t.dataset.tip; tipEl.className = t.dataset.tipCls || '';
      tipEl.dataset.touch = '1'; placeTip(); lpShown = true;
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (err) {}
    }, LP_MS);
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    window.LAST_TOUCH = Date.now();
    if (!lpStart || !e.touches[0]) return;
    const p = e.touches[0];
    if (Math.abs(p.clientX - lpStart.x) > 10 || Math.abs(p.clientY - lpStart.y) > 10) clearTimeout(lpTimer);   // 手指移動＝捲動，不算長按
  }, { passive: true });
  const endTouch = e => {
    window.LAST_TOUCH = Date.now(); clearTimeout(lpTimer); lpStart = null;
    if (lpShown){ if (e.cancelable) e.preventDefault(); hideTip(); lpShown = false; }   // 長按放開：關閉說明，而且不算點擊
  };
  document.addEventListener('touchend', endTouch, { passive: false });
  document.addEventListener('touchcancel', endTouch, { passive: false });
  // 長按不要跳出瀏覽器的選單（儲存圖片、選取文字）
  document.addEventListener('contextmenu', e => { if (document.body.classList.contains('mobile')) e.preventDefault(); });

  /* ---------- 直拿手機：提示轉成橫向，並自動暫停 ---------- */
  function checkOrientation(){
    const portrait = document.body.classList.contains('mobile') && innerHeight > innerWidth;
    document.body.classList.toggle('portrait', portrait);
    if (portrait && typeof G !== 'undefined' && G && ['pick', 'prep', 'battle', 'settle'].includes(RT.phase) && !RT.paused){ RT.paused = true; updatePauseBtns(); }
  }
  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', () => setTimeout(checkOrientation, 300));

  /* ---------- 設定：介面模式 ---------- */
  function renderUiMode(){
    const m = UI_SET.ui || 'auto';
    document.querySelectorAll('#uiModeBtns [data-ui-mode]').forEach(b => b.classList.toggle('primary', b.dataset.uiMode === m));
  }
  $('uiModeBtns').addEventListener('click', e => {
    const b = e.target.closest('[data-ui-mode]'); if (!b) return;
    UI_SET.ui = b.dataset.uiMode; try { localStorage.setItem(UI_KEY, JSON.stringify(UI_SET)); } catch (err) {}
    renderUiMode(); fitStage(); checkOrientation();
  });
  window.setUiMode = m => { UI_SET.ui = m; renderUiMode(); fitStage(); checkOrientation(); };   // 測試用

  /* ---------- 全螢幕（Android 瀏覽器；iPhone 不支援，請用加入主畫面） ---------- */
  const fsOK = document.fullscreenEnabled && !isStandalone();
  function renderFs(){
    $('fsRow').classList.toggle('hidden', !fsOK || !document.body.classList.contains('mobile'));
    $('btnFullscreen').textContent = document.fullscreenElement ? '離開全螢幕' : '進入全螢幕';
  }
  $('btnFullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        try { await screen.orientation.lock('landscape'); } catch (err) {}
      }
    } catch (err) {}
    renderFs(); setTimeout(fitStage, 300);
  };
  document.addEventListener('fullscreenchange', () => { renderFs(); setTimeout(fitStage, 300); });

  /* ---------- 加入主畫面 ---------- */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
  window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); });
  $('btnInstall').onclick = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { await installEvt.userChoice; } catch (err) {}
    installEvt = null; renderInstall();
  };
  function renderInstall(){
    const show = !isStandalone() && matchMedia('(pointer: coarse)').matches;
    $('installRow').classList.toggle('hidden', !show);
    $('btnInstall').classList.toggle('hidden', !installEvt);
    $('installHelp').innerHTML = installEvt ? '' :
      isIOS ? '用 Safari 開啟這個網頁 → 點下方「分享」<b>⬆︎</b> → 「加入主畫面」。之後從主畫面的圖示開啟，就沒有網址列。'
            : '點瀏覽器右上角「⋮」→「加到主畫面」或「安裝應用程式」。之後從主畫面的圖示開啟，就是全螢幕。';
  }

  // 設定視窗每次打開都更新狀態
  new MutationObserver(() => { if (!$('settingsOverlay').classList.contains('hidden')){ renderUiMode(); renderFs(); renderInstall(); } })
    .observe($('settingsOverlay'), { attributes: true, attributeFilter: ['class'] });

  document.body.classList.toggle('standalone', isStandalone());
  renderUiMode(); fitStage(); checkOrientation();
})();
