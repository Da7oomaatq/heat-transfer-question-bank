(() => {
  const { titles, items } = window.QB;
  const CHS = [1, 2, 3, 4, 6, 7, 8, 11];
  const KEY = 'ht-qbank-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const byId = {}; items.forEach(i => { byId[i.id] = i; });

  /* section tabs, in study order */
  const TABS = [
    { v: 'M', label: 'MCQ', group: 'Closed book' },
    { v: 'F', label: 'Fill in the blank' },
    { v: 'K', label: 'Short calc' },
    { v: 'T', label: 'Theory' },
    { v: 'C', label: 'Book concepts' },
    { v: 'FE', label: 'FE problems' },
    { v: 'P', label: 'Suggested', group: 'Open book' },
    { v: 'W', label: 'Study pack' },
  ];
  const KIND = { M: 'Multiple choice', F: 'Fill in the blank', K: 'Short calculation', T: 'Theory', C: 'Book concept', FE: 'FE exam problem', P: 'Suggested problem', W: 'Study-pack problem' };
  const TAGS = { doc: ['Doctor said it', 'hot'], past: ['From past exams', 'hot'], guess: ['Practice twin', ''], pack: ['Study pack', ''], booklet: ['Booklet', ''], new: ['New', ''] };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };

  const state = { view: 'guide', ch: 1, t: 'M', open: false, q: null };
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.has('ch')) { state.view = 'guide'; state.q = null; return; }
    state.view = 'ch';
    state.ch = CHS.includes(+p.get('ch')) ? +p.get('ch') : 1;
    state.t = TABS.some(x => x.v === p.get('t')) ? p.get('t') : 'M';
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

  /* ---------- section tabs ---------- */
  const seg = $('#seg');
  seg.innerHTML = '<span class="seg-ind" aria-hidden="true"></span>' + TABS.map(x =>
    (x.group ? `<span class="grp">${x.group}</span>` : '') +
    `<button role="radio" data-v="${x.v}" aria-checked="false">${x.label}<small></small></button>`).join('');
  const ind = $('.seg-ind', seg);
  function placeInd(smooth) {
    const b = seg.querySelector('[aria-checked="true"]');
    if (!b) return;
    if (!smooth) { ind.style.transition = 'none'; }
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
    if (!smooth) { ind.offsetWidth; ind.style.transition = ''; }
    const l = b.offsetLeft - seg.scrollLeft, r = l + b.offsetWidth;
    if (l < 8 || r > seg.clientWidth - 8) seg.scrollTo({ left: b.offsetLeft - seg.clientWidth / 2 + b.offsetWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
  seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    go({ view: 'ch', t: b.dataset.v, q: null }, true);
  });
  $('#onlyOpen').addEventListener('change', e => { state.open = e.target.checked; render(); });
  window.addEventListener('resize', () => placeInd(false));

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
    seg.querySelectorAll('button').forEach(b => {
      const list = byCh(state.ch).filter(i => i.t === b.dataset.v);
      b.querySelector('small').textContent = list.length;
      b.hidden = list.length === 0;
    });
    const m = $('#chhead .meta');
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
    if (['M', 'F', 'K', 'T'].includes(i.t)) num = String(k + 1);
    const head = `<div class="cardtop"><span class="num">${num}</span><span class="kind">${KIND[i.t]}</span>${tagHTML(i)}<span class="state"></span></div>`;
    if (i.t === 'C' || i.t === 'M') {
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

  function render(scrollTop) {
    document.body.classList.toggle('isguide', state.view === 'guide');
    seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x.dataset.v === state.t));
    if (state.view === 'guide') {
      document.documentElement.style.setProperty('--cc', 'var(--acc)');
      $('#chhead').innerHTML = '';
      listEl.innerHTML = '';
      $('#empty').hidden = true;
      $('#guide').innerHTML = guideHTML();
      typeset($('#guide'));
      updateStats();
      if (scrollTop) window.scrollTo({ top: 0 });
      return;
    }
    $('#guide').innerHTML = '';
    const c = state.ch;
    document.documentElement.style.setProperty('--cc', `var(--c${c})`);
    let list = byCh(c).filter(i => i.t === state.t);
    const total = list.length;
    if (state.open) list = list.filter(i => !isDone(i));
    const tab = TABS.find(x => x.v === state.t);
    $('#chhead').innerHTML = `<h2>Ch ${c} · ${titles[c]}</h2><span class="meta"><span></span><button class="linkbtn" id="resetCh">Reset ${tab.label.toLowerCase()}</button></span>`;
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
    requestAnimationFrame(() => placeInd(false));
    const chip = chipsEl.querySelector(`[data-ch="${c}"]`);
    if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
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
  window.addEventListener('load', () => { typeset(document.querySelector('main')); placeInd(false); });
})();
