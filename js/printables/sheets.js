/* Printable worksheets: every sheet (owner, 2026-12-25: "printable worksheets will be for those who subscribe").
   One page each, for parents to print: one clear learning goal, one line to read out, room for a small hand.
   Drawn with js/printables/draw.js (the page, lines, handwriting letters, little pictures); the texts are the pr_* keys in
   js/printables/text-<lang>.js. Reading sheets follow the Reading course (js/reading/en.js) and are English only, like
   Reading. Number sheets start at age 4 (site rule: no numbers at 3). Sheets with sums can make a fresh version (seed)
   and carry an answer strip for the grown-up. infra/check-printables.mjs checks every sheet (layout, sums, counts).

   A SET is one card in the catalogue: { id, cat, ages: [from, to], variants (ids of its pages, or null for one page),
   fresh (it can make a new version), langs (only these site languages), build(variant, seed) → the page as SVG text }.
   A page's id is "<set>" or "<set>-<variant>" (letter-a, add-10, video-shapes…).
   To add a sheet: write its build function, add its set to SETS and its texts (pr_<set>_title / _how / _goal). */
(function () {
  const PR = window.IK_PR, D = PR.draw, Gy = PR.glyphs, f = D.f;
  const { W, TOP, BOTTOM, INK, MID, SOFT, FAINT, BAND, HEAD, BODY, esc, txt, line, rect, circle, path, shape } = D;
  const T = (k, v) => window.t(k, v);
  const RD = () => (window.IK_READING && IK_READING.en) || null;
  const EMOJI = "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
  // A picture from the site's own picture set (the same pictures as in Reading).
  const pic = (p, cx, cy, size) => (p ? `<text class="pr-pic" x="${f(cx)}" y="${f(cy + size * 0.36)}" font-size="${f(size)}" text-anchor="middle" font-family="${EMOJI}">${esc(p)}</text>` : '');
  // Most families print in black and white, so no sheet may need colour to make sense: a picture whose whole meaning
  // is a colour (a red circle for "red") is never printed, and no picture stands next to a colour word.
  const COLOUR_PIC = /[\u{1F534}\u{1F535}\u{1F7E0}-\u{1F7EB}\u26AA\u26AB\u2B1B\u2B1C\u2764\u{1F499}-\u{1F49C}\u{1F9E1}\u{1F5A4}\u{1F90D}\u{1F90E}]/u;
  const COLOUR_WORD = /^(red|green|blue|pink|black|white|brown|grey|gray|yellow|purple|orange)$/i;
  const picFor = (word, p) => (p && !COLOUR_PIC.test(p) && !COLOUR_WORD.test(word) ? p : '');
  const ages = a => (a[0] === a[1] ? String(a[0]) : a[0] + '–' + a[1]);
  const tagOf = (set, a) => { a = a || set.ages; return (T('pr_cat_' + set.cat) + ' · ' + T(a[0] === a[1] ? 'pr_age1' : 'pr_ages', { a: ages(a) })).toUpperCase(); };
  // The page with the set's own title, instruction and goal (vars fill their {placeholders}).
  function sheet(set, variant, vars, body, answers, keys) {
    keys = keys || {};
    return D.page({
      id: set.id + (variant != null ? '-' + variant : ''), tag: tagOf(set, keys.ages || PR.agesOf(set, variant)), nameLabel: T('pr_name'),
      title: T(keys.title || 'pr_' + set.id + '_title', vars), how: T(keys.how || 'pr_' + set.id + '_how', vars),
      goal: T('pr_goal') + ' ' + T(keys.goal || 'pr_' + set.id + '_goal', vars),
      body, answers: answers ? T('pr_answers') + '  ' + answers : ''
    });
  }
  const ANSWER_TOP = 223;                        // a sheet with an answer strip keeps its own content above this
  const DESC = 'gjpqy';
  const hasTail = text => [...text].some(ch => DESC.includes(ch));

  // One row to trace: the example (dark), letters to trace (dashed), then start dots only. y = the writing line.
  function traceRow(text, y, xh, o) {
    o = o || {};
    const x0 = o.x || 0, w = o.w || W - x0, gw = Gy.textWidth(text) * xh / 100;
    const n = Math.max(3, Math.min(o.max || 8, Math.floor((w - 2) / (gw + (o.gap || xh * 0.8)))));
    // (the last cell at least is left for writing on your own: only the start dot)
    const cell = w / n, nDash = Math.min(n - 2, o.dash != null ? o.dash : Math.max(1, Math.ceil((n - 1) * 0.62)));
    let out = D.rows(x0, y, w, xh, o.tail != null ? o.tail : hasTail(text));
    for (let i = 0; i < n; i++) {
      const cx = x0 + cell * i + (cell - gw) / 2;
      out += D.word(text, cx, y, xh, i === 0 && !o.noModel ? 'solid' : i <= nDash ? 'dash' : 'dots').svg;
    }
    return `<g class="pr-row" data-text="${esc(text)}" data-cells="${n}">${out}</g>`;
  }

  // ====================================================================================================
  // READING (English only; the order, words and pictures are the Reading course's own)
  // ====================================================================================================
  // A picture word with its key letter(s) in bold and underlined: `n` letters from place `at` (no mark when at < 0).
  // The line is drawn here, below every letter's tail, and is the same for every word: the browser's own underline
  // is cut into small bits by the tail of g, j, p, q and y, which looks like a printing fault on paper.
  const keyWord = (word, at, n, size, x, y) => {
    size = +size;
    const open = `<text x="${f(x)}" y="${f(y)}" font-family="${HEAD}" font-size="${f(size)}" font-weight="500" fill="${INK}" text-anchor="middle">`;
    if (at < 0) return open + esc(word) + '</text>';
    const a = word.slice(0, at), k = word.slice(at, at + n), z = word.slice(at + n);
    const wa = D.measure(a, size, 500, HEAD), wk = D.measure(k, size, 700, HEAD), wz = D.measure(z, size, 500, HEAD);
    // (the line is as wide as the letter's room, and wider where the letter hangs out of it: the tail of a j)
    const x0 = x - (wa + wk + wz) / 2 + wa, uy = y + size * 0.35, [il, ir] = D.ink(k, size, 700, HEAD);
    return open + `${esc(a)}<tspan font-weight="700">${esc(k)}</tspan>${esc(z)}</text>` +
      `<line class="pr-key" x1="${f(x0 + Math.min(0, il))}" y1="${f(uy)}" x2="${f(x0 + Math.max(wk, ir))}" y2="${f(uy)}" stroke="${INK}" stroke-width="${f(size * 0.075)}" stroke-linecap="round"/>`;
  };
  // Letters that look alike, to hide the letter among in "find the letter".
  const LOOK = { a: 'oecd', b: 'dphk', c: 'oeas', d: 'bpqa', e: 'caos', f: 'tlkj', g: 'qyjp', h: 'nbkm', i: 'ljtr', j: 'igyl', k: 'hxft', l: 'itjf', m: 'nwhu',
    n: 'mhur', o: 'aceu', p: 'qbdg', q: 'pgdb', r: 'nvic', s: 'zcea', t: 'flik', u: 'nvwy', v: 'uwyx', w: 'vmun', x: 'kzvy', y: 'gvuj', z: 'sxvn' };

  function letterSheet(set, l) {
    const R = RD(), U = l.toUpperCase(), [wordTxt, picture] = R.ABC[l];
    let b = '';
    // The big example: capital and small, with the numbered start dots and arrows, and the letter's picture word.
    const mx = 20, my = TOP + 3 + 2 * mx;
    b += D.rows(0, my, 108, mx, true);
    const cw = Gy.width(U) * mx / 100, sw = Gy.width(l) * mx / 100, gap = (108 - cw - sw) / 3;
    b += D.letter(U, gap, my, mx, 'model') + D.letter(l, gap * 2 + cw, my, mx, 'model');
    const at = wordTxt.indexOf(l);
    b += pic(picture, 149, TOP + 23, 30);
    b += keyWord(wordTxt, at, 1, 10, 149, TOP + 55);
    // Three rows to trace: capitals, small letters, then both together.
    const xh = 12;
    b += traceRow(U, 123, xh, { tail: false });
    b += traceRow(l, 155, xh);
    b += traceRow(U + l, 199, xh, { gap: 11, dash: 2 });
    // Find the letter (letter recognition): the letter, capital and small, among letters that look alike.
    const r = D.rng(D.hash('find-' + l)), others = LOOK[l].split('');
    const row = r.shuffle([l, l, l, U, U].concat(r.shuffle(others.concat(others.map(x => x.toUpperCase()))).slice(0, 6)));
    b += D.para(0, 220.5, T('pr_letter_find', { u: U, l }), { size: 3.6, w: 700, max: 46, lh: 4.6 }).svg;
    const fx = 6, slot = (W - 52) / row.length;
    b += `<g class="pr-find" data-find="${row.join('')}" data-target="${l}">`;
    row.forEach((ch, i) => { const gw = Gy.width(ch) * fx / 100; b += D.letter(ch, 52 + slot * i + (slot - gw) / 2, 227.6, fx, 'solid'); });
    b += '</g>';
    return sheet(set, l, { u: U, l, word: wordTxt }, b);
  }

  // The sounds of a word, longest first (duck = d u ck), as in Reading.
  function graphemes(word) {
    const G = RD().GRAPHEMES, out = [];
    for (let i = 0; i < word.length;) { const two = word.slice(i, i + 2); if (two.length === 2 && G[two]) { out.push(two); i += 2; } else { out.push(word[i]); i++; } }
    return out;
  }
  const marked = (word, g, end, size, x, y) => keyWord(word, end ? word.lastIndexOf(g) : word.indexOf(g), g.length, size, x, y);

  // Letter sounds, one set of the teaching order per sheet: say the sound, trace its letter(s).
  function soundsSheet(set, k) {
    const R = RD(), list = R.LEVELS[1].parts[Number(k) - 1];
    const n = list.length, pitch = (BOTTOM - TOP - 2) / n, xh = Math.min(10, (pitch - 5.5) / 3);
    let b = '';
    list.forEach((g, i) => {
      const S = R.SOUNDS[g], [w0, p0] = S.pics.find(([w, p]) => picFor(w, p)) || S.pics[0], y = TOP + 2 + pitch * i + 2 * xh + (pitch - 3 * xh) / 2 - 1.5;
      // (a picture character is about 1.4 times as wide as it is tall: this size and place keep it inside the page)
      b += pic(picFor(w0, p0), 9.8, y - xh * 0.9, xh * 1.42) + marked(w0, g, S.end, f(xh * 0.5), 9.8, y + xh * 0.95);
      b += traceRow(g, y, xh, { x: 22, max: 7, gap: xh * 1.1 });
    });
    return sheet(set, k, { n: k, sounds: list.join('  ') }, b);
  }

  // Making words (Level 3): sound buttons under each sound, trace the word, write it. Every word has a picture circle:
  // the word's picture, or (where the course has none, and for colour words) room to draw it: "read and draw".
  function wordsSheet(set, k) {
    const R = RD(), list = R.LEVELS[2].parts[Number(k) - 1];
    const n = list.length, xh = n > 7 ? 7 : n > 6 ? 7.6 : 8.6, pitch = (BOTTOM - TOP - 2) / n;
    const cr = Math.min(7.4, pitch * 0.3), LX = 19.5, LW = 73;
    let b = '';
    list.forEach((w, i) => {
      const y = TOP + 2 + pitch * i + 2 * xh + (pitch - 3.4 * xh) / 2, gs = graphemes(w), s = xh / 100;
      const p = picFor(w, R.WORDS[w]), cy = y - xh * 0.55;
      b += `<g class="pr-wpic" data-word="${esc(w)}" data-pic="${p ? 1 : 0}">` + circle(8, cy, cr, { c: SOFT, w: 0.3 }) +
        (p ? pic(p, 8, cy, cr * 1.2) : D.pencil(8 + cr * 0.74, cy + cr * 0.74, 5.4)) + '</g>';
      // The word to trace, sound by sound, with its sound buttons (a dot for one letter, a line for two).
      b += D.rows(LX, y, LW, xh, hasTail(w));
      const SP = 46;                                              // space between two sounds (units)
      const total = gs.reduce((a, g) => a + Gy.textWidth(g), 0) + SP * (gs.length - 1);
      let x = LX + (LW - total * s) / 2;
      b += `<g class="pr-word" data-word="${esc(w)}" data-sounds="${esc(gs.join(' '))}">`;
      gs.forEach(g => {
        const gw = Gy.textWidth(g) * s;
        b += D.word(g, x, y, xh, 'trace').svg;
        const by = y + xh * (hasTail(w) ? 1.32 : 0.5);
        b += g.length > 1 ? line(x + 0.6, by, x + gw - 0.6, by, { c: INK, w: 1.3 }) : circle(x + gw / 2, by, 1.15, { fill: INK, c: 'none', w: 0 });
        x += gw + SP * s;
      });
      b += '</g>';
      // …and room to write it.
      b += D.rows(100, y, W - 100, xh, hasTail(w));
      b += D.letter(w[0], 104, y, xh, 'dots');
    });
    return sheet(set, k, { n: k, sounds: R.STEPS[Number(k) - 1] || '' }, b, null, R.STEPS[Number(k) - 1] ? null : { title: 'pr_words_title8' });
  }

  // First sentences (Level 4): read it, trace it, write it; then draw one of them. Three of the part's six sentences; a
  // new version takes the other three. No ready-made pictures here: the child's own drawing shows they understood, and a
  // printed picture can never disagree with its sentence (a white hen next to "The hen is red.").
  function sentencesSheet(set, k, seed) {
    const R = RD(), ids = R.LEVELS[3].parts[Number(k) - 1].map(Number);
    const order = D.rng(D.hash('sent-' + k)).shuffle(ids), start = ((seed || 0) % 2) * 3;
    const three = order.slice(start, start + 3);
    const pitch = 53.5;
    let b = '';
    three.forEach((id, i) => {
      const text = R.SENTENCES[id][0], units = Gy.textWidth(text);
      const xh = Math.max(4.4, Math.min(6, (W - 4) / units * 100)), top = TOP + pitch * i + 1.5;
      // Read it: the sentence in plain letters, after its number.
      b += circle(3.7, top + 5.6, 3.5, { fill: INK, c: 'none', w: 0 }) + txt(3.7, top + 7.2, String(i + 1), { size: 4.4, w: 600, fam: HEAD, fill: '#fff', anchor: 'middle' });
      b += D.word(text, 10.8, top + 8.6, 4.2, 'solid').svg;
      // Trace it, then write it.
      const y1 = top + 14.2 + 2 * xh, y2 = y1 + 3 * xh;         // the second row starts on the first row's lowest line
      b += `<g class="pr-sentence" data-text="${esc(text)}">` + D.rows(0, y1, W, xh, true) + D.word(text, 2, y1, xh, 'trace').svg + '</g>';
      b += D.rows(0, y2, W, xh, true) + D.letter(text[0], 2, y2, xh, 'dots');
    });
    const dy = TOP + pitch * 3 + 3.5;
    b += D.pencil(2.6, dy - 0.6, 5.4) + txt(7, dy + 1, T('pr_sentences_draw'), { size: 4.2, w: 700 });
    b += rect(0, dy + 3.6, W, BOTTOM - dy - 4.2, { r: 3, c: MID, w: 0.4, attr: 'class="pr-drawbox"' });
    return sheet(set, k, { n: k }, b);
  }

  // Little stories (Level 5): read the story, tick the answers, draw the best part.
  function storySheet(set, id) {
    const R = RD(), S = R.STORIES.find(s => s.id === id);
    let b = '', y = TOP + 4;
    S.pages.forEach(([text]) => { const p = D.para(0, y + 4.4, text, { size: 5.4, w: 600, max: W, lh: 8.2, fam: BODY }); b += p.svg; y += p.h + 1.6; });
    y += 3;
    b += line(0, y, W, y, { c: FAINT, w: 0.3 });
    y += 8;
    S.q.forEach(([q, opts, right], qi) => {
      b += txt(0, y, (qi + 1) + '. ' + q, { size: 4.6, w: 700 });
      y += 7;
      b += `<g class="pr-q" data-right="${right}" data-n="${opts.length}">`;
      opts.forEach(([, a], oi) => { const x = 4 + oi * 60; b += rect(x, y - 4.3, 5, 5, { r: 1, c: MID }) + txt(x + 7.5, y, a, { size: 4.4, w: 600, max: 50 }); });
      b += '</g>';
      y += 10;
    });
    b += txt(0, y + 2, T('pr_story_draw'), { size: 4.2, w: 700 });
    b += rect(0, y + 5, W, Math.max(20, ANSWER_TOP - y - 5), { r: 3, c: MID, w: 0.4 });
    const ans = S.q.map(([, opts, right], qi) => (qi + 1) + ') ' + opts[right][1]).join('   ');
    return sheet(set, id, { title: S.title }, b, ans);
  }

  // ====================================================================================================
  // The catalogue
  // ====================================================================================================
  const SETS = [];
  const add = s => SETS.push(s);
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

  add({ id: 'letter', cat: 'reading', icon: '🔤', ages: [3, 5], langs: ['en'], variants: LETTERS, label: v => v.toUpperCase() + v, build(v) { return letterSheet(this, v); } });
  add({ id: 'sounds', cat: 'reading', icon: '👂', ages: [4, 5], langs: ['en'], variants: ['1', '2', '3', '4', '5'], label: v => RD().LEVELS[1].parts[Number(v) - 1].join(' '), build(v) { return soundsSheet(this, v); } });
  add({ id: 'words', cat: 'reading', icon: '🧩', ages: [4, 6], langs: ['en'], variants: ['1', '2', '3', '4', '5', '6', '7', '8'], label: v => RD().LEVELS[2].parts[Number(v) - 1].slice(0, 3).join(' ') + '…', build(v) { return wordsSheet(this, v); } });
  add({ id: 'sentences', cat: 'reading', icon: '✏️', ages: [5, 7], langs: ['en'], variants: ['1', '2', '3', '4', '5'], fresh: 2, label: v => v, build(v, seed) { return sentencesSheet(this, v, seed); } });
  add({ id: 'story', cat: 'reading', icon: '📚', ages: [6, 8], langs: ['en'], variants: () => RD().STORIES.map(s => s.id), label: v => RD().STORIES.find(s => s.id === v).title, build(v) { return storySheet(this, v); } });

  PR.kit = { T, RD, sheet, traceRow, pic, picFor, COLOUR_PIC, COLOUR_WORD, graphemes, hasTail, ages, EMOJI, add, ANSWER_TOP };
  PR.SETS = SETS;
  // ---- what the screens (js/printables.js) and the checks ask ----
  // A set's pages: its variants, or [null] for a set with one page.
  PR.variantsOf = set => { const v = typeof set.variants === 'function' ? set.variants() : set.variants; return v && v.length ? v.slice() : [null]; };
  // The ages one page is for: its own (set.agesOf, e.g. one video's age group) or the set's.
  PR.agesOf = (set, v) => (set.agesOf && v != null && set.agesOf(v)) || set.ages;
  // The pages of a set for a child of this age (10 and over count as 10; null = every page).
  PR.variantsFor = (set, age) => PR.variantsOf(set).filter(v => { if (age == null) return true; const a = PR.agesOf(set, v), n = Math.min(10, age); return n >= a[0] && n <= a[1]; });
  PR.sheetId = (set, v) => set.id + (v != null ? '-' + v : '');
  PR.label = (set, v) => (v == null ? '' : set.label ? String(set.label(v)) : String(v));
  // "letter-a" → { set, variant }, or null when there is no such page.
  PR.find = id => {
    for (const set of SETS) {
      if (id === set.id && PR.variantsOf(set)[0] === null) return { set, variant: null };
      if (id.startsWith(set.id + '-')) { const v = id.slice(set.id.length + 1); if (PR.variantsOf(set).includes(v)) return { set, variant: v }; }
    }
    return null;
  };
  // Every page's id, in catalogue order (for the checks and the sample pictures).
  PR.allIds = () => SETS.reduce((all, set) => all.concat(PR.variantsOf(set).map(v => PR.sheetId(set, v))), []);
  PR.build = (id, seed) => { const hit = PR.find(id); return hit ? hit.set.build(hit.variant, seed || 0) : ''; };
})();
