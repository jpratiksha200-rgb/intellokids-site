/* Maths page models (js/maths.js is the engine, js/maths-ui.js the screens, js/maths-art.js the drawings).
   A model turns one page of the course (js/maths/course.js) and its words (js/maths/<lang>.js) into a picture and the
   steps the child taps through:
     MathsModels[page.m](page, words) → { html, line, steps: [{ fx(stage, tapped), say, line, end }], accept(el), tap(el, ctl) }
       html    the picture (SVG, drawn from the page's numbers: it always shows exactly the amount the words talk about)
       steps   one per tap (on the picture or on the yellow button): fx changes the picture, say is what Brainy says
               (a sentence, a number { n: 7 } said by its recording, or a list of both), line is the big line under the
               picture (a numeral or a sum)
       accept  (optional) which taps on the picture count as the next step (e.g. only a thing not counted yet)
       tap     (optional) the model's own answer to a tap (a "look" page: each thing says its own line)
   The page's last sentence (words.end) follows the last tap: straight on after a number, after one more tap otherwise.
   Nothing here speaks by itself or keeps a score; the screens (js/maths-ui.js) play what a step says. */
(function () {
  const A = window.MathsArt, W = 700, f = A.f;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const hidden = (html, cls, attrs) => `<g class="mt-fade mt-hidden${cls ? ' ' + cls : ''}"${attrs || ''}>${html}</g>`;
  const show = el => { if (el) el.classList.remove('mt-hidden'); };
  const q = (st, sel) => st.querySelector(sel), qa = (st, sel) => [...st.querySelectorAll(sel)];
  const hl = (st, el) => { qa(st, '.hl').forEach(x => x.classList.remove('hl')); if (el) el.classList.add('hl'); };
  const move = (el, dx, dy) => { if (el) el.style.transform = `translate(${f(dx)}px, ${f(dy)}px)`; };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const N = v => ({ n: v });
  // The width of a picture: what it shows plus a margin, between 360 and W (a narrow picture is drawn bigger on a phone).
  const fit = w => Math.max(360, Math.min(W, Math.ceil(w)));
  // n places in rows of five, each row starting at the left (so 7 shows as 5 and 2 more), centred in a w-wide picture.
  const rows5 = (n, size, gap, w, y0) => { const per = Math.min(n, 5), x0 = (w - (per * size + (per - 1) * gap)) / 2; return range(n).map(i => [x0 + (i % 5) * (size + gap), y0 + Math.floor(i / 5) * (size + gap)]); };
  const SIZE = n => (n > 4 ? 116 : n > 3 ? 120 : 130), GAP = 16;
  const rowsW = (n, size) => fit(Math.min(n, 5) * size + (Math.min(n, 5) - 1) * GAP + 44);

  // ---------- the big line under the picture ----------
  const SIGN = { '+': '+', '-': '−', '−': '−', 'x': '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', '>': '>', '<': '<' };
  // A sum or a comparison: eq(3, '+', 2, '=', 5) → 3 + 2 = 5 (numbers big, signs between).
  const eq = (...xs) => `<span class="mt-eq">${xs.map(x => (SIGN[x] ? `<i>${SIGN[x]}</i>` : `<b>${esc(x)}</b>`)).join('')}</span>`;
  const big = v => `<span class="mt-eq"><b>${esc(v)}</b></span>`;
  // A fraction written the school way (one number above the other).
  const frac = (nu, de) => `<span class="mt-fr"><b>${nu}</b><i></i><b>${de}</b></span>`;
  const fracEq = (...xs) => `<span class="mt-eq">${xs.map(x => (Array.isArray(x) ? frac(x[0], x[1]) : SIGN[x] ? `<i>${SIGN[x]}</i>` : `<b>${esc(x)}</b>`)).join('')}</span>`;

  // The page's last sentence follows the last tap (see the note at the top).
  function withEnd(steps, end, line, fx) {
    const last = steps[steps.length - 1];
    if (last && typeof last.say !== 'string' && !Array.isArray(last.say)) {
      const f0 = last.fx, s0 = last.say;
      last.fx = (st, el) => { if (f0) f0(st, el); if (fx) fx(st); };
      last.say = s0 ? [s0, { wait: 380 }, end] : end;
      if (line != null) last.line = line;
      last.end = true;
    } else steps.push({ fx: fx ? st => fx(st) : null, say: end, line, end: true });
    return steps;
  }

  // ---------- things ----------
  // A plate with n things on it (More and fewer, and the picture answers of a check). of: the largest amount among the
  // plates shown together, so the things are the same size on every plate (more must look like more things, not bigger ones).
  function plateWith(o, n, x, y, S, of) {
    const m = Math.max(n, of || 0), per = m <= 3 ? Math.max(1, m) : m === 4 ? 2 : m <= 6 ? 3 : Math.ceil(m / 2), rows = Math.max(1, Math.ceil(n / per));
    const cx = x + S / 2, cy = y + S * 0.3, s = S * (m <= 3 ? 0.26 : m === 4 ? 0.22 : m <= 6 ? 0.2 : 0.16), gap = s * 0.1;
    let h = A.plate(cx, cy, S / 2 - 4, S * 0.3);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / per), inRow = Math.min(per, n - r * per), k = i % per, rowW = inRow * s + (inRow - 1) * gap;
      h += A.obj(o, cx - rowW / 2 + k * (s + gap), cy - (rows * s + (rows - 1) * gap) / 2 + r * (s + gap) - s * 0.06, s);
    }
    return h;
  }
  // One thing of the course, [name, { c, s, sx, full, o, n }], standing on the bottom of a size × size box at (x, y).
  function thing(spec, x, y, size) {
    const name = spec[0], o = spec[1] || {}, k = o.s || 1;
    if (name === 'plate') return plateWith(o.o, o.n, x, y + size * 0.2, size, o.of);
    const s = size * k;
    return A.obj(name, x + (size - s * (o.sx || 1)) / 2, y + size - s, s, o);
  }
  // A number badge that sits on a counted thing (its number is written when it is counted).
  const badge = (cx, cy) => hidden(`<circle cx="${f(cx)}" cy="${f(cy)}" r="19" fill="${A.SUN}" stroke="${A.INK}" stroke-width="3"/>${A.num(cx, cy + 1, '', 24, A.INK)}`, 'mt-badge');
  const setBadge = (el, v) => { const b = q(el, '.mt-badge'); if (b) { q(b, 'text').textContent = v; show(b); } };
  // n things to count: each a tappable "todo" thing with its badge. pos: [[x, y] …], size of each.
  const countable = (o, pos, size, from) => pos.map(([x, y], i) => A.it((from || 0) + i, A.obj(o[0], x, y, size, o[1]) + badge(x + size * 0.84, y + size * 0.14), 'todo')).join('');
  // Counting step: the tapped thing (or the next one) gets the next number.
  const countStep = v => ({ fx: (st, el) => { const x = el && el.classList.contains('todo') ? el : q(st, '.mt-it.todo'); if (x) { x.classList.remove('todo'); x.classList.add('counted'); setBadge(x, v); hl(st, x); } }, say: N(v) });
  const todoOnly = el => !!(el && el.classList.contains('todo'));

  const M = {};

  // ---------- Level 1 ----------
  // look: a few things side by side; each says its own line when tapped (the button goes through them in order).
  M.look = (pg, tx) => {
    const n = pg.items.length, plates = pg.items[0][0] === 'plate', most = Math.max(...pg.items.map(it => (it[1] && it[1].s) || 1));
    let html = '', H;
    if (pg.stack) {                                             // long and short: one above the other, both starting at the left
      H = 290;
      pg.items.forEach((it, i) => { html += A.it(i, `<rect x="30" y="${16 + i * 134}" width="640" height="124" rx="20" fill="transparent"/>` + A.obj(it[0], 60, 16 + i * 134 - 38, 200, it[1])); });
    } else if (plates) {
      const slot = (W - 20) / n, S = Math.min(310, slot - 20), of = Math.max(...pg.items.map(it => it[1].n));
      H = S * 0.6 + 44;
      pg.items.forEach((it, i) => { html += A.it(i, `<rect x="${f(10 + slot * i + 4)}" y="8" width="${f(slot - 8)}" height="${f(H - 16)}" rx="24" fill="transparent"/>` + thing([it[0], Object.assign({ of }, it[1])], 10 + slot * i + (slot - S) / 2, 22 - S * 0.2, S)); });
    } else {
      // Every thing stands on the same line, so big and small, tall and short can be compared.
      const slot = (W - 20) / n, B = Math.min(300 / most, (slot - 16) / most);
      H = B * most + 52;
      pg.items.forEach((it, i) => { html += A.it(i, `<rect x="${f(10 + slot * i + 4)}" y="8" width="${f(slot - 8)}" height="${f(H - 16)}" rx="24" fill="transparent"/>` + thing(it, 10 + slot * i + (slot - B) / 2, H - 30 - B, B)); });
    }
    const seen = new Set();
    const visit = (st, i) => { seen.add(i); hl(st, q(st, `.mt-it[data-i="${i}"]`)); };
    const steps = pg.items.map((it, i) => ({ fx: st => visit(st, i), say: tx.each[i] }));
    steps.push({ fx: st => hl(st, pg.pick != null ? q(st, `.mt-it[data-i="${pg.pick}"]`) : null), say: tx.end, line: pg.eq ? eq(...pg.eq) : null, end: true });
    return {
      html: A.svg(W, H, html, tx.say), steps,
      // Tapping a thing says its line; the button then carries on with the things not heard yet.
      tap(el, ctl) {
        if (!el) return true;
        const i = Number(el.dataset.i);
        visit(ctl.stage, i); ctl.say(tx.each[i]);
        let k = ctl.i; while (k < n && seen.has(k)) k++;
        if (k > ctl.i) ctl.i = k;
        return true;
      }
    };
  };

  // sort: tap a thing and it goes to its own box.
  M.sort = (pg, tx) => {
    // Two rows of three big things over two boxes; a thing gets a little smaller as it goes into its box.
    const w = 520, size = 110, gx = 30, gy = 16, x0 = (w - (3 * size + 2 * gx)) / 2, k2 = 0.62;
    const BX = [10, 266], BW = 244, BH = 132, BY = 24 + 2 * size + gy + 50;
    let html = '';
    pg.bins.forEach((b, k) => {
      html += A.box(BX[k], BY, BW, BH, k ? 'blue' : 'orange');
      html += `<g class="mt-label">${`<circle cx="${BX[k] + 36}" cy="${BY - 2}" r="30" fill="#fff" stroke="${A.TEAL}" stroke-width="3"/>` + thing([b[0], Object.assign({}, b[1], { s: Math.min(1, (b[1] || {}).s || 1) })], BX[k] + 14, BY - 24, 44)}</g>`;
    });
    const count = [0, 0], home = [];
    pg.items.forEach((it, i) => { const x = x0 + (i % 3) * (size + gx), y = 24 + Math.floor(i / 3) * (size + gy); home.push([x, y]); html += A.it(i, `<rect x="${f(x - 6)}" y="${y - 6}" width="${size + 12}" height="${size + 12}" rx="16" fill="transparent"/>` + thing(it, x, y, size), 'todo mt-move'); });
    const steps = pg.items.map(() => ({
      fx: (st, el) => {
        const x = el && el.classList.contains('todo') ? el : q(st, '.mt-it.todo');
        if (!x) return;
        const i = Number(x.dataset.i), b = pg.items[i][2], k = count[b]++;
        x.classList.remove('todo');
        const bx = BX[b] + 16 + k * (size * k2 + 6), by = BY + (BH - size * k2) / 2 + 6;
        x.style.transform = `translate(${f(bx - k2 * home[i][0])}px, ${f(by - k2 * home[i][1])}px) scale(${k2})`;
        return { say: tx.bins[b] };                                // what Brainy says depends on the box it went to
      }
    }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(w, BY + BH + 16, html, tx.say), steps, accept: todoOnly };
  };

  // pattern: a row that repeats; the last place(s) hide behind a question mark.
  M.pattern = (pg, tx) => {
    const n = pg.n, size = Math.min(96, (W - 40 - (n - 1) * 12) / n), x0 = (W - (n * size + (n - 1) * 12)) / 2, y = 50;
    let html = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (size + 12), it = pg.unit[i % pg.unit.length];
      if (i < n - pg.hide) html += thing(it, x, y, size);
      else html += `<g class="mt-it mt-q" data-i="${i}"><rect x="${f(x)}" y="${y}" width="${f(size)}" height="${f(size)}" rx="18" fill="#fff" stroke="${A.TEAL}" stroke-width="4" stroke-dasharray="10 8"/>${A.num(x + size / 2, y + size / 2 + 2, '?', size * 0.6, A.TEAL)}</g>` + hidden(thing(it, x, y, size), 'mt-ans', ` data-i="${i}"`);
    }
    const steps = range(pg.hide).map(k => ({ fx: st => { const i = n - pg.hide + k; const c = q(st, `.mt-q[data-i="${i}"]`); if (c) c.classList.add('mt-hidden'); show(q(st, `.mt-ans[data-i="${i}"]`)); }, say: tx.next[k] }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(W, 200, html, tx.say), steps };
  };

  // pairs: one for each. A line joins each thing of the top row to one of the bottom row; what is left over shows which
  // row has more (no counting).
  M.pairs = (pg, tx) => {
    const cols = Math.max(pg.nTop, pg.nBot), size = 96, slot = Math.min(150, (W - 40) / cols), w = fit(cols * slot + 50), x0 = (w - cols * slot) / 2;
    const X = i => x0 + i * slot + (slot - size) / 2, pairs = Math.min(pg.nTop, pg.nBot);
    let html = '';
    for (let i = 0; i < pairs; i++) html += hidden(`<path d="M${f(X(i) + size / 2)} ${40 + size - 6} V${226}" stroke="${A.C.orange}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 13"/>`, 'mt-link', ` data-i="${i}"`);
    for (let i = 0; i < pg.nTop; i++) html += `<g class="mt-top" data-i="${i}">${thing(pg.top, X(i), 40, size)}</g>`;
    for (let i = 0; i < pg.nBot; i++) html += `<g class="mt-bot" data-i="${i}">${thing(pg.bot, X(i), 220, size)}</g>`;
    const steps = range(pairs).map(i => ({ fx: st => show(q(st, `.mt-link[data-i="${i}"]`)) }));
    withEnd(steps, tx.end, null, st => { if (pg.nTop !== pg.nBot) hl(st, q(st, `.${pg.nTop > pg.nBot ? 'mt-top' : 'mt-bot'}[data-i="${cols - 1}"]`)); });
    return { html: A.svg(w, 340, html, tx.say), steps };
  };

  // ---------- Level 2 ----------
  // count: n things, each tapped once (in any order) and given the next number; the last number says how many.
  // A fixed jumble for "start anywhere" (no randomness, so a page always looks the same; the things never overlap).
  const JUMBLE = { 3: [[0.05, 0.1], [0.5, 0.95], [0.93, 0.2]], 4: [[0.02, 0.15], [0.34, 0.95], [0.63, 0.05], [0.97, 0.8]] };
  M.count = (pg, tx) => {
    const n = pg.n, size = SIZE(n);
    let pos, H, w;
    if (pg.lay === 'scatter') { w = 520; H = 340; pos = JUMBLE[n].map(([px, py]) => [30 + px * (w - 60 - size), 20 + py * (H - 40 - size)]); }
    else if (pg.lay === 'ring') { w = 420; H = 380; pos = A.ring(n, size, w / 2, 190, 128); }
    else { w = rowsW(n, size); H = Math.ceil(n / 5) * (size + GAP) + 44; pos = rows5(n, size, GAP, w, 30); }
    const steps = range(n).map(i => countStep(i + 1));
    withEnd(steps, tx.end, big(n));
    return { html: A.svg(w, H, countable(pg.o, pos, size), tx.say), steps, accept: todoOnly };
  };

  // frame: counters put one by one into a five frame, a ten frame or two ten frames (a teen number: the first ten is
  // already there, the child counts on).
  function frames(size, n, c, x0, y0, cell) {
    const fs = size === 20 ? [A.frame(x0, y0, cell, 2), A.frame(x0 + cell * 5 + 40, y0, cell, 2)] : [A.frame(x0, y0, cell, size === 5 ? 1 : 2)];
    const cells = [].concat(...fs.map(x => x.cells));
    return { html: fs.map(x => x.html).join(''), cells, counters: (from, to, col, cls) => cells.slice(from, to).map(([cx, cy], i) => hidden(A.counterAt(cx, cy, cell * 0.36, col), cls || 'mt-ctr', ` data-k="${from + i}"`)).join('') };
  }
  M.frame = (pg, tx) => {
    const size = pg.size, cell = size === 20 ? 62 : size === 5 ? 120 : 110;
    const w = size === 20 ? cell * 10 + 40 : cell * 5, vw = fit(w + 40), x0 = (vw - w) / 2, F = frames(size, pg.n, pg.c, x0, 30, cell);
    const H = 60 + cell * (size === 5 ? 1 : 2);
    const teen = size === 20;
    const steps = [];
    const put = k => st => show(q(st, `.mt-ctr[data-k="${k}"]`));
    if (teen) {
      steps.push({ fx: st => range(10).forEach(k => put(k)(st)), say: N(10), line: big(10) });
      for (let k = 10; k < pg.n; k++) steps.push({ fx: put(k), say: N(k + 1), line: big(k + 1) });
    } else for (let k = 0; k < pg.n; k++) steps.push({ fx: put(k), say: N(k + 1), line: big(k + 1) });
    withEnd(steps, tx.end, big(pg.n));
    return { html: A.svg(vw, H, F.html + F.counters(0, pg.n, pg.c), tx.say), steps, cls: teen ? 'mt-wide' : '' };
  };

  // faces: dot patterns to know at a glance. Tap one and Brainy says how many.
  M.faces = (pg, tx) => {
    const n = pg.faces.length, size = Math.min(120, (W - 40 - (n - 1) * 16) / n), x0 = (W - (n * size + (n - 1) * 16)) / 2;
    const html = pg.faces.map((v, i) => A.it(i, A.dice(v, x0 + i * (size + 16), 30, size) + hidden(A.num(x0 + i * (size + 16) + size / 2, 30 + size + 34, v, 44), 'mt-cap'))).join('');
    const seen = new Set();
    const visit = (st, i) => { seen.add(i); const el = q(st, `.mt-it[data-i="${i}"]`); hl(st, el); show(q(el, '.mt-cap')); };
    const steps = pg.faces.map((v, i) => ({ fx: st => visit(st, i), say: N(v) }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(W, 30 + size + 70, html, tx.say), steps,
      tap(el, ctl) { if (!el) return true; const i = Number(el.dataset.i); visit(ctl.stage, i); ctl.say(N(pg.faces[i])); let k = ctl.i; while (k < n && seen.has(k)) k++; if (k > ctl.i) ctl.i = k; return true; } };
  };

  // stairs: towers of 1, 2, 3 … blocks; each tower is one more than the one before.
  M.stairs = (pg, tx) => {
    const to = pg.to, b = to > 3 ? 54 : 70, gap = 30, w = fit(to * b + (to - 1) * gap + 110), x0 = (w - (to * b + (to - 1) * gap)) / 2, base = 40 + to * b, cols = ['red', 'orange', 'yellow', 'green', 'blue'];
    let html = `<path d="M${f(x0 - 30)} ${base + 3} H${f(x0 + to * b + (to - 1) * gap + 30)}" stroke="${A.TEAL}" stroke-width="5" stroke-linecap="round"/>`;
    for (let k = 1; k <= to; k++) {
      const x = x0 + (k - 1) * (b + gap);
      html += hidden(range(k).map(j => A.obj('block', x, base - (j + 1) * b, b, { c: cols[(k - 1) % 5] })).join('') + A.num(x + b / 2, base + 36, k, 40), 'mt-tower', ` data-k="${k}"`);
    }
    const steps = range(to).map(i => ({ fx: st => show(q(st, `.mt-tower[data-k="${i + 1}"]`)), say: N(i + 1) }));
    withEnd(steps, tx.end);
    return { html: A.svg(w, base + 70, html, tx.say), steps };
  };

  // sub: a things, b of them taken away one by one (down: the number left is said each time, down to zero).
  M.sub = (pg, tx) => {
    const a = pg.a, b = pg.b, size = SIZE(a), rows = Math.ceil(a / 5), w = rowsW(a, size), pos = rows5(a, size, GAP, w, 30);
    const html = pos.map(([x, y], i) => `<g class="mt-sub" data-i="${i}">${A.obj(pg.o[0], x, y, size, pg.o[1])}${hidden(`<path d="M${f(x + 10)} ${f(y + 10)} L${f(x + size - 10)} ${f(y + size - 10)} M${f(x + size - 10)} ${f(y + 10)} L${f(x + 10)} ${f(y + size - 10)}" stroke="${A.C.red}" stroke-width="9" stroke-linecap="round"/>`, 'mt-x')}</g>`).join('');
    // The last ones go first, so what is left stays together at the start of the row.
    const steps = range(b).map(k => ({ fx: st => { const el = q(st, `.mt-sub[data-i="${a - 1 - k}"]`); el.classList.add('gone'); show(q(el, '.mt-x')); }, say: pg.down ? N(a - 1 - k) : null, line: pg.down ? big(a - 1 - k) : null }));
    withEnd(steps, tx.end, pg.down ? big(a - b) : eq(a, '−', b, '=', a - b));
    return { html: A.svg(w, rows * (size + GAP) + 44, html, tx.say), line: pg.down ? big(a) : '', steps };
  };

  // line: a number line (or the start of the number track) with a jumper who hops along it.
  M.line = (pg, tx) => {
    const step = pg.step || 1, n = Math.round((pg.to - pg.from) / step), every = pg.every || 1;
    const long = n > 12, x0 = long ? 24 : 44, x1 = W - x0;            // a long line (0 to 20) goes nearly edge to edge
    const size = Math.max(17, Math.min(34, ((x1 - x0) / n) * every * 0.72)), y = 130, cls = long ? 'mt-wide' : '';
    const L = A.line(pg.from, pg.to, step, x0, x1, y, { size, every });
    let html = L.html, at = pg.at != null ? pg.at : pg.from;
    const steps = [];
    if (pg.marks) {
      pg.marks.forEach(v => { html += hidden(`<circle cx="${f(L.x(v))}" cy="${y}" r="15" fill="${A.SUN}" stroke="${A.INK}" stroke-width="3.5"/>`, 'mt-mark', ` data-v="${v}"`); });
      pg.marks.forEach(v => steps.push({ fx: st => { show(q(st, `.mt-mark[data-v="${v}"]`)); const tk = q(st, `.mt-tick[data-v="${v}"]`); if (tk) tk.classList.add('on'); }, say: N(v) }));
      withEnd(steps, tx.end);
      return { html: A.svg(W, 200, html, tx.say), steps, cls };
    }
    for (let k = 0; k < pg.hops; k++) html += hidden(A.hop(L.x(at + k * pg.by), L.x(at + (k + 1) * pg.by), y), 'mt-hopg', ` data-k="${k}"`);
    html += `<g class="mt-move mt-jumper">${A.jumper(L.x(at), y)}</g>`;
    for (let k = 0; k < pg.hops; k++) {
      const v = at + (k + 1) * pg.by;
      steps.push({ fx: st => { show(q(st, `.mt-hopg[data-k="${k}"]`)); move(q(st, '.mt-jumper'), L.x(v) - L.x(at), 0); qa(st, '.mt-tick.on').forEach(x => x.classList.remove('on')); const tk = q(st, `.mt-tick[data-v="${v}"]`); if (tk) tk.classList.add('on'); }, say: N(v), line: pg.eq ? null : big(v) });
    }
    const end = at + pg.hops * pg.by;
    withEnd(steps, tx.end, pg.eq === 'add' ? eq(at, '+', pg.hops, '=', end) : pg.eq === 'sub' ? eq(at, '−', pg.hops, '=', end) : big(end));
    return { html: A.svg(W, 200, html, tx.say), line: pg.eq ? '' : big(at), steps, cls };
  };

  // change: one more comes, or one goes away.
  M.change = (pg, tx) => {
    const n = pg.n, more = pg.d > 0, total = more ? n + 1 : n, size = SIZE(total), w = rowsW(total, size), pos = rows5(total, size, GAP, w, 30), rows = Math.ceil(total / 5);
    const html = pos.map(([x, y], i) => {
      const o = A.obj(pg.o[0], x, y, size, pg.o[1]);
      if (more && i === total - 1) return hidden(o, 'mt-new');
      return `<g class="mt-fade${!more && i === total - 1 ? ' mt-last' : ''}">${o}</g>`;
    }).join('');
    const steps = withEnd([], tx.end, big(n + pg.d), st => { if (more) { show(q(st, '.mt-new')); hl(st, q(st, '.mt-new')); } else q(st, '.mt-last').classList.add('gone'); });
    return { html: A.svg(w, rows * (size + GAP) + 44, html, tx.say), line: big(n), steps };
  };

  // ---------- Level 3 ----------
  // A number card.
  const card = (x, y, w, h, v, cls, attrs) => `<g class="${cls || 'mt-card'}"${attrs || ''}><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="16" fill="#fff" stroke="${A.TEAL}" stroke-width="4"/>${A.num(x + w / 2, y + h / 2 + 2, v, h * 0.52)}</g>`;
  // seq: a row of numbers with one hiding.
  M.seq = (pg, tx) => {
    const n = pg.nums.length, w = 112, gap = 16, x0 = (W - (n * w + (n - 1) * gap)) / 2;
    const html = pg.nums.map((v, i) => (i === pg.gap ? card(x0 + i * (w + gap), 40, w, 120, '?', 'mt-card mt-q') + hidden(card(x0 + i * (w + gap), 40, w, 120, v, 'mt-card on'), 'mt-ans') : card(x0 + i * (w + gap), 40, w, 120, v))).join('');
    const steps = withEnd([{ fx: st => { q(st, '.mt-q').classList.add('mt-hidden'); show(q(st, '.mt-ans')); }, say: N(pg.nums[pg.gap]) }], tx.end, big(pg.nums[pg.gap]));
    return { html: A.svg(W, 200, html, tx.say), steps };
  };

  // Tens rods and single cubes for a number, drawn from (x, y) down; returns { html, w }.
  function tensOnes(v, x, y, u, cls) {
    const tens = Math.floor(v / 10), ones = v % 10;
    let h = '';
    for (let k = 0; k < tens; k++) h += `<g class="${cls || ''} mt-rod" data-k="${k}">${A.rod(x + k * (u + 8), y, u)}</g>`;
    const ox = x + tens * (u + 8) + (tens ? 10 : 0);
    for (let k = 0; k < ones; k++) h += `<g class="${cls || ''} mt-one" data-k="${k}">${A.unit(ox + Math.floor(k / 5) * (u + 6), y + u * 10 - (k % 5 + 1) * (u + 4) + 4, u)}</g>`;
    return { html: h, w: tens * (u + 8) + (tens ? 10 : 0) + (ones ? Math.ceil(ones / 5) * (u + 6) : 0) };
  }
  // compare: two amounts side by side. Counters matched one to one (Level 3), with the extra ones marked for a
  // difference (Level 4), or tens and ones with the sign between them (Level 5).
  M.compare = (pg, tx) => {
    const a = pg.a, b = pg.b;
    if (pg.blocks) {
      const u = 20, A1 = tensOnes(a, 0, 0, u), B1 = tensOnes(b, 0, 0, u), w = fit(2 * Math.max(A1.w, B1.w) + 220), ca = w / 4, cb = 3 * w / 4;   // room for the sign between them
      const xa = ca - A1.w / 2, xb = cb - B1.w / 2, sym = a > b ? '>' : a < b ? '<' : '=';
      const html = `<g transform="translate(${f(xa)} 30)">${A1.html}</g><g transform="translate(${f(xb)} 30)">${B1.html}</g>${A.num(ca, 280, a, 54)}${A.num(cb, 280, b, 54)}`
        + hidden(`<circle cx="${f(w / 2)}" cy="150" r="46" fill="#fff" stroke="${A.TEAL}" stroke-width="4"/>${A.num(w / 2, 152, SIGN[sym], 64)}`, 'mt-sym');
      const steps = withEnd([], tx.end, eq(a, sym, b), st => show(q(st, '.mt-sym')));
      return { html: A.svg(w, 320, html, tx.say), steps };
    }
    const m = Math.max(a, b), r = m > 10 ? 14 : 24, sp = m > 10 ? 31 : 56, x0 = 70, lo = Math.min(a, b), w = m > 10 ? W : fit(x0 + m * sp + 14);
    const row = (n, y, c, cls) => range(n).map(i => `<g class="${cls}${i >= lo ? ' mt-extra' : ''}" data-i="${i}">${A.counterAt(x0 + i * sp + r, y, r, c)}</g>`).join('');
    let html = '';
    for (let i = 0; i < lo; i++) html += hidden(`<path d="M${f(x0 + i * sp + r)} ${70 + r + 4} V${190 - r - 4}" stroke="${A.TEAL}" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 7"/>`, 'mt-link');
    html += row(a, 70, 'red', 'mt-ra') + row(b, 190, 'blue', 'mt-rb') + A.num(34, 72, a, 40, A.C.red) + A.num(34, 192, b, 40, A.C.blue);
    if (a !== b) { const ex = Math.abs(a - b), y = a > b ? 70 : 190; html += hidden(`<rect x="${f(x0 + lo * sp - 5)}" y="${y - r - 9}" width="${f(ex * sp - (sp - 2 * r) + 10)}" height="${2 * r + 18}" rx="${r + 9}" fill="none" stroke="${A.C.orange}" stroke-width="5" stroke-dasharray="9 7"/>`, 'mt-diff'); }
    const steps = withEnd([{ fx: st => qa(st, '.mt-link').forEach(show) }], tx.end, pg.diff ? eq(a, '−', b, '=', a - b) : null, st => show(q(st, '.mt-diff')));
    return { html: A.svg(w, 260, html, tx.say), steps, cls: m > 10 ? 'mt-wide' : '' };
  };

  // order: number cards moved into order, one at a time.
  M.order = (pg, tx) => {
    const nums = pg.nums, n = nums.length, w = 130, gap = 40, vw = fit(n * w + (n - 1) * gap + 40), x0 = (vw - (n * w + (n - 1) * gap)) / 2, X = i => x0 + i * (w + gap);
    const sorted = nums.slice().sort((p, r) => (pg.desc ? r - p : p - r));
    let html = range(n).map(i => `<rect x="${f(X(i))}" y="210" width="${w}" height="120" rx="16" fill="${A.SOFT}" stroke="${A.CYAN}" stroke-width="4" stroke-dasharray="10 8"/>`).join('');
    html += nums.map((v, i) => card(X(i), 40, w, 120, v, 'mt-card mt-move', ` data-v="${v}"`)).join('');
    const steps = sorted.map((v, k) => ({ fx: st => { const el = q(st, `.mt-card[data-v="${v}"]`); el.classList.add('on'); move(el, X(k) - X(nums.indexOf(v)), 170); }, say: N(v) }));
    withEnd(steps, tx.end);
    return { html: A.svg(vw, 360, html, tx.say), steps };
  };

  // ---------- Level 4 ----------
  // Places for up to 10 small things inside a circle at (cx, cy).
  const inCircle = (n, cx, cy, s) => { if (!n) return []; const per = n > 6 ? 4 : n > 4 ? 3 : n > 2 ? 2 : n, rows = Math.ceil(n / per), g = 4; return range(n).map(i => { const r = Math.floor(i / per), inRow = Math.min(per, n - r * per), k = i % per; return [cx - (inRow * s + (inRow - 1) * g) / 2 + k * (s + g), cy - (rows * s + (rows - 1) * g) / 2 + r * (s + g)]; }); };
  const PW = { whole: [350, 108], a: [166, 338], b: [534, 338], r: 96, H: 446 };
  const pwFrame = () => `<path d="M${PW.whole[0]} ${PW.whole[1]} L${PW.a[0]} ${PW.a[1]} M${PW.whole[0]} ${PW.whole[1]} L${PW.b[0]} ${PW.b[1]}" stroke="${A.TEAL}" stroke-width="6" stroke-linecap="round"/>`
    + [PW.whole, PW.a, PW.b].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${PW.r}" fill="#fff" stroke="${A.TEAL}" stroke-width="5"/>`).join('');
  // pw: the part-whole model. The whole splits into two parts (hide: one part is the missing number).
  M.pw = (pg, tx) => {
    const { whole, a, b } = pg, s = whole > 8 ? 32 : whole > 6 ? 36 : whole > 4 ? 45 : 54, o = pg.o || ['counter', { c: 'red' }];   // as big as fit in a circle
    const from = inCircle(whole, PW.whole[0], PW.whole[1], s), toA = inCircle(a, PW.a[0], PW.a[1], s), toB = inCircle(b, PW.b[0], PW.b[1], s);
    let html = pwFrame();
    from.forEach(([x, y], i) => { html += `<g class="mt-move mt-bit${i >= a ? ' mt-b' : ''}" data-i="${i}">${A.obj(o[0], x, y, s, Object.assign({}, o[1], pg.o ? {} : { c: i < a ? 'red' : 'yellow' }))}</g>`; });
    // The whole's number stands beside it while its things are there, and inside it once they have moved to the parts.
    html += `<g class="mt-fade mt-nw">${A.num(PW.whole[0] + PW.r + 34, PW.whole[1] - 40, whole, 50)}</g>` + hidden(A.num(PW.whole[0], PW.whole[1] + 3, whole, 84), 'mt-nin')
      + hidden(A.num(PW.a[0] - PW.r - 30, PW.a[1] - 50, a, 50), 'mt-na') + hidden(A.num(PW.b[0] + PW.r + 30, PW.b[1] - 50, b, 50), 'mt-nb')
      + (pg.hide ? `<g class="mt-fade mt-qb">${A.num(PW.b[0], PW.b[1] + 2, '?', 80, A.C.orange)}</g>` : '');
    const split = (st, part) => qa(st, '.mt-bit').forEach(el => { const i = Number(el.dataset.i), inA = i < a; if (part === 'a' && !inA) return; if (part === 'b' && inA) return; const t = inA ? toA[i] : toB[i - a]; move(el, t[0] - from[i][0], t[1] - from[i][1]); });
    const inside = st => { q(st, '.mt-nw').classList.add('mt-hidden'); show(q(st, '.mt-nin')); };
    const steps = [];
    if (pg.hide) {
      steps.push({ fx: st => { split(st, 'a'); show(q(st, '.mt-na')); } });           // the missing part comes with the next tap
      steps.push({ fx: st => { q(st, '.mt-qb').classList.add('mt-hidden'); split(st, 'b'); show(q(st, '.mt-nb')); inside(st); }, say: tx.end, end: true });
    } else withEnd(steps, tx.end, null, st => { split(st); show(q(st, '.mt-na')); show(q(st, '.mt-nb')); inside(st); });
    return { html: A.svg(W, PW.H, html, tx.say), steps };
  };

  // add: two groups counted altogether.
  M.add = (pg, tx) => {
    const { a, b } = pg, size = Math.max(a, b) > 4 ? 78 : 88, HW = 315, per = 3;
    const place = (n, x0) => A.grid(n, per, size, 12, HW, x0, 44 + (Math.ceil(Math.max(a, b, 1) / per) - Math.ceil(Math.max(n, 1) / per)) * (size + 12) / 2);
    const rows = Math.ceil(Math.max(a, b, 1) / per), H = rows * (size + 12) + 76;
    const html = A.hoop(20, 20, HW, H - 40, 'orange') + A.hoop(365, 20, HW, H - 40, 'blue') + countable(pg.o, place(a, 20), size, 0) + countable(pg.o, place(b, 365), size, a);
    const steps = range(a + b).map(i => countStep(i + 1));
    withEnd(steps, tx.end, eq(a, '+', b, '=', a + b));
    return { html: A.svg(W, H, html, tx.say), steps, accept: todoOnly };
  };

  // swap: the same sum the other way round (the two groups change places).
  M.swap = (pg, tx) => {
    const { a, b } = pg, r = 30, sp = 74, w = fit((a + b) * sp + 40), x0 = (w - (a + b) * sp) / 2 + sp / 2 - r;
    const grp = (n, from, c, cls) => `<g class="mt-move ${cls}">${range(n).map(i => A.counterAt(x0 + (from + i) * sp + r, 110, r, c)).join('')}${A.num(x0 + (from + (n - 1) / 2) * sp + r, 190, n, 46, A.col(c === 'yellow' ? A.C.orange : c))}</g>`;
    const html = grp(a, 0, 'red', 'mt-ga') + grp(b, a, 'blue', 'mt-gb');
    const steps = [
      { say: tx.facts[0], line: eq(a, '+', b, '=', a + b) },
      { fx: st => { move(q(st, '.mt-ga'), b * sp, 0); move(q(st, '.mt-gb'), -a * sp, 0); }, say: tx.facts[1], line: eq(b, '+', a, '=', a + b) },
      { say: tx.end, line: eq(a, '+', b, '=', b, '+', a), end: true }
    ];
    return { html: A.svg(w, 240, html, tx.say), steps };
  };

  // bond: how many more to fill the ten frame.
  M.bond = (pg, tx) => {
    const a = pg.a, cell = 110, w = fit(cell * 5 + 40), F = frames(10, 10, 'red', (w - cell * 5) / 2, 30, cell);
    const html = F.html + F.cells.slice(0, a).map(([cx, cy]) => A.counterAt(cx, cy, cell * 0.36, 'red')).join('') + F.counters(a, 10, 'yellow');
    const steps = range(10 - a).map(k => ({ fx: st => show(q(st, `.mt-ctr[data-k="${a + k}"]`)), say: N(k + 1), line: big(k + 1) }));
    withEnd(steps, tx.end, eq(a, '+', 10 - a, '=', 10));
    return { html: A.svg(w, 280, html, tx.say), steps };
  };

  // family: one part-whole model, four facts.
  M.family = (pg, tx) => {
    const { a, b } = pg, c = a + b;
    const html = pwFrame() + A.num(PW.whole[0], PW.whole[1] + 3, c, 84) + A.num(PW.a[0], PW.a[1] + 3, a, 84, A.C.red) + A.num(PW.b[0], PW.b[1] + 3, b, 84, A.C.blue);
    const lines = [eq(a, '+', b, '=', c), eq(b, '+', a, '=', c), eq(c, '−', a, '=', b), eq(c, '−', b, '=', a)];
    const steps = tx.facts.map((s, k) => ({ say: s, line: lines[k] }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(W, PW.H, html, tx.say), steps };
  };

  // ---------- Level 5 ----------
  // tens2: two ten frames; adding or taking away through ten.
  M.tens2 = (pg, tx) => {
    const { a, b } = pg, cell = 62, F = frames(20, 20, 'red', (W - (cell * 10 + 40)) / 2, 30, cell), r = cell * 0.36;
    const steps = [];
    let html = F.html;
    if (pg.op === '+') {
      html += F.cells.slice(0, a).map(([cx, cy]) => A.counterAt(cx, cy, r, 'red')).join('') + F.counters(a, a + b, 'blue');
      const first = a < 10 && a + b > 10 ? 10 - a : b;
      const put = (from, to) => st => range(to - from).forEach(k => show(q(st, `.mt-ctr[data-k="${from + k}"]`)));
      if (first < b) { steps.push({ fx: put(a, a + first), say: tx.mid, line: eq(a, '+', first, '=', 10) }); steps.push({ fx: put(a + first, a + b), say: tx.end, line: eq(a, '+', b, '=', a + b), end: true }); }
      else steps.push({ fx: put(a, a + b), say: tx.end, line: eq(a, '+', b, '=', a + b), end: true });
    } else {
      html += F.cells.slice(0, a).map(([cx, cy], k) => `<g class="mt-fade mt-ctr" data-k="${k}">${A.counterAt(cx, cy, r, 'red')}</g>`).join('');
      const first = a > 10 && b > a - 10 ? a - 10 : b;
      const take = (from, to) => st => range(to - from).forEach(k => q(st, `.mt-ctr[data-k="${a - 1 - from - k}"]`).classList.add('gone'));
      if (first < b) { steps.push({ fx: take(0, first), say: tx.mid, line: eq(a, '−', first, '=', a - first) }); steps.push({ fx: take(first, b), say: tx.end, line: eq(a, '−', b, '=', a - b), end: true }); }
      else steps.push({ fx: take(0, b), say: tx.end, line: eq(a, '−', b, '=', a - b), end: true });
    }
    return { html: A.svg(W, 190, html, tx.say), line: eq(a, pg.op === '+' ? '+' : '−', b), steps, cls: 'mt-wide' };
  };

  // blocks: ten sticks and single cubes.
  M.blocks = (pg, tx) => {
    const { tens, ones } = pg, v = tens * 10 + ones;
    if (pg.join) {                                              // ten single cubes counted, then joined into one ten
      const u = 50, gap = 14, x0 = (W - (10 * u + 9 * gap)) / 2;
      const html = range(10).map(i => A.it(i, A.unit(x0 + i * (u + gap), 70, u, 'teal') + badge(x0 + i * (u + gap) + u / 2, 40), 'todo mt-move')).join('');
      const steps = range(10).map(i => countStep(i + 1));
      withEnd(steps, tx.end, big(10), st => qa(st, '.mt-it').forEach(el => { const i = Number(el.dataset.i); move(el, (4.5 - i) * gap, 0); q(el, '.mt-badge').classList.add('mt-hidden'); }));
      return { html: A.svg(W, 170, html, tx.say), steps, accept: todoOnly };
    }
    const u = 22, B = tensOnes(v, 0, 0, u, 'mt-fade mt-hidden'), w = fit(B.w + 60), x = (w - B.w) / 2;
    const html = `<g transform="translate(${f(x)} 24)">${B.html}</g>`;
    const steps = [];
    if (tx.tens) {                                              // a tens-and-ones number: the tens, then the ones
      const digits = dim => `<span class="mt-eq"><b class="mt-tens">${tens}</b><b class="${dim ? 'mt-dim' : 'mt-ones'}">${dim ? 0 : ones}</b></span>`;
      steps.push({ fx: st => qa(st, '.mt-rod').forEach(show), say: tx.tens, line: digits(true) });
      steps.push({ fx: st => qa(st, '.mt-one').forEach(show), say: tx.ones, line: digits(false) });
      steps.push({ say: tx.end, line: digits(false), end: true });
    } else {                                                    // whole tens: count the sticks in tens
      for (let k = 0; k < tens; k++) steps.push({ fx: st => show(q(st, `.mt-rod[data-k="${k}"]`)), say: N((k + 1) * 10), line: big((k + 1) * 10) });
      withEnd(steps, tx.end, pg.eq === 'times' ? eq(tens, '×', 10, '=', v) : big(v));
    }
    return { html: A.svg(w, 270, html, tx.say), steps };
  };

  // square: the hundred square (its own, narrower picture so the numbers stay readable on a phone).
  M.square = (pg, tx) => {
    const c = 44, S = c * 10, pad = 6, cellOf = v => [pad + ((v - 1) % 10) * c, pad + Math.floor((v - 1) / 10) * c];
    let html = `<rect x="${pad}" y="${pad}" width="${S}" height="${S}" rx="6" fill="#fff" stroke="${A.TEAL}" stroke-width="4"/>`;
    for (let v = 1; v <= 100; v++) { const [x, y] = cellOf(v); html += `<g class="mt-cell" data-v="${v}"><rect x="${x}" y="${y}" width="${c}" height="${c}" fill="transparent" stroke="${A.CYAN}" stroke-width="1.5"/>${A.num(x + c / 2, y + c / 2 + 1, v, v === 100 ? 17 : 20, A.INK)}</g>`; }
    const mark = (st, v, cls) => { const el = q(st, `.mt-cell[data-v="${v}"]`); if (el) el.classList.add(cls); };
    const clear = st => qa(st, '.mt-cell').forEach(el => el.classList.remove('a', 'b'));
    const steps = [];
    let line = '', init = null;
    if (pg.rows) {
      steps.push({ fx: st => { clear(st); range(10).forEach(k => mark(st, 31 + k, 'a')); }, say: tx.facts[0] });
      steps.push({ fx: st => { clear(st); range(10).forEach(k => mark(st, 4 + k * 10, 'b')); }, say: tx.facts[1] });
      steps.push({ fx: clear, say: tx.end, end: true });
    } else {
      const to = pg.at + pg.d;
      init = st => mark(st, pg.at, 'a');
      line = big(pg.at);
      withEnd(steps, tx.end, eq(pg.at, pg.d > 0 ? '+' : '−', Math.abs(pg.d), '=', to), st => mark(st, to, 'b'));
    }
    return { html: A.svg(S + pad * 2, S + pad * 2, html, tx.say), line, steps, init, cls: 'mt-square' };
  };

  // double: a row and the same again.
  M.double = (pg, tx) => {
    const n = pg.n, size = n > 5 ? 78 : 96, w = fit(n * size + (n - 1) * 14 + 40), pos1 = A.grid(n, 7, size, 14, w, 0, 30), pos2 = A.grid(n, 7, size, 14, w, 0, 30 + size + 40);
    const html = pos1.map(([x, y]) => A.obj(pg.o[0], x, y, size, pg.o[1])).join('') + hidden(pos2.map(([x, y]) => A.obj(pg.o[0], x, y, size, pg.o[1])).join(''), 'mt-twin');
    const steps = withEnd([], tx.end, pg.eq === 'times' ? eq(2, '×', n, '=', 2 * n) : eq(n, '+', n, '=', 2 * n), st => show(q(st, '.mt-twin')));
    return { html: A.svg(w, 2 * size + 100, html, tx.say), line: big(n), steps };
  };

  // Sharing: `total` things in a row at the top are dealt out, one to each of g places in turn. Returns the picture and
  // deal(st, round): the fx that deals one round. The picture is as narrow (w) as the row of things and the places
  // allow, so everything is drawn as big as it can be on a phone.
  function dealer(total, g, o, kind) {
    const s = total > 10 ? 48 : 56, each = total / g, per = each > 4 ? 3 : each > 2 ? 2 : each, rows = Math.ceil(each / per);
    const w = Math.min(W, Math.max(fit(total * (s + 10) + 30), g * (per * s + (per - 1) * 8 + 44) + (g - 1) * 16 + 20));
    const gap = Math.min(10, (w - 40 - total * s) / Math.max(1, total - 1)), x0 = (w - (total * s + (total - 1) * gap)) / 2;
    const PWd = Math.min(300, (w - 20 - (g - 1) * 16) / g), px0 = (w - (g * PWd + (g - 1) * 16)) / 2, py = 120, PH = Math.max(150, rows * (s + 8) + 50);
    let html = '';
    for (let k = 0; k < g; k++) html += `<g class="mt-place" data-k="${k}">${kind === 'hoop' ? A.hoop(px0 + k * (PWd + 16), py, PWd, PH, 'orange') : A.plate(px0 + k * (PWd + 16) + PWd / 2, py + PH / 2, PWd / 2 - 2, PH / 2)}</g>`;
    const home = range(total).map(i => [x0 + i * (s + gap), 30]);
    home.forEach(([x, y], i) => { html += `<g class="mt-move mt-bit" data-i="${i}">${A.obj(o[0], x, y, s, o[1])}</g>`; });
    const target = (k, j) => { const r = Math.floor(j / per), inRow = Math.min(per, each - r * per), c = j % per; return [px0 + k * (PWd + 16) + PWd / 2 - (inRow * s + (inRow - 1) * 8) / 2 + c * (s + 8), py + PH / 2 - (rows * s + (rows - 1) * 8) / 2 + r * (s + 8)]; };
    const deal = round => st => range(g).forEach(k => { const i = round * g + k, t = target(k, round); move(q(st, `.mt-bit[data-i="${i}"]`), t[0] - home[i][0], t[1] - home[i][1]); });
    return { html, H: py + PH + 24, each, deal, w };
  }
  // half: a group shared into two equal groups.
  M.half = (pg, tx) => {
    const D = dealer(pg.n, 2, pg.o, 'hoop');
    const steps = range(D.each).map(r => ({ fx: D.deal(r), say: N(r + 1) }));
    withEnd(steps, tx.end, big(D.each));
    return { html: A.svg(D.w, D.H, D.html, tx.say), line: big(pg.n), steps };
  };

  // evens: things put in pairs. Every one has a partner (even), or one is left over (odd).
  M.evens = (pg, tx) => {
    const n = pg.n, cols = Math.ceil(n / 2), size = 84, slot = Math.min(124, (W - 40) / cols), w = fit(cols * slot + 40), x0 = (w - cols * slot) / 2;
    let html = '';
    for (let k = 0; k < cols; k++) {
      const x = x0 + k * slot + (slot - size) / 2, pair = k * 2 + 1 < n;
      html += hidden(`<rect x="${f(x - 10)}" y="20" width="${size + 20}" height="${pair ? 2 * size + 36 : size + 20}" rx="26" fill="${A.SOFT}" stroke="${pair ? A.TEAL : A.C.orange}" stroke-width="5"${pair ? '' : ' stroke-dasharray="9 7"'}/>`, 'mt-ring', ` data-k="${k}"`);
      html += A.obj(pg.o[0], x, 30, size, pg.o[1]) + (pair ? A.obj(pg.o[0], x, 30 + size + 16, size, pg.o[1]) : '');
    }
    const steps = range(Math.floor(n / 2)).map(k => ({ fx: st => show(q(st, `.mt-ring[data-k="${k}"]`)), say: N((k + 1) * 2) }));
    withEnd(steps, tx.end, big(n), st => { if (n % 2) show(q(st, `.mt-ring[data-k="${cols - 1}"]`)); });
    return { html: A.svg(w, 2 * size + 80, html, tx.say), steps };
  };

  // ---------- Level 6 ----------
  // groups: equal groups, counted group by group (sizes: groups that are NOT equal).
  M.groups = (pg, tx) => {
    const sizes = pg.sizes || range(pg.g).map(() => pg.n), g = sizes.length, most = Math.max(1, ...sizes), per = most > 4 ? 3 : most > 1 ? 2 : 1;
    // A group is as wide as its things need (at most a fair share of the picture); the picture as wide as the groups.
    const GW = Math.min((W - 20 - (g - 1) * 14) / g, Math.max(150, per * 64 + (per - 1) * 8 + 40)), s = Math.min(64, (GW - 30 - (per - 1) * 8) / per), rows = Math.ceil(most / per);
    const w = fit(g * GW + (g - 1) * 14 + 20), GH = rows * (s + 8) + 44, x0 = (w - (g * GW + (g - 1) * 14)) / 2;
    let html = '', run = 0;
    const steps = [];
    sizes.forEach((n, k) => {
      const gx = x0 + k * (GW + 14);
      html += `<g class="mt-grp" data-k="${k}">${pg.plates ? A.plate(gx + GW / 2, 24 + GH / 2, GW / 2, GH / 2 - 8) : A.hoop(gx, 24, GW, GH, 'orange')}${A.grid(n, per, s, 8, GW, gx, 24 + (GH - (Math.ceil(Math.max(n, 1) / per) * (s + 8) - 8)) / 2).map(([x, y]) => A.obj(pg.o[0], x, y, s, pg.o[1])).join('')}</g>`;
      run += n;
      const total = run;
      steps.push({ fx: st => hl(st, q(st, `.mt-grp[data-k="${k}"]`)), say: N(pg.sizes ? n : total), line: big(pg.sizes ? n : total) });
    });
    const n = pg.n, sum = pg.g * n;
    const line = pg.sizes ? '' : pg.eq === 'times' ? eq(pg.g, '×', n, '=', sum) : eq(...[].concat(...range(pg.g).map(k => (k ? ['+', n] : [n]))), '=', sum);
    withEnd(steps, tx.end, line, st => hl(st, null));
    return { html: A.svg(w, GH + 50, html, tx.say), steps };
  };

  // array: rows and columns, counted row by row (turn: the same array turned round; inv: times and divide together).
  M.array = (pg, tx) => {
    const { r, c } = pg, cell = Math.min(72, 600 / Math.max(r, c), 330 / Math.min(Math.max(r, c), pg.turn ? 99 : r)), s = cell * 0.82;
    const w = c * cell, h = r * cell, side = pg.turn ? Math.max(w, h) : h, H = side + 40, vw = fit(Math.max((pg.turn ? side : w) + 60, H * 1.25)), x0 = (vw - w) / 2, y0 = 20 + (side - h) / 2;
    let html = `<g class="mt-arr">`;
    for (let i = 0; i < r; i++) {
      html += `<g class="mt-row" data-k="${i}"><rect x="${f(x0 - 8)}" y="${f(y0 + i * cell + 2)}" width="${f(w + 16)}" height="${f(cell - 4)}" rx="${f(cell / 2 - 2)}" class="mt-band"/>`;
      for (let j = 0; j < c; j++) html += A.obj(pg.o[0], x0 + j * cell + (cell - s) / 2, y0 + i * cell + (cell - s) / 2, s, pg.o[1]);
      html += '</g>';
    }
    html += '</g>';
    const rc = r * c, steps = [];
    if (pg.inv) {
      const lines = [eq(r, '×', c, '=', rc), eq(rc, '÷', r, '=', c), eq(rc, '÷', c, '=', r)];
      tx.facts.forEach((s2, k) => steps.push({ say: s2, line: lines[k] }));
      steps.push({ say: tx.end, end: true });
    } else {
      for (let i = 0; i < r; i++) steps.push({ fx: st => q(st, `.mt-row[data-k="${i}"]`).classList.add('on'), say: N((i + 1) * c), line: big((i + 1) * c) });
      if (pg.turn) {
        steps.push({ fx: st => { const a = q(st, '.mt-arr'); a.style.transformOrigin = `${f(vw / 2)}px ${f(20 + side / 2)}px`; a.style.transform = 'rotate(90deg)'; }, say: tx.turn, line: eq(c, '×', r, '=', rc) });
        steps.push({ say: tx.end, line: eq(r, '×', c, '=', c, '×', r), end: true });
      } else withEnd(steps, tx.end, eq(r, '×', c, '=', rc));
    }
    return { html: A.svg(vw, H, html, tx.say), steps };
  };

  // table: a times table built row by row, 1 to 12. A row already there says itself again when tapped.
  M.table = (pg, tx, say) => {
    const of = pg.of;
    const html = `<div class="mt-table" role="list">${range(12).map(i => `<button type="button" class="mt-trow mt-it mt-hidden" data-i="${i}" role="listitem">${eq(i + 1, '×', of, '=', (i + 1) * of)}</button>`).join('')}</div>`;
    const steps = range(12).map(i => ({ fx: st => { const el = q(st, `.mt-trow[data-i="${i}"]`); show(el); hl(st, el); if (el.scrollIntoView) try { el.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }, say: say.table(of, i + 1) }));
    steps.push({ fx: st => hl(st, null), say: tx.end, end: true });
    return { html, steps, cls: 'mt-html',
      tap(el, ctl) { if (!el || el.classList.contains('mt-hidden')) return false; hl(ctl.stage, el); ctl.say(say.table(of, Number(el.dataset.i) + 1)); return true; } };
  };

  // share: sharing one at a time between plates.
  M.share = (pg, tx) => {
    const D = dealer(pg.total, pg.g, pg.o, 'plate');
    const steps = range(D.each).map(r => ({ fx: D.deal(r), say: N(r + 1) }));
    withEnd(steps, tx.end, pg.eq ? eq(pg.total, '÷', pg.g, '=', D.each) : big(D.each));
    return { html: A.svg(D.w, D.H, D.html, tx.say), line: big(pg.total), steps };
  };

  // grouping: a total put into groups of one size.
  M.grouping = (pg, tx) => {
    const { total, size } = pg, groups = total / size, s = 44, gapIn = 6, gapOut = (W - 40 - total * s - (total - groups) * gapIn) / Math.max(1, groups - 1);
    let html = '', x = 20;
    for (let k = 0; k < groups; k++) {
      const gw = size * s + (size - 1) * gapIn;
      html += hidden(`<rect x="${f(x - 9)}" y="${60 - 9}" width="${f(gw + 18)}" height="${s + 18}" rx="${f(s / 2 + 9)}" fill="${A.SOFT}" stroke="${A.TEAL}" stroke-width="5"/>${A.num(x + gw / 2, 150, k + 1, 36)}`, 'mt-ring', ` data-k="${k}"`);
      for (let j = 0; j < size; j++) html += `<g class="mt-bit">${A.obj(pg.o[0], x + j * (s + gapIn), 60, s, pg.o[1])}</g>`;
      x += gw + Math.min(40, gapOut);
    }
    const used = x - Math.min(40, gapOut) - 20;
    const steps = range(groups).map(k => ({ fx: st => show(q(st, `.mt-ring[data-k="${k}"]`)), say: N(k + 1) }));
    withEnd(steps, tx.end, eq(total, '÷', size, '=', groups));
    return { html: A.svg(W, 190, `<g transform="translate(${f((W - 40 - used) / 2)} 0)">${html}</g>`, tx.say), line: big(total), steps };
  };

  // ---------- Level 7 ----------
  const shade = el => { if (el) { el.setAttribute('fill', el.dataset.fill); el.classList.add('on'); } };
  // A whole to cut and colour, in a picture just wide enough for it (so it is big on a phone).
  const fracShape = (shape, parts, o) => { const bar = shape === 'bar', size = bar ? 200 : 250, bw = 520, w = bar ? bw + 40 : 360; return { w, html: A.fraction(shape, parts, bar ? 20 : (w - size) / 2, bar ? 30 : 20, size, Object.assign({ w: bw, h: 140 }, o)), H: bar ? 200 : 290 }; };
  // frac: a whole cut into equal (or unequal) parts; the child cuts it, then colours parts.
  M.frac = (pg, tx) => {
    const o = { equal: pg.equal, cut: pg.cut }, S = fracShape(pg.shape, pg.parts, o);
    let html = `<g class="mt-cut${pg.cutFirst ? ' mt-fade mt-hidden' : ''}">${S.html}</g>`;
    if (pg.cutFirst) html = `<g class="mt-fade mt-whole">${fracShape(pg.shape, 1, {}).html}</g>` + html;
    const steps = [];
    if (pg.cutFirst) steps.push({ fx: st => { q(st, '.mt-whole').classList.add('mt-hidden'); show(q(st, '.mt-cut')); } });
    for (let k = 0; k < pg.on; k++) steps.push({ fx: (st, el) => shade(el && el.classList.contains('mt-part') && !el.classList.contains('on') ? el : q(st, '.mt-cut .mt-part:not(.on)')) });
    withEnd(steps, tx.end, pg.sym ? fracEq([pg.on, pg.parts]) : null);
    return { html: A.svg(S.w, S.H, html, tx.say), steps, partTap: true };
  };

  // wall: a fraction wall, built row by row.
  M.wall = (pg, tx) => {
    const bw = 660, bh = 92, x0 = (W - bw) / 2, cols = ['teal', 'orange', 'green', 'purple'];
    const html = pg.dens.map((d, k) => hidden(range(d).map(i => `<rect x="${f(x0 + i * bw / d)}" y="${20 + k * (bh + 8)}" width="${f(bw / d)}" height="${bh}" rx="8" fill="${A.col(cols[k % 4])}" fill-opacity=".3" stroke="${A.INK}" stroke-width="3.5"/>` + (d === 1 ? A.num(x0 + bw / 2, 20 + k * (bh + 8) + bh / 2 + 2, 1, 52, A.INK) : A.fracText(1, d, x0 + (i + 0.5) * bw / d, 20 + k * (bh + 8) + bh / 2, 32, A.INK))).join(''), 'mt-wrow', ` data-k="${k}"`)).join('');
    const steps = pg.dens.map((d, k) => ({ fx: st => show(q(st, `.mt-wrow[data-k="${k}"]`)), say: tx.rows[k] }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(W, 40 + pg.dens.length * (bh + 8), html, tx.say), steps, cls: 'mt-wide' };
  };

  // fcompare: two fractions of the same whole, one above the other.
  M.fcompare = (pg, tx) => {
    const bw = 520, x0 = 150, bar = (fr, y, c, cls) => `<g class="${cls}">${A.fraction('bar', fr[1], x0, y, 200, { w: bw, h: 96, c })}</g>` + A.fracText(fr[0], fr[1], 76, y + 48, 40);
    const html = bar(pg.a, 24, 'orange', 'mt-fa') + bar(pg.b, 160, 'blue', 'mt-fb');
    const va = pg.a[0] / pg.a[1], vb = pg.b[0] / pg.b[1], sym = va > vb ? '>' : va < vb ? '<' : '=';
    const fill = (cls, n) => st => qa(st, `.${cls} .mt-part`).slice(0, n).forEach(shade);
    const steps = [{ fx: fill('mt-fa', pg.a[0]), say: tx.facts[0] }, { fx: fill('mt-fb', pg.b[0]), say: tx.facts[1] }, { say: tx.end, line: fracEq(pg.a, sym, pg.b), end: true }];
    return { html: A.svg(W, 290, html, tx.say), steps, cls: 'mt-wide' };
  };

  // fracof: a fraction of an amount, found by sharing into equal groups.
  M.fracof = (pg, tx) => {
    const D = dealer(pg.total, pg.den, pg.o, 'hoop');
    const steps = range(D.each).map(r => ({ fx: D.deal(r), say: N(r + 1) }));
    const pick = n => st => qa(st, '.mt-place').forEach((el, k) => el.classList.toggle('hl', k < n));
    if (tx.mid) { steps.push({ fx: pick(1), say: tx.mid, line: big(D.each) }); steps.push({ fx: pick(pg.num), say: tx.end, line: big(D.each * pg.num), end: true }); }
    else withEnd(steps, tx.end, big(D.each * pg.num), pick(pg.num));
    return { html: A.svg(D.w, D.H, D.html, tx.say), line: big(pg.total), steps };
  };

  // fline: a number line from 0 to 1, cut into equal parts.
  M.fline = (pg, tx) => {
    const den = pg.den, vw = 520, x0 = 60, x1 = vw - 60, y = 170, X = k => x0 + (x1 - x0) * k / den;   // a short line: its fractions are big on a phone
    let html = `<path d="M${x0 - 16} ${y} H${x1 + 16}" stroke="${A.TEAL}" stroke-width="5" stroke-linecap="round"/>`;
    for (let k = 0; k <= den; k++) {
      const whole = k === 0 || k === den;
      html += `<path d="M${f(X(k))} ${y - (whole ? 16 : 11)} V${y + (whole ? 16 : 11)}" stroke="${A.TEAL}" stroke-width="${whole ? 5 : 3.5}" stroke-linecap="round"/>`;
      html += `<g class="mt-tick" data-v="${k}">${whole ? A.num(X(k), y + 50, k ? 1 : 0, 40, A.INK) : A.fracText(k, den, X(k), y + 58, 28, A.INK)}</g>`;
    }
    for (let k = 0; k < den; k++) html += hidden(A.hop(X(k), X(k + 1), y), 'mt-hopg', ` data-k="${k}"`);
    html += `<g class="mt-move mt-jumper">${A.jumper(X(0), y)}</g>`;
    const steps = tx.hops.map((s, k) => ({ fx: st => { show(q(st, `.mt-hopg[data-k="${k}"]`)); move(q(st, '.mt-jumper'), X(k + 1) - X(0), 0); qa(st, '.mt-tick.on').forEach(x => x.classList.remove('on')); q(st, `.mt-tick[data-v="${k + 1}"]`).classList.add('on'); }, say: s, line: k + 1 === den ? big(1) : fracEq([k + 1, den]) }));
    steps.push({ say: tx.end, end: true });
    return { html: A.svg(vw, 270, html, tx.say), line: big(0), steps };
  };

  // fname: what the two numbers of a fraction mean.
  M.fname = (pg, tx) => {
    const { num, den } = pg, bw = 400, bx = 250;
    const html = `<g class="mt-fade mt-ring-top mt-hidden"><circle cx="110" cy="76" r="50" fill="${A.SUN}" opacity=".55"/></g><g class="mt-fade mt-ring-bot mt-hidden"><circle cx="110" cy="204" r="50" fill="${A.SUN}" opacity=".55"/></g>`
      + A.fracText(num, den, 110, 137, 104) + `<g class="mt-fbar">${A.fraction('bar', den, bx, 80, 200, { w: bw, h: 120, on: num, c: 'orange' })}</g>`;
    const steps = [
      { fx: st => { show(q(st, '.mt-ring-bot')); q(st, '.mt-fbar').classList.add('cuts'); }, say: tx.facts[0] },
      { fx: st => { q(st, '.mt-ring-bot').classList.add('mt-hidden'); q(st, '.mt-fbar').classList.remove('cuts'); show(q(st, '.mt-ring-top')); q(st, '.mt-fbar').classList.add('parts'); }, say: tx.facts[1] },
      { fx: st => { q(st, '.mt-ring-top').classList.add('mt-hidden'); q(st, '.mt-fbar').classList.remove('parts'); }, say: tx.end, end: true }
    ];
    return { html: A.svg(W, 280, html, tx.say), steps };
  };

  // ---------- small pictures: the answers of a check, and the picture that goes with its question ----------
  // An answer: a number, a fraction [num, den], a thing { p: [thing, opts] }, a ten frame { frame: n }, groups
  // { groups: [2, 2, 2] } or a fraction picture { frac: [shape, parts, shaded], equal }. all: every answer of the question.
  function answer(o, all) {
    if (typeof o === 'number') return `<span class="mt-num">${o}</span>`;
    if (Array.isArray(o)) return `<span class="mt-num">${frac(o[0], o[1])}</span>`;
    if (o.p) { const plate = o.p[0] === 'plate', of = plate ? Math.max(...(all || [o]).filter(x => x && x.p && x.p[0] === 'plate').map(x => x.p[1].n)) : 0; return plate ? A.svg(170, 120, thing([o.p[0], Object.assign({ of }, o.p[1])], 5, -28, 160)) : A.svg(120, 120, thing([o.p[0], Object.assign({}, o.p[1], { s: ((o.p[1] || {}).s || 1) * 0.72 })], 5, 5, 110)); }
    if (o.frame != null) {
      const two = o.frame > 10, cell = 22, F = frames(two ? 20 : 10, o.frame, 'red', 5, 5, cell);
      return A.svg(two ? cell * 10 + 50 : cell * 5 + 10, cell * 2 + 10, F.html + F.cells.slice(0, o.frame).map(([cx, cy]) => A.counterAt(cx, cy, cell * 0.36, 'red')).join(''));
    }
    if (o.groups) {
      const g = o.groups.length, gw = 62;
      return A.svg(g * (gw + 6) + 6, 96, o.groups.map((n, k) => A.hoop(6 + k * (gw + 6), 6, gw, 84, 'orange') + A.grid(n, 2, 20, 5, gw, 6 + k * (gw + 6), 6 + (84 - (Math.ceil(n / 2) * 25 - 5)) / 2).map(([x, y]) => A.obj('counter', x, y, 20, { c: 'blue' })).join('')).join(''));
    }
    if (o.frac) {
      const [shape, parts, on] = o.frac, bar = shape === 'bar';
      return A.svg(bar ? 170 : 120, bar ? 74 : 120, A.fraction(shape, parts, 5, 5, bar ? 60 : 110, { on, equal: o.equal, w: 160, h: 64, c: 'orange' }));
    }
    return '';
  }
  // The picture that goes with a question: a row of things, with a question mark at the end for "what comes next?".
  function askRow(ask) {
    if (!ask || !ask.row) return '';
    const n = ask.row.length + (ask.gap ? 1 : 0), s = 64, g = 10, w = n * s + (n - 1) * g + 10;
    let h = ask.row.map((it, i) => thing(it, 5 + i * (s + g), 5, s)).join('');
    if (ask.gap) { const x = 5 + ask.row.length * (s + g); h += `<rect x="${x}" y="5" width="${s}" height="${s}" rx="14" fill="#fff" stroke="${A.TEAL}" stroke-width="3.5" stroke-dasharray="8 6"/>${A.num(x + s / 2, 5 + s / 2 + 2, '?', 40)}`; }
    return `<div class="mt-askrow">${A.svg(w, s + 10, h)}</div>`;
  }

  // A page's small picture for the level's list of pages.
  function thumb(pg) {
    const T = { count: () => pg.n, frame: () => pg.n, change: () => (pg.d > 0 ? `${pg.n}+1` : `${pg.n}−1`), add: () => `${pg.a}+${pg.b}`, swap: () => `${pg.a}+${pg.b}`, bond: () => `${pg.a}+?`,
      family: () => `${pg.a} ${pg.b} ${pg.a + pg.b}`, tens2: () => `${pg.a}${pg.op === '+' ? '+' : '−'}${pg.b}`, blocks: () => pg.tens * 10 + pg.ones, double: () => `2×${pg.n}`,
      half: () => `${pg.n}÷2`, evens: () => pg.n, groups: () => (pg.sizes ? pg.sizes.join(' ') : `${pg.g}×${pg.n}`), array: () => `${pg.r}×${pg.c}`, table: () => `×${pg.of}`, share: () => `${pg.total}÷${pg.g}`,
      grouping: () => `${pg.total}÷${pg.size}`, stairs: () => `1–${pg.to}`, faces: () => '⚄', seq: () => '?', order: () => pg.nums.slice().sort((a, b) => (pg.desc ? b - a : a - b)).join(' '), sub: () => `${pg.a}−${pg.b}`,
      pw: () => pg.whole, square: () => (pg.rows ? '100' : `${pg.at}${pg.d > 0 ? '+' : '−'}${Math.abs(pg.d)}`), compare: () => `${pg.a} ${pg.b}`,
      line: () => (pg.marks ? pg.marks.join(' ') : pg.eq ? `${pg.at}${pg.by > 0 ? '+' : '−'}${pg.hops}` : `${pg.at}→${pg.at + pg.hops * pg.by}`),
      wall: () => '▤', fline: () => '0–1', fcompare: () => frac(pg.a[0], pg.a[1]) + ' ' + frac(pg.b[0], pg.b[1]), fname: () => frac(pg.num, pg.den), fracof: () => frac(pg.num, pg.den) + ` ${pg.total}` };
    if (T[pg.m]) return `<span class="mt-t-txt">${T[pg.m]()}</span>`;
    if (pg.m === 'frac') return A.svg(120, 120, A.fraction(pg.shape === 'bar' ? 'square' : pg.shape, pg.parts, 8, 8, 104, { on: pg.on, equal: pg.equal, cut: pg.cut, c: 'orange' }));
    const first = pg.m === 'sort' ? pg.bins : pg.m === 'pattern' ? pg.unit : pg.m === 'pairs' ? [pg.top, pg.bot] : pg.items.slice(0, 2);
    const two = first.slice(0, 2).map(it => (it[0] === 'plate' ? [it[1].o, {}] : [it[0], Object.assign({}, it[1], { sx: 1, s: ((it[1] || {}).s || 1) * 0.66 })]));
    return A.svg(two.length * 100, 100, two.map((it, i) => thing(it, i * 100 + 8, 8, 84)).join(''));
  }

  window.MathsModels = Object.assign(M, { _answer: answer, _askRow: askRow, _thumb: thumb, _eq: eq, _frac: frac });
})();
