/* Reading (owner decisions 2026-12-22): its own section on the child's playground, 📖 Reading, with five levels like
   school: 1 My ABC (age 3), 2 Letter sounds (4), 3 Making words (4–5), 4 First sentences (5–6), 5 Little stories (6–7).
   Learning, not a game: look, listen and tap pages, no timers, no scores; one small optional "can you find…?" check after
   each part, and a sticker only for finishing a level. This file is the engine: who sees it, the course (js/reading/<lang>.js),
   which pages can be shown, where a child starts, what is open, progress and the audio. The screens are js/reading-ui.js.

   Who sees it (IK_CONFIG.reading): English only (fr/es: no Reading tile), and only when the owner's clips are here. The
   letter sounds, letter names and the owner's picture words are the owner's own recordings in audio/reading/<lang>/ with
   their list clips.js (infra/reading-clips.mjs; git-ignored until the owner's go). A page whose owner clip is missing is
   not shown (fail-soft); with no clips at all there is no Reading. The device's voice never says a letter sound
   (BrainyVoice.playClips skips a missing clip in silence). Brainy's recorded voice says every other word and sentence.

   Progress stays on this device (children's privacy: nothing new about what a child reads goes to the server; js/cloud.js
   never sends child.reading):
     child.reading = { start: <level the child opened at, kept once chosen>, seen: { <level>: 'id id …' }, done: { <level>: ts } }
   A level is finished when every page of it that can be shown has been seen. Its sticker (js/stickers.js, rd1–rd5) is
   given at that moment. Free part: levels 1 to IK_CONFIG.limits.reading (Store.readingOpen); everything during the trial
   and for subscribers. */
