(() => {
  const { titles, items } = window.QB;
  const CHS = [1, 2, 3, 4, 6, 7, 8, 11];
  const KEY = 'ht-qbank-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const byId = {}; items.forEach(i => { byId[i.id] = i; });

  /* sections, grouped by exam half and by where the questions came from */
  const TABS = [
    { v: 'C', label: 'Book concepts', src: 'Book Question Set PDF', book: 'closed', group: 'Your question set' },
    { v: 'FE', label: 'FE problems', src: 'Book Question Set PDF', book: 'closed', group: 'Your question set' },
    { v: 'M', label: 'MCQ', src: 'Chapter booklet PDF', book: 'closed', group: 'From the PDFs' },
    { v: 'MP', label: 'MCQ (new)', src: 'Final Study Pack PDF', book: 'closed', group: 'From the PDFs' },
    { v: 'F', label: 'Fill in the blank', src: 'Final Study Pack PDF', book: 'closed', group: 'From the PDFs' },
    { v: 'K', label: 'Short calc', src: 'Final Study Pack PDF + extra', book: 'closed', group: 'From the PDFs' },
    { v: 'T', label: 'Theory', src: 'Chapter booklet PDF', book: 'closed', group: 'From the PDFs' },
    { v: 'P', label: 'Suggested problems', src: 'Doctor\'s practice list (6th ed.)', book: 'open', group: 'Assigned in the slides' },
    { v: 'W', label: 'Study pack problems', src: 'Final Study Pack PDF', book: 'open', group: 'From the PDFs' },
  ];
  const tabOf = v => TABS.find(x => x.v === v);
  const KIND = { M: 'Multiple choice', MP: 'Multiple choice', F: 'Fill in the blank', K: 'Short calculation', T: 'Theory', C: 'Book concept', FE: 'FE exam problem', P: 'Suggested problem', W: 'Study-pack problem' };
  const TAGS = { doc: ['Doctor said it', 'hot'], past: ['From past exams', 'hot'], guess: ['Practice twin', ''], pack: ['Study pack', ''], booklet: ['Booklet', ''], new: ['Extra', ''] };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };

  const state = { view: 'guide', ch: 1, t: 'C', open: false, q: null };
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.has('ch')) { state.view = 'guide'; state.q = null; return; }
    state.view = 'ch';
    state.ch = CHS.includes(+p.get('ch')) ? +p.get('ch') : 1;
    state.t = tabOf(p.get('t')) ? p.get('t') : (p.get('t') === 'open' ? 'P' : 'C');
    state.q = p.get('q');
  }
  readHash();

  const byCh = c => items.filter(i => i.ch === c);
  const isDone = i => saved[i.id] !== undefined;
  const isRight = i => (i.a && saved[i.id] === i.a) || saved[i.id] === 'ok';
  const typeset = el => {
    if (window.renderMathInElement) {
      try { renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false, strict: 'ignore' }); } catch (e) {}
    }
  };

  /* ---------- chips ---------- */
  const chipsEl = $('#chips');
  const gchip = document.createElement('button');
  gchip.className = 'chip guide'; gchip.role = 'tab'; gchip.dataset.ch = 'guide';
  gchip.innerHTML = '<i></i>Study guide';
  gchip.addEventListener('click', () => go({ view: 'guide' }));
  chipsEl.appendChild(gchip);
  CHS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip'; b.role = 'tab'; b.dataset.ch = c;
    b.style.setProperty('--cc', `var(--c${c})`);
    b.innerHTML = `<i></i>Ch ${c}<small></small>`;
    b.addEventListener('click', () => go({ view: 'ch', ch: c, q: null }));
    chipsEl.appendChild(b);
  });

  /* ---------- chip slider (a real scrollbar under the chips) ---------- */
  const rail = $('#rail'), thumb = $('#thumb');
  function placeThumb() {
    const sw = chipsEl.scrollWidth, cw = chipsEl.clientWidth, rw = rail.clientWidth;
    rail.hidden = sw <= cw + 2;
    const w = Math.max(36, rw * cw / sw);
    const x = (rw - w) * (chipsEl.scrollLeft / Math.max(1, sw - cw));
    thumb.style.width = w + 'px';
    thumb.style.transform = `translateX(${x}px)`;
  }
  chipsEl.addEventListener('scroll', placeThumb, { passive: true });
  let drag = null;
  rail.addEventListener('pointerdown', e => {
    const r = rail.getBoundingClientRect(), tw = thumb.offsetWidth;
    const tx = new DOMMatrixReadOnly(getComputedStyle(thumb).transform).m41;
    const onThumb = e.clientX - r.left >= tx && e.clientX - r.left <= tx + tw;
    drag = { x: e.clientX, start: onThumb ? tx : e.clientX - r.left - tw / 2 };
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('active');
    moveTo(drag.start);
  });
  rail.addEventListener('pointermove', e => { if (drag) moveTo(drag.start + e.clientX - drag.x); });
  const endDrag = () => { drag = null; rail.classList.remove('active'); };
  rail.addEventListener('pointerup', endDrag);
  rail.addEventListener('pointercancel', endDrag);
  function moveTo(x) {
    const rw = rail.clientWidth, tw = thumb.offsetWidth;
    const f = Math.min(1, Math.max(0, x / Math.max(1, rw - tw)));
    chipsEl.scrollLeft = f * (chipsEl.scrollWidth - chipsEl.clientWidth);
  }
  window.addEventListener('resize', placeThumb);

  /* ---------- closed book / open book switch ---------- */
  const bookEl = $('#book');
  bookEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const cur = tabOf(state.t).book;
    if (b.dataset.b === cur) { $('#sections').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    go({ view: 'ch', t: b.dataset.b === 'open' ? 'P' : 'C', q: null });
  });
  $('#sections').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    go({ view: 'ch', t: b.dataset.v, q: null }, true);
  });

  function updateStats() {
    const done = items.filter(isDone).length;
    $('#ovDone').textContent = done;
    $('#ovTotal').textContent = items.length;
    $('#ovRight').textContent = items.filter(isRight).length;
    $('#ringPct').textContent = Math.round((done / items.length) * 100) + '%';
    $('#ringBar').style.strokeDashoffset = 97.4 * (1 - done / items.length);
    chipsEl.querySelectorAll('.chip').forEach(b => {
      if (b.dataset.ch === 'guide') { b.setAttribute('aria-selected', state.view === 'guide'); return; }
      const list = byCh(+b.dataset.ch);
      b.querySelector('small').textContent = `${list.filter(isDone).length}/${list.length}`;
      b.setAttribute('aria-selected', state.view === 'ch' && +b.dataset.ch === state.ch);
    });
    bookEl.querySelectorAll('button').forEach(b => {
      const list = byCh(state.ch).filter(i => tabOf(i.t) && tabOf(i.t).book === b.dataset.b);
      b.querySelector('small').textContent = `${list.filter(isDone).length}/${list.length} done`;
      b.setAttribute('aria-selected', state.view === 'ch' && tabOf(state.t).book === b.dataset.b);
    });
    document.querySelectorAll('#sections button[data-v]').forEach(b => {
      const list = byCh(state.ch).filter(i => i.t === b.dataset.v);
      const d = list.filter(isDone).length;
      b.querySelector('.cnt').textContent = d ? `${d}/${list.length}` : list.length;
      b.querySelector('.bar i').style.transform = `scaleX(${list.length ? d / list.length : 0})`;
    });
    const m = $('#listbar .meta');
    if (m && state.view === 'ch') {
      const list = byCh(state.ch).filter(i => i.t === state.t);
      m.firstChild.textContent = `${list.filter(isDone).length}/${list.length} done · `;
    }
  }

  /* ---------- cards ---------- */
  const L = 'abcde';
  const tagHTML = i => (i.tags || []).map(t => TAGS[t] ? `<span class="tag ${TAGS[t][1]}">${TAGS[t][0]}</span>` : '').join('');
  const markHTML = () => `<div class="mark"><span>How did it go?</span><button class="m ok" data-m="ok">Got it</button><button class="m miss" data-m="miss">Missed it</button></div>`;
  const panel = inner => `<div class="ans"><div><div class="ansin">${inner}</div></div></div>`;

  function cardHTML(i, k) {
    let num = i.n, body = '';
    if (['M', 'MP', 'F', 'K', 'T'].includes(i.t)) num = String(k + 1);
    const head = `<div class="cardtop"><span class="num">${num}</span><span class="kind">${KIND[i.t]}</span>${tagHTML(i)}<span class="state"></span></div>`;
    if (i.t === 'C' || i.t === 'M' || i.t === 'MP') {
      body += `<p class="q">${i.q}</p><div class="opts">` +
        i.o.map((o, n) => `<button class="opt" data-l="${L[n]}"><span class="l">${L[n]}</span><span>${o}</span></button>`).join('') + `</div>`;
      body += panel(`<p class="why"><b class="k">Answer (${i.a}).</b>${i.w}</p>`);
    } else if (i.t === 'FE') {
      const [y, h, W, H] = i.sp;
      body += `<div class="qimg" style="aspect-ratio:${W}/${h}"><img src="ch${i.ch}.webp" style="height:${(H / h * 100).toFixed(4)}%;transform:translateY(${(-y / H * 100).toFixed(4)}%)" loading="lazy" decoding="async" alt="Problem ${i.n} from the book" onerror="this.parentNode.classList.add('missing')"></div>`;
      body += i.a
        ? `<div class="opts letters">` + L.slice(0, i.k).split('').map(l => `<button class="opt" data-l="${l}" aria-label="Option ${l}"><span class="l">${l}</span>(${l})</button>`).join('') + `</div>`
        : `<button class="reveal">Show answer</button>`;
      body += panel(`<p class="why">${i.a ? `<b class="k">Answer (${i.a}).</b>` : `<b class="k">Answers.</b>`}${i.w}</p>`);
    } else if (i.t === 'F') {
      body += `<p class="q">${i.q}</p><button class="reveal">Show answer</button>`;
      body += panel(`<p class="why"><b class="k">Answer.</b>${i.ans}</p>${markHTML()}`);
    } else if (i.t === 'T') {
      body += `<p class="q">${i.q}</p><button class="reveal">Show answer</button>`;
      body += panel(`<p class="why">${i.ans}</p>${markHTML()}`);
    } else if (i.t === 'K') {
      body += `<p class="ptitle">${i.title}</p><p class="q">${i.q}</p><button class="reveal">Show solution</button>`;
      body += panel(`<ol class="steps">${(i.s || []).map(s => `<li>${s}</li>`).join('')}</ol><p class="final"><b>Answer</b>${i.ans}</p>${markHTML()}`);
    } else {
      body += `<p class="ptitle">${i.title}</p>`;
      if (i.fig) body += `<figure class="figwrap">${i.fig}</figure>`;
      body += `<p class="q">${i.q}</p><button class="reveal">Show solution</button>`;
      let sol = `<ol class="steps">${(i.s || []).map(s => `<li>${s}</li>`).join('')}</ol><p class="final"><b>Answer</b>${i.ans}</p>`;
      (i.traps || []).forEach(t => { sol += `<p class="trap"><b>Exam trap</b>${t}</p>`; });
      if (i.note) sol += `<p class="note">${i.note}</p>`;
      if (i.link && byId[i.link]) { const j = byId[i.link]; sol += `<p class="note">Full solution: <a href="#ch=${j.ch}&t=${j.t}&q=${j.id}">${j.n}, ${j.title}</a></p>`; }
      body += panel(sol + markHTML());
    }
    return head + body + `<div class="ans retrywrap"><div><button class="retry">${i.a ? 'Try again' : 'Hide and reset'}</button></div></div>`;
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
    li.querySelectorAll('.m').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === pick));
    const st = li.querySelector('.state');
    st.className = 'state';
    st.textContent = '';
    if (done && i.a) {
      const ok = pick === i.a;
      st.classList.add(ok ? 'ok' : 'bad');
      st.textContent = ok ? 'Correct' : `You chose (${pick})`;
    } else if (pick === 'ok') { st.classList.add('ok'); st.textContent = 'Got it'; }
    else if (pick === 'miss') { st.classList.add('bad'); st.textContent = 'Review'; }
  }

  const listEl = $('#list');
  listEl.addEventListener('click', e => {
    const li = e.target.closest('.card'); if (!li) return;
    const i = byId[li.dataset.id];
    const opt = e.target.closest('.opt'), m = e.target.closest('.m');
    if (opt && !opt.disabled) saved[i.id] = opt.dataset.l;
    else if (e.target.closest('.reveal')) saved[i.id] = 'shown';
    else if (m) saved[i.id] = m.dataset.m;
    else if (e.target.closest('.retry')) delete saved[i.id];
    else return;
    persist(); applyState(li, i); updateStats();
  });

  /* ---------- guide ---------- */
  function guideHTML() {
    const link = (id, label) => {
      const i = byId[id];
      return i ? `<a class="ql" href="#ch=${i.ch}&t=${i.t}&q=${id}">${label || i.n}</a>` : (label || id);
    };
    const sec = (ch, t, label) => `<a class="ql" href="#ch=${ch}&t=${t}">${label}</a>`;
    return window.GUIDE(link, sec, { items, byCh, isDone, isRight, CHS, titles, TABS });
  }

  /* ---------- navigation ---------- */
  function go(patch, keepScroll) {
    Object.assign(state, patch);
    const h = state.view === 'guide' ? '#guide' : `#ch=${state.ch}&t=${state.t}${state.q ? `&q=${state.q}` : ''}`;
    history.pushState(null, '', h);
    render(!keepScroll);
  }
  window.addEventListener('popstate', () => { readHash(); render(true); });
  window.addEventListener('hashchange', () => { readHash(); render(true); });

  function sectionsHTML(c, book) {
    let html = '', group = null;
    TABS.filter(x => x.book === book).forEach(x => {
      const n = byCh(c).filter(i => i.t === x.v).length;
      if (!n) return;
      if (x.group !== group) {
        if (group !== null) html += '</div>';
        html += `<p class="sg">${x.group}</p><div class="tiles">`;
        group = x.group;
      }
      html += `<button data-v="${x.v}" aria-pressed="${x.v === state.t}"><b>${x.label}</b><span class="cnt"></span><em>${x.src}</em><span class="bar"><i></i></span></button>`;
    });
    return html + (group !== null ? '</div>' : '');
  }

  function render(scrollTop) {
    document.body.classList.toggle('isguide', state.view === 'guide');
    if (state.view === 'guide') {
      document.documentElement.style.setProperty('--cc', 'var(--acc)');
      $('#chhead').innerHTML = '';
      $('#sections').innerHTML = '';
      $('#listbar').innerHTML = '';
      listEl.innerHTML = '';
      $('#empty').hidden = true;
      $('#gbox').innerHTML = guideHTML();
      typeset($('#gbox'));
      updateStats();
      requestAnimationFrame(placeThumb);
      if (scrollTop) window.scrollTo({ top: 0 });
      return;
    }
    $('#gbox').innerHTML = '';
    const c = state.ch;
    const tab = tabOf(state.t);
    document.documentElement.style.setProperty('--cc', `var(--c${c})`);
    let list = byCh(c).filter(i => i.t === state.t);
    const total = list.length;
    if (state.open) list = list.filter(i => !isDone(i));
    $('#chhead').innerHTML = `<h2>Ch ${c} · ${titles[c]}</h2><span class="half">${tab.book === 'open' ? 'Open book' : 'Closed book'}</span>`;
    $('#sections').innerHTML = sectionsHTML(c, tab.book);
    $('#listbar').innerHTML = `<div class="lt"><b>${tab.label}</b><span>from ${tab.src}</span></div>
      <div class="lc"><label class="toggle"><input type="checkbox" id="onlyOpen"${state.open ? ' checked' : ''}><span class="sw" aria-hidden="true"></span>Unanswered only</label>
      <span class="meta"><span></span><button class="linkbtn" id="resetCh">Reset</button></span></div>`;
    $('#onlyOpen').addEventListener('change', e => { state.open = e.target.checked; render(); });
    $('#resetCh').addEventListener('click', () => {
      byCh(c).filter(i => i.t === state.t).forEach(i => delete saved[i.id]); persist(); render();
    });
    listEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    list.forEach((i, k) => {
      const li = document.createElement('li');
      li.className = 'card'; li.dataset.id = i.id; li.id = i.id;
      li.style.setProperty('--cc', `var(--c${i.ch})`);
      li.innerHTML = cardHTML(i, k);
      if (k < 6 && !state.q) { li.classList.add('enter'); li.style.animationDelay = [0, 40, 75, 105, 130, 150][k] + 'ms'; }
      applyState(li, i);
      frag.appendChild(li);
    });
    listEl.appendChild(frag);
    typeset(listEl);
    $('#empty').hidden = list.length > 0 || total === 0;
    updateStats();
    const chip = chipsEl.querySelector(`[data-ch="${c}"]`);
    if (chip) chipsEl.scrollTo({ left: chip.offsetLeft - chipsEl.clientWidth / 2 + chip.offsetWidth / 2 });
    requestAnimationFrame(placeThumb);
    if (state.q && byId[state.q]) {
      const el = document.getElementById(state.q);
      if (el) {
        requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); });
        return;
      }
    }
    if (scrollTop) window.scrollTo({ top: 0 });
  }

  if (!location.hash) history.replaceState(null, '', '#guide');
  render(false);
  window.addEventListener('load', () => { typeset(document.querySelector('main')); placeThumb(); });
})();
