/* Printable worksheets for parents (owner, 2026-12-25: "printable worksheets will be for those who subscribe").
   One page each, to print at home. This small file is all the site loads up front:
     - the switch (IK_CONFIG.printables) and who may open and print (subscribers: everything; the free trial: every sheet,
       IK_CONFIG.printables.trialPerDay prints a day; after the trial: locked, except free samples in limits.printables);
     - the card in the Parents' area and on each child's page;
     - the two parents' screens: #/printables (the list, by the child's age) and #/printables/<sheet> (look, then print).
   The sheets themselves (js/printables/*.js), their texts (js/printables/text-<lang>.js) and css/printables.css are
   only fetched when a parent opens the worksheets.

   For parents only: there is no link to any of this on a child's screens, and while the device is locked to a child
   (js/pin.js) the address is refused like the rest of the Parents' area. Nothing about a child is printed: the page
   has a "Name:" line to fill in by hand. Nothing is sent anywhere; printing is the browser's own print window.

   Printing: the open sheet is also kept in #pr-print (a direct child of <body>); css/printables.css prints only that
   box, one sheet on one page, on A4 or US Letter. The Android app's web view cannot print, so there the button is
   replaced by a note (print from intellokids.com on a computer). */
(function () {
  const T = (k, v) => window.t(k, v);
  const esc = s => Art.esc(s);
  const conf = () => (window.IK_CONFIG && IK_CONFIG.printables) || {};
  // A copy on this computer (not the live site, not the Android app, which is also served from "localhost").
  const localCopy = () => {
    if (Store.inApp()) return false;
    const c = window.IK_CONFIG || {}, loc = window.location || {};
    return c.devMode === true || loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  };
  // Is the feature there at all? While live is false only a copy on this computer shows it.
  const shown = () => !!conf().enabled && (!!conf().live || localCopy());
  // Who may do what (owner, 2026-12-26: "allow 5 prints per day during the 7 day trial. after that the worksheet lock,
  // only subscribers gets full access and unlimitted printing"):
  //   with a family plan    every sheet, printed as often as they like;
  //   in the free trial     every sheet can be opened, and IK_CONFIG.printables.trialPerDay different sheets printed a
  //                         day (this family, this device, today by the device's clock; it starts again at midnight).
  //                         The same sheet again that day, or a "New version" of it, does not count again;
  //   after the trial       locked (a padlock and the plan note), except the free samples in IK_CONFIG.limits.printables.
  // A free sample never counts. Certificates (js/certificates.js) have their own print and are never counted here.
  const L_ = u => Store.limits(u || Store.currentUser());
  const isSample = id => { const L = window.IK_CONFIG && IK_CONFIG.limits; return !!(L && L.enabled && Array.isArray(L.printables) && L.printables.includes(id)); };
  // May this family open (look at) this sheet?
  const canOpen = (id, u) => { const L = L_(u); return !L || (Array.isArray(L.printables) && L.printables.includes(id)); };
  // Everything open for this family (nothing locked)?
  const allOpen = u => !L_(u);
  // The trial's prints a day: only while the trial runs, and only while the free part has limits at all.
  const perDay = () => { const n = Math.floor(Number(conf().trialPerDay)); return n > 0 ? n : 5; };
  const capped = u => { u = u || Store.currentUser(); const L = window.IK_CONFIG && IK_CONFIG.limits; return !!u && !!(L && L.enabled) && Store.trialActive(u); };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  // The sheets this family has printed today (u.prints = { day, ids }; kept on the parent's account in this browser).
  const printedToday = u => { const p = u && u.prints; return p && p.day === today() && Array.isArray(p.ids) ? p.ids : []; };
  const printsLeft = u => Math.max(0, perDay() - printedToday(u).length);
  const countsFree = (id, u) => !capped(u) || isSample(id) || printedToday(u).includes(id);
  // May this family print this sheet now?
  const canPrint = (id, u) => { u = u || Store.currentUser(); return canOpen(id, u) && (countsFree(id, u) || printsLeft(u) > 0); };
  // A print of this sheet (the Print button, or the browser's own print while the sheet is ready to print).
  function countPrint(id) {
    const u = Store.currentUser();
    if (!id || !canPrint(id, u) || countsFree(id, u)) return;
    Store.updateUser(x => { const d = today(); if (!x.prints || x.prints.day !== d || !Array.isArray(x.prints.ids)) x.prints = { day: d, ids: [] }; x.prints.ids.push(id); });
  }

  // ---------- the cards (Parents' area, child's page): one line and a link, in the site's own card style ----------
  // Their few texts live here (not in js/i18n/<lang>.js), so the feature stays in its own files. French and Spanish
  // need a native speaker's check (admin.md); they do not promise letters, because the letter sheets are English only.
  IK_I18N.add('en', {
    pr_title: "Printable worksheets",
    pr_cardSub: "Letters, numbers, mazes and more, to print at home. One page each.",
    pr_forChild: "Worksheets to print for {name}",
    pr_forChildSub: "Picked for age {age}. One page each, in black and white.",
    pr_open: "Open"
  });
  IK_I18N.add('fr', {
    pr_title: "Fiches à imprimer",
    pr_cardSub: "Nombres, tables de multiplication, labyrinthes, coloriages et plus encore, à imprimer à la maison. Une page par fiche.",
    pr_forChild: "Fiches à imprimer pour {name}",
    pr_forChildSub: "Choisies pour {age} ans. Une page par fiche, en noir et blanc.",
    pr_open: "Ouvrir"
  });
  IK_I18N.add('es', {
    pr_title: "Fichas para imprimir",
    pr_cardSub: "Números, tablas de multiplicar, laberintos, dibujos para colorear y más, para imprimir en casa. Una página por ficha.",
    pr_forChild: "Fichas para imprimir para {name}",
    pr_forChildSub: "Elegidas para {age} años. Una página por ficha, en blanco y negro.",
    pr_open: "Abrir"
  });
  // pr-row, not the subscription card's .sub-card: in the Parents' area .sub-card is the plan status only (the tests check
  // that no .sub-card holds a link or button for a paying family).
  const entry = (title, sub, href) => `<div class="card pr-row pr-entry"><div><b>🖨️ ${title}</b><br><span class="muted">${sub}</span></div><a class="btn primary small" href="${href}">${T('pr_open')}</a></div>`;
  function parentCard(u) {
    if (!shown() || !u || !(u.children || []).length) return '';
    return entry(T('pr_title'), T('pr_cardSub'), '#/printables');
  }
  function childCard(c) {
    if (!shown() || !c) return '';
    return entry(T('pr_forChild', { name: esc(c.name) }), T('pr_forChildSub', { age: Store.currentAge(c) }), '#/printables?child=' + encodeURIComponent(c.id));
  }

  // ---------- fetching the sheets (once) ----------
  const FILES = ['js/printables/glyphs.js', 'js/printables/draw.js', 'js/printables/sheets.js', 'js/printables/sheets-maths.js', 'js/printables/sheets-more.js'];
  const TEXT_LANGS = ['en', 'fr', 'es'];
  const got = {};
  const script = src => got[src] || (got[src] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => { delete got[src]; rej(new Error(src)); };
    document.head.appendChild(s);
  }));
  const style = href => got[href] || (got[href] = new Promise((res, rej) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href; l.onload = res; l.onerror = () => { delete got[href]; rej(new Error(href)); };
    document.head.appendChild(l);
  }));
  // The sheets measure their texts, so the two fonts must be in before a page is drawn.
  const fonts = () => (document.fonts && document.fonts.load
    ? Promise.all(['500 20px Fredoka', '600 20px Fredoka', '700 20px Fredoka', '600 20px Nunito', '700 20px Nunito'].map(x => document.fonts.load(x).catch(() => null)))
    : Promise.resolve());
  // The footer logo of every sheet, in memory before the first sheet is drawn (so a quick print never misses it).
  const picture = src => got[src] || (got[src] = new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = src; }));
  function load() {
    const lang = I18N.getLang();
    let p = Promise.all([style('css/printables.css'), fonts(), picture('assets/logo-sm.png')]);
    FILES.forEach(src => { p = p.then(() => script(src)); });
    // English first (every text falls back to it), then the family's language.
    p = p.then(() => script('js/printables/text-en.js'));
    if (lang !== 'en' && TEXT_LANGS.includes(lang)) p = p.then(() => script('js/printables/text-' + lang + '.js'));
    return p;
  }
  const PR = () => window.IK_PR;
  // The cards' own few style rules come with the rest (a small file); until it arrives they use the site's card style.
  if (shown()) style('css/printables.css').catch(() => null);

  // ---------- printing ----------
  // The sheet to print sits in its own box under <body>; the print rules show only that box.
  function setPrint(svg) {
    let box = document.getElementById('pr-print');
    if (!box) { box = document.createElement('div'); box.id = 'pr-print'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box); }
    box.innerHTML = svg;
    document.documentElement.classList.add('pr-print-on');
  }
  function clearPrint() {
    const box = document.getElementById('pr-print');
    if (box) box.remove();
    document.documentElement.classList.remove('pr-print-on');
  }
  // Leaving a sheet (any other screen): nothing of ours stays in the page's print.
  window.addEventListener('hashchange', () => { if (!/^#\/printables\/[^?]/.test(location.hash)) clearPrint(); });
  // The browser's own print (Ctrl+P, the menu) of a sheet that is ready to print counts like the Print button. A
  // certificate's print takes our print box away first (js/certificates.js), so it is never counted.
  let onCount = null;                               // the open sheet's screen updates its "prints left" line
  window.addEventListener('beforeprint', () => {
    const box = document.getElementById('pr-print'), svg = box && box.querySelector('svg');
    if (!svg || !document.documentElement.classList.contains('pr-print-on') || document.documentElement.classList.contains('cert-printing')) return;
    countPrint(svg.dataset.sheet);
    if (onCount) onCount();
  });

  // ---------- the screens ----------
  const CATS = ['reading', 'maths', 'videos', 'thinking'];
  const seeds = {};                                 // the version of each sheet this visit ("New version")
  let turn = 0;                                     // a newer screen was asked for while the sheets were loading
  const childOf = (u, q) => (q.child === 'all' ? null : (u.children || []).find(c => c.id === q.child) || (u.children || [])[0] || null);
  const kidQ = q => (q.child ? '?child=' + encodeURIComponent(q.child) : '');
  const setsFor = age => {
    const lang = I18N.getLang();
    return PR().SETS.filter(s => (!s.langs || s.langs.includes(lang)) && PR().variantsFor(s, age).length);
  };
  // The friendly note for a family whose trial is over: the worksheets are locked (never during the trial, never for
  // subscribers).
  function planNote(u) {
    if (allOpen(u)) return '';
    if (!Store.plansOn()) return `<div class="card pr-note" role="note">🔒 ${T('pr_laterNote')}</div>`;
    return `<div class="card pr-row pr-note" role="note"><div>🔒 ${T('pr_planNote')}</div><button type="button" class="btn primary small" data-pr-plans>⭐ ${T('tr_seePlans')}</button></div>`;
  }
  // During the free trial: how many prints are left today (id: the open sheet, if any). Nothing in the Android app
  // (it cannot print) and nothing for subscribers.
  function trialLine(u, id) {
    if (!capped(u) || Store.inApp() || (id && isSample(id))) return '';
    const max = perDay(), left = printsLeft(u), again = !!id && printedToday(u).includes(id);
    if (!left && !again) {
      return `<div class="card pr-row pr-note pr-dayDone" role="note"><div>🌙 ${T('pr_dayDone', { max })}</div>${Store.plansOn() ? `<button type="button" class="btn primary small" data-pr-plans>⭐ ${T('tr_seePlans')}</button>` : ''}</div>`;
    }
    return `<p class="pr-left" role="status">🖨️ ${T('pr_left', { n: left, max })}${again ? ' ' + T('pr_again') : ''}</p>`;
  }
  const bindPlans = (app, h) => app.querySelectorAll('[data-pr-plans]').forEach(b => { b.onclick = () => h.toPlans(); });

  function view(app, parts, q, h) {
    const u = Store.currentUser();
    if (!u) return h.go('#/login');
    if (!shown() || !(u.children || []).length) return h.go('#/parent');
    h.renderTopbar();
    const mine = ++turn;
    if (!parts[0]) clearPrint();
    if (!window.IK_PR || !PR().SETS) app.innerHTML = `<section class="page pr-page"><h1>🖨️ ${T('pr_title')}</h1><p class="muted" role="status">…</p></section>`;
    load().then(() => {
      if (mine !== turn || !/^#\/printables/.test(location.hash)) return;
      return parts[0] ? sheetScreen(app, parts[0], q, h, u) : listScreen(app, q, h, u);
    }).catch(() => {
      if (mine !== turn) return;
      app.innerHTML = `<section class="page pr-page"><h1>🖨️ ${T('pr_title')}</h1><p class="note" role="alert">${T('pr_loadError')}</p><p><a class="btn ghost" href="#/parent">${T('back')}</a></p></section>`;
    });
  }

  // #/printables : every set of sheets for the chosen child's age, by subject.
  function listScreen(app, q, h, u) {
    const P = PR(), kids = u.children || [], kid = childOf(u, q), age = kid ? Store.currentAge(kid) : null;
    const sets = setsFor(age);
    const chips = kids.map(c => `<a class="chip${kid && c.id === kid.id ? ' active' : ''}" href="#/printables?child=${encodeURIComponent(c.id)}"${kid && c.id === kid.id ? ' aria-current="true"' : ''}>${esc(c.name)} · ${Store.currentAge(c)}</a>`).join('') +
      `<a class="chip${kid ? '' : ' active'}" href="#/printables?child=all"${kid ? '' : ' aria-current="true"'}>${T('pr_allAges')}</a>`;
    const card = s => {
      const vs = P.variantsFor(s, age), n = vs.length, ov = vs.filter(v => canOpen(P.sheetId(s, v), u)), first = ov.length ? P.sheetId(s, ov[0]) : '';
      const name = esc(T('pr_' + s.id + '_name')), free = !allOpen(u) && ov.length > 0;
      // After the trial a set is locked (a padlock, nothing drawn, no links), unless it has free samples.
      const thumb = first ? `<a class="pr-thumb" href="#/printables/${first}${kidQ(q)}" aria-label="${name}" data-thumb="${first}"></a>`
        : `<span class="pr-thumb pr-locked" aria-hidden="true">🔒</span>`;
      return `<article class="card pr-set${first ? '' : ' is-locked'}" data-set="${s.id}">
          <div class="pr-set-top">
            ${thumb}
            <div class="pr-set-text">
              <h3><span aria-hidden="true">${s.icon || '📄'}</span> ${name}</h3>
              <p class="muted small">${T('pr_ages', { a: P.kit.ages(s.ages) })} · ${n === 1 ? T('pr_page1') : T('pr_pagesN', { n })}${free ? ` · <b>${T('pr_free')}</b>` : ''}</p>
              <p>${esc(T('pr_' + s.id + '_about'))}</p>
            </div>
          </div>
          ${!first ? '' : ov.length > 1 ? `<div class="pr-vars">${ov.map(v => `<a class="pr-var" href="#/printables/${P.sheetId(s, v)}${kidQ(q)}">${esc(P.label(s, v))}</a>`).join('')}</div>`
            : `<p class="pr-one"><a class="btn ghost small" href="#/printables/${first}${kidQ(q)}">${T('pr_open')}</a></p>`}
        </article>`;
    };
    onCount = null;
    app.innerHTML = `
      <section class="page pr-page">
        <p><a class="btn ghost small" href="${kid && q.child ? '#/parent/child/' + encodeURIComponent(kid.id) : '#/parent'}"><span class="flip-rtl" aria-hidden="true">‹</span> ${T('back')}</a></p>
        <h1>🖨️ ${T('pr_title')}</h1>
        <p class="pr-intro">${T('pr_intro')}</p>
        ${planNote(u)}${trialLine(u)}
        ${Store.inApp() ? `<div class="card pr-note" role="note">${T('pr_appNote')}</div>` : ''}
        <nav class="pr-kids" aria-label="${esc(T('pr_whoFor'))}">${chips}</nav>
        ${CATS.map(cat => {
          const list = sets.filter(s => s.cat === cat);
          return list.length ? `<h2 class="pr-cat">${T('pr_cat_' + cat)}</h2><div class="pr-grid">${list.map(card).join('')}</div>` : '';
        }).join('') || `<p class="empty">${T('pr_empty')}</p>`}
      </section>`;
    bindPlans(app, h);
    // The little pictures of the pages are drawn as they scroll into view.
    const paint = el => { if (!el.firstChild) el.innerHTML = P.build(el.dataset.thumb, 0); };
    const thumbs = app.querySelectorAll('[data-thumb]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { paint(e.target); io.unobserve(e.target); } }), { rootMargin: '300px' });
      thumbs.forEach(el => io.observe(el));
    } else thumbs.forEach(paint);
  }

  // #/printables/<sheet> : the page as it will print, its other pages, and the Print button. After the trial (no plan)
  // a sheet is locked: only the plan note. In the trial, once today's prints are used, the sheet can still be looked at
  // (marked PREVIEW) and the note says more prints come tomorrow.
  function sheetScreen(app, id, q, h, u) {
    const P = PR(), hit = P.find(id);
    if (!hit || (hit.set.langs && !hit.set.langs.includes(I18N.getLang()))) return h.go('#/printables' + kidQ(q));
    const { set, variant } = hit, kid = childOf(u, q), age = kid ? Store.currentAge(kid) : null;
    const back = `<p><a class="btn ghost small" href="#/printables${kidQ(q)}"><span class="flip-rtl" aria-hidden="true">‹</span> ${T('pr_all')}</a></p>`;
    const title = `<h1><span aria-hidden="true">${set.icon || '📄'}</span> ${esc(T('pr_' + set.id + '_name'))}</h1>`;
    onCount = null;
    if (!canOpen(id, u)) {
      clearPrint();
      app.innerHTML = `<section class="page pr-page pr-sheet is-locked">${back}${title}${planNote(u)}<p class="pr-lock" aria-hidden="true">🔒</p></section>`;
      return bindPlans(app, h);
    }
    const ok = canPrint(id, u), inApp = Store.inApp();
    let vs = P.variantsFor(set, age);
    if (!vs.includes(variant)) vs = P.variantsOf(set);            // a page outside the child's age: show the whole set
    vs = vs.filter(v => canOpen(P.sheetId(set, v), u));
    const draw = () => {
      const svg = set.build(variant, seeds[id] || 0);
      app.querySelector('[data-pr-paper]').innerHTML = svg;
      if (ok && !inApp) setPrint(svg); else clearPrint();
    };
    app.innerHTML = `
      <section class="page pr-page pr-sheet">
        ${back}
        ${title}
        ${vs.length > 1 ? `<nav class="pr-vars" aria-label="${esc(T('pr_pagesN', { n: vs.length }))}">${vs.map(v => `<a class="pr-var${v === variant ? ' active' : ''}" href="#/printables/${P.sheetId(set, v)}${kidQ(q)}"${v === variant ? ' aria-current="page"' : ''}>${esc(P.label(set, v))}</a>`).join('')}</nav>` : ''}
        <div data-pr-left>${trialLine(u, id)}</div>
        <div class="pr-actions">
          ${ok && !inApp ? `<button type="button" class="btn primary big" data-pr-print>🖨️ ${T('pr_print')}</button>` : ''}
          ${set.fresh ? `<button type="button" class="btn ghost" data-pr-fresh>🔄 ${T('pr_fresh')}</button>` : ''}
        </div>
        ${inApp ? `<div class="card pr-note" role="note">${T('pr_appNote')}</div>` : ok ? `<p class="muted small pr-tip">${T('pr_tip')}</p>` : ''}
        <div class="pr-paper${ok ? '' : ' is-preview'}" data-pr-paper${ok ? '' : ` data-mark="${esc(T('pr_preview'))}"`}></div>
      </section>`;
    draw();
    bindPlans(app, h);
    // After a print is counted: the "prints left" line again (this sheet stays printable today).
    onCount = () => { const el = app.querySelector('[data-pr-left]'); if (el && location.hash.startsWith('#/printables/' + id)) el.innerHTML = trialLine(Store.currentUser(), id); };
    const print = app.querySelector('[data-pr-print]');
    if (print) print.onclick = () => { if (canPrint(id, Store.currentUser())) { countPrint(id); onCount(); window.print(); } };
    const fresh = app.querySelector('[data-pr-fresh]');
    if (fresh) fresh.onclick = () => {
      // A set with a fixed number of versions goes round them; a set with sums makes new ones each time.
      seeds[id] = typeof set.fresh === 'number' ? ((seeds[id] || 0) + 1) % set.fresh : 1 + Math.floor(Math.random() * 1e9);
      draw();
    };
  }

  window.Printables = { shown, canOpen, canPrint, printsLeft, perDay, parentCard, childCard, view, load, clearPrint };
})();
