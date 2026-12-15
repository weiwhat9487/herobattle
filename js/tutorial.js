/* =====================================================================
   新手教學：書本翻頁（內容在 js/data/tutorial.js）
   - ← → 或點左右下角翻頁；右側書籤跳章；Esc 關閉；記住上次看到哪一頁
   - 書本底圖：assets/img/ui/book_open（沒有就用 CSS 畫的書）
   ===================================================================== */
const TUT = (() => {
  const KEY = 'autoBattle.tut';
  let spreads = [], idx = 0, busy = false;
  try { idx = +(JSON.parse(localStorage.getItem(KEY) || '{}').page || 0); } catch (e) {}
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="tut-hl">$1</b>');
  const chOf = sp => TUT_CHAPTERS.find(c => c.id === sp.ch);

  function pageHtml(sp, side){
    const ch = chOf(sp);
    if (side === 'left') return `<div class="tut-pic">${sp.left}</div>`;
    const first = spreads.findIndex(s => s.ch === sp.ch) === spreads.indexOf(sp);
    return `${first ? `<div class="tut-chap px" style="color:${ch.color}">第 ${TUT_CHAPTERS.indexOf(ch) + 1} 章　${esc(ch.title)}</div>` : ''}
      <h2 class="tut-title px">${esc(sp.title)}</h2>
      <div class="tut-body">${sp.body.map(p => `<p>${md(p)}</p>`).join('')}</div>`;
  }
  function renderTabs(){
    const cur = spreads[idx] && spreads[idx].ch;
    $('tutTabs').innerHTML = TUT_CHAPTERS.map(c => `<button class="tut-tab px ${c.id === cur ? 'on' : ''} ${c.ready ? '' : 'off'}" data-ch="${c.id}" style="--c:${c.color}" ${c.ready ? '' : 'title="準備中"'}>${esc(c.tab)}</button>`).join('');
  }
  function paint(){
    const sp = spreads[idx];
    $('tutLeft').innerHTML = pageHtml(sp, 'left');
    $('tutRight').innerHTML = pageHtml(sp, 'right'); $('tutRight').scrollTop = 0;   // 翻頁後從頂端開始（手機版文字頁可以捲動）
    $('tutPno').textContent = `${idx + 1} / ${spreads.length}`;
    $('tutPrev').disabled = idx === 0; $('tutNext').disabled = idx === spreads.length - 1;
    renderTabs();
    try { localStorage.setItem(KEY, JSON.stringify({ page: idx })); } catch (e) {}
  }
  // 翻頁動畫：一張「紙」從右頁翻到左頁（往前翻則相反），翻完再換上新內容
  function go(to){
    if (busy || to === idx || to < 0 || to >= spreads.length) return;
    const fwd = to > idx, book = $('tutBook');
    const oldSp = spreads[idx], newSp = spreads[to];
    busy = true; AUDIO.sfx('page_flip');
    const leaf = document.createElement('div');
    leaf.className = 'tut-leaf ' + (fwd ? 'fwd' : 'back');
    leaf.innerHTML = `<div class="tut-page face front ${fwd ? 'right' : 'left'}">${pageHtml(oldSp, fwd ? 'right' : 'left')}</div>
      <div class="tut-page face backside ${fwd ? 'left' : 'right'}">${pageHtml(newSp, fwd ? 'left' : 'right')}</div>`;
    // 底下先換好「翻過去後會露出來」的那一頁
    const under = fwd ? $('tutRight') : $('tutLeft');
    idx = to;
    under.innerHTML = pageHtml(newSp, fwd ? 'right' : 'left');
    book.appendChild(leaf);
    leaf.addEventListener('animationend', () => { leaf.remove(); paint(); busy = false; }, { once: true });
  }
  function open(){
    spreads = TUT_SPREADS();
    if (!(idx >= 0 && idx < spreads.length)) idx = 0;
    const bg = ASSETS.img('ui/book_open');
    $('tutBook').classList.toggle('art', !!bg);
    if (bg) $('tutBook').style.backgroundImage = `url('${bg}')`;
    $('tutOverlay').classList.remove('hidden');
    paint();
  }
  const close = () => $('tutOverlay').classList.add('hidden');
  const isOpen = () => !$('tutOverlay').classList.contains('hidden');

  $('btnTutorial').onclick = open;
  $('tutClose').onclick = close;
  $('tutPrev').onclick = () => go(idx - 1);
  $('tutNext').onclick = () => go(idx + 1);
  $('tutTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-ch]'); if (!b) return;
    const c = TUT_CHAPTERS.find(x => x.id === b.dataset.ch);
    if (!c.ready){ toast('這一章還在準備中'); return; }
    go(spreads.findIndex(s => s.ch === c.id));
  });
  $('tutOverlay').addEventListener('click', e => { if (e.target === $('tutOverlay')) close(); });
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape'){ close(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if (e.key === 'ArrowRight'){ go(idx + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft'){ go(idx - 1); e.preventDefault(); }
  });
  // 翻頁按鈕：有 ui/page_prev、ui/page_next 就用圖
  const turnIco = (id, name, txt) => { const u = ASSETS.img('ui/' + name); $(id).innerHTML = u ? `<img src="${u}" alt="${txt}">` : txt; $(id).classList.toggle('art', !!u); };
  turnIco('tutPrev', 'page_prev', '◀'); turnIco('tutNext', 'page_next', '▶');
  // 標題畫面按鈕的圖示：一本書（之後有 ui/btn_tutorial 就用圖）
  const setIco = () => { const u = ASSETS.img('ui/btn_tutorial'); $('bookIcoTut').innerHTML = u ? `<img class="pic" src="${u}" alt="">` : '<span class="emo">📖</span>'; };
  setIco();
  return { open, close, go };
})();
