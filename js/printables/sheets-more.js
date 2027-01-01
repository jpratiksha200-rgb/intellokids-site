/* Printable worksheets: the "after the video" sheets and the thinking and creative sheets (see js/printables/sheets.js).

   AFTER THE VIDEO: one sheet for every video that is live (an entry with a url in IK_CONFIG.videos) and has its line in
   the texts: pr_v_<video id> = "What to draw.|label of box 1|label of box 2…" (js/printables/text-<lang>.js). The
   sheet's title, question and home activity are the video's own texts (v_, vq_, va_ in js/i18n/<lang>.js).
   A sheet text may be written before its video is live: the sheet WAITS, and shows the day the video gets its url.
   TO ADD THE SHEET OF A NEW VIDEO: add its pr_v_<id> line to the three text files. Nothing else. (Optional: a little
   drawing inside its boxes in VIDEO_HINT, arrows between them in VIDEO_FLOW. Only when the site has no vq_ / va_
   text for the video yet: its question and activity as pr_vq_<id> and pr_va_<id> in the three text files.)

   THINKING AND CREATING: pencil paths, shapes to trace, mazes, "what comes next", "draw the other half", step-by-step
   drawing, and colouring pages from our own colouring pictures (js/colouring.js). Black lines only. */
(function () {
  const PR = window.IK_PR;
  if (!PR || !PR.kit) return;
  const D = PR.draw, K = PR.kit, Gy = PR.glyphs, f = D.f;
  const { W, TOP, BOTTOM, INK, MID, SOFT, FAINT, BAND, TRACE, HEAD, BODY, esc, txt, line, rect, circle, path, shape } = D;
  const T = K.T, AT = K.ANSWER_TOP, add = K.add;
  const has = key => T(key) !== key;
  const tagNo = (x, y, n) => circle(x + 3.4, y + 3.4, 2.5, { c: MID, w: 0.3 }) + txt(x + 3.4, y + 4.5, String(n), { size: 3, w: 700, fill: MID, anchor: 'middle' });
  // The number of a step, white on black.
  const stepNo = (cx, cy, n) => circle(cx, cy, 3.1, { fill: INK, c: 'none', w: 0 }) + txt(cx, cy + 1.45, String(n), { size: 4, w: 600, fam: HEAD, fill: '#fff', anchor: 'middle' });
  // Small icons, our own drawings (outline): a speech bubble and a house, about 8 mm wide at x,y (top left).
  const icon = (d, x, y, s) => `<path d="${d}" transform="translate(${f(x)} ${f(y)}) scale(${s || 0.8})" fill="#fff" stroke="${MID}" stroke-width="0.55" stroke-linejoin="round" stroke-linecap="round"/>`;
  const BUBBLE = 'M1.5 0H8.5A1.5 1.5 0 0 1 10 1.5V5A1.5 1.5 0 0 1 8.5 6.5H4.6L2.4 8.7V6.5H1.5A1.5 1.5 0 0 1 0 5V1.5A1.5 1.5 0 0 1 1.5 0Z';
  const HOUSE = 'M0 4.6L5 0L10 4.6M1.4 3.4V9H8.6V3.4M4 9V5.8H6V9';
  // An arrow from x1,y1 to x2,y2 (for "then").
  function arrow(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 2.3;
    return line(x1, y1, x2 - Math.cos(a) * 1.2, y2 - Math.sin(a) * 1.2, { c: MID, w: 0.7 }) +
      `<path d="M${f(x2)} ${f(y2)}L${f(x2 - h * Math.cos(a - 0.5))} ${f(y2 - h * Math.sin(a - 0.5))}L${f(x2 - h * Math.cos(a + 0.5))} ${f(y2 - h * Math.sin(a + 0.5))}Z" fill="${MID}"/>`;
  }

  // ====================================================================================================
  // AFTER THE VIDEO
  // ====================================================================================================
  const GROUP_AGES = { tiny: [3, 4], junior: [5, 6], explorer: [7, 10] };
  const VIDEO_AGES = { count10: [4, 4] };                 // a sheet with numbers: from age 4 (site rule)
  // A little drawing inside each box, to start the child off (one name for every box, or one per box).
  const VIDEO_HINT = { shapes: ['circle', 'square', 'triangle'], 'big-feelings': 'face', 'in-on-under': 'box', 'sink-or-float': 'water',
    'four-seasons': 'tree', 'clock-time': 'clock', fractions: 'pizza', 'make-ten': 'frame' };
  // Boxes that follow each other: 'steps' (1 → 2 → 3 → 4) or 'cycle' (…and round again).
  const VIDEO_FLOW = { plants: 'steps', 'wash-hands': 'steps', 'food-journey': 'steps', butterfly: 'cycle', 'water-cycle': 'cycle', 'life-cycles': 'cycle',
    'robot-steps': 'steps', fossils: 'steps', 'story-maker': 'steps', flipbook: 'steps', 'loops-and-bugs': 'cycle' };
  const liveVideos = () => ((window.IK_CONFIG && IK_CONFIG.videos) || []).filter(v => v.url && has('pr_v_' + v.id));
  const videoOf = id => liveVideos().find(v => v.id === id);
  // The video's question ('vq_') and home activity ('va_'): the site's own text when the site has it (the same words as
  // under the video), else our copy of it (pr_vq_, pr_va_: for a video whose texts are not in js/i18n yet).
  const videoText = (kind, id) => (has(kind + id) ? T(kind + id) : T('pr_' + kind + id));

  function hintIn(name, bx, top) {
    const cx = bx.x + bx.w / 2, cy = (top + bx.y + bx.h) / 2, m = Math.min(bx.w - 8, bx.y + bx.h - top - 6);
    if (name === 'face') return circle(cx, cy, m * 0.42, { c: MID, w: 0.5 });
    if (name === 'pizza') return circle(cx, cy, m * 0.44, { c: MID, w: 0.5 }) + circle(cx, cy, m * 0.37, { c: FAINT, w: 0.35 });
    if (name === 'box') { const s = Math.min(34, m * 0.56); return rect(cx - s / 2, cy - s / 2 + m * 0.04, s, s, { r: 0.8, c: MID, w: 0.6 }); }
    if (name === 'water') {
      const y = top + (bx.y + bx.h - top) * 0.3, n = Math.max(3, Math.round(bx.w / 14)), step = (bx.w - 4) / n;
      let d = `M${f(bx.x + 2)} ${f(y)}`;
      for (let i = 0; i < n; i++) d += `q${f(step / 4)} ${-2.4} ${f(step / 2)} 0t${f(step / 2)} 0`;
      return path(d, { c: MID, w: 0.5 });
    }
    if (name === 'tree') {
      const h = m * 0.8, by = cy + h / 2, tw = h * 0.07;
      return path(`M${f(cx - tw)} ${f(by)}L${f(cx - tw * 0.7)} ${f(by - h * 0.5)}L${f(cx - h * 0.3)} ${f(by - h * 0.8)}M${f(cx + tw)} ${f(by)}L${f(cx + tw * 0.7)} ${f(by - h * 0.5)}L${f(cx + h * 0.3)} ${f(by - h * 0.8)}` +
        `M${f(cx)} ${f(by - h * 0.56)}L${f(cx)} ${f(by - h)}M${f(cx - h * 0.17)} ${f(by - h * 0.66)}L${f(cx - h * 0.36)} ${f(by - h * 0.6)}M${f(cx + h * 0.17)} ${f(by - h * 0.66)}L${f(cx + h * 0.36)} ${f(by - h * 0.6)}` +
        `M${f(cx)} ${f(by - h * 0.76)}L${f(cx - h * 0.12)} ${f(by - h * 0.95)}M${f(cx)} ${f(by - h * 0.76)}L${f(cx + h * 0.12)} ${f(by - h * 0.95)}`, { c: MID, w: 0.6 }) +
        line(cx - h * 0.4, by, cx + h * 0.4, by, { c: MID, w: 0.5 });
    }
    if (name === 'clock') return PR.maths.clockFace(cx, cy, Math.min(24, m * 0.46), null, null);
    if (name === 'frame') {                                  // an empty ten frame, and its sum to fill in under it
      const c = Math.min(10, (bx.w - 8) / 5), s = 11, eq = '= 10', sw = 2 * s + 9.5 + D.measure(eq, 6.5, 700, BODY), fy = cy - c - 10, x = cx - sw / 2, yb = fy + 2 * c + 8;
      return PR.maths.tenFrame(cx - c * 2.5, fy, c, 0) + `<g class="pr-sum10">` + D.answerBox(x, yb, s, s) + txt(x + s + 3.5, yb + 7.7, '+', { size: 6.5, w: 700, anchor: 'middle' }) +
        D.answerBox(x + s + 7, yb, s, s) + txt(x + 2 * s + 9.5, yb + 7.7, eq, { size: 6.5, w: 700 }) + '</g>';
    }
    if (D.SHAPES[name]) return shape(name, bx.x + bx.w - 8, top - 1, 4.2, { c: MID, w: 0.45 });
    return '';
  }

  function videoSheet(set, id) {
    const v = videoOf(id), raw = T('pr_v_' + id).split('|'), prompt = raw[0], labels = raw.slice(1);
    const flow = VIDEO_FLOW[id], hint = VIDEO_HINT[id], n = Math.max(1, labels.length);
    let b = '';
    // 1. Talk about it: the video's own question.
    const y0 = TOP + 1, q = D.wrap(videoText('vq_', id), 4.6, 700, BODY, W - 18), talkH = 17.6 + (q.length - 1) * 5.9;
    b += `<g class="pr-talk">` + rect(0, y0, W, talkH, { r: 3, c: SOFT, w: 0.35 }) + icon(BUBBLE, 4, y0 + 3.2) + txt(14.5, y0 + 6.9, T('pr_video_talk').toUpperCase(), { size: 3.1, w: 700, fill: MID, ls: '0.2' });
    q.forEach((ln, i) => { b += txt(14.5, y0 + 13.3 + i * 5.9, ln, { size: 4.6, w: 700 }); });
    b += '</g>';
    // 3. Try it at home: the video's own activity (drawn first, to know how much room the drawing keeps).
    const act = D.wrap(videoText('va_', id), 4.1, 600, BODY, W - 18), tryH = 11.6 + act.length * 5.3, y2 = BOTTOM - tryH;
    let t3 = `<g class="pr-try">` + rect(0, y2, W, tryH, { r: 3, c: SOFT, w: 0.35 }) + icon(HOUSE, 4, y2 + 3) + txt(14.5, y2 + 6.9, T('pr_video_try').toUpperCase(), { size: 3.1, w: 700, fill: MID, ls: '0.2' });
    act.forEach((ln, i) => { t3 += txt(14.5, y2 + 13 + i * 5.3, ln, { size: 4.1, w: 600 }); });
    const done = T('pr_video_done'), dw = D.measure(done, 3.7, 700, BODY);
    t3 += rect(W - dw - 12.5, y2 + 2.6, 4.8, 4.8, { r: 1, c: MID, w: 0.45 }) + txt(W - 4, y2 + 6.6, done, { size: 3.7, w: 700, anchor: 'end' }) + '</g>';
    // 2. Draw it: what to draw, and the boxes to draw in.
    const y1 = y0 + talkH + 4.5, pl = D.wrap(prompt, 4.5, 700, BODY, W - 18);
    b += D.pencil(5.2, y1 + 6.2, 6.2) + txt(14.5, y1 + 3.6, T('pr_video_draw').toUpperCase(), { size: 3.1, w: 700, fill: MID, ls: '0.2' });
    pl.forEach((ln, i) => { b += txt(14.5, y1 + 9.6 + i * 5.7, ln, { size: 4.5, w: 700 }); });
    const top = y1 + 12.4 + (pl.length - 1) * 5.7, bottom = y2 - 4.5;
    const cols = n <= 3 ? n : n === 4 ? 2 : 3, rowsN = Math.ceil(n / cols), gap = flow ? 10 : 5;
    const bw = (W - gap * (cols - 1)) / cols, bh = (bottom - top - gap * (rowsN - 1)) / rowsN;
    // Steps and cycles go round clockwise: 1 top left, 2 top right, 3 bottom right, 4 bottom left.
    const cell = i => (flow && n === 4 ? [[0, 0], [1, 0], [1, 1], [0, 1]][i] : [i % cols, Math.floor(i / cols)]);
    const boxes = [];
    for (let i = 0; i < n; i++) {
      const [c, r] = cell(i), inRow = Math.min(cols, n - r * cols), off = flow ? 0 : (cols - inRow) * (bw + gap) / 2;
      boxes.push({ x: off + c * (bw + gap), y: top + r * (bh + gap), w: bw, h: bh });
    }
    b += `<g class="pr-drawboxes" data-n="${n}">`;
    boxes.forEach((bx, i) => {
      const label = labels[i] || '', lx = bx.x + (flow ? 10.5 : 4);
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: MID, w: 0.45, attr: 'class="pr-drawbox"' });
      if (flow) b += stepNo(bx.x + 5.6, bx.y + 5.8, i + 1);
      if (label) {
        const max = bx.w - (lx - bx.x) - (Array.isArray(hint) ? 15 : 4), lw = Math.min(max, D.measure(label, 4.3, 700, BODY));
        b += txt(lx, bx.y + 7.3, label, { size: 4.3, w: 700, max });
        // a label that ends with a colon asks for a word: give it a line to write on
        if (/:$/.test(label) && max - lw > 30) b += D.writeLine(lx + lw + 2.5, bx.y + 8.1, bx.x + bx.w - 6 - (lx + lw + 2.5));
      }
      const h = Array.isArray(hint) ? hint[i] : hint;
      if (h) b += hintIn(h, bx, bx.y + (label || flow ? 10.5 : 3));
    });
    b += '</g>';
    if (flow && n === 4) {
      const [a, b2, c, d] = boxes;
      b += arrow(a.x + a.w + 1.6, a.y + a.h / 2, b2.x - 1.6, b2.y + b2.h / 2) + arrow(b2.x + b2.w / 2, b2.y + b2.h + 1.6, c.x + c.w / 2, c.y - 1.6) + arrow(c.x - 1.6, c.y + c.h / 2, d.x + d.w + 1.6, d.y + d.h / 2);
      if (flow === 'cycle') b += arrow(d.x + d.w / 2, d.y - 1.6, a.x + a.w / 2, a.y + a.h + 1.6);
    }
    b += t3;
    return K.sheet(set, id, { title: T('v_' + id) }, b, null, { ages: PR.agesOf(set, id) });
  }

  add({ id: 'video', cat: 'videos', icon: '🎬', ages: [3, 10], variants: () => liveVideos().map(v => v.id),
    agesOf: id => VIDEO_AGES[id] || GROUP_AGES[(videoOf(id) || {}).group] || [3, 10], label: id => T('v_' + id), build(v) { return videoSheet(this, v); } });

  // ====================================================================================================
  // THINKING AND CREATING
  // ====================================================================================================
  // ---------- pencil paths (before writing): follow the path from picture to picture ----------
  const sample = (fn, n) => { let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = fn(i / n); d += (i ? 'L' : 'M') + f(x) + ' ' + f(y); } return d; };
  const WAYS = {
    flat: () => (x0, x1, y) => `M${x0} ${y}L${x1} ${y}`,
    zig: n => (x0, x1, y, a) => { let d = `M${x0} ${f(y + a)}`; for (let i = 1; i <= n; i++) d += `L${f(x0 + (x1 - x0) * i / n)} ${f(y + (i % 2 ? -a : a))}`; return d; },
    castle: n => (x0, x1, y, a) => { const s = (x1 - x0) / (2 * n); let d = `M${x0} ${f(y + a)}`; for (let i = 0; i < n; i++) d += `h${f(s / 2)}V${f(y - a)}h${f(s)}V${f(y + a)}h${f(s / 2)}`; return d; },
    wave: n => (x0, x1, y, a) => sample(t => [x0 + (x1 - x0) * t, y - a * Math.sin(2 * Math.PI * n * t)], n * 28),
    bumps: n => (x0, x1, y, a) => { const r = (x1 - x0) / (2 * n); let d = `M${x0} ${f(y + a * 0.6)}`; for (let i = 0; i < n; i++) d += `a${f(r)} ${f(Math.min(r, a * 1.6))} 0 0 1 ${f(2 * r)} 0`; return d; },
    cups: n => (x0, x1, y, a) => { const r = (x1 - x0) / (2 * n); let d = `M${x0} ${f(y - a * 0.6)}`; for (let i = 0; i < n; i++) d += `a${f(r)} ${f(Math.min(r, a * 1.6))} 0 0 0 ${f(2 * r)} 0`; return d; },
    // loops like a row of joined-up "e": a point on a rolling wheel. It starts and ends at the bottom of the row,
    // between two loops, so the pencil sets off along the line and never in the middle of a loop.
    loops: n => (x0, x1, y, a) => { const k = (x1 - x0) / (2 * Math.PI * n), B = 1.7 * k; return sample(t => { const th = Math.PI + 2 * Math.PI * n * t; return [x0 + k * (th - Math.PI) - B * Math.sin(th), y - a * Math.cos(th)]; }, n * 40); }
  };
  const LINES = {
    1: [['flat'], ['zig', 3], ['zig', 6], ['castle', 3], ['castle', 5], ['zig', 10]],
    2: [['wave', 2], ['bumps', 4], ['cups', 4], ['wave', 4], ['bumps', 7], ['wave', 7]],
    3: [['loops', 3], ['wave', 3], ['loops', 5], ['cups', 6], ['loops', 7], ['loops', 9]]
  };
  const ENDS = [['fish', 'drop'], ['balloon', 'cloud'], ['apple', 'leaf'], ['star', 'moon'], ['flower', 'sun'], ['ball', 'heart']];
  function linesSheet(set, v) {
    const list = LINES[v], pitch = (BOTTOM - TOP) / list.length, r = D.rng(D.hash('lines' + v)), ends = r.shuffle(ENDS);
    let b = '';
    list.forEach(([kind, n], i) => {
      const y = TOP + pitch * (i + 0.5), x0 = 19, x1 = W - 19, a = Math.min(9.5, pitch * 0.3);
      const d = WAYS[kind](n)(x0, x1, y, a);
      b += `<g class="pr-way" data-kind="${kind}">` +
        `<path d="${d}" fill="none" stroke="${BAND}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${TRACE}" stroke-width="0.8" stroke-dasharray="0.1 2.3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      b += shape(ends[i][0], 8, y, 6.6) + shape(ends[i][1], W - 8, y, 6.6);
    });
    return K.sheet(set, v, { n: v }, b, null, { title: 'pr_lines_title' + v });
  }

  // ---------- trace the shapes ----------
  const SHAPE6 = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
  function shapesSheet(set) {
    const cols = 2, gap = 6, bw = (W - gap) / cols, bh = (BOTTOM - TOP - 2 - gap * 2) / 3;
    let b = '';
    SHAPE6.forEach((name, i) => {
      const x = (i % cols) * (bw + gap), y = TOP + 2 + Math.floor(i / cols) * (bh + gap), cy = y + bh / 2 - 3;
      b += rect(x, y, bw, bh, { r: 3, c: SOFT, w: 0.35 });
      b += `<g class="pr-shape2" data-shape="${name}">` + shape(name, x + 24, cy, 17, { c: INK, w: 0.7 }) +
        shape(name, x + 66, cy, 17, { c: TRACE, w: 0.9, attr: `stroke-dasharray="${f(0.1 / 17)} ${f(2.2 / 17)}"` }) + '</g>';
      b += txt(x + bw / 2, y + bh - 4.2, T('pr_shape_' + name), { size: 5, w: 600, fam: HEAD, anchor: 'middle' });
    });
    return K.sheet(set, null, {}, b);
  }

  // ---------- mazes ----------
  // A maze with exactly one way through: every cell is reached once (a "perfect" maze). open[r][c] = [right, down].
  function makeMaze(cols, rowsN, r) {
    const open = Array.from({ length: rowsN }, () => Array.from({ length: cols }, () => [false, false]));
    const seen = Array.from({ length: rowsN }, () => Array(cols).fill(false));
    const stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) {
      const [cy, cx] = stack[stack.length - 1];
      const next = r.shuffle([[0, 1], [1, 0], [0, -1], [-1, 0]]).map(([dy, dx]) => [cy + dy, cx + dx]).filter(([y, x]) => y >= 0 && x >= 0 && y < rowsN && x < cols && !seen[y][x]);
      if (!next.length) { stack.pop(); continue; }
      const [ny, nx] = next[0];
      if (nx > cx) open[cy][cx][0] = true; else if (nx < cx) open[ny][nx][0] = true; else if (ny > cy) open[cy][cx][1] = true; else open[ny][nx][1] = true;
      seen[ny][nx] = true;
      stack.push([ny, nx]);
    }
    return open;
  }
  const MAZES = { 1: [6, 6], 2: [9, 9], 3: [13, 14] };
  // Our colouring pictures are drawn in the site's dark blue-green ink; on a sheet their lines are plain black, so a
  // sheet never asks a printer for colour.
  const mono = svg => String(svg).replace(/#1F3A44/gi, INK);
  const brainy = (x, y, s) => { const P = window.Colouring && Colouring.PICS && Colouring.PICS.brainy; return P ? `<svg class="pr-brainy" x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" viewBox="0 0 300 300">${mono(P.svg)}</svg>` : shape('ball', x + s / 2, y + s / 2, s * 0.4); };
  function mazeSheet(set, v, seed) {
    const [cols, rowsN] = MAZES[v], r = D.rng(D.hash('maze' + v) + (seed || 0) * 7919), open = makeMaze(cols, rowsN, r);
    // (the outside walls stay a whole line's width on the page: a wall on the very edge would be cut in half and print thinner)
    const wall = v === '3' ? 0.6 : 0.8;
    const c = Math.min((W - wall) / cols, (BOTTOM - TOP - 3) / rowsN), x0 = (W - c * cols) / 2, y0 = TOP + 1.5 + (BOTTOM - TOP - 3 - c * rowsN) / 2;
    let d = '';
    // the outside wall, open at the start (left of the first cell) and the end (right of the last cell)
    d += `M${f(x0)} ${f(y0)}H${f(x0 + c * cols)}V${f(y0 + c * (rowsN - 1))}M${f(x0 + c * cols)} ${f(y0 + c * rowsN)}H${f(x0)}V${f(y0 + c)}`;
    for (let y = 0; y < rowsN; y++) for (let x = 0; x < cols; x++) {
      if (x < cols - 1 && !open[y][x][0]) d += `M${f(x0 + c * (x + 1))} ${f(y0 + c * y)}v${f(c)}`;
      if (y < rowsN - 1 && !open[y][x][1]) d += `M${f(x0 + c * x)} ${f(y0 + c * (y + 1))}h${f(c)}`;
    }
    const code = open.map(row => row.map(([a, b2]) => (a ? 1 : 0) + (b2 ? 2 : 0)).join('')).join('');
    let b = `<g class="pr-maze" data-cols="${cols}" data-rows="${rowsN}" data-open="${code}"><path d="${d}" fill="none" stroke="${INK}" stroke-width="${wall}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const s = c * 0.74;
    b += brainy(x0 + (c - s) / 2, y0 + (c - s) / 2, s) + shape('star', x0 + c * (cols - 0.5), y0 + c * (rowsN - 0.5), c * 0.3, { w: 0.6 });
    return K.sheet(set, v, {}, b, null, { title: 'pr_maze_title' + v });
  }

  // ---------- what comes next? ----------
  const UNITS = {
    easy: ['AB', 'AB', 'AAB', 'ABB', 'ABC', 'AB'],
    hard: ['ABC', 'AABB', 'ABAC', 'ABBC', 'AABC', 'ABCD']
  };
  const PATTERN_SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'moon', 'drop', 'flower', 'leaf', 'apple', 'fish'];
  function patternSheet(set, v, seed) {
    const r = D.rng(D.hash('pattern' + v) + (seed || 0) * 7919), units = UNITS[v], pitch = (AT - TOP - 2) / units.length, shown = 7, blanks = 3;
    let b = '', deck = [];
    const ans = [];
    const deal = k => { if (deck.length < k) deck = r.shuffle(PATTERN_SHAPES); return deck.splice(0, k); };
    units.forEach((u, i) => {
      const names = deal(new Set(u).size), unit = u.split('').map(ch => names[ch.charCodeAt(0) - 65]);
      const y = TOP + 2 + pitch * (i + 0.5), R = 6.2, P = 16.4, x0 = 16;
      const next = Array.from({ length: blanks }, (_, k) => unit[(shown + k) % unit.length]);
      b += tagNo(0, y - 3.4, i + 1) + `<g class="pr-pattern" data-unit="${unit.join(',')}" data-shown="${shown}" data-ans="${next.join(',')}">`;
      for (let k = 0; k < shown; k++) b += shape(unit[k % unit.length], x0 + k * P, y, R);
      for (let k = 0; k < blanks; k++) b += rect(x0 + (shown + k) * P - R - 1, y - R - 1, 2 * R + 2, 2 * R + 2, { r: 2, c: MID, w: 0.45, dash: '1.4 1.4', attr: 'class="pr-blank"' });
      b += '</g>';
      ans.push((i + 1) + ') ' + next.map(nm => T('pr_shape_' + nm)).join(', '));
      if (i < units.length - 1) b += line(0, y + pitch / 2, W, y + pitch / 2, { c: FAINT, w: 0.25 });
    });
    return K.sheet(set, v, {}, b, ans.join('    '), { title: 'pr_pattern_title_' + v });
  }

  // ---------- draw the other half ----------
  // Only the LEFT half of each picture is stored (x from -1 to 0, the mirror line is x = 0), so nothing is ever cut
  // through: every line starts or ends on the mirror line, or lies fully to the left of it. The corners of the
  // straight pictures sit on the dot grid (steps of 0.25) so the dots really help.
  const HALVES = {
    // three simple ones first ...
    diamond: '<path d="M0 -1L-0.75 0L0 1"/>',
    triangle: '<path d="M0 -0.75L-0.75 0.75H0"/>',
    square: '<path d="M0 -0.75H-0.75V0.75H0"/>',
    arrow: '<path d="M0 -1L-0.75 -0.25H-0.25V1H0"/>',
    heart: '<path d="M0 -0.52C-0.45 -1 -0.98 -0.78 -0.98 -0.36C-0.98 0.1 -0.35 0.55 0 0.88"/>',
    drop: '<path d="M0 -0.98C-0.25 -0.5 -0.7 -0.1 -0.7 0.32C-0.7 0.72 -0.38 0.98 0 0.98"/>',
    // ... then pictures with more in them
    star: '<path d="M0 -1L-0.2645 -0.3641L-0.9511 -0.309L-0.428 0.1391L-0.5878 0.809L0 0.45"/>',
    house: '<path d="M0 -1L-1 -0.25H-0.75V0.75H0"/><path d="M-0.25 0.75V0.25H0"/><path d="M-0.5 -0.25h0.25v0.25h-0.25z"/>',
    tree: '<path d="M0 -1L-0.5 -0.5H-0.25L-0.75 0H-0.5L-1 0.5H-0.25V1H0"/>',
    crown: '<path d="M0 -0.5L-0.5 0.25L-1 -0.5L-0.75 0.75H0"/><path d="M-0.8 0.5H0"/>',
    tshirt: '<path d="M0 -0.75C-0.12 -0.75 -0.25 -0.85 -0.25 -1L-1 -0.5L-0.75 0L-0.5 -0.25V1H0"/>',
    rocket: '<path d="M0 -1C-0.3 -0.7 -0.5 -0.3 -0.5 0.5H0"/><path d="M-0.5 0L-0.9 0.75L-0.5 0.5"/><path d="M0 -0.45A0.2 0.2 0 0 0 0 -0.05"/>',
    face: '<path d="M0 -0.9A0.9 0.9 0 0 0 0 0.9"/><circle cx="-0.35" cy="-0.25" r="0.09"/><path d="M-0.5 0.25C-0.38 0.5 -0.18 0.6 0 0.6"/>',
    mushroom: '<path d="M0 -0.85C-0.6 -0.85 -0.98 -0.45 -0.98 0.05H0"/><path d="M-0.28 0.05V0.72C-0.28 0.85 -0.15 0.9 0 0.9"/><circle cx="-0.5" cy="-0.32" r="0.13"/>',
    butterfly: '<path d="M0 -0.5C-0.14 -0.5 -0.14 0.62 0 0.62"/><path d="M-0.09 -0.2C-0.3 -0.95 -0.98 -0.9 -0.95 -0.4C-0.93 -0.05 -0.5 0.02 -0.1 0.02"/>' +
      '<path d="M-0.1 0.06C-0.55 0 -0.9 0.3 -0.72 0.62C-0.55 0.9 -0.2 0.7 -0.08 0.36"/><path d="M-0.04 -0.5C-0.1 -0.8 -0.25 -0.92 -0.38 -0.9"/>'
  };
  const MIRROR_EASY = ['diamond', 'triangle', 'square', 'arrow', 'heart', 'drop'];
  const MIRROR_RICH = ['star', 'house', 'tree', 'crown', 'tshirt', 'rocket', 'face', 'mushroom', 'butterfly'];
  function mirrorSheet(set, v, seed) {
    const r = D.rng(D.hash('mirror') + (seed || 0) * 7919), names = r.shuffle(MIRROR_EASY).slice(0, 3).concat(r.shuffle(MIRROR_RICH).slice(0, 3));
    const cols = 2, gap = 6, bw = (W - gap) / cols, bh = (BOTTOM - TOP - 2 - gap * 2) / 3;
    let b = '';
    names.forEach((name, i) => {
      const x = (i % cols) * (bw + gap), y = TOP + 2 + Math.floor(i / cols) * (bh + gap), cx = x + bw / 2, cy = y + bh / 2, R = Math.min(24, bh * 0.4);
      b += rect(x, y, bw, bh, { r: 3, c: SOFT, w: 0.35 }) + tagNo(x + 2.6, y + 2.4, i + 1);
      // a grid of pale dots to help, the left half of the picture, and the mirror line down the middle
      let dots = '';
      for (let gx = -5; gx <= 5; gx++) for (let gy = -4; gy <= 4; gy++) dots += `<circle cx="${f(cx + gx * R / 4)}" cy="${f(cy + gy * R / 4)}" r="0.28"/>`;
      b += `<g fill="${FAINT}">${dots}</g>`;
      b += line(cx, y + 3, cx, y + bh - 3, { c: MID, w: 0.4, dash: '1.6 1.6' });
      b += `<g class="pr-half" data-shape="${name}" data-axis="${f(cx)}" transform="translate(${f(cx)} ${f(cy)}) scale(${f(R)})" fill="none" stroke="${INK}" stroke-width="${f(0.7 / R)}" stroke-linecap="round" stroke-linejoin="round">${HALVES[name]}</g>`;
    });
    return K.sheet(set, null, {}, b);
  }

  // ---------- draw it step by step ----------
  // Each picture in a 100 × 100 square, in four steps (what is added at each step).
  const petals = [0, 60, 120, 180, 240, 300].map(a => `<circle cx="${f(50 + 17.6 * Math.cos((a - 90) * Math.PI / 180))}" cy="${f(36 + 17.6 * Math.sin((a - 90) * Math.PI / 180))}" r="8.2"/>`).join('');
  const STEPS = {
    cat: ['<circle cx="50" cy="56" r="30"/>',
      '<path d="M25 40L23 13L43 27"/><path d="M75 40L77 13L57 27"/>',
      '<circle cx="39" cy="50" r="3.4"/><circle cx="61" cy="50" r="3.4"/><path d="M46 60H54L50 65Z"/><path d="M50 65C50 71 43 72 41 68M50 65C50 71 57 72 59 68"/>',
      '<path d="M31 60L9 54M31 64L9 67M69 60L91 54M69 64L91 67"/>'],
    fish: ['<ellipse cx="44" cy="50" rx="30" ry="19"/>',
      '<path d="M72 50L94 32V68Z"/>',
      '<path d="M36 32C42 20 54 21 57 33"/><circle cx="27" cy="45" r="3"/><path d="M17 56C21 59 25 59 28 56"/>',
      '<path d="M43 41C48 46 48 54 43 59M55 41C60 46 60 54 55 59"/><circle cx="9" cy="37" r="3"/><circle cx="15" cy="27" r="4"/>'],
    house: ['<rect x="22" y="44" width="56" height="44"/>',
      '<path d="M13 44L50 14L87 44Z"/>',
      '<rect x="43" y="62" width="14" height="26"/><rect x="27" y="54" width="11" height="11"/><rect x="62" y="54" width="11" height="11"/>',
      '<path d="M65 26.2V15H73V32.6"/><path d="M69 11C65 7 73 5 69 1"/><circle cx="54" cy="76" r="1.2"/><path d="M32.5 54V65M27 59.5H38M67.5 54V65M62 59.5H73"/>'],
    rocket: ['<path d="M50 9C64 25 66 50 62 74H38C34 50 36 25 50 9Z"/>',
      '<path d="M37 56L23 79L38 73"/><path d="M63 56L77 79L62 73"/>',
      '<circle cx="50" cy="40" r="8"/><path d="M37 62H63"/>',
      '<path d="M42 74C42 86 46 86 46 80C47 93 53 93 54 80C54 86 58 86 58 74"/><path d="M13 38l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M84 30l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/>'],
    flower: ['<circle cx="50" cy="36" r="8"/>', petals, '<path d="M50 62V95"/>',
      '<path d="M50 82C40 71 30 73 27 77C33 86 44 86 50 82Z"/><path d="M50 88C60 77 70 79 73 83C67 92 56 92 50 88Z"/>']
  };
  function stepsSheet(set, v) {
    const steps = STEPS[v], n = steps.length, gap = 5, bw = (W - gap * (n - 1)) / n, y = TOP + 2;
    let b = '';
    steps.forEach((_, i) => {
      const x = i * (bw + gap), s = (bw - 4) / 100;
      b += rect(x, y, bw, bw, { r: 3, c: SOFT, w: 0.35 }) + stepNo(x + 5.4, y + 5.6, i + 1);
      // what was there before in grey, what is new in black
      b += `<g class="pr-step" data-step="${i + 1}" transform="translate(${f(x + 2)} ${f(y + 2)}) scale(${f(s)})" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${f(0.55 / s)}">` +
        `<g stroke="${SOFT}">${steps.slice(0, i).join('')}</g><g stroke="${INK}" stroke-width="${f(0.75 / s)}">${steps[i]}</g></g>`;
      if (i < n - 1) b += arrow(x + bw + 0.6, y + bw / 2, x + bw + gap - 0.6, y + bw / 2);
    });
    const y1 = y + bw + 9.5;
    b += D.pencil(2.6, y1 - 1.4, 5.4) + txt(7.4, y1, T('pr_steps_turn'), { size: 4.4, w: 700 });
    b += rect(0, y1 + 3.4, W, BOTTOM - y1 - 4, { r: 3, c: MID, w: 0.45, attr: 'class="pr-drawbox"' });
    return K.sheet(set, v, { name: T('pr_steps_' + v) }, b);
  }

  // ---------- colouring pages (our own colouring pictures, js/colouring.js) ----------
  const COLOUR_PICS = ['lion', 'rocket', 'owl', 'butterfly', 'cat', 'castle'];
  const picsHere = () => COLOUR_PICS.filter(id => window.Colouring && Colouring.PICS && Colouring.PICS[id]);
  function colourSheet(set, v) {
    const name = String(Colouring.name(v) || v).toLowerCase(), s = 150, x = (W - s) / 2, y = TOP + 3;
    let b = `<svg class="pr-colour" data-pic="${esc(v)}" x="${f(x)}" y="${f(y)}" width="${s}" height="${s}" viewBox="0 0 300 300">${mono(Colouring.PICS[v].svg)}</svg>`;
    // its name to trace (when our handwriting letters have every letter of it), or just to read
    const ok = [...name].every(ch => ch === ' ' || Gy.has(ch)), yb = BOTTOM - 13;
    if (ok) b += `<g class="pr-row" data-text="${esc(name)}">` + D.rows(30, yb, W - 60, 11, K.hasTail(name)) + D.word(name, (W - Gy.textWidth(name) * 0.11) / 2, yb, 11, 'trace').svg + '</g>';
    else b += txt(W / 2, yb, name, { size: 12, w: 600, fam: HEAD, anchor: 'middle' });
    return K.sheet(set, v, { name }, b);
  }

  add({ id: 'lines', cat: 'thinking', icon: '〰️', ages: [3, 4], variants: ['1', '2', '3'], label: v => T('pr_lines_v' + v), build(v) { return linesSheet(this, v); } });
  add({ id: 'shapes', cat: 'thinking', icon: '🔺', ages: [3, 5], variants: null, build() { return shapesSheet(this); } });
  add({ id: 'colour', cat: 'thinking', icon: '🖍️', ages: [3, 6], variants: picsHere, label: v => String(Colouring.name(v) || v), build(v) { return colourSheet(this, v); } });
  add({ id: 'steps', cat: 'thinking', icon: '✏️', ages: [4, 8], variants: Object.keys(STEPS), label: v => T('pr_steps_' + v), build(v) { return stepsSheet(this, v); } });
  add({ id: 'pattern', cat: 'thinking', icon: '🔁', ages: [4, 7], variants: ['easy', 'hard'], fresh: true, agesOf: v => (v === 'easy' ? [4, 5] : [6, 7]), label: v => T('pr_pattern_v_' + v), build(v, s) { return patternSheet(this, v, s); } });
  add({ id: 'mirror', cat: 'thinking', icon: '🦋', ages: [5, 8], variants: null, fresh: true, build(v, s) { return mirrorSheet(this, null, s); } });
  add({ id: 'maze', cat: 'thinking', icon: '🌀', ages: [4, 10], variants: ['1', '2', '3'], fresh: true, agesOf: v => ({ 1: [4, 5], 2: [6, 7], 3: [8, 10] })[v], label: v => T('pr_maze_v' + v), build(v, s) { return mazeSheet(this, v, s); } });

  PR.more = { makeMaze, STEPS, VIDEO_HINT, VIDEO_FLOW, liveVideos, videoText, WAYS };
})();
