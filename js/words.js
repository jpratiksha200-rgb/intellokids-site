/* First words in another language (owner decisions 2026-12-25): its own section on the child's playground, 🌍 Languages.
   A child learns their first 100 words in a language that is not the site's own: a big picture, the word in the new
   language, the word in their own language smaller, and a RECORDED native voice (never the device's voice).
   10 topics of 10 words (js/words/data.js), one list for every language so the pictures are shared.
   Learning, not a game: look, listen, say it. No timers, no scores. After a topic comes one optional "Can you find it?"
   check. A sticker only for finished topics (js/stickers.js, wd1–wd20).
   This file is the engine: who sees the section, which languages and topics, what is open, progress and the audio.
   The screens are js/words-ui.js.

   Who sees it (IK_CONFIG.words): enabled, and a language to learn that is not the site's language. Until the owner's go
   (live: false) it shows only on a local copy (file://, localhost), never on intellokids.com or in the app.
   What is open (owner, 2026-12-25): for subscribers. Everything during the free trial and with a plan (Store.limits()
   is then null); after the trial the first IK_CONFIG.limits.words topics (0 today: none, the tile shows the usual
   "ask a grown-up" lock). Nothing ever shows as locked during the trial.

   The clips: audio/words/<lang>/<word id>.mp3, recorded locally by infra/voice/make_words.py in a voice native to each
   language and checked by a speech recogniser (infra/voice/check_words.py). A clip that can't play is skipped in
   silence (BrainyVoice.playClips): the device's voice never says a word of another language. Brainy's own recorded
   voice gives the instructions in the site's language.

   Progress stays on this device (children's privacy: js/cloud.js never sends child.words):
     child.words = { lang: <the language being learned>, seen: { <lang>: { <topic>: 'id id …' } }, done: { <lang>: { <topic>: ts } } }
   A word counts once the child has HEARD it on its page (its clip played to the end; a clip that could not play, with
   no network for example, does not count). A topic is finished when its ten words are heard: that is the achievement
   moment (Stickers.before just before it is saved, Stickers.check after). */
