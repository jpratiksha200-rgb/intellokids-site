/* First words in another language: the screens (owner decisions 2026-12-25; engine and rules in js/words.js, the word
   list in js/words/data.js, the drawings in js/words/art.js).
   Routes (inside the child's playground, js/app.js passes what follows #/kid/<id>/words):
     words                     the ten topics in the language the child is learning (the language picker first, when
                               no language is chosen yet)
     words/pick                the language picker (a language that is not the site's own)
     words/<topic>             the topic, at its first word not heard yet
     words/<topic>/<k>         word k (from 0): a big picture, the word in the new language, the word in the child's own
                               language smaller. Tap the picture, the word or 🔊 to hear it again; ◀ ▶ go through the topic
     words/<topic>/check       after the last word: the one optional "Can you find it?" check (hear a word, tap its
                               picture; three words, Skip always there). Wrong: "Try again!", nothing is counted
   Learning, not a game: no timers, no scores, no stars. Nothing here gives a sticker except finishing a topic (its ten
   words heard), the one achievement moment (Stickers.before just before it is saved, Stickers.check right after).
   Parents: parentCard(child) / bindParent() for the child's page in the Parents' area. */
(function () {
  const esc = s => Art.esc(s);
  const W = () => window.Words;
  const CHECK_WORDS = 3;        // words asked in the check after a topic
  let h = null;                 // app helpers: { modal, toast, go, lockNote, viewLocked, renderTopbar }
  let pending = null;           // a finished topic whose celebration hasn't been shown yet: { kidId, lang, topic, won }
  let introDone = false;        // Brainy's how-to line, once per visit

  const base = kid => `#/kid/${kid.id}/words`;
  const own = () => I18N.getLang();
  const back = (href, icon, label) => `<a class="round-btn" href="${href}" aria-label="${esc(label)}">${icon}</a>`;
  const head = (backHtml, title) => `<div class="kid-head wd-head">${backHtml}<h1>${title}</h1></div>`;
  const flag = l => Art.flag((W().langInfo(l) || {}).flag);
  const topicTitle = T => `<span aria-hidden="true">${T.icon}</span> <span class="wd-name">${esc(W().topicName(T))}</span>`;
  // Go to a screen of this section; draws it again when the address is already that one.
  function show(app, kid, parts) {
    const href = base(kid) + (parts.length ? '/' + parts.join('/') : '');
    if (location.hash === href) view(app, kid, parts, h); else h.go(href);
  }

  // ---------- entry ----------
  function view(app, kid, parts, helpers) {
    h = helpers;
    kid = Store.getChild(kid.id) || kid;
    h.renderTopbar(kid);
    // After the free trial, without a plan: the usual "ask a grown-up" screen (never during the trial).
    if (!W().anyOpen()) return h.viewLocked(kid, '#/kid/' + kid.id);
    const [a, b] = parts, l = W().lang(kid);
    if (a === 'pick' || !l) return picker(app, kid);
    if (a === undefined) return home(app, kid, l);
    const T = W().topic(a);
    if (!T) return h.go(base(kid));
    if (!W().open(T.id)) return h.viewLocked(kid, base(kid));
    if (b === 'check') return check(app, kid, l, T, []);
    const k = b === undefined ? W().nextIndex(kid, l, T) : Number(b);
    if (!(k >= 0 && k < T.words.length)) return h.go(`${base(kid)}/${T.id}`);
    return page(app, kid, l, T, k);
  }

  // ---------- which language? ----------
  function picker(app, kid) {
    const cur = W().lang(kid);
    app.innerHTML = `
      <section class="page wd-page wd-picker">
        ${head(cur ? back(base(kid), '🌍', t('menu_words')) : back('#/kid/' + kid.id, '🏠', t('home')), '🌍 ' + t('menu_words'))}
        <div class="card wd-card">
          <div class="wd-ask"><div class="wd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble">${t('wd_pick')}</p></div>
          <div class="wd-langs">${W().langs().map(l => `<button type="button" class="wd-lang${l === cur ? ' on' : ''}" data-l="${l}">${flag(l)}<b>${esc(W().langName(l))}</b><span lang="${l}">${esc(W().langInfo(l).name)}</span></button>`).join('')}</div>
        </div>
      </section>`;
    app.querySelectorAll('[data-l]').forEach(b => {
      b.onclick = () => { W().setLang(kid.id, b.dataset.l); GK.sfx('pop'); W().stop(); show(app, kid, []); };
    });
    W().play([], t('wd_pick'));
  }

  // ---------- the ten topics ----------
  function home(app, kid, l) {
    const cur = W().current(kid, l), many = W().langs().length > 1;
    const card = T => {
      const open = W().open(T.id), done = W().done(kid, l, T.id), got = W().heardCount(kid, l, T), total = T.words.length;
      const state = !open ? 'held' : done ? 'done' : cur && T.id === cur.id ? 'current' : 'open';
      return `<a class="wd-topic ${state}" href="${base(kid)}/${T.id}" data-t="${T.id}"${open ? '' : ' data-held aria-disabled="true"'}
          aria-label="${esc(W().topicName(T) + (!open ? ' – ' + t('locked') : done ? ' ✓' : ''))}">
          <span class="wd-topic-icon" aria-hidden="true">${open ? T.icon : '🔒'}</span>
          <span class="wd-topic-name">${esc(W().topicName(T))}</span>
          <span class="bar" aria-hidden="true"><i style="width:${Math.round(got / total * 100)}%"></i></span>
          ${done ? '<span class="wd-tick" aria-hidden="true">✓</span>' : ''}
        </a>`;
    };
    const chip = `${flag(l)}<b>${esc(W().langName(l))}</b>`;
    app.innerHTML = `
      <section class="page wd-page wd-home">
        ${head(back('#/kid/' + kid.id, '🏠', t('home')), '🌍 ' + t('menu_words'))}
        <p class="wd-now">${many ? `<a class="wd-chip" href="${base(kid)}/pick" aria-label="${esc(W().langName(l) + ' – ' + t('wd_change'))}">${chip}<span class="wd-swap" aria-hidden="true">🔁</span></a>` : `<span class="wd-chip">${chip}</span>`}</p>
        <div class="wd-topics">${W().topics().map(card).join('')}</div>
      </section>`;
    app.querySelectorAll('[data-held]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); h.lockNote(); }));
    showPending(kid);
  }

  // ---------- one word ----------
  function nav(kid, l, T, k) {
    const s = W().heard(kid, l, T.id), n = T.words.length, href = j => `${base(kid)}/${T.id}/${j}`;
    return `<div class="wd-nav">
        ${k > 0 ? `<a class="round-btn wd-prev" href="${href(k - 1)}" aria-label="${t('back')}"><span class="flip-rtl" aria-hidden="true">◀</span></a>` : '<span class="wd-nav-gap"></span>'}
        <span class="wd-dots" role="img" aria-label="${esc(t('wd_pageOf', { n: k + 1, total: n }))}">${T.words.map((x, i) => `<i class="${i === k ? 'on' : ''}${s.has(x.id) ? ' heard' : ''}"></i>`).join('')}</span>
        <a class="round-btn primary wd-next" href="${k < n - 1 ? href(k + 1) : `${base(kid)}/${T.id}/check`}" aria-label="${t('wd_next')}"><span class="flip-rtl" aria-hidden="true">▶</span></a>
      </div>`;
  }
  function page(app, kid, l, T, k) {
    const w = T.words[k];
    app.innerHTML = `
      <section class="page wd-page wd-one">
        ${head(back(base(kid), '🌍', t('menu_words')), topicTitle(T))}
        <div class="card wd-card">
          <button type="button" class="wd-pic" data-say aria-label="${esc(w[own()])}">${W().pic(w)}</button>
          <button type="button" class="wd-word" data-say lang="${l}">${esc(w[l])}</button>
          <p class="wd-own">${esc(w[own()])}</p>
          <button type="button" class="btn primary big wd-listen" data-say>🔊 ${t('listen')}</button>
        </div>
        ${nav(kid, l, T, k)}
      </section>`;
    const card = app.querySelector('.wd-card');
    // The word counts once it has been heard to the end, on this page. Hearing the last one finishes the topic (the
    // sticker moment); it is celebrated back on the topics screen, after the check.
    // A recording that could not play (no network, or no sound allowed before the first tap) is skipped in silence by
    // the player: that is not a word heard, so nothing counts until the recording has really played to its end.
    let clipEl = null;            // the audio player, from the moment this page's word starts
    const playedOut = a => !!a && (a.ended || (a.duration > 0 && a.currentTime >= a.duration - 0.05));
    const heardNow = () => {
      card.classList.remove('saying');
      if (!card.isConnected || !playedOut(clipEl)) return;
      const now = Store.getChild(kid.id) || kid;
      const b4 = W().finishes(now, l, T, w.id) ? Stickers.before(kid.id) : null;
      if (W().markHeard(kid.id, l, T, w.id)) pending = { kidId: kid.id, lang: l, topic: T.id, won: Stickers.check(kid.id, b4) };
      const dot = app.querySelector('.wd-dots i.on');
      if (dot) dot.classList.add('heard');
    };
    const say = intro => {
      clipEl = null;
      W().play([{ src: W().clip(l, w.id), on: a => { clipEl = a; card.classList.add('saying'); } }], intro || null, heardNow);
    };
    card.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => say(); });
    say(introDone ? null : t('wd_hi'));
    introDone = true;
  }

  // ---------- the optional check after a topic: hear a word, tap its picture ----------
  // Three words, one after another. Wrong: "Try again!" and the word once more; right: "Yes! Well done!" and on.
  // Skip is always there. Nothing is counted or saved.
  function check(app, kid, l, T, asked) {
    const end = base(kid);
    const left = T.words.filter(w => !asked.includes(w.id));
    const target = GK.pick(left);
    const others = GK.shuffle(T.words.filter(w => w.id !== target.id && w.pic !== target.pic)).slice(0, 2);
    const opts = GK.shuffle([target].concat(others));
    app.innerHTML = `
      <section class="page wd-page wd-check">
        ${head(back(base(kid), '🌍', t('menu_words')), `<span aria-hidden="true">${T.icon}</span> <span class="wd-name">${t('wd_checkTitle')}</span>`)}
        <div class="card wd-card">
          <div class="wd-ask"><div class="wd-brainy" aria-hidden="true">${Art.brainy({ mood: 'happy', thumb: false })}</div>
            <p class="bubble">${t('wd_find')}</p></div>
          <button type="button" class="wd-word wd-prompt" data-again lang="${l}"><span aria-hidden="true">🔊</span> ${esc(target[l])}</button>
          <div class="choices wd-choices">${opts.map(o => `<button type="button" class="choice" data-c="${o.id}" aria-label="${esc(o[own()])}">${W().pic(o)}</button>`).join('')}</div>
          <p class="wd-rounds" role="img" aria-label="${esc(t('wd_pageOf', { n: asked.length + 1, total: CHECK_WORDS }))}">${Array.from({ length: CHECK_WORDS }, (_, i) => `<i class="${i < asked.length ? 'heard' : i === asked.length ? 'on' : ''}"></i>`).join('')}</p>
          <p class="center"><a class="btn ghost wd-skip" href="${end}">${t('wd_skip')} <span class="flip-rtl" aria-hidden="true">▶</span></a></p>
        </div>
      </section>`;
    const word = W().clip(l, target.id), bubble = app.querySelector('.wd-ask .bubble');
    app.querySelector('[data-again]').onclick = () => W().play([word]);
    let over = false;
    app.querySelectorAll('[data-c]').forEach(b => {
      b.onclick = () => {
        if (over) return;
        if (b.dataset.c === target.id) {
          over = true; GK.good(b); bubble.textContent = t('wd_yes');
          W().play([], t('wd_yes'), () => {
            if (!b.isConnected) return;
            const done = asked.concat(target.id);
            if (done.length >= CHECK_WORDS || done.length >= T.words.length) h.go(end); else check(app, kid, l, T, done);
          });
        } else { GK.bad(b); bubble.textContent = t('tryAgain'); W().play([word], t('tryAgain')); }
      };
    });
    W().play([word], asked.length ? null : t('wd_find'));
  }

  // ---------- a topic finished: its name with a tick, "You learned ten new words…" and its sticker ----------
  function showPending(kid) {
    if (!pending || pending.kidId !== kid.id) return;
    const go = () => {
      const p = pending;
      if (!p || document.querySelector('.modal-back')) return;
      pending = null;
      const T = W().topic(p.topic), now = Store.getChild(kid.id) || kid;
      if (!T) return;
      const next = W().lang(now) === p.lang ? W().current(now, p.lang) : null;
      const m = h.modal(`
        <div class="result wd-done">
          <div class="result-chars"><div>${Art.brainy({ mood: 'cheer' })}</div></div>
          <p class="level-done"><span class="level-done-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>${topicTitle(T)}</p>
          <h2>${esc(t('wd_done_' + p.lang))}</h2>
          ${p.won.length ? `<button type="button" class="gift-btn" data-gift>🎁 ${Stickers.giftText(p.won)}</button>` : ''}
          <div class="row center result-actions">
            <a class="round-btn${next ? '' : ' primary'}" href="${base(kid)}" data-back aria-label="${t('menu_words')}">🌍</a>
            ${next ? `<a class="btn primary big" href="${base(kid)}/${next.id}" data-back><span aria-hidden="true">${next.icon}</span> ${esc(W().topicName(next))} <span class="flip-rtl" aria-hidden="true">▶</span></a>` : ''}
          </div>
        </div>`);
      GK.sfx('win');
      GK.speak(t('wd_done_' + p.lang) + (p.won.length ? ' ' + Stickers.giftText(p.won) : ''));   // the sticker's gift line (js/stickers.js)
      const gift = m.el.querySelector('[data-gift]');
      if (gift) gift.onclick = () => { gift.remove(); Stickers.celebrate(p.won, h.modal); };
      m.el.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => m.close(); });
    };
    try { BrainyVoice.whenQuiet(go, 9000); } catch (e) { go(); }
  }

  // ---------- Parents' area: the child's card ----------
  // The language the child is learning (the parent can choose or change it), topics finished and words heard.
  // Nothing in it is sent anywhere. Without a plan after the trial: one friendly line, no padlock.
  function parentCard(c) {
    if (!W().on(c)) return '';
    const name = esc(c.name), l = W().lang(c), s = l ? W().summary(c, l) : null;
    return `
        <article class="card wd-parent">
          <h2>🌍 ${t('wd_parentTitle')}</h2>
          ${l ? `<div class="track-row"><div class="ticon wd-pflag" aria-hidden="true">${flag(l)}</div><div>
            <div class="tline"><b>${esc(W().langName(l))}</b><span>${t('wd_p_topics', { n: s.topics, total: s.total })}</span></div>
            <div class="bar" role="img" aria-label="${t('wd_p_topics', { n: s.topics, total: s.total })}"><i style="width:${s.total ? Math.max(2, Math.round(s.topics / s.total * 100)) : 0}%"></i></div>
            <p class="muted small">${t('wd_p_words', { n: s.words, total: s.allWords })}</p>
          </div></div>` : `<p>${t('wd_p_none', { name })}</p>`}
          <label class="start-pick">${t('wd_p_pick', { name })}
            <select data-wd-lang>${l ? '' : '<option value="" selected>–</option>'}${W().langs().map(x => `<option value="${x}"${x === l ? ' selected' : ''}>${esc(W().langName(x))}</option>`).join('')}</select></label>
          <p class="muted small">${t('wd_p_note')}${W().anyOpen() ? '' : ' ' + t('wd_p_plan')}</p>
        </article>`;
  }
  function bindParent(root, c, redraw, toast) {
    const sel = root.querySelector('[data-wd-lang]');
    if (sel) sel.onchange = () => { if (!sel.value) return; W().setLang(c.id, sel.value); toast('✅ ' + t('wd_p_saved')); redraw(); };
  }

  window.WordsUI = { view, parentCard, bindParent };
})();
