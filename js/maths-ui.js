/* Maths screens (owner decision 2026-12-25; engine and rules in js/maths.js, course in js/maths/course.js, its words in
   js/maths/<lang>.js, page models in js/maths-models.js, drawings in js/maths-art.js). Built like Reading and it shares
   Reading's page layout (the rd-* styles in css/styles.css); what is new for Maths is in css/maths.css.
   Routes (inside the child's playground, js/app.js passes what follows #/kid/<id>/maths):
     maths                   Maths home: "Continue" at the child's level, and the seven levels (earlier ones stay open)
     maths/<n>               a level: its pages, part by part (a tick on the pages done)
     maths/<n>/<id>          one page: Brainy says one small idea, the picture shows it, the child taps to try it.
                             ◀ ▶ go through the level; after the last page of a part comes its one optional check.
                             A page is done when the child has tapped through it to its last line (opening it or
                             flicking past with ▶ does not count)
     maths/<n>/check/<part>  "Can you find it?": wrong answer "Try again!", Skip always possible, no score kept
   Learning, not a game: no timers, no scores, no stars. Nothing here gives a sticker except finishing a level (all its
   pages done), the one achievement moment (Stickers.before just before it is saved, Stickers.check right after).
   Everything spoken is Brainy's recorded voice (Maths.play); the device's own voice is never used on these screens.
   Parents: parentCard(child) / bindParent() for the child's page in the Parents' area. */
