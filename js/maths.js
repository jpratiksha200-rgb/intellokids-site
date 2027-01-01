/* Maths (owner decision 2026-12-25: "build the math feature", built like Reading): its own section on the child's
   playground, 🔢 Maths, with seven levels in the order schools in England teach it: 1 Sort and match (age 3, no numbers),
   2 Counting to 10 (4), 3 Numbers to 20 (5), 4 Adding and taking away (6), 5 Tens and ones (7), 6 Times tables (8),
   7 Fractions (9 and over). Learning, not a game: every page shows ONE small idea as a drawn model, Brainy says it in one
   or two short sentences and the child taps to try it. No timers, no scores; one small optional "can you find…?" check
   after each part, and a sticker only for finishing a level. This file is the engine: who sees it, the course
   (js/maths/course.js) and its words (js/maths/<lang>.js), which pages can be shown, where a child starts, what is open,
   progress and the audio. The screens are js/maths-ui.js, the drawings js/maths-art.js.

   Who sees it (IK_CONFIG.maths): only the languages in `langs` (a language is added when its whole course is recorded),
   and until the owner's go (`live`) only on a local copy (file://, localhost), never on intellokids.com or in the app.
   Everything spoken is Brainy's RECORDED voice: each sentence is one recording (audio/brainy/<lang>/, listed in
   js/voice/<lang>.js), counting uses the recorded numbers. The device's own voice is never used here: a page with a
   sentence that isn't recorded is not shown (fail-soft), and with no recordings at all there is no Maths.

   Progress stays on this device (children's privacy: js/cloud.js never sends child.maths):
     child.maths = { start: <level the child opened at, kept once chosen>, seen: { <level>: 'id id …' }, done: { <level>: ts } }
   A level is finished when every page of it that can be shown has been seen. Its sticker (js/stickers.js, mt1–mt7) is
   given at that moment. Free part: levels 1 to IK_CONFIG.limits.maths; everything during the trial and with a plan. */
