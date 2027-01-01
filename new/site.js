// James Winter Associates. Everything on the pages is plain HTML; this file only adds the extras.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = Date.UTC(2027, 0, 14, 23), two = (n) => String(Math.floor(n)).padStart(2, '0');
  let busy = false, played = false;
  const clock = () => {
    const s = Math.max(0, start - Date.now()) / 1000, d = Math.floor(s / 86400);
    $$('[data-days]').forEach((e) => { e.hidden = !s; e.textContent = d > 1 ? d + ' days left' : d === 1 ? '1 day left' : 'Starts today'; });
    const v = { d: two(s / 86400), h: two(s / 3600 % 24), m: two(s / 60 % 60), s: two(s % 60) };
    $$('[data-k]').forEach((e) => { if (e.textContent !== v[e.dataset.k]) e.textContent = v[e.dataset.k]; });
  };
  clock(); setInterval(clock, 1000);
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }));
  document.addEventListener('click', (e) => { const m = $('.mm'); if (m && m.open && !m.contains(e.target)) m.open = false; });

  // Videos load from YouTube only when someone presses play
  $$('.v button').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.v + '?autoplay=1&rel=0'; f.title = b.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; b.replaceWith(f); f.focus();
  }));

  // Reviews
  const box = $('#rv'), src = $('#rvd');
  if (box && src) {
    const all = JSON.parse(src.textContent); let at = 0;
    const show = (i) => {
      at = (i + all.length) % all.length; const r = all[at];
      $('[data-q]', box).textContent = '“' + r.q + '”'; $('[data-w]', box).textContent = r.w; $('[data-s]', box).textContent = r.s;
      const ul = $('ul', box), t = ul.firstElementChild; const rows = r.pts.map((p) => { const li = t.cloneNode(true); li.lastElementChild.textContent = p; return li; }); ul.replaceChildren(...rows);
      const a = $('[data-u]', box); a.href = r.url; a.textContent = r.lab; if (!box.open) box.showModal(); $('.rb', box).scrollTop = 0;
    };
    $$('[data-r]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.r)));
    $('[data-p]', box).addEventListener('click', () => show(at - 1)); $('[data-n]', box).addEventListener('click', () => show(at + 1));
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  }
  $$('.fl button').forEach((b) => b.addEventListener('click', () => {
    $$('.fl button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('.rvw figure').forEach((f) => { f.hidden = b.dataset.f !== 'all' && f.dataset.c !== b.dataset.f; });
  }));

  // FAQ search
  const sq = $('#fs');
  if (sq) sq.addEventListener('input', () => {
    const t = sq.value.trim().toLowerCase(); let n = 0;
    $$('.q').forEach((q) => { const ok = !t || q.textContent.toLowerCase().includes(t); q.hidden = !ok; n += ok; });
    $('#fn').hidden = n > 0;
  });

  // Save a seat / book a call: writes the message, then lets people choose how to send it
  const fm = $('#fm');
  if (fm) {
    let mode = fm.dataset.mode; const done = $('#dn');
    const T = { seat: ['Save your seat for January 14', 'Tell James you’re in. It takes about a minute.', 'Save my seat'], call: ['Book your free call with James', 'Ask him anything about the course or the career.', 'Book my free call'] };
    const set = (m) => { mode = m; $('h1').textContent = T[m][0]; $('#sub').textContent = T[m][1]; $('#go').textContent = T[m][2]; $$('.sg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m)); };
    $$('.sg button').forEach((b) => b.addEventListener('click', () => set(b.dataset.m))); set(mode);
    fm.addEventListener('submit', (e) => {
      e.preventDefault(); let bad = null;
      [['nm', (v) => v.trim(), 'Enter your name.'], ['em', (v) => /^\S+@\S+\.\S+$/.test(v.trim()), 'Enter an email address James can reply to, like name@example.com.']].forEach(([id, ok, msg]) => {
        const i = $('#' + id), g = ok(i.value); i.setAttribute('aria-invalid', !g); $('#' + id + 'e').textContent = g ? '' : msg; if (!g && !bad) bad = i;
      });
      if (bad) return bad.focus();
      const v = (id) => $('#' + id).value.trim(), subj = mode === 'seat' ? 'Course registration, January 14' : 'Free call request';
      const body = ['Hi James,', '', mode === 'seat' ? 'I would like to register for the course starting January 14, 2027.' : 'I would like to book a free call with you.', '', 'Name: ' + v('nm'), 'Email: ' + v('em')].concat(v('ph') ? 'Phone: ' + v('ph') : [], 'Best time: ' + v('tm'), v('nt') ? ['', v('nt')] : []).join('\n');
      $('pre', done).textContent = body;
      $('#ml').href = 'mailto:james@jameswinter.ca?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
      $('#wa').href = 'https://wa.me/573104937138?text=' + encodeURIComponent(body);
      fm.hidden = true; done.hidden = false; $('h2', done).focus();
    });
    $('#bk').addEventListener('click', () => { done.hidden = true; fm.hidden = false; $('#nm').focus(); });
    $('#cp').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('pre', done).textContent); b.textContent = 'Message copied'; } catch (x) { getSelection().selectAllChildren($('pre', done)); b.textContent = 'Press copy on your keyboard'; } });
  }

  // The ten-second observation test
  const ob = $('#ob');
  if (ob) {
    const st = $('.st', ob), cv = $('.cv', ob), ci = $('.ci', ob), rs = $('.rs', ob), cn = $('.cn', ob), tm = $('.tm', ob), sc = $('svg.sc', ob), home = ci.innerHTML;
    const Q = [
      ['What time was it on the street clock?', ['3:20', '4:10', '4:50', '2:10'], 1, 'The clock said 4:10.', [[661, 222, 52]]],
      ['What was the man on the bench doing?', ['Drinking a coffee', 'Talking on his phone', 'Reading a newspaper', 'Taking photos'], 2, 'He was reading a newspaper.', [[484, 440, 58]]],
      ['How many windows had a light on?', ['None', 'One', 'Two', 'Three'], 2, 'Two windows were lit: one above the bakery, one above the bookshop.', [[303, 201, 62], [524, 126, 56]]],
      ['What number was on the blue door?', ['17', '27', '72', '21'], 1, 'The blue door was number 27.', [[865, 396, 38]]],
      ['What was wrong with the parked car?', ['Its lights were on', 'A door was open', 'It had a flat tire', 'It was beside a “No parking” sign'], 3, 'It was parked beside a “No parking” sign.', [[1152, 364, 46]]]
    ];
    let got = [], t = 0;
    const el = (n, c, x) => { const e = document.createElement(n); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const begin = () => {
      busy = played = true; got = []; try { sessionStorage.setItem('jw_pop', '1'); } catch (e) {} rs.hidden = true; $$('.mk', sc).forEach((m) => m.remove()); st.classList.remove('dn2'); st.scrollLeft = 0;
      const S = calm && innerWidth <= 800 ? 15 : 10; cv.hidden = true; cv.classList.remove('tz'); cn.hidden = tm.hidden = false; cn.textContent = S; st.style.setProperty('--tt', S + 's'); st.classList.add('pan');
      const bar = tm.firstElementChild, t0 = performance.now(); st.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      clearInterval(t); t = setInterval(() => { const p = (performance.now() - t0) / 1000; cn.textContent = Math.max(0, Math.ceil(S - p)); bar.style.transform = 'scaleX(' + Math.max(0, 1 - p / S) + ')'; if (p >= S) { clearInterval(t); cn.hidden = tm.hidden = true; st.classList.remove('pan'); cv.hidden = false; ask(0); } }, 100);
    };
    const ask = (i) => {
      const h = el('h3', '', Q[i][0]); h.tabIndex = -1; const p = el('p', '', 'Question ' + (i + 1) + ' of ' + Q.length), o = el('div', 'op');
      Q[i][1].forEach((a, k) => { const b = el('button', '', a); b.type = 'button'; b.addEventListener('click', () => { got[i] = k === Q[i][2]; i + 1 < Q.length ? ask(i + 1) : end(); }); o.append(b); });
      ci.replaceChildren(p, h, o); h.focus({ preventScroll: true });
    };
    const end = () => {
      const n = got.filter(Boolean).length; cv.hidden = true; busy = false; st.classList.add('dn2');
      Q.forEach((q, i) => q[4].forEach(([x, y, r]) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'mk'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); c.setAttribute('stroke', got[i] ? '#0F7A4B' : '#C4112F'); if (!got[i]) c.setAttribute('stroke-dasharray', '14 9'); sc.append(c); }));
      $('h3', rs).textContent = 'You noticed ' + n + ' of 5.';
      $('.say', rs).textContent = n === 5 ? 'Nothing got past you. James can show you what to do with an eye like that.' : n >= 3 ? 'A good eye. Knowing what to look for is the part James teaches.' : 'Ten seconds goes quickly. Knowing what to look for is the part James teaches.';
      $('ul', rs).replaceChildren(...Q.map((q, i) => { const li = el('li'); li.innerHTML = got[i] ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F7A4B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Noticed"><path d="M4.5 12.5l5 5L19.5 7"/></svg>' : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#C4112F" stroke-width="2.6" stroke-linecap="round" role="img" aria-label="Missed"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'; li.append(el('span', '', q[3])); return li; }));
      rs.hidden = false; $('h3', rs).focus({ preventScroll: true }); rs.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    };
    ob.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) begin(); });
  }

  // Invitation: once per visit, never during the test or over another window
  const pp = $('#pp');
  if (pp) {
    let seen = 0; try { seen = sessionStorage.getItem('jw_pop'); } catch (e) {}
    const tryIt = () => { if (played) return; if (busy || $('dialog[open]')) return setTimeout(tryIt, 4000); pp.showModal(); try { sessionStorage.setItem('jw_pop', '1'); } catch (e) {} };
    if (!seen && Date.now() < start) setTimeout(tryIt, 6000);
  }

  // Blocks settle in once as they come into view
  if (!calm && 'IntersectionObserver' in window && Element.prototype.animate) {
    const live = new Map(), io = new IntersectionObserver((es) => { let n = 0; es.forEach((e) => { if (!e.isIntersecting) return; const a = live.get(e.target); io.unobserve(e.target); live.delete(e.target); a.effect.updateTiming({ delay: Math.min(n++, 4) * 60 }); a.play(); }); }, { rootMargin: '100000px 0px -8% 0px' });
    $$('[data-a]').filter((x) => x.getBoundingClientRect().top > innerHeight * .92).forEach((x) => { const a = x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }); a.pause(); live.set(x, a); io.observe(x); });
    addEventListener('beforeprint', () => { live.forEach((a) => a.finish()); live.clear(); });
  }
})();