(function () {
  const conf = () => Object.assign({ enabled: false, langs: ['en'], startByAge: { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5 } }, (window.IK_CONFIG && IK_CONFIG.reading) || {});
  const lang = () => (window.I18N ? I18N.getLang() : 'en');
  const data = () => (window.IK_READING || {})[lang()] || null;
  const D = () => data() || { LEVELS: [], GRAPHEMES: {}, ABC: {}, SOUNDS: {}, WORDS: {}, SENTENCES: [], STORIES: [], OWNER_WORDS: [], TRICKY: [], STEPS: [], TIPS: {} };
  const BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/reading\.js(\?.*)?$/, '') : '';
  })();

  // ---------- the owner's clips: which ones are on this computer / site ----------
  const clips = {};          // lang -> Set of clip ids
  const loading = {};
  window.IK_READING_CLIPS = (l, ids) => { clips[l] = new Set(String(ids || '').split(' ').filter(Boolean)); };
  // Until the owner's go (IK_CONFIG.reading.live) the clips exist only on a computer that made them (they are not committed
  // or published): the list is looked for only on a local copy (file://, localhost), never on intellokids.com or in the
  // app, so the live site asks for nothing and shows no Reading.
  const localCopy = () => {
    const loc = window.location || {}, cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return false;
    return loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  };
  function load(l) {
    l = l || lang();
    if (clips[l]) return Promise.resolve(true);
    if (!conf().enabled || !conf().langs.includes(l)) return Promise.resolve(false);
    if (!conf().live && !localCopy()) { clips[l] = new Set(); return Promise.resolve(false); }
    if (!loading[l]) {
      loading[l] = new Promise(res => {
        const s = document.createElement('script');
        s.src = BASE + 'audio/reading/' + l + '/clips.js';
        s.onload = () => res(!!clips[l]);
        s.onerror = () => { clips[l] = new Set(); res(false); };   // no clips here: no Reading
        document.head.appendChild(s);
      });
    }
    return loading[l];
  }
  const loaded = () => !!clips[lang()];
  const hasClip = id => !!(clips[lang()] && clips[lang()].has(id));
  const url = id => BASE + 'audio/reading/' + lang() + '/' + id + '.mp3';
  const wordId = w => 'w_' + String(w).toLowerCase().replace(/[^a-z]/g, '');

  // ---------- the course ----------
  const levels = () => D().LEVELS;
  const level = n => levels().find(L => L.n === n) || null;
  const G = g => D().GRAPHEMES[g];
  const ownerWord = w => D().OWNER_WORDS.includes(w);
  const story = id => D().STORIES.find(s => s.id === id) || null;
  // A word's graphemes, longest first ("duck" → d u ck, "chip" → ch i p).
  function graphemes(word) {
    const list = Object.keys(D().GRAPHEMES).filter(g => g !== 'q').sort((a, b) => b.length - a.length), out = [];
    let s = String(word).toLowerCase();
    while (s) {
      const g = list.find(x => s.startsWith(x));
      if (!g) return null;
      out.push(g); s = s.slice(g.length);
    }
    return out;
  }
  // The owner clips a page needs (Brainy's lines are checked by infra/check-reading.mjs, not here).
  function needs(n, id) {
    const out = [];
    const sound = g => { const x = G(g); if (x) out.push(x.snd); else out.push('?' + g); };
    if (n === 1) { const a = D().ABC[id]; if (!a) return ['?']; sound(id); out.push('n_' + id, wordId(a[0])); }
    else if (n === 2) { const x = D().SOUNDS[id]; if (!x || !G(id)) return ['?']; sound(id); G(id).names.forEach(l => out.push('n_' + l)); out.push(wordId(x.pics[0][0])); }
    else if (n === 3) { const gs = graphemes(id); if (!gs || !(id in D().WORDS)) return ['?']; gs.forEach(sound); }
    return out;
  }
  // The pages of a level that can be shown here (every owner clip they need is on this computer), part by part.
  const cache = {};
  function parts(n) {
    const L = level(n);
    if (!L) return [];
    const k = lang() + n + ':' + (clips[lang()] ? clips[lang()].size : -1);
    if (!cache[k]) cache[k] = L.parts.map(p => p.filter(id => needs(n, id).every(hasClip))).filter(p => p.length);
    return cache[k];
  }
  const items = n => [].concat(...parts(n));
  const partOf = (n, id) => parts(n).findIndex(p => p.includes(id));

  // Reading is for this child here and now: the language and config allow it, the clips are loaded and Level 1 has pages.
  function forChild(kid) {
    const c = conf();
    return !!(c.enabled && kid && c.langs.includes(lang()) && data());
  }
  const on = kid => forChild(kid) && loaded() && items(1).length > 0;

  // ---------- where the child starts, what is open ----------
  function startByAge(age) {
    const m = conf().startByAge, keys = Object.keys(m).map(Number).sort((a, b) => a - b);
    let s = 1;
    keys.forEach(k => { if (age >= k) s = m[k]; });
    return s;
  }
  const R = kid => (kid && kid.reading) || {};
  // The level the child opened at: the parent's choice, else the one for their age (kept once the child opens Reading,
  // so a birthday doesn't skip a level that isn't finished).
  function start(kid) {
    const s = R(kid).start != null ? R(kid).start : startByAge(Store.currentAge(kid));
    return Math.max(1, Math.min(levels().length || 1, Number(s) || 1));
  }
  function keepStart(kid) {
    if (R(kid).start != null) return;
    const s = start(kid);
    Store.updateChild(kid.id, c => { c.reading = Object.assign({}, c.reading, { start: s }); });
  }
  function setStart(kidId, n) {
    Store.updateChild(kidId, c => { c.reading = Object.assign({}, c.reading, { start: Math.max(1, Math.min(levels().length, Number(n) || 1)) }); });
  }
  const seen = (kid, n) => new Set(String((R(kid).seen || {})[n] || '').split(' ').filter(Boolean));
  // A level with no page that can be shown here (its clips are missing) counts as done, so it never blocks the next one.
  const done = (kid, n) => !!(R(kid).done || {})[n] || !items(n).length;
  // Every level can be opened (owner, 2026-12-22: no "finish the level before" lock); the child's own level is only
  // where Continue goes. What a family without a plan can open is the free part below.
  const open = n => Store.readingOpen(n);                 // the free part (limits.reading), or everything
  // The level to carry on with: the first one from the start that isn't finished (the last level when all are).
  function current(kid) {
    const last = levels().length;
    for (let n = start(kid); n <= last; n++) if (!done(kid, n)) return n;
    return last;
  }
  // Where "Continue" goes: the child's level, or Level 1 (free) when their level is held by the free limits.
  const continueLevel = kid => (open(current(kid)) ? current(kid) : 1);
  const nextPage = (kid, n) => { const s = seen(kid, n); return items(n).find(id => !s.has(id)) || items(n)[0]; };
  const seenCount = (kid, n) => { const s = seen(kid, n); return items(n).filter(id => s.has(id)).length; };
  // A page was seen. Returns true when this finished the level (the sticker moment; the caller takes Stickers.before first).
  function markSeen(kidId, n, id) {
    let finished = false;
    Store.updateChild(kidId, c => {
      const r = c.reading = Object.assign({}, c.reading);
      r.seen = Object.assign({}, r.seen); r.done = Object.assign({}, r.done);
      const s = new Set(String(r.seen[n] || '').split(' ').filter(Boolean));
      s.add(id);
      r.seen[n] = [...s].join(' ');
      if (!r.done[n] && items(n).every(x => s.has(x))) { r.done[n] = Date.now(); finished = true; }
    });
    return finished;
  }
  // Would seeing this page finish the level? (So Stickers.before is taken only for that moment.)
  const finishes = (kid, n, id) => !done(kid, n) && items(n).every(x => x === id || seen(kid, n).has(x));

  // ---------- audio ----------
  // Brainy's own recording of a line (null when it isn't recorded: the clip is then skipped, never the device voice).
  const brainy = text => { try { return BrainyVoice.lineUrls(text); } catch (e) { return null; } };
  // How Brainy says a word on its own (the recorded line is the word and a full stop).
  const sayWord = w => (w === 'I' ? 'I' : String(w).toLowerCase()) + '.';
  const sndUrl = g => (G(g) ? url(G(g).snd) : '');
  const nameUrl = l => url('n_' + l);
  // A word: the owner's recording where they recorded it (Levels 1–3), else Brainy's.
  const wordClips = (w, brainyOnly) => (!brainyOnly && ownerWord(w) && hasClip(wordId(w)) ? [url(wordId(w))] : brainy(sayWord(w)) || []);
  // Level 1: the letter's name, its sound, then its picture word ("ay · a · ant").
  function abc(letter) {
    const w = D().ABC[letter];
    return [nameUrl(letter), 500, sndUrl(letter), 600].concat(w ? wordClips(w[0]) : []);
  }
  // Level 2, the chant (all in the owner's voice): letter name ×3 → sound ×3 → picture word → sound. Two letters (ck, sh…)
  // say both names once.
  function chant(g) {
    const x = G(g), pic = D().SOUNDS[g] && D().SOUNDS[g].pics[0][0];
    if (!x) return [];
    const n = x.names.map(nameUrl), s = sndUrl(g);
    const names = n.length === 1 ? [n[0], 500, n[0], 350, n[0]] : n.flatMap((u, i) => (i ? [250, u] : [u]));
    return [...names, 800, s, 450, s, 450, s].concat(pic ? [800, ...wordClips(pic), 700, s] : []);
  }
  // "Read to me" (Levels 4 and 5): Brainy reads each sentence of a page as ONE recording, slowly (kind 'r', recorded at a
  // slower speed by infra/voice/make_voice.py, READ_SPEED), and each word lights up from the moment it starts. The start
  // times are measured in the audio when it is recorded (infra/voice/read_times.py -> js/reading/times-en.js, keyed by the
  // clip's file name). A page's sentences: split after . ! or ? (and a closing quote) when a new sentence starts, so
  // "“Hop with me!” said the frog." stays one.
  const readPieces = text => String(text).replace(/([.!?][”"]?)\s+(?=[“"]?[A-Z])/g, '$1\n').split('\n').filter(x => /[A-Za-z]/.test(x));
  const wordsOf = text => String(text).match(/[A-Za-z]+/g) || [];
  // [{ src, times }] for a page's text (times: each word's start in ms), or null when a sentence has no recording or no
  // times yet (the page then reads word by word). This is the one place that picks the recording: the owner's own
  // recordings of the sentences can replace Brainy's here later (see infra/voice/README.md).
  function readAloud(text) {
    const out = [];
    for (const s of readPieces(text)) {
      let src = null;
      try { src = BrainyVoice.pieceUrl('r', s); } catch (e) { /* no voice */ }
      const times = src && (window.IK_READ_TIMES || {})[src.split('/').pop().replace(/\.mp3$/, '')];
      if (!times || times.length !== wordsOf(s).length) return null;
      out.push({ src, times });
    }
    return out.length ? out : null;
  }
  function play(list, text, onDone) { try { BrainyVoice.playClips(list, text, onDone); } catch (e) { if (onDone) onDone(false); } }
  function stop() { try { BrainyVoice.stop(); } catch (e) { /* ignore */ } }

  // ---------- parents ----------
  // What a level taught so far, in a few words: the letters or sounds seen, or how many words, sentences or stories.
  function learned(kid, n) {
    const s = seen(kid, n), list = items(n).filter(id => s.has(id));
    return { list, n: list.length, total: items(n).length };
  }

  // ---------- Brainy's Reading lines ----------
  // Every text Brainy says in Reading (one recording per sentence; a word alone is "word."), for infra/voice/lines.html
  // (recorded by infra/build-voice.ps1) and infra/check-reading.mjs (which fails when one isn't recorded). Lines with a
  // number are listed in lines.html, with the numbers recorded on their own.
  function lines() {
    const X = D(), out = [];
    const word = w => out.push(sayWord(w));
    const words = text => wordsOf(text).forEach(word);
    const pieces = text => BrainyVoice._sentences(text).forEach(x => out.push(x));
    Object.values(X.SOUNDS).forEach(x => x.pics.forEach(([w]) => word(w)));
    Object.keys(X.WORDS).forEach(word);
    X.SENTENCES.forEach(([text]) => words(text));
    X.STORIES.forEach(st => {
      out.push(st.title + '.');
      st.pages.forEach(([text]) => words(text));
      st.q.forEach(([q]) => pieces(q));
    });
    [1, 2, 3, 4, 5].forEach(n => { pieces(t('rd_hi' + n)); pieces(t('rd_doneSub', { name: t('rd_l' + n) })); });
    [1, 2, 3, 4].forEach(n => pieces(t('rd_find' + n)));
    ['rd_yes', 'rd_tryAgain', 'rd_twoQ', 'rd_theEnd'].forEach(k => pieces(t(k)));
    return [...new Set(out)];
  }
  // The sentences "Read to me" reads (Levels 4 and 5), one slow recording each (kind 'r' in infra/voice/lines.html).
  function readLines() {
    const texts = D().SENTENCES.map(([text]) => text).concat(...D().STORIES.map(st => st.pages.map(([text]) => text)));
    return [...new Set([].concat(...texts.map(readPieces)))];
  }

  // Load the clip list early (English only), so the playground knows straight away whether to show Reading.
  document.addEventListener('DOMContentLoaded', () => { try { if (conf().enabled && conf().langs.includes(lang())) load(); } catch (e) { /* ignore */ } });

  window.Reading = {
    conf, data, load, loaded, hasClip, url, wordId, levels, level, G, story, graphemes, needs, parts, items, partOf, ownerWord,
    forChild, on, startByAge, start, keepStart, setStart, seen, done, open, current, continueLevel, nextPage, seenCount,
    markSeen, finishes, brainy, sayWord, sndUrl, nameUrl, wordClips, abc, chant, readPieces, readAloud, play, stop, learned, lines, readLines,
    _setClips: (l, ids) => { clips[l] = new Set(ids); }
  };
})();