(function () {
  const conf = () => Object.assign({ enabled: false, live: false, langs: ['en'], startByAge: { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7 } }, (window.IK_CONFIG && IK_CONFIG.maths) || {});
  const lang = () => (window.I18N ? I18N.getLang() : 'en');
  const course = () => window.IK_MATHS_COURSE || { LEVELS: [] };
  const texts = () => (window.IK_MATHS || {})[lang()] || null;
  const V = () => window.BrainyVoice;

  // The switch IK_CONFIG.maths.live (true since the owner's go of 2026-12-26). While it is false, Maths is shown only on
  // a local copy (file://, localhost): never on intellokids.com and never in the app.
  const localCopy = () => {
    const loc = window.location || {}, cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return false;
    return loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  };
  const allowed = () => { const c = conf(); return !!(c.enabled && c.langs.includes(lang()) && texts() && (c.live || localCopy())); };

  // ---------- Brainy's recordings: which ones are here ----------
  const ready = {};          // lang -> true once the list of recorded lines is loaded
  const loading = {};
  function load(l) {
    l = l || lang();
    if (ready[l] != null) return Promise.resolve(ready[l]);
    if (!allowed()) return Promise.resolve(false);
    if (!loading[l]) loading[l] = V().ensure(l).then(ok => { ready[l] = !!ok; return ready[l]; }, () => { ready[l] = false; return false; });
    return loading[l];
  }
  const loaded = () => !!ready[lang()];
  const sentences = text => { try { return V()._sentences(String(text || '')); } catch (e) { return []; } };
  // The recording of one sentence (null when it isn't recorded). Never put together from pieces, never the device voice.
  const sentenceUrl = s => { try { return V().pieceUrl('s', s); } catch (e) { return null; } };
  const numUrl = k => { try { return V().pieceUrl('n', String(k)); } catch (e) { return null; } };
  // A text as a list of recordings (one per sentence), or null when one is missing.
  function clips(text) {
    const out = [];
    for (const s of sentences(text)) { const u = sentenceUrl(s); if (!u) return null; out.push(u); }
    return out.length ? out : null;
  }

  // ---------- the course ----------
  const levels = () => course().LEVELS;
  const level = n => levels().find(L => L.n === n) || null;
  const pageOf = (n, id) => { const L = level(n); if (!L) return null; for (const p of L.parts) { const x = p.pages.find(g => g.id === id); if (x) return x; } return null; };
  const T = (n, id) => { const X = texts(); return (X && X.PAGES[n] && X.PAGES[n][id]) || null; };
  const fill = (tpl, o) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  // One row of a times table: "3 times 2 is 6."
  const tableLine = (of, k) => fill((texts() || {}).TABLE, { a: k, b: of, c: k * of });
  // Every text Brainy says on a page.
  function pageTexts(n, id) {
    const pg = pageOf(n, id), tx = T(n, id);
    if (!pg || !tx) return null;
    const out = [];
    Object.keys(tx).forEach(k => { const v = tx[k]; if (Array.isArray(v)) out.push(...v); else if (v) out.push(v); });
    if (pg.m === 'table') for (let k = 1; k <= 12; k++) out.push(tableLine(pg.of, k));
    return out;
  }
  // A page that counts out loud needs the recorded numbers (they are recorded for every language Brainy speaks).
  const SPEAKS_NUMBERS = n => n > 1;
  let numsOk = null;
  const numbersHere = () => { if (numsOk == null || !numsOk) { numsOk = true; for (let k = 0; k <= 100; k++) if (!numUrl(k)) { numsOk = false; break; } } return numsOk; };
  // Can this page be shown here: its words exist and every sentence of it is recorded.
  function showable(n, id) {
    const list = pageTexts(n, id);
    if (!list || !list.length) return false;
    if (SPEAKS_NUMBERS(n) && !numbersHere()) return false;
    return list.every(x => sentences(x).every(s => !!sentenceUrl(s)));
  }
  // The pages of a level that can be shown here, part by part: [{ key, name, ids, k (the part's index in the course) }].
  const cache = {};
  function parts(n) {
    const L = level(n), X = texts();
    if (!L || !X || !loaded()) return [];
    const k = lang() + n;
    if (!cache[k]) {
      cache[k] = L.parts.map((p, i) => ({ key: p.key, k: i, name: (X.PARTS[n] || {})[p.key] || '', ids: p.pages.map(g => g.id).filter(id => showable(n, id)) })).filter(p => p.ids.length);
    }
    return cache[k];
  }
  const items = n => [].concat(...parts(n).map(p => p.ids));
  const partOf = (n, id) => parts(n).findIndex(p => p.ids.includes(id));

  // Maths is for this child here and now: the language and config allow it, the recordings are loaded and Level 1 has pages.
  const forChild = kid => !!(kid && allowed());
  const on = kid => forChild(kid) && loaded() && items(1).length > 0;

  // ---------- the optional check of a part ----------
  const qText = c => fill((texts() || { Q: {} }).Q[c.q], c.ask || {});
  // The checks of a part that can be asked here (their question is recorded).
  function checks(n, partIndex) {
    const P = parts(n)[partIndex], L = level(n);
    if (!P || !L) return [];
    return (L.parts[P.k].checks || []).filter(c => !!clips(qText(c)));
  }

  // ---------- where the child starts, what is open ----------
  function startByAge(age) {
    const m = conf().startByAge, keys = Object.keys(m).map(Number).sort((a, b) => a - b);
    let s = 1;
    keys.forEach(k => { if (age >= k) s = m[k]; });
    return s;
  }
  const M = kid => (kid && kid.maths) || {};
  // The level the child opened at: the parent's choice, else the one for their age (kept once the child opens Maths, so
  // a birthday doesn't skip a level that isn't finished).
  function start(kid) {
    const s = M(kid).start != null ? M(kid).start : startByAge(Store.currentAge(kid));
    return Math.max(1, Math.min(levels().length || 1, Number(s) || 1));
  }
  function keepStart(kid) {
    if (M(kid).start != null) return;
    const s = start(kid);
    Store.updateChild(kid.id, c => { c.maths = Object.assign({}, c.maths, { start: s }); });
  }
  function setStart(kidId, n) {
    Store.updateChild(kidId, c => { c.maths = Object.assign({}, c.maths, { start: Math.max(1, Math.min(levels().length, Number(n) || 1)) }); });
  }
  const seen = (kid, n) => new Set(String((M(kid).seen || {})[n] || '').split(' ').filter(Boolean));
  // A level is done when the child has finished it.
  const done = (kid, n) => !!(M(kid).done || {})[n];
  // Is the whole level here (every page of it can be shown)? Only then can it be finished: where recordings are missing,
  // the pages that are here can be done, but "Level complete!" and its sticker wait until the rest is here.
  const whole = n => { const L = level(n); return !!L && items(n).length === L.parts.reduce((a, p) => a + p.pages.length, 0); };
  // What a family can open: everything during the free trial and with a plan (Store.limits() is null then, so nothing is
  // ever shown as locked in the trial); otherwise the free part, levels 1 to IK_CONFIG.limits.maths.
  function open(n, u) {
    const L = Store.limits(u);
    if (!L) return true;
    const lim = L.maths === undefined ? 1 : L.maths;   // no number in the limits: Level 1 only (never all free by accident)
    return lim == null || n <= lim;
  }
  // The level to carry on with: the first one from the start that isn't finished (the last level when all are). Only a
  // level that has pages here is ever chosen: a level whose recordings are missing is passed over, and when nothing is
  // left from the start on, it is the highest level that has pages. "Continue" must never lead to a level with nothing
  // in it (it would open nothing).
  function current(kid) {
    const has = levels().map(L => L.n).filter(n => items(n).length), from = start(kid);
    return has.find(n => n >= from && !done(kid, n)) || has[has.length - 1] || from;
  }
  // Where "Continue" goes: the child's level, or Level 1 (free) when their level is held by the free limits.
  const continueLevel = kid => (open(current(kid)) ? current(kid) : 1);
  const nextPage = (kid, n) => { const s = seen(kid, n); return items(n).find(id => !s.has(id)) || items(n)[0]; };
  const seenCount = (kid, n) => { const s = seen(kid, n); return items(n).filter(id => s.has(id)).length; };
  // A page was seen. Returns true when this finished the level (the sticker moment; the caller takes Stickers.before first).
  function markSeen(kidId, n, id) {
    let finished = false;
    Store.updateChild(kidId, c => {
      const r = c.maths = Object.assign({}, c.maths);
      r.seen = Object.assign({}, r.seen); r.done = Object.assign({}, r.done);
      const s = new Set(String(r.seen[n] || '').split(' ').filter(Boolean));
      s.add(id);
      r.seen[n] = [...s].join(' ');
      if (!r.done[n] && whole(n) && items(n).every(x => s.has(x))) { r.done[n] = Date.now(); finished = true; }
    });
    return finished;
  }
  // Would seeing this page finish the level? (So Stickers.before is taken only for that moment.)
  const finishes = (kid, n, id) => !done(kid, n) && whole(n) && items(n).every(x => x === id || seen(kid, n).has(x));
  // Would doing this page finish its part, for the first time? Asked before the page is marked as done. A finished part
  // is one finished activity for the Learner Badge (js/badges.js), like a Reading part. As for a level, only a part that
  // is all here can be finished.
  function finishesPart(kid, n, id) {
    const s = seen(kid, n), P = parts(n)[partOf(n, id)], L = level(n);
    if (!P || !L || s.has(id) || P.ids.length !== L.parts[P.k].pages.length) return false;
    return P.ids.every(x => x === id || s.has(x));
  }

  // ---------- audio ----------
  // play(list, onDone): recordings one after the other. An item is a text (its recorded sentences), a number (said by its
  // recording: { n: 7 }), a pause in ms ({ wait: 300 }) or a file's address. Anything not recorded is skipped in silence.
  function play(list, onDone) {
    const out = [];
    (Array.isArray(list) ? list : [list]).forEach(x => {
      if (x == null || x === '') return;
      if (typeof x === 'string') { const c = clips(x); if (c) c.forEach((u, i) => { if (i) out.push(120); out.push(u); }); }
      else if (x.n != null) { const u = numUrl(x.n); if (u) out.push(u); }
      else if (x.wait) out.push(x.wait);
      else if (x.src) out.push(x.src);
    });
    try { V().playClips(out, null, onDone); } catch (e) { if (onDone) onDone(false); }
  }
  function stop() { try { V().stop(); } catch (e) { /* ignore */ } }

  // ---------- parents ----------
  // How far a child is in a level, and the parts of it they have seen every page of.
  function learned(kid, n) {
    const s = seen(kid, n), all = items(n);
    return { n: all.filter(id => s.has(id)).length, total: all.length, parts: parts(n).filter(p => p.ids.every(id => s.has(id))).map(p => p.name) };
  }

  // ---------- Brainy's Maths lines ----------
  // Every sentence Brainy says in Maths, for infra/voice/lines.html (each is recorded whole) and infra/check-maths.mjs
  // (which fails when one isn't recorded). The numbers said alone while counting are the site's recorded numbers.
  function lines(onlyLevels) {
    const X = texts(), out = [];
    if (!X) return out;
    const add = text => sentences(text).forEach(s => out.push(s));
    levels().forEach(L => {
      if (onlyLevels && !onlyLevels.includes(L.n)) return;
      L.parts.forEach(p => {
        p.pages.forEach(g => (pageTexts(L.n, g.id) || []).forEach(add));
        (p.checks || []).forEach(c => add(qText(c)));
      });
      add(t('rd_doneSub', { name: t('mt_l' + L.n) }));
    });
    return [...new Set(out)];
  }

  // Load the list of recordings early, so the playground knows straight away whether to show Maths.
  document.addEventListener('DOMContentLoaded', () => { try { if (allowed()) load(); } catch (e) { /* ignore */ } });

  window.Maths = {
    conf, texts, course, load, loaded, levels, level, pageOf, T, tableLine, pageTexts, showable, parts, items, partOf, forChild, on,
    qText, checks, startByAge, start, keepStart, setStart, seen, done, whole, open, current, continueLevel, nextPage, seenCount,
    markSeen, finishes, finishesPart, clips, numUrl, sentenceUrl, play, stop, learned, lines, localCopy,
    _reset: () => { Object.keys(cache).forEach(k => delete cache[k]); numsOk = null; }
  };
})();
