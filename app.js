(() => {
  const { titles, items } = window.QB;
  const CHS = [1, 2, 3, 4, 6, 7, 8, 11];
  const KEY = 'ht-qbank-v1';
  const $ = (s, r = document) => r.querySelector(s);

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };

  const params = new URLSearchParams(location.hash.slice(1));
  let state = {
    ch: CHS.includes(+params.get('ch')) ? +params.get('ch') : 1,
    type: ['all', 'C', 'FE'].includes(params.get('t')) ? params.get('t') : 'all',
    open: false,
  };

  const byCh = c => items.filter(i => i.ch === c);
  const isDone = i => saved[i.id] !== undefined;
  const isRight = i => saved[i.id] === i.a || (i.a === null && saved[i.id] === 'shown');

  /* ---------- header / chips ---------- */
  const chipsEl = $('#chips');
  CHS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip'; b.role = 'tab'; b.dataset.ch = c;
    b.style.setProperty('--cc', `var(--c${c})`);
    b.innerHTML = `<i></i>Ch ${c}<small></small>`;
    b.addEventListener('click', () => { state.ch = c; render(true); });
    chipsEl.appendChild(b);
  });

  function updateStats() {
    const gradable = items.filter(i => i.a);
    const done = items.filter(isDone).length;
    const right = gradable.filter(i => saved[i.id] === i.a).length;
    $('#ovDone').textContent = done;
    $('#ovTotal').textContent = items.length;
    $('#ovRight').textContent = right;
    const pct = Math.round((done / items.length) * 100);
    $('#ringPct').textContent = pct + '%';
    $('#ringBar').style.strokeDashoffset = 97.4 * (1 - done / items.length);
    chipsEl.querySelectorAll('.chip').forEach(b => {
      const list = byCh(+b.dataset.ch);
      b.querySelector('small').textContent = `${list.filter(isDone).length}/${list.length}`;
      b.setAttribute('aria-selected', +b.dataset.ch === state.ch);
    });
    const list = byCh(state.ch).filter(i => state.type === 'all' || i.t === state.type);
    const g = list.filter(i => i.a && isDone(i));
    const m = $('#chhead .meta');
    if (m) m.firstChild.textContent = `${g.filter(i => saved[i.id] === i.a).length}/${g.length} correct · `;
  }

  /* ---------- segmented control ---------- */
  const seg = $('#seg'), ind = $('.seg-ind', seg);
  function placeInd() {
    const b = seg.querySelector('[aria-checked="true"]');
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
  }
  seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.type = b.dataset.v;
    seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
    placeInd(); render(false);
  });
  $('#onlyOpen').addEventListener('change', e => { state.open = e.target.checked; render(false); });
  window.addEventListener('resize', placeInd);

  /* ---------- cards ---------- */
  const L = 'abcde';
  function cardHTML(i) {
    const kind = i.t === 'FE' ? 'FE exam problem' : 'Concept question';
    let body = '';
    if (i.t === 'C') {
      body += `<p class="q">${i.q}</p><div class="opts">` +
        i.o.map((o, k) => `<button class="opt" data-l="${L[k]}"><span class="l">${L[k]}</span><span>${o}</span></button>`).join('') + `</div>`;
      body += `<div class="ans"><div><div class="ansin"><p class="why"><b class="k">Answer (${i.a}).</b>${i.w}</p></div></div></div>`;
    } else {
      const [y, h, W, H] = i.sp;
      body += `<div class="qimg" style="aspect-ratio:${W}/${h}"><img src="ch${i.ch}.webp" style="height:${(H / h * 100).toFixed(4)}%;transform:translateY(${(-y / H * 100).toFixed(4)}%)" loading="lazy" decoding="async" alt="Problem ${i.n} from the book" onerror="this.parentNode.classList.add('missing')"></div>`;
      body += i.a
        ? `<div class="opts letters">` + L.slice(0, i.k).split('').map(l => `<button class="opt" data-l="${l}" aria-label="Option ${l}"><span class="l">${l}</span>(${l})</button>`).join('') + `</div>`
        : `<button class="reveal">Show answer</button>`;
      body += `<div class="ans"><div><div class="ansin"><p class="why">${i.a ? `<b class="k">Answer (${i.a}).</b>` : `<b class="k">Answers.</b>`}${i.w}</p></div></div></div>`;
    }
    return `<div class="cardtop"><span class="num">${i.n}</span><span class="kind">${kind}</span><span class="state"></span></div>${body}<div class="ans retrywrap"><div><button class="retry">Try again</button></div></div>`;
  }

  function applyState(li, i) {
    const pick = saved[i.id];
    const done = pick !== undefined;
    li.classList.toggle('done', done);
    li.querySelectorAll('.opt').forEach(b => {
      const l = b.dataset.l;
      b.disabled = done;
      b.classList.toggle('right', done && l === i.a);
      b.classList.toggle('wrong', done && l === pick && pick !== i.a);
      b.classList.toggle('dim', done && l !== i.a && l !== pick);
    });
    const r = li.querySelector('.reveal'); if (r) r.hidden = done;
    const st = li.querySelector('.state');
    st.className = 'state';
    if (done && i.a) {
      const ok = pick === i.a;
      st.classList.add(ok ? 'ok' : 'bad');
      st.textContent = ok ? 'Correct' : `You chose (${pick})`;
    } else st.textContent = '';
  }

  const listEl = $('#list');
  listEl.addEventListener('click', e => {
    const li = e.target.closest('.card'); if (!li) return;
    const i = items.find(x => x.id === li.dataset.id);
    const opt = e.target.closest('.opt');
    if (opt && !opt.disabled) { saved[i.id] = opt.dataset.l; }
    else if (e.target.closest('.reveal')) { saved[i.id] = 'shown'; }
    else if (e.target.closest('.retry')) { delete saved[i.id]; }
    else return;
    persist(); applyState(li, i); updateStats();
  });

  function render(chChanged) {
    const c = state.ch;
    document.documentElement.style.setProperty('--cc', `var(--c${c})`);
    let list = byCh(c).filter(i => state.type === 'all' || i.t === state.type);
    const total = list.length;
    if (state.open) list = list.filter(i => !isDone(i));
    $('#chhead').innerHTML = `<h2>Ch ${c} · ${titles[c]}</h2><span class="meta"><span></span><button class="linkbtn" id="resetCh">Reset</button></span>`;
    $('#resetCh').addEventListener('click', () => {
      byCh(c).forEach(i => delete saved[i.id]); persist(); render(false);
    });
    listEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    list.forEach((i, k) => {
      const li = document.createElement('li');
      li.className = 'card'; li.dataset.id = i.id;
      li.style.setProperty('--cc', `var(--c${i.ch})`);
      li.innerHTML = cardHTML(i);
      if (k < 6) { li.classList.add('enter'); li.style.animationDelay = [0, 40, 75, 105, 130, 150][k] + 'ms'; }
      applyState(li, i);
      frag.appendChild(li);
    });
    listEl.appendChild(frag);
    $('#empty').hidden = list.length > 0 || total === 0;
    history.replaceState(null, '', `#ch=${c}&t=${state.type}`);
    if (chChanged) {
      const chip = chipsEl.querySelector(`[data-ch="${c}"]`);
      chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      if (window.scrollY > $('.top').offsetHeight) window.scrollTo({ top: $('.top').offsetHeight, behavior: 'auto' });
    }
    updateStats();
  }

  seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x.dataset.v === state.type));
  render(false);
  requestAnimationFrame(() => { ind.style.transition = 'none'; placeInd(); ind.offsetWidth; ind.style.transition = ''; });
})();
