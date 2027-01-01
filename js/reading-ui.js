/* Reading screens (owner decisions 2026-12-22; engine and rules in js/reading.js, course in js/reading/<lang>.js).
   Routes (inside the child's playground, js/app.js passes what follows #/kid/<id>/read):
     read                  Reading home: "Continue" at the child's level, and the five levels (earlier ones stay open)
     read/<n>              a level: its pages, part by part (a tick on the pages seen)
     read/<n>/<id>         one page (Levels 1–4): look, listen, tap. ◀ ▶ go through the level; after the last page of a part
                           comes its one optional check (read/<n>/check/<part>)
     read/5/<story>/<k>    a story page (k from 0); then read/5/<story>/q (two easy questions) and read/5/<story>/end
   Learning, not a game: no timers, no scores, no stars. Nothing here gives a sticker except finishing a level (all its pages
   seen), the one achievement moment (Stickers.before just before it is saved, Stickers.check right after).
   Parents: parentCard(child) / bindParent() for the child's page in the Parents' area. */
(function () {
  const esc = s => Art.esc(s);
  const R = () => window.Reading;
  const NAMES = n => t('rd_l' + n);
  let h = null;                 // app helpers: { modal, toast, go, lockNote, viewLocked, renderTopbar }
  let pending = null;           // a finished level whose celebration hasn't been shown yet: { kidId, n, won }
  const introDone = new Set();  // Brainy's how-to line, once per level per visit

  const back = (href, icon, label) => `<a class="round-btn" href="${href}" aria-label="${esc(label)}">${icon}</a>`;
  const head = (backHtml, title) => `<div class="kid-head rd-head">${backHtml}<h1>${title}</h1></div>`;
  const base = kid => `#/kid/${kid.id}/read`;
  const shuffle = a => GK.shuffle(a);

  // ---------- entry ----------
  function view(app, kid, parts, helpers) {
    h = helpers;
    R().keepStart(kid);
    kid = Store.getChild(kid.id) || kid;
    h.renderTopbar(kid);
    const [a, b, c] = parts, n = Number(a);
    if (a === undefined) return home(app, kid);
    if (!R().level(n)) return h.go(base(kid));
    if (!R().open(n)) return h.viewLocked(kid, base(kid));          // held by the free part: "Ask a grown-up"
    if (b === undefined) return levelView(app, kid, n);
    if (b === 'check') return check(app, kid, n, Number(c));
    if (n === 5) {
      const s = R().story(b);
      if (!s || !R().items(5).includes(b)) return h.go(base(kid) + '/5');
      return c === 'q' ? questions(app, kid, s) : c === 'end' ? storyEnd(app, kid, s) : storyPage(app, kid, s, Math.max(0, Math.min(s.pages.length - 1, Number(c) || 0)));
    }
    if (!R().items(n).includes(b)) return h.go(base(kid) + '/' + n);
    return page(app, kid, n, b);
  }

  // ---------- Reading home ----------
  function home(app, kid) {
    const cur = R().continueLevel(kid), L = R().level(cur);
    const card = L => {
      const n = L.n, open = R().open(n), done = R().done(kid, n);
      const total = R().items(n).length, got = R().seenCount(kid, n);
      const state = !open ? 'held' : done ? 'done' : n === cur ? 'current' : 'open';
      const lock = state === 'held';
      return `<a class="rd-level rd-lv${n} ${state}" href="${base(kid)}/${n}" data-n="${n}"${lock ? ` data-${state} aria-disabled="true"` : ''}
          aria-label="${esc(t('levelN', { n }) + ': ' + NAMES(n) + (lock ? ' – ' + t('locked') : done ? ' ✓' : ''))}">
          <span class="rd-level-icon" aria-hidden="true">${lock ? '🔒' : L.icon}</span>
          <span class="rd-level-txt"><b>${t('levelN', { n })}</b><span>${esc(NAMES(n))}</span>
            <span class="bar" aria-hidden="true"><i style="width:${total ? Math.round(got / total * 100) : 0}%"></i></span></span>
          ${done ? '<span class="rd-tick" aria-hidden="true">✓</span>' : n === cur ? '<span class="rd-here" aria-hidden="true">📍</span>' : ''}
        </a>`;
    };
    app.innerHTML = `
      <section class="page rd-page rd-home">
        ${head(back('#/kid/' + kid.id, '🏠', t('home')), '📖 ' + t('rd_title'))}
        <a class="tile t7 tile-main rd-continue" href="${base(kid)}/${cur}/${R().nextPage(kid, cur)}${cur === 5 ? '/0' : ''}">
          <span class="tile-icon" aria-hidden="true">${L.icon}</span><span>${t('levelN', { n: cur })} · ${esc(NAMES(cur))}</span>
          <span class="tile-go" aria-hidden="true"><span class="flip-rtl">▶</span></span></a>
        <div class="rd-levels">${R().levels().filter(x => R().items(x.n).length).map(card).join('')}</div>
      </section>`;
    app.querySelectorAll('[data-held]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); h.lockNote(); }));
    showPending(kid);
  }

  // ---------- a level: its pages, part by part ----------
  function tileFor(n, id) {
    const D = R().data();
    if (n === 1) return `<span class="rd-t-big">${esc(id.toUpperCase() + ' ' + id)}</span>`;
    if (n === 2) return `<span class="rd-t-big">${esc(id)}</span>`;
    if (n === 3) return `<span class="rd-t-pic" aria-hidden="true">${D.WORDS[id] || ''}</span><span class="rd-t-word">${esc(id)}</span>`;
    if (n === 4) { const s = D.SENTENCES[Number(id)]; return `<span class="rd-t-pic" aria-hidden="true">${s[1]}</span><span class="rd-t-sent">${esc(s[0])}</span>`; }
    const s = R().story(id); return `<span class="rd-t-pic" aria-hidden="true">${s.cover}</span><span class="rd-t-word">${esc(s.title)}</span>`;
  }
  const pageHref = (kid, n, id) => `${base(kid)}/${n}/${id}${n === 5 ? '/0' : ''}`;
  function levelView(app, kid, n) {
    const L = R().level(n), seen = R().seen(kid, n), D = R().data();
    app.innerHTML = `
      <section class="page rd-page rd-grid-page rd-lv${n}">
        ${head(back(base(kid), '📖', t('rd_title')), `${L.icon} ${t('levelN', { n })} · ${esc(NAMES(n))}`)}
        ${R().parts(n).map((p, k) => `
          <div class="rd-part">
            ${n === 3 && D.STEPS[k] ? `<p class="rd-step">${esc(D.STEPS[k])}</p>` : ''}
            <div class="rd-grid">${p.map(id => `<a class="rd-tile${seen.has(id) ? ' seen' : ''}" href="${pageHref(kid, n, id)}">${tileFor(n, id)}${seen.has(id) ? '<span class="rd-tick" aria-hidden="true">✓</span>' : ''}</a>`).join('')}</div>
          </div>`).join('')}
      </section>`;
    showPending(kid);
  }

  // ---------- one page (Levels 1–4) ----------
  function nav(kid, n, id) {
    const all = R().items(n), i = all.indexOf(id), part = R().partOf(n, id), P = R().parts(n)[part];
    const prev = i > 0 ? pageHref(kid, n, all[i - 1]) : null;
    // After the last page of a part: its check (when it has enough to choose from), else the next page.
    const lastOfPart = P[P.length - 1] === id;
    const next = lastOfPart && checkable(n, part) ? `${base(kid)}/${n}/check/${part}` : i < all.length - 1 ? pageHref(kid, n, all[i + 1]) : `${base(kid)}/${n}`;
    const dots = P.map(x => `<i class="${x === id ? 'on' : ''}"></i>`).join('');
    return `<div class="rd-nav">
        ${prev ? `<a class="round-btn rd-prev" href="${prev}" aria-label="${t('back')}"><span class="flip-rtl" aria-hidden="true">◀</span></a>` : '<span class="rd-nav-gap"></span>'}
        <span class="rd-dots" role="img" aria-label="${esc(t('rd_pageOf', { n: P.indexOf(id) + 1, total: P.length }))}">${dots}</span>
        <a class="round-btn primary rd-next" href="${next}" aria-label="${t('rd_next')}"><span class="flip-rtl" aria-hidden="true">▶</span></a>
      </div>`;
  }

  function page(app, kid, n, id) {
    const L = R().level(n);
    // A level finished on an earlier page is celebrated now. Seeing a page is what counts; seeing the last one finishes the
    // level (its sticker moment), celebrated once its sounds have played (Levels 1–2) or on the next screen (3–4).
    showPending(kid);
    const fin = R().finishes(kid, n, id), b4 = fin ? Stickers.before(kid.id) : null;
    // [badges] A Reading part whose last page is seen is a finished activity for the Learner Badge. A new badge shows only
    // with "Level N complete!" (through Stickers.check); in the middle of a level the part is counted quietly.
    const part = window.Badges && Badges.readingPart(kid, n, id) ? { kind: 'reading' } : null;
    if (R().markSeen(kid.id, n, id)) pending = { kidId: kid.id, n, won: Stickers.check(kid.id, b4, part) };
    else if (part) Badges.finished(kid.id, { kind: 'reading', quiet: true });
    const body = n === 1 ? abcPage(id) : n === 2 ? soundPage(id) : n === 3 ? wordPage(id) : sentencePage(id);
    app.innerHTML = `
      <section class="page rd-page rd-one rd-lv${n}">
        ${head(back(`${base(kid)}/${n}`, L.icon, t('levelN', { n }) + ' · ' + NAMES(n)), `<span class="level-pill">${t('levelN', { n })}</span> <span class="rd-name">${esc(NAMES(n))}</span>`)}
        <div class="card rd-card">${body}</div>
        ${nav(kid, n, id)}
      </section>`;
    const card = app.querySelector('.rd-card');
    const intro = !introDone.has(n) ? t('rd_hi' + n) : null;
    introDone.add(n);
    const done = () => showPending(kid);
    if (n === 1) bindAbc(card, id, intro, done);
    else if (n === 2) bindSound(card, id, intro, done);
    else if (n === 3) bindWord(card, id, intro);
    else bindSentence(card, R().data().SENTENCES[Number(id)][0], intro);
  }

  // Level 1: big capital and small letter, the picture and its word. On open (and on 🔊): name, sound, word.
  function abcPage(l) {
    const [w, pic] = R().data().ABC[l], at = w.indexOf(l);
    const word = at < 0 ? esc(w) : esc(w.slice(0, at)) + `<b>${esc(l)}</b>` + esc(w.slice(at + 1));
    return `<div class="rd-abc">
        <button type="button" class="rd-big" data-letter aria-label="${esc(t('rd_hear', { x: l.toUpperCase() }))}"><span>${esc(l.toUpperCase())}</span><span>${esc(l)}</span></button>
        <button type="button" class="rd-pic" data-word aria-label="${esc(w)}">${pic}</button>
        <p class="rd-caption">${word}</p>
        <button type="button" class="btn primary big rd-listen" data-all>🔊 ${t('rd_listen')}</button>
      </div>`;
  }
  function bindAbc(card, l, intro, done) {
    const all = () => R().play(R().abc(l), null, done);
    card.querySelector('[data-all]').onclick = all;
    card.querySelector('[data-letter]').onclick = () => R().play([R().nameUrl(l), 500, R().sndUrl(l)]);
    card.querySelector('[data-word]').onclick = () => R().play(R().wordClips(R().data().ABC[l][0]));
    R().play(R().abc(l), intro, done);
  }

  // Level 2: the letter(s), the chant, and pictures that start (or end) with the sound.
  function marked(word, g, end) {
    const at = end ? word.lastIndexOf(g) : word.indexOf(g);
    return at < 0 ? esc(word) : esc(word.slice(0, at)) + `<b>${esc(g)}</b>` + esc(word.slice(at + g.length));
  }
  function soundPage(g) {
    const S = R().data().SOUNDS[g];
    return `<div class="rd-sound">
        <button type="button" class="rd-big" data-snd aria-label="${esc(t('rd_hear', { x: g }))}"><span>${esc(g)}</span></button>
        <div class="rd-pics">${S.pics.map(([w, p]) => `<button type="button" class="rd-pic-card" data-w="${esc(w)}"><span class="rd-pic" aria-hidden="true">${p}</span><span class="rd-caption">${marked(w, g, S.end)}</span></button>`).join('')}</div>
        <button type="button" class="btn primary big rd-listen" data-chant>🔊 ${t('rd_listen')}</button>
      </div>`;
  }
  function bindSound(card, g, intro, done) {
    card.querySelector('[data-snd]').onclick = () => R().play([R().sndUrl(g)]);
    card.querySelector('[data-chant]').onclick = () => R().play(R().chant(g), null, done);
    card.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => R().play(R().wordClips(b.dataset.w).concat([600, R().sndUrl(g)])); });
    R().play(R().chant(g), intro, done);
  }

  // Level 3: the word with a sound button under each sound (a dot for one letter, a dash for two). Tap a button: its sound.
  // Tap the word (or 🔊): the sounds one by one, then the word.
  function wordPage(w) {
    const pic = R().data().WORDS[w], gs = R().graphemes(w);
    return `<div class="rd-w3">
        ${pic ? `<div class="rd-pic" aria-hidden="true">${pic}</div>` : ''}
        <div class="rd-sbtns">${gs.map((g, i) => `<div class="rd-col"><span class="rd-g" data-blend data-i="${i}">${esc(g)}</span>
          <button type="button" class="rd-dot${g.length > 1 ? ' dash' : ''}" data-g="${esc(g)}" data-i="${i}" aria-label="${esc(t('rd_soundOf', { g }))}"></button></div>`).join('')}</div>
        <button type="button" class="btn primary big rd-listen" data-blendbtn>🔊 ${t('rd_readIt')}</button>
      </div>`;
  }
  function bindWord(card, w, intro) {
    const gs = R().graphemes(w), cols = [...card.querySelectorAll('.rd-col')];
    const light = i => cols.forEach((c, k) => c.classList.toggle('on', i === 'all' || k === i));
    const off = () => cols.forEach(c => c.classList.remove('on'));
    const blend = () => {
      const list = [];
      gs.forEach((g, i) => { if (i) list.push(450); list.push({ src: R().sndUrl(g), on: () => light(i) }); });
      list.push(700);
      R().wordClips(w).forEach(src => list.push({ src, on: () => light('all') }));
      R().play(list, null, off);
    };
    card.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { const i = Number(b.dataset.i); R().play([{ src: R().sndUrl(b.dataset.g), on: () => light(i) }], null, off); }; });
    card.querySelectorAll('[data-blend]').forEach(s => { s.onclick = blend; });
    card.querySelector('[data-blendbtn]').onclick = blend;
    if (intro) R().play([], intro);
  }

  // Levels 4 and 5: a sentence as words to tap (Brainy says the word). "Read to me" reads it, see bindReadMe.
  const WORD = /([A-Za-z]+)/;
  function sentenceHtml(text) {
    let i = 0;
    return text.split(WORD).map((x, k) => (k % 2 ? `<button type="button" class="rd-w" data-wi="${i++}" data-w="${esc(x)}">${esc(x)}</button>` : esc(x))).join('');
  }
  function sentencePage(id) {
    const [text, pic] = R().data().SENTENCES[Number(id)];
    return `<div class="rd-sent">
        <div class="rd-pic" aria-hidden="true">${pic}</div>
        <p class="rd-text">${sentenceHtml(text)}</p>
        <button type="button" class="btn primary big rd-listen" data-readme>🔊 ${t('rd_readMe')}</button>
      </div>`;
  }
  // The words to tap (each says Brainy's word clip and lights up), and "Read to me": each sentence of the page as ONE slow
  // recording with its natural melody (owner, 2026-12-22: words joined one by one sounded robotic; the normal-speed
  // sentence was too fast), each word lit from the moment it starts until the next one starts (Reading.readAloud). The
  // light follows the audio's own clock, so it stays in step if playback stalls. A sentence not recorded yet: Brainy's
  // words one by one, never the device voice.
  function bindReadMe(card, text) {
    const ws = [...card.querySelectorAll('.rd-w')];
    const light = i => ws.forEach((w, k) => w.classList.toggle('on', k === i));
    let timer = 0;                                                    // the light following a sentence recording
    const off = () => { clearInterval(timer); ws.forEach(w => w.classList.remove('on')); };
    ws.forEach((b, k) => { b.onclick = () => { clearInterval(timer); R().play(R().wordClips(b.dataset.w, true).map(src => ({ src, on: () => light(k) })), null, off); }; });
    card.querySelector('[data-readme]').onclick = () => {
      const clips = R().readAloud(text), list = [];
      let first = 0;
      clearInterval(timer);
      if (clips) clips.forEach(({ src, times }, j) => {
        const from = first;
        first += times.length;
        if (j) list.push(300);                                        // a short breath between two sentences
        list.push({ src, on: a => {
          const mine = a.src;
          const tick = () => {
            if (!card.isConnected || a.src !== mine) return clearInterval(timer);
            const ms = a.currentTime * 1000;
            let k = 0;
            while (k < times.length - 1 && times[k + 1] <= ms) k++;
            light(from + k);
          };
          clearInterval(timer);
          tick();
          timer = setInterval(tick, 40);
        } });
      });
      else ws.forEach((b, k) => {
        if (k) list.push(250);
        R().wordClips(b.dataset.w, true).forEach(src => list.push({ src, on: () => light(k) }));
      });
      R().play(list, null, off);
    };
  }
  function bindSentence(card, text, intro) {
    bindReadMe(card, text);
    if (intro) R().play([], intro);
  }

  // ---------- the optional check after each part ("can you find…?") ----------
  // Level 1: hear a letter's name, tap the letter. Level 2: hear a sound, tap its letter(s). Level 3: read a word, tap its
  // picture. Level 4: read a sentence, tap its picture. Wrong: "Try again!"; right: "Yes! Well done!" and on. Skip any time.
  function choicesFor(n, part) {
    const D = R().data(), P = R().parts(n)[part] || [];
    if (n === 1) return P.map(id => ({ id, html: `${esc(id.toUpperCase())} ${esc(id)}` }));
    if (n === 2) return P.map(id => ({ id, html: esc(id), snd: R().G(id).snd }));
    if (n === 3) return P.filter(id => D.WORDS[id]).map(id => ({ id, html: D.WORDS[id], pic: D.WORDS[id], label: id }));
    if (n === 4) return P.map(id => ({ id, html: D.SENTENCES[Number(id)][1], pic: D.SENTENCES[Number(id)][1], label: D.SENTENCES[Number(id)][0] }));
    return [];
  }
  const checkable = (n, part) => n < 5 && choicesFor(n, part).length >= 3;
  function check(app, kid, n, part) {
    const P = R().parts(n)[part];
    if (!P || !checkable(n, part)) return h.go(`${base(kid)}/${n}`);
    const all = R().items(n), lastId = P[P.length - 1], k = all.indexOf(lastId);
    const nextHref = k < all.length - 1 ? pageHref(kid, n, all[k + 1]) : `${base(kid)}/${n}`;
    const pool = choicesFor(n, part), target = GK.pick(pool);
    // Never two answers that sound or look the same (c / k / ck; the same picture).
    const others = shuffle(pool.filter(x => x.id !== target.id && (!x.snd || x.snd !== target.snd) && (!x.pic || x.pic !== target.pic))).slice(0, 2);
    const opts = shuffle([target].concat(others));
    const D = R().data();
    const prompt = n === 3 ? `<p class="rd-prompt-word">${esc(target.id)}</p>` : n === 4 ? `<p class="rd-text rd-prompt-sent">${esc(D.SENTENCES[Number(target.id)][0])}</p>` : '';
    app.innerHTML = `
      <section class="page rd-page rd-check rd-lv${n}">
        ${head(back(`${base(kid)}/${n}`, R().level(n).icon, t('levelN', { n }) + ' · ' + NAMES(n)), `<span class="level-pill">${t('levelN', { n })}</span> <span class="rd-name">${t('rd_checkTitle')}</span>`)}
        <div class="card rd-card">
          <div class="rd-ask"><div class="rd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble">${t('rd_find' + n)}</p><button type="button" class="round-btn rd-again" data-again aria-label="${t('rd_listen')}">🔊</button></div>
          ${prompt}
          <div class="choices rd-choices${n > 2 ? ' pictures' : ''}">${opts.map(o => `<button type="button" class="choice" data-c="${esc(o.id)}"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${o.html}</button>`).join('')}</div>
          <p class="center"><a class="btn ghost rd-skip" href="${nextHref}">${t('rd_skip')} <span class="flip-rtl" aria-hidden="true">▶</span></a></p>
        </div>
      </section>`;
    const ask = () => R().play(n === 1 ? [R().nameUrl(target.id)] : n === 2 ? [R().sndUrl(target.id)] : [], t('rd_find' + n));
    app.querySelector('[data-again]').onclick = ask;
    let over = false;
    app.querySelectorAll('[data-c]').forEach(b => {
      b.onclick = () => {
        if (over) return;
        if (b.dataset.c === target.id) {
          over = true; GK.good(b);
          R().play([], t('rd_yes'), () => { if (b.isConnected) h.go(nextHref); });
        } else { GK.bad(b); R().play([], t('rd_tryAgain')); }
      };
    });
    ask();
    showPending(kid);
  }

  // ---------- Level 5: little stories ----------
  function storyHead(kid, s) {
    return head(back(`${base(kid)}/5`, '📚', t('levelN', { n: 5 }) + ' · ' + NAMES(5)), `<span class="rd-cover" aria-hidden="true">${s.cover}</span> <span class="rd-name">${esc(s.title)}</span>`);
  }
  function storyPage(app, kid, s, k) {
    const [text, pic] = s.pages[k], href = j => `${base(kid)}/5/${s.id}/${j}`;
    const next = k < s.pages.length - 1 ? href(k + 1) : `${base(kid)}/5/${s.id}/q`;
    app.innerHTML = `
      <section class="page rd-page rd-one rd-story rd-lv5">
        ${storyHead(kid, s)}
        <div class="card rd-card"><div class="rd-sent">
          <div class="rd-pic" aria-hidden="true">${pic}</div>
          <p class="rd-text">${sentenceHtml(text)}</p>
          <button type="button" class="btn primary big rd-listen" data-readme>🔊 ${t('rd_readMe')}</button>
        </div></div>
        <div class="rd-nav">
          ${k ? `<a class="round-btn rd-prev" href="${href(k - 1)}" aria-label="${t('back')}"><span class="flip-rtl" aria-hidden="true">◀</span></a>` : '<span class="rd-nav-gap"></span>'}
          <span class="rd-dots" role="img" aria-label="${esc(t('rd_pageOf', { n: k + 1, total: s.pages.length }))}">${s.pages.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</span>
          <a class="round-btn primary rd-next" href="${next}" aria-label="${t('rd_next')}"><span class="flip-rtl" aria-hidden="true">▶</span></a>
        </div>
      </section>`;
    bindReadMe(app.querySelector('.rd-card'), text);
    if (k === 0) R().play([], (!introDone.has(5) ? t('rd_hi5') + ' ' : '') + s.title + '.');
    introDone.add(5);
    showPending(kid);
  }
  // Two easy questions (Brainy reads them; each answer is a picture with its words). Optional: Skip goes to the end.
  function questions(app, kid, s, qi) {
    qi = qi || 0;
    const end = `${base(kid)}/5/${s.id}/end`;
    const [q, opts, right] = s.q[qi];
    app.innerHTML = `
      <section class="page rd-page rd-check rd-story rd-lv5">
        ${storyHead(kid, s)}
        <div class="card rd-card">
          <div class="rd-ask"><div class="rd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble">${esc(q)}</p><button type="button" class="round-btn rd-again" data-again aria-label="${t('rd_listen')}">🔊</button></div>
          <div class="choices rd-choices pictures rd-answers">${opts.map(([p, a], k) => `<button type="button" class="choice" data-k="${k}"><span class="rd-pic" aria-hidden="true">${p}</span><span>${esc(a)}</span></button>`).join('')}</div>
          <p class="center"><a class="btn ghost rd-skip" href="${end}">${t('rd_skip')} <span class="flip-rtl" aria-hidden="true">▶</span></a></p>
        </div>
      </section>`;
    const ask = () => R().play([], (qi === 0 ? t('rd_twoQ') + ' ' : '') + q);
    app.querySelector('[data-again]').onclick = () => R().play([], q);
    let over = false;
    app.querySelectorAll('[data-k]').forEach(b => {
      b.onclick = () => {
        if (over) return;
        if (Number(b.dataset.k) === right) {
          over = true; GK.good(b);
          R().play([], t('rd_yes'), () => { if (!b.isConnected) return; if (qi + 1 < s.q.length) questions(app, kid, s, qi + 1); else h.go(end); });
        } else { GK.bad(b); R().play([], t('rd_tryAgain')); }
      };
    });
    ask();
  }
  // The end of a story: it counts as read (the last story of the level finishes Level 5).
  function storyEnd(app, kid, s) {
    const fin = R().finishes(kid, 5, s.id), b4 = fin ? Stickers.before(kid.id) : null;
    const part = window.Badges && Badges.readingPart(kid, 5, s.id) ? { kind: 'reading' } : null;   // [badges] a story read for the first time
    if (R().markSeen(kid.id, 5, s.id)) pending = { kidId: kid.id, n: 5, won: Stickers.check(kid.id, b4, part) };
    else if (part) Badges.finished(kid.id, { kind: 'reading', quiet: true });
    const all = R().items(5), k = all.indexOf(s.id), nextS = all[k + 1] ? R().story(all[k + 1]) : null;
    app.innerHTML = `
      <section class="page rd-page rd-end rd-lv5">
        ${storyHead(kid, s)}
        <div class="card rd-card center">
          <div class="rd-brainy big" aria-hidden="true">${Art.brainy({ mood: 'cheer' })}</div>
          <h2>${t('rd_theEnd')}</h2>
          <div class="row center">
            <a class="round-btn" href="${base(kid)}/5/${s.id}/0" aria-label="${t('rd_readAgain')}">🔄</a>
            ${nextS ? `<a class="btn primary big" href="${base(kid)}/5/${nextS.id}/0">${nextS.cover} ${esc(nextS.title)} <span class="flip-rtl" aria-hidden="true">▶</span></a>`
              : `<a class="btn primary big" href="${base(kid)}/5">📚 ${esc(NAMES(5))}</a>`}
          </div>
        </div>
      </section>`;
    R().play([], t('rd_theEnd'), () => showPending(kid));
  }

  // ---------- a level finished: "Level N complete!" and its sticker ----------
  function showPending(kid) {
    if (!pending || pending.kidId !== kid.id) return;
    const go = () => {
      const p = pending;
      if (!p || document.querySelector('.modal-back')) return;
      pending = null;
      const nextL = R().level(p.n + 1);
      const canNext = nextL && R().open(nextL.n);
      const m = h.modal(`
        <div class="result rd-done">
          <div class="result-chars"><div>${Art.brainy({ mood: 'cheer' })}</div></div>
          <p class="level-done"><span class="level-done-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>${t('levelDone', { n: p.n })}</p>
          <h2>${esc(t('rd_doneSub', { name: NAMES(p.n) }))}</h2>
          ${p.won.length ? `<button type="button" class="gift-btn" data-gift>🎁 ${Stickers.giftText(p.won)}</button>` : ''}
          <div class="row center result-actions">
            <a class="round-btn${canNext ? '' : ' primary'}" href="${base(kid)}" data-back aria-label="${t('rd_title')}">📖</a>
            ${canNext ? `<a class="btn primary big" href="${base(kid)}/${nextL.n}" data-back>${nextL.icon} ${t('levelN', { n: nextL.n })} <span class="flip-rtl" aria-hidden="true">▶</span></a>` : ''}
          </div>
        </div>`);
      GK.sfx('win');
      GK.speak(t('levelDone', { n: p.n }) + ' ' + t('rd_doneSub', { name: NAMES(p.n) }) + (p.won.length ? ' ' + Stickers.giftText(p.won) : ''));
      const gift = m.el.querySelector('[data-gift]');
      if (gift) gift.onclick = () => { gift.remove(); Stickers.celebrate(p.won, h.modal); };
      m.el.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => m.close(); });
    };
    try { BrainyVoice.whenQuiet(go, 9000); } catch (e) { go(); }
  }

  // ---------- Parents' area: the child's Reading card ----------
  // The level the child is on and how far, what they have learned in it, a tip for home and the level picker. Only for
  // children who have Reading (English, the clips here). Nothing in it is sent anywhere.
  function parentCard(c) {
    if (!R().on(c)) return '';
    const name = esc(c.name), cur = R().current(c), got = R().learned(c, cur), D = R().data();
    const L = Store.limits(), s = R().start(c);
    const what = cur === 1 ? got.list.map(x => x.toUpperCase() + x).join(' ') : cur === 2 ? got.list.join(' ') : '';
    const doneLv = R().levels().filter(x => R().done(c, x.n));
    return `
        <article class="card rd-parent">
          <h2>📖 ${t('rd_title')}</h2>
          <div class="track-row"><div class="ticon" aria-hidden="true">${R().level(cur).icon}</div><div>
            <div class="tline"><b>${t('levelN', { n: cur })} · ${esc(NAMES(cur))}</b><span>${t('rd_unit' + cur, { n: got.n, total: got.total })}</span></div>
            <div class="bar" role="img" aria-label="${t('rd_unit' + cur, { n: got.n, total: got.total })}"><i style="width:${got.total ? Math.max(2, Math.round(got.n / got.total * 100)) : 0}%"></i></div>
            ${what ? `<p class="rd-learned">${esc(what)}</p>` : ''}
            ${doneLv.length ? `<p class="muted small">✓ ${t('rd_finished', { name, list: doneLv.map(x => esc(NAMES(x.n))).join(', ') })}</p>` : ''}
          </div></div>
          <div class="next-up"><span class="ni" aria-hidden="true">🏡</span><p><b>${t('rd_atHome')}</b> ${esc(D.TIPS[cur] || '')}</p></div>
          <label class="start-pick">${t('rd_startLabel', { name })}
            <select data-rd-start>${R().levels().map(x => `<option value="${x.n}"${x.n === s ? ' selected' : ''}>${esc(t('rd_startOpt', { n: x.n, name: NAMES(x.n), age: x.age + (x.n === 5 ? '+' : '') }))}</option>`).join('')}</select></label>
          <p class="muted small">${t('rd_startNote')}${L && L.reading != null ? ' ' + t('rd_freeNote') : ''}</p>
        </article>`;
  }
  function bindParent(root, c, redraw, toast) {
    const sel = root.querySelector('[data-rd-start]');
    if (sel) sel.onchange = () => { R().setStart(c.id, Number(sel.value)); toast('✅ ' + t('rd_startSaved')); redraw(); };
  }

  window.ReadingUI = { view, parentCard, bindParent };
})();