(function () {
  const conf = () => Object.assign({ enabled: false, live: false, langs: [] }, (window.IK_CONFIG && IK_CONFIG.words) || {});
  const site = () => (window.I18N ? I18N.getLang() : 'en');
  const D = () => window.IK_WORDS || { LANGS: {}, TOPICS: [] };
  const BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/words\.js(\?.*)?$/, '') : '';
  })();
  // Until the owner's go the section is only on a local copy (the same rule as Reading had before it went live).
  const localCopy = () => {
    const loc = window.location || {}, cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return false;
    return loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  };

  // ---------- languages, topics, pictures ----------
  // The languages a child can learn here: the ones offered that are in the list, never the site's own language.
  const langs = () => conf().langs.filter(l => D().LANGS[l] && l !== site());
  const langInfo = l => D().LANGS[l] || null;
  const langName = l => t('wd_lang_' + l);                       // "French", in the site's language
  // A picture: an emoji, or a drawing of ours (js/words/art.js). '' when the drawing isn't there.
  const ART = () => window.IK_WORDS_ART || {};
  const artId = w => (/^art:/.test(w.pic) ? w.pic.slice(4) : null);
  const hasPic = w => !!w.pic && (!artId(w) || !!ART()[artId(w)]);
  const pic = w => (artId(w) ? ART()[artId(w)] || '' : Art.esc(w.pic));
  // The topics that can be shown: every word has its picture and its text in the site's language.
  let cache = null;
  function topics() {
    const k = site();
    if (!cache || cache.k !== k) cache = { k, list: D().TOPICS.filter(T => T.words.length && T.words.every(w => hasPic(w) && w[k])) };
    return cache.list;
  }
  const topic = id => topics().find(T => T.id === id) || null;
  const topicName = T => t('wd_t_' + T.id);

  // The section is here for this child: switched on, live (or a local copy), with a language to learn and topics.
  const on = kid => { const c = conf(); return !!(c.enabled && kid && (c.live || localCopy()) && langs().length && topics().length); };

  // ---------- what is open ----------
  // Everything during the trial and with a plan. Without a plan: the first limits.words topics (0 = none).
  function open(topicId) {
    const L = Store.limits();
    if (!L || L.words == null) return true;
    const i = topics().findIndex(T => T.id === topicId);
    return i >= 0 && i < L.words;
  }
  const anyOpen = () => topics().some(T => open(T.id));

  // ---------- the child's language and progress ----------
  const P = kid => (kid && kid.words) || {};
  // The language the child is learning: their (or their parent's) choice; the only one when there is just one.
  function lang(kid) {
    const all = langs(), l = P(kid).lang;
    return all.includes(l) ? l : all.length === 1 ? all[0] : null;
  }
  function setLang(kidId, l) {
    if (!langs().includes(l)) return;
    Store.updateChild(kidId, c => { c.words = Object.assign({}, c.words, { lang: l }); });
  }
  const ids = s => String(s || '').split(' ').filter(Boolean);
  const heard = (kid, l, topicId) => new Set(ids(((P(kid).seen || {})[l] || {})[topicId]));
  const done = (kid, l, topicId) => !!((P(kid).done || {})[l] || {})[topicId];
  const heardCount = (kid, l, T) => { const s = heard(kid, l, T.id); return T.words.filter(w => s.has(w.id)).length; };
  // Where a topic opens: its first word not heard yet (the first word when all are).
  const nextIndex = (kid, l, T) => { const s = heard(kid, l, T.id), i = T.words.findIndex(w => !s.has(w.id)); return i < 0 ? 0 : i; };
  // The topic to carry on with: the first open one that isn't finished (null when all are).
  const current = (kid, l) => topics().find(T => open(T.id) && !done(kid, l, T.id)) || null;
  // Would hearing this word finish the topic? (So Stickers.before is taken only for that moment.)
  function finishes(kid, l, T, wordId) {
    if (done(kid, l, T.id)) return false;
    const s = heard(kid, l, T.id);
    return T.words.every(w => w.id === wordId || s.has(w.id));
  }
  // A word was heard. Returns true when this finished the topic (the sticker moment).
  function markHeard(kidId, l, T, wordId) {
    let finished = false;
    Store.updateChild(kidId, c => {
      const p = c.words = Object.assign({}, c.words);
      p.seen = Object.assign({}, p.seen); p.seen[l] = Object.assign({}, p.seen[l]);
      p.done = Object.assign({}, p.done); p.done[l] = Object.assign({}, p.done[l]);
      const s = new Set(ids(p.seen[l][T.id]));
      s.add(wordId);
      p.seen[l][T.id] = T.words.filter(w => s.has(w.id)).map(w => w.id).join(' ');
      if (!p.done[l][T.id] && T.words.every(w => s.has(w.id))) { p.done[l][T.id] = Date.now(); finished = true; }
    });
    return finished;
  }
  // For parents: topics finished and words heard in one language.
  function summary(kid, l) {
    const list = topics();
    return { topics: list.filter(T => done(kid, l, T.id)).length, total: list.length,
      words: list.reduce((n, T) => n + heardCount(kid, l, T), 0), allWords: list.reduce((n, T) => n + T.words.length, 0) };
  }
  // Topics finished in every language together (the sticker counter; js/stickers.js counts child.words.done the same way).
  const topicsDone = kid => Object.values(P(kid).done || {}).reduce((n, m) => n + Object.keys(m || {}).length, 0);

  // ---------- audio ----------
  const clip = (l, wordId) => BASE + 'audio/words/' + l + '/' + wordId + '.mp3';
  // play(list, text, onDone): Brainy says text first (his recording, in the site's language), then the clips in order.
  function play(list, text, onDone) { try { BrainyVoice.playClips(list, text, onDone); } catch (e) { if (onDone) onDone(false); } }
  function stop() { try { BrainyVoice.stop(); } catch (e) { /* ignore */ } }

  // ---------- Brainy's lines in this section ----------
  // Every text Brainy says here, in the site's language, for infra/voice/lines.html (so each has a recording) and
  // infra/check-words.mjs (which fails when one isn't recorded). The words themselves are not Brainy's lines.
  function lines() {
    const out = [t('wd_pick'), t('wd_hi'), t('wd_find'), t('wd_yes'), t('tryAgain')];
    // The topic-finish line for every language of the list but the site's own (also the ones not offered yet).
    Object.keys(D().LANGS).filter(l => l !== site()).forEach(l => out.push(t('wd_done_' + l)));
    return out;
  }

  window.Words = {
    conf, langs, langInfo, langName, topics, topic, topicName, pic, hasPic, on, open, anyOpen, lang, setLang, heard, done,
    heardCount, nextIndex, current, finishes, markHeard, summary, topicsDone, clip, play, stop, lines
  };
})();
