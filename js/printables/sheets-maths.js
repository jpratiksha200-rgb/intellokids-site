/* Printable worksheets: Maths (see js/printables/sheets.js for how a sheet is made).
   General sheets that fit any sensible order of levels: number tracing, counting, ten frames, making 10, number bonds,
   adding, taking away, arrays, times tables, first fractions and telling the time. From age 4 (no numbers at 3).
   Every question carries its numbers as data- attributes (data-a, data-b, data-ans, data-count…), and
   infra/check-printables.mjs works each one out again from the drawing: the dots are counted, the sums are added. */
(function () {
  const PR = window.IK_PR, D = PR.draw, Gy = PR.glyphs, K = PR.kit, f = D.f;
  const { W, TOP, BOTTOM, INK, MID, SOFT, FAINT, BAND, HEAD, txt, line, rect, circle, path, shape } = D;
  const T = K.T, AT = K.ANSWER_TOP;
  const MINUS = '−', TIMES = '×';
  // A number in the sheet's own print (for sums: big, round, easy to read).
  const num = (x, y, s, size, o) => txt(x, y, String(s), Object.assign({ size: size || 9, w: 500, fam: HEAD }, o || {}));
  // The small question number in the corner of a box.
  const tagNo = (x, y, n) => circle(x + 3.4, y + 3.4, 2.5, { c: MID, w: 0.3 }) + txt(x + 3.4, y + 4.5, String(n), { size: 3, w: 700, fill: MID, anchor: 'middle' });
  const answersOf = list => list.map((a, i) => (i + 1) + ') ' + a).join('    ');
  // Six boxes, two across: returns each box's place.
  function grid(cols, rowsN, top, bottom, gapX, gapY) {
    const bw = (W - gapX * (cols - 1)) / cols, bh = (bottom - top - gapY * (rowsN - 1)) / rowsN, out = [];
    for (let r = 0; r < rowsN; r++) for (let c = 0; c < cols; c++) out.push({ x: c * (bw + gapX), y: top + r * (bh + gapY), w: bw, h: bh });
    return out;
  }
  // n little pictures in rows of five (like a ten frame), centred on cx; returns the drawing and its height.
  function objects(n, name, cx, y, r, pitch) {
    let out = '';
    const perRow = 5, rowsN = Math.ceil(n / perRow), first = Math.min(n, perRow), x0 = cx - ((first - 1) * pitch) / 2;
    for (let i = 0; i < n; i++) out += shape(name, x0 + (i % perRow) * pitch, y + r + Math.floor(i / perRow) * pitch, r);
    return { svg: `<g class="pr-count" data-count="${n}">${out}</g>`, h: (rowsN - 1) * pitch + 2 * r };
  }
  const distinct = (r, lo, hi, n) => r.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);

  // ---------- number tracing: 1 to 5, 6 to 10 ----------
  function numTrace(set, v) {
    const nums = v === '1-5' ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10], words = T('pr_numwords').split('|');
    const r = D.rng(D.hash('numtrace' + v)), shapes = r.shuffle(D.COUNTABLE);
    const pitch = (BOTTOM - TOP - 1) / 5;
    let b = '';
    nums.forEach((n, i) => {
      const top = TOP + 1 + pitch * i, yb = top + 29, s = String(n);
      b += `<g class="pr-numrow" data-num="${n}">`;
      // the example with arrows, then digits to trace, then that many pictures to count and colour
      const mx = 11.5, mw = Gy.textWidth(s) * mx / 100;
      b += D.word(s, (26 - mw) / 2, yb, mx, 'model').svg;
      b += K.traceRow(s, yb, 9.5, { x: 30, w: 96, tail: false, noModel: true, dash: n === 10 ? 2 : 3, gap: 8 });
      const o = objects(n, shapes[i % shapes.length], 157, top + (n > 5 ? 6 : 11.5), 4.4, 10.2);   // a row of five ends 4 mm inside the page
      b += o.svg + txt(157, top + 35.5, words[n - 1], { size: 4.6, w: 600, fam: HEAD, anchor: 'middle' });
      b += '</g>';
      if (i < 4) b += line(0, top + pitch - 0.5, W, top + pitch - 0.5, { c: FAINT, w: 0.25 });
    });
    return K.sheet(set, v, { a: nums[0], b: nums[4] }, b);
  }

  // ---------- count and write ----------
  function countSheet(set, v, seed) {
    const max = Number(v), r = D.rng(D.hash('count' + v) + (seed || 0) * 7919);
    const ns = max === 5 ? r.shuffle([1, 2, 3, 4, 5, r.int(2, 5)]) : r.shuffle(distinct(r, 6, 10, 4).concat(distinct(r, 2, 5, 2)));
    const shapes = r.shuffle(D.COUNTABLE), boxes = grid(2, 3, TOP + 2, AT, 6, 4.5);
    let b = '';
    boxes.forEach((bx, i) => {
      const n = ns[i], o = objects(n, shapes[i], bx.x + bx.w / 2, bx.y + (n > 5 ? 8 : 15), 5.4, 14.6);
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1) + `<g class="pr-q" data-ans="${n}">` + o.svg + '</g>';
      b += txt(bx.x + bx.w / 2 - 3, bx.y + bx.h - 8.5, T('pr_count_howmany'), { size: 4.2, w: 700, anchor: 'end', max: bx.w / 2 - 6 }) + D.answerBox(bx.x + bx.w / 2 + 1, bx.y + bx.h - 19, 17, 15);
    });
    return K.sheet(set, v, { n: max }, b, answersOf(ns));
  }

  // ---------- ten frames ----------
  // A ten frame at x,y (cell c mm) with n counters, filled left to right, top row first.
  function tenFrame(x, y, c, n) {
    let out = `<g class="pr-frame" data-count="${n}">` + rect(x, y, c * 5, c * 2, { r: 1, w: 0.55 }) + line(x, y + c, x + c * 5, y + c, { w: 0.4 });
    for (let i = 1; i < 5; i++) out += line(x + c * i, y, x + c * i, y + c * 2, { w: 0.4 });
    for (let i = 0; i < n; i++) out += circle(x + c * (i % 5) + c / 2, y + c * Math.floor(i / 5) + c / 2, c * 0.36, { fill: BAND, w: 0.45, attr: 'class="pr-counter"' });
    return out + '</g>';
  }
  function tenFrameSheet(set, v, seed) {
    const make = v === 'make10', r = D.rng(D.hash('tf' + v) + (seed || 0) * 7919);
    const ns = make ? distinct(r, 1, 9, 6) : distinct(r, 1, 10, 6), boxes = grid(2, 3, TOP + 2, AT, 6, 4.5), c = 13;
    let b = '';
    boxes.forEach((bx, i) => {
      const n = ns[i], fx = bx.x + (bx.w - c * 5) / 2, fy = bx.y + 7;
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1) + `<g class="pr-q" data-n="${n}" data-ans="${make ? 10 - n : n}">` + tenFrame(fx, fy, c, n) + '</g>';
      const y = bx.y + bx.h - 7.5;
      if (make) {
        const cx = bx.x + bx.w / 2;
        b += `<g class="pr-sum" data-a="${n}" data-b="${10 - n}" data-op="+" data-ans="10" data-blank="b">` + num(cx - 21, y, n, 9, { anchor: 'middle' }) + num(cx - 11, y, '+', 9, { anchor: 'middle' }) +
          D.answerBox(cx - 5, y - 10, 13, 13) + num(cx + 15, y, '=', 9, { anchor: 'middle' }) + num(cx + 27, y, 10, 9, { anchor: 'middle' }) + '</g>';
      } else b += txt(bx.x + bx.w / 2 - 3, y - 1, T('pr_count_howmany'), { size: 4.2, w: 700, anchor: 'end', max: bx.w / 2 - 6 }) + D.answerBox(bx.x + bx.w / 2 + 1, y - 11.5, 17, 15);
    });
    return K.sheet(set, v, {}, b, answersOf(ns.map(n => (make ? 10 - n : n))), make ? { title: 'pr_tenframe_title2', how: 'pr_tenframe_how2', goal: 'pr_tenframe_goal2' } : null);
  }

  // ---------- number bonds (part-whole pictures) ----------
  function bondsSheet(set, v, seed) {
    const N = Number(v), r = D.rng(D.hash('bonds' + v) + (seed || 0) * 7919);
    const parts = N === 5 ? r.shuffle([0, 1, 2, 3, 4, 5]) : distinct(r, N === 10 ? 0 : 1, N === 10 ? 10 : 19, 9);
    const cols = 3, rowsN = Math.ceil(parts.length / cols), boxes = grid(cols, rowsN, TOP + 2, AT, 5, 4.5);
    let b = '';
    const ans = [];
    boxes.forEach((bx, i) => {
      const a = parts[i], miss = N - a, R = Math.min(10.5, bx.h * 0.132), cx = bx.x + bx.w / 2, wy = bx.y + 6 + R, py = wy + R * 2.9, dx = R * 1.75;
      const left = r.next() < 0.5;                       // which part is given
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1);
      b += `<g class="pr-bond" data-whole="${N}" data-given="${a}" data-ans="${miss}">` +
        line(cx, wy, cx - dx, py, { w: 0.5 }) + line(cx, wy, cx + dx, py, { w: 0.5 }) +
        circle(cx, wy, R, { fill: '#fff', w: 0.55 }) + circle(cx - dx, py, R, { fill: '#fff', w: 0.55 }) + circle(cx + dx, py, R, { fill: '#fff', w: 0.55 }) +
        num(cx, wy + R * 0.42, N, R * 1.15, { anchor: 'middle' }) + num(left ? cx - dx : cx + dx, py + R * 0.42, a, R * 1.15, { anchor: 'middle' }) + '</g>';
      // …and the sum it shows, to write
      const y = bx.y + bx.h - 6, u = Math.min(12, (bx.w - 16) / 4.4);
      b += D.writeLine(cx - u * 2.1, y, u) + num(cx - u * 0.75, y - 0.6, '+', 6.5, { anchor: 'middle', fill: MID }) + D.writeLine(cx - u * 0.4, y, u) + num(cx + u * 0.95, y - 0.6, '=', 6.5, { anchor: 'middle', fill: MID }) + D.writeLine(cx + u * 1.3, y, u);
      ans.push(miss);
    });
    return K.sheet(set, v, { n: N }, b, answersOf(ans));
  }

  // ---------- adding and taking away ----------
  function numberLine(y, max) {
    const x0 = 6, x1 = W - 6, step = (x1 - x0) / max;
    let out = `<g class="pr-numline" data-max="${max}">` + line(x0 - 4, y, x1 + 4, y, { w: 0.5 });
    for (let i = 0; i <= max; i++) out += line(x0 + step * i, y - 2.2, x0 + step * i, y + 2.2, { w: 0.45 }) + txt(x0 + step * i, y + 7.4, String(i), { size: max > 10 ? 3.7 : 4.6, w: 700, anchor: 'middle', fam: HEAD });
    return out + '</g>';
  }
  // The questions of one adding or taking-away sheet: [[a, b], …] without repeats.
  function sums(op, v, r) {
    const out = [], seen = new Set();
    const take = (a, b) => { const k = a + ',' + b; if (seen.has(k)) return false; seen.add(k); out.push([a, b]); return true; };
    const add = op === '+';
    let guard = 0;
    if (v === 'p5') { while (out.length < 6 && guard++ < 500) { if (add) { const a = r.int(1, 4); take(a, r.int(1, 5 - a)); } else { const a = r.int(2, 5); take(a, r.int(1, a - 1)); } } }
    else if (v === '10') {
      while (out.length < 12 && guard++ < 900) {
        if (add) { const a = r.int(0, 9); take(a, r.int(a === 0 ? 1 : (out.length < 11 ? 1 : 0), 10 - a)); } else { const a = r.int(2, 10); take(a, r.int(out.length < 11 ? 1 : 0, a)); }
      }
    } else if (v === '20') {
      while (out.length < 14 && guard++ < 900) {
        if (add) { const a = r.int(2, 17); const b = r.int(Math.max(1, (out.length < 9 ? 11 : 4) - a), Math.min(12, 20 - a)); if (b >= 1) take(a, b); }
        else { const a = r.int(out.length < 9 ? 11 : 6, 20); take(a, r.int(1, Math.min(a, 12))); }
      }
    } else {                                              // two-digit numbers, set out in columns: 6 without carrying, 6 with
      while (out.length < 12 && guard++ < 4000) {
        const carry = out.length >= 6, a = r.int(11, 88), b = r.int(11, 88);
        if (add) { if (a + b > 99 || ((a % 10) + (b % 10) > 9) !== carry) continue; take(a, b); }
        else { if (a <= b || ((a % 10) < (b % 10)) !== carry) continue; take(a, b); }
      }
    }
    return out;
  }
  function sumsSheet(set, v, seed) {
    const op = set.id === 'add' ? '+' : MINUS, add = op === '+', r = D.rng(D.hash(set.id + v) + (seed || 0) * 7919);
    const qs = sums(add ? '+' : '-', v, r), ans = qs.map(([a, b]) => (add ? a + b : a - b));
    const data = (a, b) => `class="pr-sum" data-a="${a}" data-b="${b}" data-op="${add ? '+' : '-'}" data-ans="${add ? a + b : a - b}"`;
    let b = '';
    if (v === 'p5') {                                      // with pictures to count, six boxes
      const boxes = grid(2, 3, TOP + 2, AT, 6, 4.5), shapes = r.shuffle(D.COUNTABLE), R = 5.2, P = 12.6;
      boxes.forEach((bx, i) => {
        const [a, c] = qs[i], cx = bx.x + bx.w / 2, py = bx.y + 18, ny = bx.y + bx.h - 9;
        b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1) + `<g ${data(a, c)}>`;
        if (add) {
          const total = (a + c) * P - (P - 2 * R) + 12, x1 = cx - total / 2, x2 = x1 + (a - 1) * P + R * 2 + 12;
          b += `<g class="pr-count" data-count="${a}">` + Array.from({ length: a }, (_, k) => shape(shapes[i], x1 + R + k * P, py, R)).join('') + '</g>';
          b += num(x2 - 6.2, py + 3.2, '+', 9, { anchor: 'middle' });
          b += `<g class="pr-count" data-count="${c}">` + Array.from({ length: c }, (_, k) => shape(shapes[i], x2 + R + k * P, py, R)).join('') + '</g>';
        } else {                                           // a pictures, the last c crossed out
          const x1 = cx - (a * P - (P - 2 * R)) / 2;
          b += `<g class="pr-count" data-count="${a}" data-out="${c}">` + Array.from({ length: a }, (_, k) => {
            const x = x1 + R + k * P, gone = k >= a - c;
            return shape(shapes[i], x, py, R, { cls: gone ? 'pr-out' : '' }) + (gone ? line(x - R, py + R, x + R, py - R, { w: 0.7 }) + line(x - R, py - R, x + R, py + R, { w: 0.7 }) : '');
          }).join('') + '</g>';
        }
        b += num(cx - 30, ny, a, 10, { anchor: 'middle' }) + num(cx - 18, ny, op, 10, { anchor: 'middle' }) + num(cx - 6, ny, c, 10, { anchor: 'middle' }) + num(cx + 6, ny, '=', 10, { anchor: 'middle' }) + D.answerBox(cx + 13, ny - 11, 15, 14);
        b += '</g>';
      });
    } else if (v === '100') {                              // in columns
      const boxes = grid(4, 3, TOP + 4, AT - 2, 6, 6);
      boxes.forEach((bx, i) => {
        const [a, c] = qs[i], rx = bx.x + bx.w - 8, y1 = bx.y + 18;
        // each digit in its own column, so tens stand over tens and ones over ones
        const cols = (n, y) => String(n).split('').reverse().map((d, k) => num(rx - 3.5 - k * 8.6, y, d, 11, { anchor: 'middle' })).join('');
        b += tagNo(bx.x, bx.y, i + 1) + `<g ${data(a, c)}>` + cols(a, y1) + cols(c, y1 + 14) +
          num(bx.x + 9, y1 + 14, op, 11, { anchor: 'middle' }) + line(bx.x + 4, y1 + 18.5, bx.x + bx.w - 4, y1 + 18.5, { w: 0.6 }) + '</g>';
      });
    } else {                                               // in a line, with a number line to help
      const max = Number(v), rowsN = qs.length / 2, top = TOP + 22, pitch = (AT - top - 2) / rowsN;
      b += numberLine(TOP + 7, max);
      qs.forEach(([a, c], i) => {
        const col = i < rowsN ? 0 : 1, x = col * 96 + 10, y = top + pitch * (i % rowsN) + pitch * 0.68, s = max > 10 ? 8.6 : 9.4;
        b += txt(x - 8, y - 1, (i + 1) + '.', { size: 3.4, w: 700, fill: MID }) + `<g ${data(a, c)}>` + num(x + 9, y, a, s, { anchor: 'middle' }) + num(x + 22, y, op, s, { anchor: 'middle' }) + num(x + 35, y, c, s, { anchor: 'middle' }) + num(x + 48, y, '=', s, { anchor: 'middle' }) + D.writeLine(x + 55, y + 1, 22) + '</g>';
      });
    }
    const key = 'pr_' + set.id + (v === 'p5' ? '_p' : v === '100' ? '_c' : '');
    return K.sheet(set, v, { n: v === 'p5' ? 5 : v }, b, answersOf(ans), { title: key + '_title', how: key + '_how', goal: key + '_goal' });
  }

  // ---------- arrays and times tables ----------
  // rows × cols dots, centred on cx, top at y; pitch p.
  function dots(rowsN, cols, cx, y, p, rad) {
    let out = '';
    for (let i = 0; i < rowsN; i++) for (let j = 0; j < cols; j++) out += circle(cx - ((cols - 1) * p) / 2 + j * p, y + rad + i * p, rad, { fill: BAND, w: 0.4, attr: 'class="pr-dot"' });
    return `<g class="pr-array" data-rows="${rowsN}" data-cols="${cols}">${out}</g>`;
  }
  function arraysSheet(set, v, seed) {
    const r = D.rng(D.hash('arrays') + (seed || 0) * 7919), boxes = grid(2, 3, TOP + 2, AT, 6, 4.5), seen = new Set(), qs = [];
    while (qs.length < 6) { const a = r.int(2, 5), c = r.int(2, 10), k = a + 'x' + c; if (!seen.has(k)) { seen.add(k); qs.push([a, c]); } }
    let b = '';
    boxes.forEach((bx, i) => {
      const [a, c] = qs[i], cx = bx.x + bx.w / 2, p = 6.3;
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1) + `<g class="pr-q" data-ans="${a * c}">` + dots(a, c, cx, bx.y + 6 + (5 - a) * p / 2, p, 2.2) + '</g>';
      const y1 = bx.y + bx.h - 14.5, y2 = bx.y + bx.h - 3.5, bw = 9, bh = 8.4;
      b += D.answerBox(cx - 26, y1 - bh + 1.5, bw, bh) + txt(cx, y1, T('pr_arrays_rowsof'), { size: 4.2, w: 700, anchor: 'middle', max: 30 }) + D.answerBox(cx + 17, y1 - bh + 1.5, bw, bh);
      b += D.answerBox(cx - 33, y2 - bh + 1.5, bw, bh) + num(cx - 19.5, y2, TIMES, 7, { anchor: 'middle' }) + D.answerBox(cx - 15, y2 - bh + 1.5, bw, bh) + num(cx - 1.5, y2, '=', 7, { anchor: 'middle' }) + D.answerBox(cx + 3, y2 - bh + 1.5, bw + 4, bh);
    });
    return K.sheet(set, v, {}, b, answersOf(qs.map(([a, c]) => `${a} ${TIMES} ${c} = ${a * c}`)));
  }
  function timesSheet(set, v, seed) {
    const N = Number(v), r = D.rng(D.hash('times' + v) + (seed || 0) * 7919);
    let b = '';
    // three arrays: 2, 3 and 4 rows of N
    [2, 3, 4].forEach((k, i) => {
      const bw = 58, x = i * 64, cx = x + bw / 2, p = Math.min(6.4, 50 / N), rad = Math.min(2.2, p * 0.36);
      b += rect(x, TOP + 2, bw, 42, { r: 3, c: SOFT, w: 0.35 }) + `<g class="pr-q" data-ans="${k * N}">` + dots(k, N, cx, TOP + 5 + (4 - k) * p / 2, p, rad) + '</g>';
      b += `<g class="pr-sum" data-a="${k}" data-b="${N}" data-op="x" data-ans="${k * N}">` + num(cx - 17, TOP + 40, k, 7, { anchor: 'middle' }) + num(cx - 10, TOP + 40, TIMES, 7, { anchor: 'middle' }) + num(cx - 2, TOP + 40, N, 7, { anchor: 'middle' }) + num(cx + 6.5, TOP + 40, '=', 7, { anchor: 'middle' }) + D.answerBox(cx + 11, TOP + 32.5, 13, 9.5) + '</g>';
    });
    // the table in order, then mixed up
    const order = Array.from({ length: 12 }, (_, i) => i + 1), mixed = r.shuffle(order), top = TOP + 49, pitch = (AT - top - 2) / 12;
    b += txt(8, top + 1, T('pr_times_inorder'), { size: 3.6, w: 700, fill: MID }) + txt(104, top + 1, T('pr_times_mixed'), { size: 3.6, w: 700, fill: MID });
    [order, mixed].forEach((list, col) => list.forEach((k, i) => {
      const x = col * 96 + 8, y = top + 4 + pitch * i + pitch * 0.7, s = Math.min(8.2, pitch * 0.72);
      b += `<g class="pr-sum" data-a="${k}" data-b="${N}" data-op="x" data-ans="${k * N}">` + num(x + 9, y, k, s, { anchor: 'middle' }) + num(x + 21, y, TIMES, s, { anchor: 'middle' }) + num(x + 33, y, N, s, { anchor: 'middle' }) + num(x + 45, y, '=', s, { anchor: 'middle' }) + D.writeLine(x + 52, y + 1, 22) + '</g>';
    }));
    return K.sheet(set, v, { n: N }, b, T('pr_times_answers', { n: N }) + ' ' + order.map(k => k * N).join(', '));
  }

  // ---------- first fractions ----------
  // A shape cut into d equal parts, the first n marked `on`. kind: 'circle' | 'bar' | 'square' (4 parts only).
  function fracShape(kind, d, n, cx, cy, size, shade) {
    const part = (dd, i) => `<path class="pr-part${i < n ? ' on' : ''}" d="${dd}" fill="${i < n && shade ? '#cfd6da' : '#fff'}" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`;
    let out = '';
    if (kind === 'circle') {
      const R = size / 2;
      for (let i = 0; i < d; i++) {
        const a0 = (-90 + i * 360 / d) * Math.PI / 180, a1 = (-90 + (i + 1) * 360 / d) * Math.PI / 180;
        out += part(`M${f(cx)} ${f(cy)}L${f(cx + R * Math.cos(a0))} ${f(cy + R * Math.sin(a0))}A${f(R)} ${f(R)} 0 ${d === 1 ? 1 : 0} 1 ${f(cx + R * Math.cos(a1))} ${f(cy + R * Math.sin(a1))}Z`, i);
      }
    } else if (kind === 'square') {
      const h = size / 2;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], k) => { out += part(`M${f(cx - h + i * h)} ${f(cy - h + j * h)}h${f(h)}v${f(h)}h${f(-h)}Z`, k); });
    } else {
      const w = size * 1.5, h = size * 0.56, pw = w / d;
      for (let i = 0; i < d; i++) out += part(`M${f(cx - w / 2 + i * pw)} ${f(cy - h / 2)}h${f(pw)}v${f(h)}h${f(-pw)}Z`, i);
    }
    return `<g class="pr-frac" data-n="${n}" data-d="${d}" data-kind="${kind}">${out}</g>`;
  }
  // n over d, written as a fraction (or two boxes to write it in).
  const fraction = (cx, y, n, d, size) => num(cx, y - size * 0.25, n, size, { anchor: 'middle' }) + line(cx - size * 0.55, y, cx + size * 0.55, y, { w: 0.55 }) + num(cx, y + size * 0.95, d, size, { anchor: 'middle' });
  const gcd = (a, c) => (c ? gcd(c, a % c) : a);
  function fractionsSheet(set, v, seed) {
    const r = D.rng(D.hash('frac' + v) + (seed || 0) * 7919), boxes = grid(2, 3, TOP + 2, v === 'name' ? AT : BOTTOM - 1, 6, 4.5);
    const kinds = d => (d === 4 ? ['circle', 'bar', 'square'] : ['circle', 'bar']);
    let qs;
    if (v === 'colour') qs = r.shuffle([[1, 2], [1, 4], [1, 3], [3, 4], [2, 3], [2, 4]]);
    else {
      const pool = [];
      [2, 3, 4, 5, 6, 8].forEach(d => { for (let n = 1; n < d; n++) if (gcd(n, d) === 1) pool.push([n, d]); });
      qs = [[1, 2], r.pick([[1, 4], [3, 4]]), r.pick([[1, 3], [2, 3]])].concat(r.shuffle(pool.filter(([, d]) => d > 4)).slice(0, 3));
      qs = r.shuffle(qs);
    }
    let b = '', lastKind = '';
    boxes.forEach((bx, i) => {
      const [n, d] = qs[i];
      let kind = r.pick(kinds(d)); if (kind === lastKind) kind = kinds(d).find(k => k !== kind) || kind; lastKind = kind;
      const cx = bx.x + 30, cy = bx.y + bx.h / 2 + 1;
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1);
      b += `<g class="pr-q" data-ans="${n}/${d}">` + fracShape(kind, d, v === 'name' ? n : 0, cx, cy, kind === 'bar' ? 34 : 44, v === 'name') + '</g>';
      const tx = bx.x + bx.w - 17;
      if (v === 'colour') b += txt(tx, cy - 13, T('pr_fractions_colour'), { size: 4.4, w: 700, anchor: 'middle', max: 30 }) + `<g class="pr-ask" data-n="${n}" data-d="${d}">` + fraction(tx, cy + 2, n, d, 9) + '</g>';
      else b += D.answerBox(tx - 7, cy - 15.5, 14, 13) + line(tx - 9, cy, tx + 9, cy, { w: 0.6 }) + D.answerBox(tx - 7, cy + 2.5, 14, 13);
    });
    return K.sheet(set, v, {}, b, v === 'name' ? answersOf(qs.map(([n, d]) => n + '/' + d)) : '', v === 'name' ? { title: 'pr_fractions_title2', how: 'pr_fractions_how2', goal: 'pr_fractions_goal2' } : null);
  }

  // ---------- telling the time ----------
  function clockFace(cx, cy, R, h, m) {
    const blank = h == null;                              // a face without hands, for the child to draw them
    let out = (blank ? `<g class="pr-clock is-blank">` : `<g class="pr-clock" data-h="${h}" data-m="${m}">`) + circle(cx, cy, R, { fill: '#fff', w: 0.7 });
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      out += line(cx + (R - 2) * Math.cos(a), cy + (R - 2) * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a), { w: 0.45 });
      out += txt(cx + (R - 5.6) * Math.cos(a), cy + (R - 5.6) * Math.sin(a) + 1.5, String(i), { size: 4.1, w: 700, anchor: 'middle', fam: HEAD });
    }
    if (blank) return out + circle(cx, cy, 1.1, { fill: INK, w: 0 }) + '</g>';
    const ha = ((h % 12) * 30 + m * 0.5 - 90) * Math.PI / 180, ma = (m * 6 - 90) * Math.PI / 180;
    out += `<path class="pr-hand-h" d="M${f(cx)} ${f(cy)}L${f(cx + R * 0.42 * Math.cos(ha))} ${f(cy + R * 0.42 * Math.sin(ha))}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
    out += `<path class="pr-hand-m" d="M${f(cx)} ${f(cy)}L${f(cx + R * 0.62 * Math.cos(ma))} ${f(cy + R * 0.62 * Math.sin(ma))}" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`;
    return out + circle(cx, cy, 1.1, { fill: INK, w: 0 }) + '</g>';
  }
  const timeText = (h, m) => h + ':' + String(m).padStart(2, '0');
  function clockSheet(set, v, seed) {
    const r = D.rng(D.hash('clock' + v) + (seed || 0) * 7919), boxes = grid(2, 3, TOP + 2, AT, 6, 4.5);
    const hours = distinct(r, 1, 12, 6), qs = hours.map((h, i) => [h, v === 'half' ? (i % 3 === 2 ? 0 : 30) : 0]);
    let b = '';
    boxes.forEach((bx, i) => {
      const [h, m] = qs[i], cx = bx.x + 30, cy = bx.y + bx.h / 2;
      b += rect(bx.x, bx.y, bx.w, bx.h, { r: 3, c: SOFT, w: 0.35 }) + tagNo(bx.x, bx.y, i + 1) + `<g class="pr-q" data-ans="${timeText(h, m)}">` + clockFace(cx, cy, 24, h, m) + '</g>';
      const tx = bx.x + bx.w - 30;
      b += D.answerBox(tx, cy - 7, 11, 13) + num(tx + 13.4, cy + 3.2, ':', 9, { anchor: 'middle' }) + D.answerBox(tx + 16, cy - 7, 11, 13);
    });
    return K.sheet(set, v, {}, b, answersOf(qs.map(([h, m]) => timeText(h, m))), v === 'half' ? { title: 'pr_clock_title2', how: 'pr_clock_how2', goal: 'pr_clock_goal2' } : null);
  }

  // ---------- the catalogue ----------
  const add = K.add;
  add({ id: 'numtrace', cat: 'maths', icon: '✏️', ages: [4, 5], variants: ['1-5', '6-10'], label: v => v.replace('-', '–'), build(v) { return numTrace(this, v); } });
  add({ id: 'count', cat: 'maths', icon: '🔢', ages: [4, 5], variants: ['5', '10'], fresh: true, label: v => T('pr_upto', { n: v }), build(v, s) { return countSheet(this, v, s); } });
  add({ id: 'tenframe', cat: 'maths', icon: '🔟', ages: [4, 6], variants: ['count', 'make10'], fresh: true, label: v => T(v === 'make10' ? 'pr_tenframe_v2' : 'pr_tenframe_v1'), build(v, s) { return tenFrameSheet(this, v, s); } });
  add({ id: 'bonds', cat: 'maths', icon: '🍒', ages: [5, 7], variants: ['5', '10', '20'], fresh: true, label: v => T('pr_upto', { n: v }), build(v, s) { return bondsSheet(this, v, s); } });
  add({ id: 'add', cat: 'maths', icon: '➕', ages: [5, 8], variants: ['p5', '10', '20', '100'], fresh: true, label: v => T('pr_upto', { n: v === 'p5' ? 5 : v }), build(v, s) { return sumsSheet(this, v, s); } });
  add({ id: 'sub', cat: 'maths', icon: '➖', ages: [5, 8], variants: ['p5', '10', '20', '100'], fresh: true, label: v => T('pr_upto', { n: v === 'p5' ? 5 : v }), build(v, s) { return sumsSheet(this, v, s); } });
  add({ id: 'clock', cat: 'maths', icon: '🕒', ages: [5, 7], variants: ['oclock', 'half'], fresh: true, label: v => T(v === 'half' ? 'pr_clock_v2' : 'pr_clock_v1'), build(v, s) { return clockSheet(this, v, s); } });
  add({ id: 'fractions', cat: 'maths', icon: '🍕', ages: [6, 9], variants: ['colour', 'name'], fresh: true, label: v => T(v === 'name' ? 'pr_fractions_v2' : 'pr_fractions_v1'), build(v, s) { return fractionsSheet(this, v, s); } });
  add({ id: 'arrays', cat: 'maths', icon: '🔵', ages: [7, 10], variants: null, fresh: true, build(v, s) { return arraysSheet(this, null, s); } });
  add({ id: 'times', cat: 'maths', icon: '✖️', ages: [7, 10], variants: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], fresh: true, label: v => TIMES + v, build(v, s) { return timesSheet(this, v, s); } });

  PR.maths = { tenFrame, fracShape, clockFace, dots, objects, grid, tagNo, num, numberLine, answersOf, distinct, sums };
})();
