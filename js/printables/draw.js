/* Printable worksheets: the drawing kit shared by every sheet (js/printables/sheets.js).
   A sheet is ONE vector picture, 186 × 248 mm (3:4). That size fits inside A4 and US Letter with any printer margin, so
   nothing is ever cut off or pushed to a second page (css/printables.css prints it at min(100%, 186mm) wide).
   Black and white, thin lines, no filled areas: it saves ink and photocopies well. Units below are millimetres.
   Needs js/printables/glyphs.js (the handwriting letters) and the site's fonts (Fredoka, Nunito). */
(function () {
  const PR = window.IK_PR = window.IK_PR || {};
  const Gy = PR.glyphs, f = Gy.f;
  const W = 186, H = 248;
  const TOP = 29, BOTTOM = 234;                  // the part of the page a sheet's own content may use
  const INK = '#1d1d1d', MID = '#5c6468', SOFT = '#8c969b', FAINT = '#c4ccd0', BAND = '#e3e8ea', TRACE = '#59646a';
  const HEAD = "Fredoka, 'Baloo 2', 'Comic Sans MS', system-ui, sans-serif";
  const BODY = "Nunito, system-ui, -apple-system, 'Segoe UI', sans-serif";
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Where the site's files are (the app runs at the site's root; a public page may sit in a folder).
  const BASE = (function () { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/js\/printables\/draw\.js(\?.*)?$/, '') : ''; })();

  // ---------- text ----------
  let ctx = null;
  // Width in mm of a text set in `size` mm (measured with the real font once it has loaded: PR.ready()).
  function measure(text, size, weight, fam) {
    if (!ctx) ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${weight || 400} 100px ${fam || BODY}`;
    return ctx.measureText(String(text)).width / 100 * size;
  }
  // The inked part of a text, in mm from the place where it starts: [left edge, right edge]
  // (a letter can hang outside its own room: the tail of a j goes to the left of it).
  function ink(text, size, weight, fam) {
    measure('', size, weight, fam);
    const m = ctx.measureText(String(text));
    return [-m.actualBoundingBoxLeft / 100 * size, m.actualBoundingBoxRight / 100 * size];
  }
  // One line of text. o: size (mm), w (weight), fam, anchor, fill, max (mm: the text is made smaller to fit), ls, rot.
  function txt(x, y, s, o) {
    o = o || {};
    let size = o.size || 4;
    const fam = o.fam || BODY, w = o.w || 600;
    let small = '';
    if (o.max) { const m = measure(s, size, w, fam); if (m > o.max) { const was = size; size = Math.max(size * 0.6, size * o.max / m * 0.998); small = ` data-shrunk="${f(size / was)}"`; } }
    // (only a text that is still too wide at 60% is squeezed; the check script makes sure there is none)
    const fit = (o.max && measure(s, size, w, fam) > o.max + 0.05 ? ` textLength="${f(o.max)}" lengthAdjust="spacingAndGlyphs"` : '') + small;
    return `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${f(size)}" font-weight="${w}" fill="${o.fill || INK}"` +
      `${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${fit}${o.attr ? ' ' + o.attr : ''}>${esc(s)}</text>`;
  }
  // Breaks a text into lines no wider than max mm.
  function wrap(text, size, weight, fam, max) {
    // French puts a space before ? ! : ; and inside « »: a line never breaks there.
    const words = String(text).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(/[ \t\n]+/).filter(Boolean), lines = [];
    let cur = '';
    words.forEach(wd => {
      const tryIt = cur ? cur + ' ' + wd : wd;
      if (cur && measure(tryIt, size, weight, fam) > max) { lines.push(cur); cur = wd; } else cur = tryIt;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  // A paragraph: wrapped lines from x,y (first baseline). Returns { svg, h } (h = height used).
  function para(x, y, text, o) {
    o = o || {};
    const size = o.size || 4, lh = o.lh || size * 1.32, fam = o.fam || BODY, w = o.w || 600;
    let lines = wrap(text, size, w, fam, o.max || W);
    if (o.lines && lines.length > o.lines) lines = wrap(text, size * 0.88, w, fam, o.max || W).slice(0, o.lines + 1);
    return { svg: lines.map((ln, i) => txt(x, y + i * lh, ln, Object.assign({}, o, { size: lines.length > (o.lines || 99) ? size * 0.88 : size }))).join(''), h: lines.length * lh, n: lines.length };
  }

  // ---------- simple marks ----------
  const line = (x1, y1, x2, y2, o) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" fill="none" stroke="${(o && o.c) || INK}" stroke-width="${(o && o.w) || 0.35}"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linecap="round"/>`;
  // A box. Its lines stay on the page: a box that starts at the page's left edge or ends at its right edge is drawn half a
  // line's width further in. (A line that runs along the very edge is cut in half there and prints thinner than the rest.)
  const rect = (x, y, w, h, o) => {
    const half = ((o && o.w) || 0.4) / 2, l = x > -0.01 && x < half ? half : x, r = x + w < W + 0.01 && x + w > W - half ? W - half : x + w;
    return `<rect x="${f(l)}" y="${f(y)}" width="${f(r - l)}" height="${f(h)}" rx="${(o && o.r) != null ? o.r : 2.5}" fill="${(o && o.fill) || 'none'}" stroke="${(o && o.c) || INK}" stroke-width="${(o && o.w) || 0.4}"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o && o.attr ? ' ' + o.attr : ''}/>`;
  };
  const circle = (cx, cy, r, o) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${(o && o.fill) || 'none'}" stroke="${(o && o.c) || INK}" stroke-width="${(o && o.w) != null ? o.w : 0.4}"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o && o.attr ? ' ' + o.attr : ''}/>`;
  const path = (d, o) => `<path d="${d}" fill="${(o && o.fill) || 'none'}" stroke="${(o && o.c) || INK}" stroke-width="${(o && o.w) || 0.4}" stroke-linejoin="round" stroke-linecap="round"${o && o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o && o.attr ? ' ' + o.attr : ''}/>`;
  // A box to write an answer in.
  const answerBox = (x, y, w, h) => rect(x, y, w, h, { r: 2, w: 0.45, c: MID });
  // A line to write on.
  const writeLine = (x, y, w) => line(x, y, x + w, y, { c: MID, w: 0.35 });

  // ---------- random numbers that can be repeated (a sheet's "version") ----------
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const next = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = list => list[Math.floor(next() * list.length)];
    const shuffle = list => { const a2 = list.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; };
    return { next, int, pick, shuffle };
  }
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ---------- handwriting lines and letters ----------
  // The lines of one writing row. y = the writing line, xh = the height of a small letter (mm).
  // tail: also the faint line under the writing line (for g, j, p, q, y).
  function rows(x, y, w, xh, tail) {
    // The guide lines stay pale and thin (the middle one in long dashes), so dotted letters to trace stand out clearly.
    return `<g class="pr-lines">` +
      line(x, y - 2 * xh, x + w, y - 2 * xh, { c: FAINT, w: 0.22 }) +
      line(x, y - xh, x + w, y - xh, { c: FAINT, w: 0.2, dash: '3.2 2.4' }) +
      line(x, y, x + w, y, { c: MID, w: 0.4 }) +
      (tail ? line(x, y + xh, x + w, y + xh, { c: FAINT, w: 0.2 }) : '') + `</g>`;
  }
  // Walks `dist` units along a list of points; returns the point there and the direction of travel.
  function along(pts, dist) {
    let left = dist;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], len = Math.hypot(dx, dy);
      if (!len) continue;
      if (left <= len) return { x: pts[i - 1][0] + dx * left / len, y: pts[i - 1][1] + dy * left / len, dx: dx / len, dy: dy / len, i };
      left -= len;
    }
    const n = pts.length - 1, dx = n ? pts[n][0] - pts[n - 1][0] : 0, dy = n ? pts[n][1] - pts[n - 1][1] : 1, len = Math.hypot(dx, dy) || 1;
    return { x: pts[n][0], y: pts[n][1], dx: dx / len, dy: dy / len, i: n };
  }
  const lengthOf = pts => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  // Where each stroke's numbered start dot goes: at the start of the stroke; a dot that would sit on an earlier one
  // (B, D, E: the second stroke starts where the first did) moves a little way along its own stroke.
  function startDots(ch) {
    const dots = [];
    Gy.strokes(ch).forEach(st => {
      const pts = Gy.points(st);
      let p = { x: pts[0][0], y: pts[0][1], at: 0 }, step = 0;
      while (dots.some(d => Math.hypot(d.x - p.x, d.y - p.y) < 24) && step < 3) { step++; const a = along(pts, 25 * step); p = { x: a.x, y: a.y, at: 25 * step }; }
      dots.push(p);
    });
    return dots;
  }

  /* One letter (or digit). x = its left edge, y = the writing line, xh = the height of a small letter in mm.
     mode 'model'  the big example: a wide pale letter, a thin line with arrows that shows the pencil's way (it runs just
                   beside the middle, so "down, then back up" shows as two lines), and a numbered dot where each stroke starts
          'solid'  a plain dark letter (the example at the start of a row, and words to read)
          'dash'   a grey dotted letter to trace, with a dot where the pencil starts
          'trace'  the same without the start dot (words and sentences for children who know their letters)
          'dots'   only the start dot (write it on your own) */
  function letter(ch, x, y, xh, mode) {
    const s = xh / 100, sts = Gy.strokes(ch);
    if (!sts.length) return '';
    const P = (px, py) => [x + px * s, y + py * s];
    let out = `<g class="pr-letter pr-${mode}" data-ch="${esc(ch)}">`;
    if (mode === 'dots') {
      const p0 = Gy.points(sts[0])[0], q = P(p0[0], p0[1]);
      return out + circle(q[0], q[1], Math.max(0.55, xh * 0.07), { fill: MID, c: 'none', w: 0 }) + '</g>';
    }
    if (mode === 'solid' || mode === 'dash' || mode === 'trace') {
      const solid = mode === 'solid', sw = solid ? Math.max(0.5, xh * 0.09) : Math.max(0.8, xh * 0.085);
      sts.forEach(st => {
        if (Gy.isDot(st)) { const p = Gy.points(st)[0], q = P(p[0], p[1]); out += circle(q[0], q[1], sw * 0.8, { fill: solid ? INK : TRACE, c: 'none', w: 0 }); return; }
        out += `<path d="${Gy.pathD(st, s, x, y)}" fill="none" stroke="${solid ? INK : TRACE}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"` +
          (solid ? '' : ` stroke-dasharray="${f(sw * 0.12)} ${f(sw * 1.75)}"`) + '/>';
      });
      if (mode === 'dash') {
        const p0 = Gy.points(sts[0])[0], q = P(p0[0], p0[1]);
        out += circle(q[0], q[1], Math.max(0.6, xh * 0.08), { fill: INK, c: 'none', w: 0 });
      }
      return out + '</g>';
    }
    // ---- the model ----
    const bw = 26 * s;
    sts.forEach(st => {
      if (Gy.isDot(st)) { const p = Gy.points(st)[0], q = P(p[0], p[1]); out += circle(q[0], q[1], bw * 0.5, { fill: BAND, c: 'none', w: 0 }); return; }
      out += `<path d="${Gy.pathD(st, s, x, y)}" fill="none" stroke="${BAND}" stroke-width="${f(bw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    const OFF = 4.6, HEAD_L = 11, HEAD_W = 5.2, dots = startDots(ch);
    sts.forEach((st, si) => {
      if (Gy.isDot(st)) return;
      const pts = Gy.points(st);
      // The guide: the stroke moved a little to the right of the pencil's direction.
      const g = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let dx = b[0] - a[0], dy = b[1] - a[1];
        // At a turn-back (b, h, m, n, p, r: down, then up the same line) keep each side's own direction.
        if (i > 0 && i < pts.length - 1) {
          const ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1];
          if (ux * vx + uy * vy < -0.5 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) return [[p[0] - uy / Math.hypot(ux, uy) * OFF, p[1] + ux / Math.hypot(ux, uy) * OFF], [p[0] - vy / Math.hypot(vx, vy) * OFF, p[1] + vx / Math.hypot(vx, vy) * OFF]];
        }
        const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        return [[p[0] - dy * OFF, p[1] + dx * OFF]];
      }).flat();
      const from = dots[si].at + 17, to = Math.max(from + 4, lengthOf(g) - 3);
      // (the guide starts after the numbered dot)
      let d = '', acc = 0;
      for (let i = 1; i < g.length; i++) {
        const seg = Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]);
        const a0 = acc, a1 = acc + seg; acc = a1;
        if (a1 < from || a0 > to || !seg) continue;
        const t0 = Math.max(0, (from - a0) / seg), t1 = Math.min(1, (to - a0) / seg);
        const p0 = [g[i - 1][0] + (g[i][0] - g[i - 1][0]) * t0, g[i - 1][1] + (g[i][1] - g[i - 1][1]) * t0];
        const p1 = [g[i - 1][0] + (g[i][0] - g[i - 1][0]) * t1, g[i - 1][1] + (g[i][1] - g[i - 1][1]) * t1];
        const q0 = P(p0[0], p0[1]), q1 = P(p1[0], p1[1]);
        d += (d ? 'L' : 'M' + f(q0[0]) + ' ' + f(q0[1]) + 'L') + f(q1[0]) + ' ' + f(q1[1]);
      }
      if (d) out += `<path d="${d}" fill="none" stroke="${MID}" stroke-width="${f(Math.max(0.22, 1.5 * s))}" stroke-linecap="round" stroke-linejoin="round"/>`;
      // Arrowheads along the guide: one soon after the start, then about every 80 units, and one near the end.
      const gl = lengthOf(g), spots = [], a0 = dots[si].at;
      if (gl - a0 < 60) spots.push(a0 + (gl - a0) * 0.66);
      else { for (let a = a0 + 34; a < gl - 20; a += 78) spots.push(a); if (gl - spots[spots.length - 1] > 46) spots.push(gl - 8); }
      spots.forEach(a => {
        const h = along(g, a), tip = P(h.x + h.dx * HEAD_L * 0.5, h.y + h.dy * HEAD_L * 0.5);
        const b1 = P(h.x - h.dx * HEAD_L * 0.5 - h.dy * HEAD_W, h.y - h.dy * HEAD_L * 0.5 + h.dx * HEAD_W);
        const b2 = P(h.x - h.dx * HEAD_L * 0.5 + h.dy * HEAD_W, h.y - h.dy * HEAD_L * 0.5 - h.dx * HEAD_W);
        out += `<path class="pr-arrow" d="M${f(tip[0])} ${f(tip[1])}L${f(b1[0])} ${f(b1[1])}L${f(b2[0])} ${f(b2[1])}Z" fill="${INK}"/>`;
      });
    });
    dots.forEach((p, i) => {
      const q = P(p.x, p.y), r = 10.5 * s;
      out += `<g class="pr-start" data-n="${i + 1}">` + circle(q[0], q[1], r, { fill: INK, c: '#fff', w: 1.2 * s }) +
        txt(q[0], q[1] + r * 0.47, String(i + 1), { size: r * 1.35, w: 600, fam: HEAD, anchor: 'middle', fill: '#fff' }) + '</g>';
    });
    return out + '</g>';
  }
  // A word or sentence in handwriting letters. Returns { svg, w } (w = its width in mm).
  function word(text, x, y, xh, mode) {
    const L = Gy.layout(text), s = xh / 100;
    return { svg: L.items.map(it => letter(it.ch, x + it.x * s, y, xh, mode)).join(''), w: L.w * s };
  }

  // ---------- little pictures to count and colour (our own simple shapes; outline only) ----------
  // Each is drawn around 0,0 inside a circle of radius 1; shape(name, cx, cy, r) places it.
  const star = (n, ro, ri, rot) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n + (rot || -Math.PI / 2), r = i % 2 ? ri : ro; d += (i ? 'L' : 'M') + f(r * Math.cos(a)) + ' ' + f(r * Math.sin(a)); } return d + 'Z'; };
  const SHAPES = {
    circle: () => `<circle r="0.86"/>`,
    square: () => `<rect x="-0.8" y="-0.8" width="1.6" height="1.6" rx="0.12"/>`,
    triangle: () => `<path d="M0 -0.92L0.9 0.72L-0.9 0.72Z"/>`,
    star: () => `<path d="${star(5, 1, 0.45)}"/>`,
    heart: () => `<path d="M0 0.88C-0.35 0.55 -0.98 0.1 -0.98 -0.36C-0.98 -0.78 -0.45 -1 0 -0.52C0.45 -1 0.98 -0.78 0.98 -0.36C0.98 0.1 0.35 0.55 0 0.88Z"/>`,
    diamond: () => `<path d="M0 -0.98L0.72 0L0 0.98L-0.72 0Z"/>`,
    apple: () => `<path d="M0 -0.5C-0.5 -0.85 -0.95 -0.4 -0.9 0.1C-0.85 0.62 -0.45 0.95 0 0.8C0.45 0.95 0.85 0.62 0.9 0.1C0.95 -0.4 0.5 -0.85 0 -0.5Z"/><path d="M0 -0.5C0 -0.75 0.08 -0.9 0.2 -1" fill="none"/><path d="M0.12 -0.8C0.35 -1.02 0.62 -0.98 0.72 -0.86C0.55 -0.66 0.3 -0.66 0.12 -0.8Z"/>`,
    fish: () => `<path d="M-0.95 0C-0.6 -0.62 0.1 -0.68 0.5 -0.2L0.98 -0.58L0.98 0.58L0.5 0.2C0.1 0.68 -0.6 0.62 -0.95 0Z"/><circle cx="-0.55" cy="-0.1" r="0.07" fill="#1d1d1d"/>`,
    flower: () => [0, 72, 144, 216, 288].map(a => `<circle cx="${f(0.55 * Math.cos((a - 90) * Math.PI / 180))}" cy="${f(0.55 * Math.sin((a - 90) * Math.PI / 180))}" r="0.4"/>`).join('') + `<circle r="0.3"/>`,
    balloon: () => `<path d="M0 0.42C-0.6 0.3 -0.78 -0.2 -0.72 -0.5C-0.62 -0.9 -0.3 -1 0 -1C0.3 -1 0.62 -0.9 0.72 -0.5C0.78 -0.2 0.6 0.3 0 0.42Z"/><path d="M-0.1 0.56L0 0.42L0.1 0.56Z"/><path d="M0 0.56C0.14 0.7 -0.14 0.84 0 1" fill="none"/>`,
    moon: () => `<path d="M0.3 -0.92C-0.5 -0.9 -0.98 -0.4 -0.98 0.1C-0.98 0.62 -0.5 0.98 0.1 0.98C0.5 0.98 0.8 0.8 0.95 0.5C0.3 0.6 -0.2 0.2 -0.2 -0.3C-0.2 -0.6 0 -0.82 0.3 -0.92Z"/>`,
    cloud: () => `<path d="M-0.6 0.5C-1.05 0.5 -1.05 -0.12 -0.62 -0.14C-0.62 -0.62 -0.1 -0.72 0.1 -0.4C0.38 -0.7 0.9 -0.42 0.72 -0.06C1.08 0.02 1.02 0.5 0.62 0.5Z"/>`,
    leaf: () => `<path d="M-0.85 0.85C-0.95 -0.1 -0.3 -0.9 0.9 -0.9C0.9 0.3 0.1 0.95 -0.85 0.85Z"/><path d="M-0.85 0.85L0.45 -0.45" fill="none"/>`,
    sun: () => `<circle r="0.5"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a * Math.PI / 180), s2 = Math.sin(a * Math.PI / 180); return `<path d="M${f(0.66 * c)} ${f(0.66 * s2)}L${f(0.98 * c)} ${f(0.98 * s2)}" fill="none"/>`; }).join(''),
    drop: () => `<path d="M0 -0.98C0.25 -0.5 0.7 -0.1 0.7 0.32C0.7 0.72 0.38 0.98 0 0.98C-0.38 0.98 -0.7 0.72 -0.7 0.32C-0.7 -0.1 -0.25 -0.5 0 -0.98Z"/>`,
    ball: () => `<circle r="0.9"/><path d="M-0.9 0C-0.4 -0.4 0.4 -0.4 0.9 0M-0.9 0C-0.4 0.4 0.4 0.4 0.9 0" fill="none"/>`
  };
  const COUNTABLE = ['star', 'heart', 'apple', 'fish', 'flower', 'balloon', 'leaf', 'ball', 'drop', 'moon'];
  // o: fill (default white, to colour in), w (line width in mm), cls, attr
  function shape(name, cx, cy, r, o) {
    o = o || {};
    return `<g class="pr-obj${o.cls ? ' ' + o.cls : ''}" data-shape="${name}" transform="translate(${f(cx)} ${f(cy)}) scale(${f(r)})" fill="${o.fill || '#fff'}" stroke="${o.c || INK}" stroke-width="${f((o.w || 0.4) / r)}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${f(o.dash / r)} ${f(o.dash / r)}"` : ''}${o.attr ? ' ' + o.attr : ''}>${SHAPES[name]()}</g>`;
  }

  // A small pencil (our own drawing): "draw here". Its point is at the bottom left.
  const pencil = (cx, cy, size, c) => `<g class="pr-pencil" transform="translate(${f(cx)} ${f(cy)}) rotate(45) scale(${f(size / 10)})" fill="#fff" stroke="${c || MID}" stroke-width="${f(3 / size)}" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M-1.2 -5L1.2 -5L1.2 2.6L0 5L-1.2 2.6Z"/><path d="M-1.2 -3.6L1.2 -3.6M-1.2 2.6L1.2 2.6" fill="none"/></g>`;

  // ---------- the page ----------
  // The outline Brainy (from our colouring pictures) is too detailed for a footer; the footer uses the site's small logo.
  // o: tag (small line above the title), title, how (the one line a parent reads out), goal (the learning goal),
  //    body (the sheet's own drawing), answers (text for the grown-up's strip, or ''), id (the sheet's id).
  function page(o) {
    // The instruction: one line when it fits (a little smaller if needed), else two short lines.
    const howText = o.how || '';
    let how, howLines = 1;
    if (measure(howText, 3.9, 700, BODY) <= W) how = txt(0, 21.3, howText, { size: 3.9, w: 700 });
    else if (measure(howText, 3.5, 700, BODY) <= W) how = txt(0, 21.2, howText, { size: 3.5, w: 700 });
    else {
      // (a third line would not fit: the check script makes sure no instruction is ever that long)
      const ls = wrap(howText, 3.3, 700, BODY, W); howLines = ls.length;
      how = ls.slice(0, 2).map((ln, i) => txt(0, (ls.length === 1 ? 21.1 : 19.3) + i * 4, ln, { size: 3.3, w: 700, max: W })).join('');
    }
    const goal = o.goal ? txt(W, 244.9, o.goal, { size: 2.9, w: 600, fill: MID, anchor: 'end', max: 132 }) : '';
    // The answers: one line, or two when they are long (broken between two answers, which are 2+ spaces apart).
    const aLines = [];
    if (o.answers) {
      const parts = String(o.answers).split(/\s{2,}/);
      let cur = '';
      parts.forEach(pt => { const tryIt = cur ? cur + '    ' + pt : pt; if (cur && !aLines.length && measure(tryIt, 2.9, 600, BODY) > W - 4) { aLines.push(cur); cur = pt; } else cur = tryIt; });
      if (cur) aLines.push(cur);
    }
    const two = aLines.length > 1;
    const ans = o.answers ? `<g class="pr-answers" data-lines="${aLines.length}">` +
      line(0, 226.5, W, 226.5, { c: SOFT, w: 0.25, dash: '1.2 1.2' }) +
      `<g transform="translate(3.2 226.5)" stroke="${MID}" stroke-width="0.3" fill="#fff"><circle cx="-1.6" cy="1.1" r="0.9"/><circle cx="-1.6" cy="-1.1" r="0.9"/><path d="M-0.9 0.6L2.6 -1M-0.9 -0.6L2.6 1" fill="none"/></g>` +
      `<g transform="rotate(180 ${f(W / 2)} ${two ? 232.3 : 231.6})">` + aLines.map((ln, i) => txt(W / 2, (two ? 231.3 : 232.7) + i * 4, ln, { size: 2.9, w: 600, fill: MID, anchor: 'middle', max: W - 4 })).join('') + `</g></g>` : '';
    return `<svg class="pr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" data-sheet="${esc(o.id || '')}" data-how-lines="${howLines}" role="img" aria-label="${esc(o.title || '')}">` +
      `<rect class="pr-paper" width="${W}" height="${H}" fill="#fff"/>` +
      `<g class="pr-head">` +
        txt(0, 4.6, o.tag || '', { size: 2.9, w: 700, fill: MID, ls: '0.25', max: 108 }) +
        txt(118, 5.2, o.nameLabel || '', { size: 3.4, w: 700, fill: MID, anchor: 'end' }) + line(120, 5.6, W, 5.6, { c: MID, w: 0.3 }) +
        txt(0, 14.4, o.title || '', { size: 7.4, w: 600, fam: HEAD, max: W }) +
        how +
        line(0, 25, W, 25, { c: SOFT, w: 0.3 }) +
      `</g>` +
      `<g class="pr-body">${o.body || ''}</g>` + ans +
      `<g class="pr-foot">` +
        line(0, 238, W, 238, { c: SOFT, w: 0.3 }) +
        `<image href="${esc(BASE)}assets/logo-sm.png" x="0" y="239.2" width="11.37" height="8.4" preserveAspectRatio="xMidYMid meet"/>` +
        txt(13.2, 244.9, 'intellokids.com', { size: 3.3, w: 600, fam: HEAD, fill: INK }) + goal +
      `</g></svg>`;
  }

  PR.draw = { W, H, TOP, BOTTOM, INK, MID, SOFT, FAINT, BAND, TRACE, HEAD, BODY, BASE, esc, f, measure, ink, txt, wrap, para, line, rect, circle, path, answerBox, writeLine,
    rng, hash, rows, along, lengthOf, startDots, letter, word, shape, SHAPES, COUNTABLE, star, pencil, page };
})();