(function () {
  const esc = s => Art.esc(s);
  const M = () => window.Maths;
  const MM = () => window.MathsModels;
  const NAMES = n => t('mt_l' + n);
  let h = null;                 // app helpers: { modal, toast, go, lockNote, viewLocked, renderTopbar }
  let pending = null;           // a finished level whose celebration hasn't been shown yet: { kidId, n, won }

  const back = (href, icon, label) => `<a class="round-btn" href="${href}" aria-label="${esc(label)}">${icon}</a>`;
  const head = (backHtml, title) => `<div class="kid-head rd-head">${backHtml}<h1>${title}</h1></div>`;
  const base = kid => `#/kid/${kid.id}/maths`;
  const pageHref = (kid, n, id) => `${base(kid)}/${n}/${id}`;

  // ---------- entry ----------
  function view(app, kid, parts, helpers) {
    h = helpers;
    M().keepStart(kid);
    kid = Store.getChild(kid.id) || kid;
    h.renderTopbar(kid);
    const [a, b, c] = parts, n = Number(a);
    if (a === undefined) return home(app, kid);
    if (!M().level(n) || !M().items(n).length) return h.go(base(kid));
    if (!M().open(n)) return h.viewLocked(kid, base(kid));          // held by the free part: "Ask a grown-up"
    if (b === undefined) return levelView(app, kid, n);
    if (b === 'check') return check(app, kid, n, Number(c));
    if (!M().items(n).includes(b)) return h.go(base(kid) + '/' + n);
    return page(app, kid, n, b);
  }

  // ---------- Maths home ----------
  // The big card goes to the next page of the child's level; it is drawn only with a page to open (never a dead button).
  // The list has the levels that have pages here (a level whose recordings are missing is not shown).
  function home(app, kid) {
    const cur = M().continueLevel(kid), L = M().level(cur), first = M().nextPage(kid, cur);
    const card = L => {
      const n = L.n, open = M().open(n), done = M().done(kid, n);
      const total = M().items(n).length, got = M().seenCount(kid, n);
      const state = !open ? 'held' : done ? 'done' : n === cur ? 'current' : 'open';
      const lock = state === 'held';
      return `<a class="rd-level mt-lv${n} ${state}" href="${base(kid)}/${n}" data-n="${n}"${lock ? ` data-${state} aria-disabled="true"` : ''}
          aria-label="${esc(t('levelN', { n }) + ': ' + NAMES(n) + (lock ? ' – ' + t('locked') : done ? ' ✓' : ''))}">
          <span class="rd-level-icon" aria-hidden="true">${lock ? '🔒' : L.icon}</span>
          <span class="rd-level-txt"><b>${t('levelN', { n })}</b><span>${esc(NAMES(n))}</span>
            <span class="bar" aria-hidden="true"><i style="width:${total ? Math.round(got / total * 100) : 0}%"></i></span></span>
          ${done ? '<span class="rd-tick" aria-hidden="true">✓</span>' : n === cur ? '<span class="rd-here" aria-hidden="true">📍</span>' : ''}
        </a>`;
    };
    app.innerHTML = `
      <section class="page rd-page rd-home mt-home">
        ${head(back('#/kid/' + kid.id, '🏠', t('home')), '🔢 ' + t('mt_title'))}
        ${first ? `<a class="tile t-maths tile-main rd-continue" href="${pageHref(kid, cur, first)}">
          <span class="tile-icon" aria-hidden="true">${L.icon}</span><span>${t('levelN', { n: cur })} · ${esc(NAMES(cur))}</span>
          <span class="tile-go" aria-hidden="true"><span class="flip-rtl">▶</span></span></a>` : ''}
        <div class="rd-levels">${M().levels().filter(x => M().items(x.n).length).map(card).join('')}</div>
      </section>`;
    app.querySelectorAll('[data-held]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); h.lockNote(); }));
    showPending(kid);
  }

  // ---------- a level: its pages, part by part ----------
  function levelView(app, kid, n) {
    const L = M().level(n), seen = M().seen(kid, n);
    app.innerHTML = `
      <section class="page rd-page rd-grid-page mt-grid-page mt-lv${n}">
        ${head(back(base(kid), '🔢', t('mt_title')), `${L.icon} ${t('levelN', { n })} · ${esc(NAMES(n))}`)}
        ${M().parts(n).map(p => `
          <div class="rd-part">
            <h2 class="mt-part-name">${esc(p.name)}</h2>
            <div class="rd-grid">${p.ids.map(id => `<a class="rd-tile mt-tile${seen.has(id) ? ' seen' : ''}" href="${pageHref(kid, n, id)}">${MM()._thumb(M().pageOf(n, id))}${seen.has(id) ? '<span class="rd-tick" aria-hidden="true">✓</span>' : ''}</a>`).join('')}</div>
          </div>`).join('')}
      </section>`;
    showPending(kid);
  }

  // ---------- one page ----------
  function nav(kid, n, id) {
    const all = M().items(n), i = all.indexOf(id), part = M().partOf(n, id), P = M().parts(n)[part].ids;
    const prev = i > 0 ? pageHref(kid, n, all[i - 1]) : null;
    // After the last page of a part: its check (when one can be asked here), else the next page.
    const lastOfPart = P[P.length - 1] === id;
    const next = lastOfPart && M().checks(n, part).length ? `${base(kid)}/${n}/check/${part}` : i < all.length - 1 ? pageHref(kid, n, all[i + 1]) : `${base(kid)}/${n}`;
    const dots = P.map(x => `<i class="${x === id ? 'on' : ''}"></i>`).join('');
    return `<div class="rd-nav">
        ${prev ? `<a class="round-btn rd-prev" href="${prev}" aria-label="${t('back')}"><span class="flip-rtl" aria-hidden="true">◀</span></a>` : '<span class="rd-nav-gap"></span>'}
        <span class="rd-dots" role="img" aria-label="${esc(t('rd_pageOf', { n: P.indexOf(id) + 1, total: P.length }))}">${dots}</span>
        <a class="round-btn rd-next" href="${next}" aria-label="${t('rd_next')}"><span class="flip-rtl" aria-hidden="true">▶</span></a>
      </div>`;
  }

  function page(app, kid, n, id) {
    const L = M().level(n), pg = M().pageOf(n, id), tx = M().T(n, id);
    // A page is done when the child has tapped through it to its last line. Doing the last page of a level finishes the
    // level (its one sticker moment), celebrated once Brainy has said that line.
    showPending(kid);
    const pageDone = () => {
      const k = Store.getChild(kid.id) || kid;
      const fin = M().finishes(k, n, id), b4 = fin ? Stickers.before(kid.id) : null;
      // [badges] A Maths part whose last page is done for the first time is one finished activity for the Learner Badge
      // (like a Reading part). A new badge shows only with "Level N complete!" (through Stickers.check); in the middle of
      // a level the part is counted quietly.
      const part = window.Badges && M().finishesPart(k, n, id) ? { kind: 'maths' } : null;
      if (M().markSeen(kid.id, n, id)) { pending = { kidId: kid.id, n, won: Stickers.check(kid.id, b4, part) }; showPending(kid); }
      else if (part) Badges.finished(kid.id, { kind: 'maths', quiet: true });
    };
    app.innerHTML = `
      <section class="page rd-page rd-one mt-one mt-lv${n}" data-model="${esc(pg.m)}">
        ${head(back(`${base(kid)}/${n}`, L.icon, t('levelN', { n }) + ' · ' + NAMES(n)), `<span class="level-pill">${t('levelN', { n })}</span> <span class="rd-name">${esc(NAMES(n))}</span>`)}
        <div class="card rd-card mt-card">
          <div class="rd-ask mt-say"><div class="rd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble" aria-live="polite"><span data-bubble></span></p><button type="button" class="round-btn rd-again" data-again aria-label="${t('rd_listen')}">🔊</button></div>
          <div class="mt-stage" data-stage aria-label="${esc(t('mt_picture'))}"></div>
          <p class="mt-line" data-line aria-live="polite"></p>
          <button type="button" class="btn primary big mt-go" data-go></button>
        </div>
        ${nav(kid, n, id)}
      </section>`;
    run(app.querySelector('.mt-card'), pg, tx, pageDone, app.querySelector('.rd-next'));
  }

  // The page's picture and its steps (js/maths-models.js). One tap = one step, on the picture or on the yellow button;
  // after the last step the button starts the page again and ▶ turns yellow (one yellow button at a time: it is always
  // the thing to tap next). 🔊 says the last line again. onEnd: the child reached the page's last line.
  function run(card, pg, tx, onEnd, nextBtn) {
    const stage = card.querySelector('[data-stage]'), bubble = card.querySelector('[data-bubble]'), lineEl = card.querySelector('[data-line]'), goBtn = card.querySelector('[data-go]');
    let model = null, last = null, ended = false;
    const ctl = {
      stage, i: 0,
      say(list, onDone) {
        const arr = [].concat(list == null ? [] : list), text = arr.filter(x => typeof x === 'string').pop();
        if (text) bubble.textContent = text;
        last = arr;
        M().play(arr, onDone);
      }
    };
    const over = () => ctl.i >= model.steps.length;
    const button = () => {
      goBtn.innerHTML = over() ? `<span aria-hidden="true">🔄</span> ${t('mt_again')}` : `<span aria-hidden="true">👉</span> ${t('mt_go')}`;
      goBtn.classList.toggle('ghost', over()); goBtn.classList.toggle('primary', !over());
      if (nextBtn) nextBtn.classList.toggle('primary', over());
      if (over() && !ended) { ended = true; if (onEnd) onEnd(); }
    };
    function start() {
      model = MM()[pg.m](pg, tx, { table: M().tableLine });
      stage.className = 'mt-stage' + (model.cls ? ' ' + model.cls : '');
      stage.innerHTML = model.html;
      lineEl.innerHTML = model.line || '';
      lineEl.hidden = !(model.line || model.steps.some(s => s.line));   // a page that never writes a line keeps no room for one
      ctl.i = 0;
      if (model.init) model.init(stage);
      button();
      ctl.say(tx.say);
    }
    function advance(el) {
      if (over()) return;
      const st = model.steps[ctl.i++];
      const r = st.fx ? st.fx(stage, el) : null;
      if (st.line != null) lineEl.innerHTML = st.line;
      const say = r && r.say != null ? r.say : st.say;
      if (say != null) ctl.say(say); else GK.sfx('pop');
      button();
    }
    goBtn.onclick = () => { if (over()) start(); else advance(null); };
    stage.onclick = e => {
      const el = e.target.closest('.mt-it, .mt-part');
      if (model.tap && model.tap(el, ctl)) return void button();   // the model's own answer to this tap
      if (over()) return;
      if (model.accept && !model.accept(el)) return;
      advance(el);
    };
    card.querySelector('[data-again]').onclick = () => { if (last) M().play(last); };
    start();
  }

  // ---------- the optional check after each part ("Can you find it?") ----------
  // One of the part's questions, picked each time. Wrong: "Try again!"; right: "Yes! Well done!" and on. Skip any time.
  // Nothing is counted or kept.
  function check(app, kid, n, part) {
    const P = M().parts(n)[part], list = P ? M().checks(n, part) : [];
    if (!P || !list.length) return h.go(`${base(kid)}/${n}`);
    const all = M().items(n), lastId = P.ids[P.ids.length - 1], k = all.indexOf(lastId);
    const nextHref = k < all.length - 1 ? pageHref(kid, n, all[k + 1]) : `${base(kid)}/${n}`;
    const c = GK.pick(list), q = M().qText(c);
    const opts = GK.shuffle(c.opts.map((o, i) => ({ o, i })));
    const pics = c.opts.some(o => typeof o !== 'number' && !Array.isArray(o)), wide = c.opts.some(o => o && o.frame > 10);   // two ten frames: one answer per row
    app.innerHTML = `
      <section class="page rd-page rd-check mt-check mt-lv${n}">
        ${head(back(`${base(kid)}/${n}`, M().level(n).icon, t('levelN', { n }) + ' · ' + NAMES(n)), `<span class="level-pill">${t('levelN', { n })}</span> <span class="rd-name">${t('rd_checkTitle')}</span>`)}
        <div class="card rd-card">
          <div class="rd-ask"><div class="rd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble">${esc(q)}</p><button type="button" class="round-btn rd-again" data-again aria-label="${t('rd_listen')}">🔊</button></div>
          ${MM()._askRow(c.ask)}
          <div class="choices rd-choices mt-choices${pics ? ' pictures' : ''}${wide ? ' mt-wide' : ''}">${opts.map(x => `<button type="button" class="choice" data-c="${x.i}">${MM()._answer(x.o, c.opts)}</button>`).join('')}</div>
          <p class="center"><a class="btn ghost rd-skip" href="${nextHref}">${t('rd_skip')} <span class="flip-rtl" aria-hidden="true">▶</span></a></p>
        </div>
      </section>`;
    const ask = () => M().play(q);
    app.querySelector('[data-again]').onclick = ask;
    let over = false;
    app.querySelectorAll('[data-c]').forEach(b => {
      b.onclick = () => {
        if (over) return;
        if (Number(b.dataset.c) === c.right) {
          over = true; GK.good(b);
          M().play(t('rd_yes'), () => { if (b.isConnected) h.go(nextHref); });
        } else { GK.bad(b); M().play(t('rd_tryAgain')); }
      };
    });
    ask();
    showPending(kid);
  }

  // ---------- a level finished: "Level N complete!" and its sticker ----------
  function showPending(kid) {
    if (!pending || pending.kidId !== kid.id) return;
    const go = () => {
      const p = pending;
      if (!p || document.querySelector('.modal-back')) return;
      pending = null;
      let nextL = M().level(p.n + 1);
      while (nextL && !M().items(nextL.n).length) nextL = M().level(nextL.n + 1);
      const canNext = nextL && M().open(nextL.n);
      const m = h.modal(`
        <div class="result rd-done mt-done">
          <div class="result-chars"><div>${Art.brainy({ mood: 'cheer' })}</div></div>
          <p class="level-done"><span class="level-done-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>${t('levelDone', { n: p.n })}</p>
          <h2>${esc(t('rd_doneSub', { name: NAMES(p.n) }))}</h2>
          ${p.won.length ? `<button type="button" class="gift-btn" data-gift>🎁 ${Stickers.giftText(p.won)}</button>` : ''}
          <div class="row center result-actions">
            <a class="round-btn${canNext ? '' : ' primary'}" href="${base(kid)}" data-back aria-label="${t('mt_title')}">🔢</a>
            ${canNext ? `<a class="btn primary big" href="${base(kid)}/${nextL.n}" data-back>${nextL.icon} ${t('levelN', { n: nextL.n })} <span class="flip-rtl" aria-hidden="true">▶</span></a>` : ''}
          </div>
        </div>`);
      GK.sfx('win');
      // "Level 2 complete!" is put together from Brainy's recorded words and numbers (as on the adventure map); only recordings.
      // The gift line is the sticker's ("Tap to open your gift!") or, for a new Learner Badge or certificate, its own.
      let done = null, giftLine = null;
      try { done = BrainyVoice.lineUrls(t('levelDone', { n: p.n })); giftLine = p.won.length ? BrainyVoice.lineUrls(Stickers.giftText(p.won)) : null; } catch (e) { /* no voice */ }
      M().play([].concat((done || []).map(src => ({ src })), [{ wait: 200 }, t('rd_doneSub', { name: NAMES(p.n) })], giftLine && giftLine.length ? [{ wait: 200 }].concat(giftLine.map(src => ({ src }))) : []));
      const gift = m.el.querySelector('[data-gift]');
      if (gift) gift.onclick = () => { gift.remove(); Stickers.celebrate(p.won, h.modal); };
      m.el.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => m.close(); });
    };
    try { BrainyVoice.whenQuiet(go, 9000); } catch (e) { go(); }
  }

  // ---------- Parents' area: the child's Maths card ----------
  // The level the child is on and how far, the parts they have finished, a tip for home and the level picker. Only for
  // children who have Maths. Nothing in it is sent anywhere.
  function parentCard(c) {
    if (!M().on(c)) return '';
    const name = esc(c.name), cur = M().current(c), got = M().learned(c, cur), X = M().texts();
    const L = Store.limits(), last = M().levels().length;
    const s = M().items(M().start(c)).length ? M().start(c) : cur;   // the picker lists only levels that have pages here
    const doneLv = M().levels().filter(x => M().items(x.n).length && M().done(c, x.n));
    const unit = t('mt_unit', { n: got.n, total: got.total });
    return `
        <article class="card rd-parent mt-parent">
          <h2>🔢 ${t('mt_title')}</h2>
          <div class="track-row"><div class="ticon" aria-hidden="true">${M().level(cur).icon}</div><div>
            <div class="tline"><b>${t('levelN', { n: cur })} · ${esc(NAMES(cur))}</b><span>${unit}</span></div>
            <div class="bar" role="img" aria-label="${unit}"><i style="width:${got.total ? Math.max(2, Math.round(got.n / got.total * 100)) : 0}%"></i></div>
            ${got.parts.length ? `<p class="muted small">${esc(t('mt_learned', { list: got.parts.join(', ') }))}</p>` : ''}
            ${doneLv.length ? `<p class="muted small">✓ ${t('rd_finished', { name, list: doneLv.map(x => esc(NAMES(x.n))).join(', ') })}</p>` : ''}
          </div></div>
          <div class="next-up"><span class="ni" aria-hidden="true">🏡</span><p><b>${t('rd_atHome')}</b> ${esc(X.TIPS[cur] || '')}</p></div>
          <label class="start-pick">${t('mt_startLabel', { name })}
            <select data-mt-start>${M().levels().filter(x => M().items(x.n).length).map(x => `<option value="${x.n}"${x.n === s ? ' selected' : ''}>${esc(t('rd_startOpt', { n: x.n, name: NAMES(x.n), age: x.age + (x.n === last ? '+' : '') }))}</option>`).join('')}</select></label>
          <p class="muted small">${t('mt_startNote')}${L && L.maths !== null ? ' ' + t('mt_freeNote') : ''}</p>
        </article>`;
  }
  function bindParent(root, c, redraw, toast) {
    const sel = root.querySelector('[data-mt-start]');
    if (sel) sel.onchange = () => { M().setStart(c.id, Number(sel.value)); toast('✅ ' + t('mt_startSaved')); redraw(); };
  }

  window.MathsUI = { view, parentCard, bindParent };
})();
