/* Printable worksheets: the handwriting letters (IntelloKids' own drawings, no font).
   Every letter, capital and small, and every digit is a list of pencil strokes in the order and direction children are
   taught to write them (UK print: round letters start at "1 o'clock" and go anticlockwise; b, h, m, n, p, r go down, back
   up and over; capitals go top to bottom, left to right). The sheets draw them as a model (start dots with the stroke
   number, small arrows), as dashed letters to trace, or as start dots only. infra/check-printables.mjs checks them.

   Units: x-height = 100. y = 0 is the writing line, -100 the dashed middle line, -200 the top line (capitals and tall
   letters), +100 the tail line. A stroke is a string of steps:
     M x y                    pencil down at x,y
     L x y                    straight line to x,y
     A cx cy rx ry a0 a1      part of an oval around cx,cy, from angle a0 to a1 in degrees (0 = right, 90 = down,
                              180 = left, -90 = up; a1 < a0 goes anticlockwise). The pencil goes to its start by itself.
     Q cx cy x y              curve to x,y bending towards cx,cy
     D x y                    a dot (i, j, !, ?, .)
   w = the letter's width. */
(function () {
  const G = {
    // ---- small letters ----
    a: [100, 'A 50 -50 46 48 -45 -360 L 96 -98 L 96 0'],
    b: [100, 'M 4 -200 L 4 0 L 4 -50 A 50 -50 46 48 180 540'],
    c: [92, 'A 50 -50 46 48 -40 -320'],
    d: [100, 'A 50 -50 46 48 -45 -360 L 96 -200 L 96 0'],
    e: [96, 'M 6 -50 L 96 -50 A 50 -50 46 48 0 -315'],
    f: [74, 'A 52 -168 22 30 -20 -180 L 30 0', 'M 4 -100 L 60 -100'],
    g: [100, 'A 50 -50 46 48 -45 -360 L 96 -98 L 96 48 A 54 48 42 44 0 150'],
    h: [92, 'M 4 -200 L 4 0 L 4 -54 A 46 -54 42 44 180 360 L 88 0'],
    i: [8, 'M 4 -100 L 4 0', 'D 4 -142'],
    j: [64, 'M 60 -100 L 60 50 A 26 50 34 42 0 140', 'D 60 -142'],
    k: [86, 'M 4 -200 L 4 0', 'M 78 -100 L 6 -44 L 84 0'],
    l: [38, 'M 4 -200 L 4 -22 A 26 -22 22 22 180 62'],
    m: [132, 'M 4 -100 L 4 0 L 4 -56 A 35 -56 31 42 180 360 L 66 0 L 66 -56 A 97 -56 31 42 180 360 L 128 0'],
    n: [88, 'M 4 -100 L 4 0 L 4 -56 A 44 -56 40 42 180 360 L 84 0'],
    o: [100, 'A 50 -50 46 48 -60 -420'],
    p: [100, 'M 4 -100 L 4 96 L 4 -50 A 50 -50 46 48 180 540'],
    q: [114, 'A 50 -50 46 48 -45 -360 L 96 -98 L 96 80 Q 97 97 114 74'],
    r: [72, 'M 4 -100 L 4 0 L 4 -56 A 40 -56 36 42 180 325'],
    s: [80, 'A 40 -74 30 24 -35 -270 A 40 -26 34 24 -90 145'],
    t: [66, 'M 26 -172 L 26 -26 A 50 -26 24 24 180 55', 'M 2 -100 L 54 -100'],
    u: [88, 'M 4 -100 L 4 -44 A 44 -44 40 42 180 0 L 84 -100 L 84 0'],
    v: [88, 'M 4 -100 L 44 0 L 84 -100'],
    w: [124, 'M 4 -100 L 33 0 L 62 -100 L 91 0 L 120 -100'],
    x: [84, 'M 4 -100 L 80 0', 'M 80 -100 L 4 0'],
    y: [88, 'M 4 -100 L 4 -44 A 44 -44 40 42 180 0 L 84 -100 L 84 50 A 46 50 38 42 0 145'],
    z: [84, 'M 6 -100 L 78 -100 L 4 0 L 80 0'],
    // ---- capitals ----
    A: [140, 'M 70 -200 L 4 0', 'M 70 -200 L 136 0', 'M 28 -72 L 112 -72'],
    B: [118, 'M 8 -200 L 8 0', 'M 8 -200 L 58 -200 A 58 -152 50 48 -90 90 L 8 -104 L 62 -104 A 62 -52 54 52 -90 90 L 8 0'],
    C: [150, 'A 84 -100 80 98 -42 -318'],
    D: [150, 'M 8 -200 L 8 0', 'M 8 -200 L 48 -200 A 48 -100 96 100 -90 90 L 8 0'],
    E: [112, 'M 8 -200 L 8 0', 'M 8 -200 L 108 -200', 'M 8 -100 L 92 -100', 'M 8 0 L 108 0'],
    F: [108, 'M 8 -200 L 8 0', 'M 8 -200 L 104 -200', 'M 8 -100 L 88 -100'],
    G: [170, 'A 84 -100 80 98 -42 -360 L 104 -100'],
    H: [136, 'M 8 -200 L 8 0', 'M 128 -200 L 128 0', 'M 8 -100 L 128 -100'],
    I: [8, 'M 4 -200 L 4 0'],
    J: [96, 'M 88 -200 L 88 -50 A 46 -50 42 48 0 150'],
    K: [124, 'M 8 -200 L 8 0', 'M 116 -200 L 10 -92 L 120 0'],
    L: [104, 'M 8 -200 L 8 0 L 100 0'],
    M: [164, 'M 8 -200 L 8 0', 'M 8 -200 L 82 0 L 156 -200 L 156 0'],
    N: [136, 'M 8 -200 L 8 0', 'M 8 -200 L 128 0 L 128 -200'],
    O: [176, 'A 88 -100 84 98 -60 -420'],
    P: [112, 'M 8 -200 L 8 0', 'M 8 -200 L 56 -200 A 56 -150 50 50 -90 90 L 8 -100'],
    Q: [176, 'A 88 -100 84 98 -60 -420', 'M 112 -48 L 168 8'],
    R: [124, 'M 8 -200 L 8 0', 'M 8 -200 L 56 -200 A 56 -150 50 50 -90 90 L 8 -100 L 116 0'],
    S: [136, 'A 70 -150 54 48 -35 -270 A 70 -51 60 51 -90 145'],
    T: [136, 'M 68 -200 L 68 0', 'M 4 -200 L 132 -200'],
    U: [144, 'M 8 -200 L 8 -68 A 72 -68 64 66 180 0 L 136 -200'],
    V: [136, 'M 4 -200 L 68 0 L 132 -200'],
    W: [188, 'M 4 -200 L 49 0 L 94 -200 L 139 0 L 184 -200'],
    X: [132, 'M 6 -200 L 126 0', 'M 126 -200 L 6 0'],
    Y: [136, 'M 4 -200 L 68 -96', 'M 132 -200 L 68 -96 L 68 0'],
    Z: [132, 'M 6 -200 L 124 -200 L 4 0 L 128 0'],
    // ---- digits (as tall as capitals) ----
    0: [116, 'A 58 -100 54 98 -60 -420'],
    1: [8, 'M 4 -200 L 4 0'],
    2: [112, 'A 56 -146 46 52 -170 40 L 6 0 L 108 0'],
    3: [108, 'A 52 -150 42 48 -150 90 A 52 -51 50 51 -90 150'],
    4: [120, 'M 30 -200 L 8 -68 L 116 -68', 'M 86 -200 L 86 0'],
    5: [112, 'M 24 -200 L 23.9 -106 A 56 -60 50 60 -130 150', 'M 24 -200 L 102 -200'],
    6: [112, 'M 88 -198 Q 14 -176 8 -62 A 56 -62 48 62 180 -180'],
    7: [112, 'M 6 -200 L 106 -200 L 36 0'],
    8: [108, 'A 54 -151 38 47 -35 -270 A 54 -52 48 52 -90 270 A 54 -151 38 47 90 -35'],
    9: [108, 'A 54 -142 46 56 -45 -360 L 100 -186 L 100 0'],
    // ---- signs used in the sentences and sums ----
    '.': [12, 'D 6 -5'],
    ',': [14, 'M 9 -8 Q 12 8 2 22'],
    '!': [12, 'M 6 -200 L 6 -52', 'D 6 -5'],
    '?': [92, 'A 46 -152 40 46 -160 70 Q 46 -96 46 -56', 'D 46 -5'],
    '-': [56, 'M 4 -52 L 52 -52'],
    '’': [12, 'M 8 -198 L 4 -166'],
    '“': [34, 'M 10 -198 L 4 -166', 'M 30 -198 L 24 -166'],
    '”': [34, 'M 10 -198 L 4 -166', 'M 30 -198 L 24 -166'],
    '+': [84, 'M 42 -140 L 42 -60', 'M 2 -100 L 82 -100'],
    '=': [84, 'M 2 -124 L 82 -124', 'M 2 -76 L 82 -76'],
    ' ': [112]
  };

  // ---- small letters with an accent (French and Spanish): the letter, then its accent as one more stroke ----
  // The accent sits between the middle line and the top line, over the middle of the letter (c). An accent on i takes
  // the place of its dot. Written as children are taught: é down to the left, è down to the right.
  const ACCENT = {
    acute: c => [`M ${c + 14} -164 L ${c - 10} -128`],
    grave: c => [`M ${c - 14} -164 L ${c + 10} -128`],
    circ: c => [`M ${c - 24} -128 L ${c} -162 L ${c + 24} -128`],
    uml: c => [`D ${c - 18} -144`, `D ${c + 18} -144`],
    tilde: c => [`M ${c - 28} -136 Q ${c - 14} -162 ${c} -142 Q ${c + 14} -122 ${c + 28} -148`],
    cedilla: c => [`M ${c} 2 Q ${c + 20} 22 ${c - 8} 36`]
  };
  const ACCENTED = { á: ['a', 'acute'], à: ['a', 'grave'], â: ['a', 'circ'], é: ['e', 'acute', 50], è: ['e', 'grave', 50], ê: ['e', 'circ', 50], ë: ['e', 'uml', 50],
    í: ['i', 'acute'], î: ['i', 'circ'], ï: ['i', 'uml'], ó: ['o', 'acute'], ô: ['o', 'circ'], ú: ['u', 'acute'], ù: ['u', 'grave'], û: ['u', 'circ'], ü: ['u', 'uml'],
    ñ: ['n', 'tilde'], ç: ['c', 'cedilla', 50] };
  Object.keys(ACCENTED).forEach(ch => {
    const [base, acc, c] = ACCENTED[ch], g = G[base];
    G[ch] = [g[0]].concat(base === 'i' ? g.slice(1, 2) : g.slice(1), ACCENT[acc](c != null ? c : g[0] / 2));
  });

  const rad = a => a * Math.PI / 180;
  const f = v => { const s = (Math.round(v * 100) / 100).toString(); return s === '-0' ? '0' : s; };
  const on = (cx, cy, rx, ry, a) => [cx + rx * Math.cos(rad(a)), cy + ry * Math.sin(rad(a))];

  // A stroke string → its steps as numbers: [{ k: 'M'|'L'|'A'|'Q'|'D', v: [...] }, ...].
  const ARGS = { M: 2, L: 2, A: 6, Q: 4, D: 2 };
  const parsed = {};
  function steps(str) {
    if (parsed[str]) return parsed[str];
    const tk = str.trim().split(/\s+/), out = [];
    for (let i = 0; i < tk.length;) {
      const k = tk[i++], n = ARGS[k];
      if (!n) throw new Error('Printables glyph: unknown step "' + k + '" in "' + str + '"');
      const v = tk.slice(i, i + n).map(Number);
      if (v.length !== n || v.some(isNaN)) throw new Error('Printables glyph: bad numbers in "' + str + '"');
      out.push({ k, v }); i += n;
    }
    return (parsed[str] = out);
  }

  // The stroke as points along the pencil's way (glyph units), fine enough for arrows and lengths.
  function points(str) {
    const pts = [];
    let x = null, y = null;
    const to = (nx, ny) => { if (x === null || Math.hypot(nx - x, ny - y) > 0.01) pts.push([nx, ny]); x = nx; y = ny; };
    steps(str).forEach(({ k, v }) => {
      if (k === 'M' || k === 'D' || k === 'L') to(v[0], v[1]);
      else if (k === 'A') {
        const [cx, cy, rx, ry, a0, a1] = v, n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 5));
        for (let i = 0; i <= n; i++) { const p = on(cx, cy, rx, ry, a0 + (a1 - a0) * i / n); to(p[0], p[1]); }
      } else if (k === 'Q') {
        const [cx, cy, ex, ey] = v, sx = x, sy = y;
        for (let i = 1; i <= 12; i++) { const u = i / 12, m = 1 - u; to(m * m * sx + 2 * m * u * cx + u * u * ex, m * m * sy + 2 * m * u * cy + u * u * ey); }
      }
    });
    return pts;
  }
  const isDot = str => steps(str)[0].k === 'D';

  // The stroke as an SVG path, scaled by s (mm for one unit) and moved to ox, oy (oy = the writing line).
  function pathD(str, s, ox, oy) {
    const X = v => f(ox + v * s), Y = v => f(oy + v * s);
    let d = '', x = null, y = null;
    const line = (nx, ny) => { d += (x === null ? 'M' : 'L') + X(nx) + ' ' + Y(ny); x = nx; y = ny; };
    steps(str).forEach(({ k, v }) => {
      if (k === 'M' || k === 'L') line(v[0], v[1]);
      else if (k === 'D') { line(v[0], v[1]); d += 'l0 0.01'; }
      else if (k === 'Q') { d += 'Q' + X(v[0]) + ' ' + Y(v[1]) + ' ' + X(v[2]) + ' ' + Y(v[3]); x = v[2]; y = v[3]; }
      else {
        const [cx, cy, rx, ry, a0, a1] = v, p0 = on(cx, cy, rx, ry, a0);
        if (x === null || Math.hypot(p0[0] - x, p0[1] - y) > 0.01) line(p0[0], p0[1]);
        const n = Math.ceil(Math.abs(a1 - a0) / 120);     // pieces of at most 120°, so every arc is unambiguous
        for (let i = 1; i <= n; i++) {
          const p = on(cx, cy, rx, ry, a0 + (a1 - a0) * i / n);
          d += 'A' + f(rx * s) + ' ' + f(ry * s) + ' 0 0 ' + (a1 > a0 ? 1 : 0) + ' ' + X(p[0]) + ' ' + Y(p[1]);
          x = p[0]; y = p[1];
        }
      }
    });
    return d;
  }

  const has = ch => Object.prototype.hasOwnProperty.call(G, ch);
  const width = ch => (has(ch) ? G[ch][0] : 0);
  const strokes = ch => (has(ch) ? G[ch].slice(1) : []);
  // Space between two letters of a word (units), and where each letter of a text starts.
  const GAP = 30;
  function layout(text) {
    let x = 0; const out = [];
    [...text].forEach((ch, i) => {
      if (!has(ch)) throw new Error('Printables glyph: no drawing for "' + ch + '"');
      if (i && ch !== ' ' && text[i - 1] !== ' ') x += GAP;
      out.push({ ch, x });
      x += width(ch);
    });
    return { items: out, w: x };
  }
  const textWidth = text => layout(text).w;

  // Does the letter go above the middle line / below the writing line? (for the rows' sizes and the checks)
  function extent(ch) {
    let top = 0, bottom = 0, left = Infinity, right = -Infinity;
    strokes(ch).forEach(st => points(st).forEach(([x, y]) => { top = Math.min(top, y); bottom = Math.max(bottom, y); left = Math.min(left, x); right = Math.max(right, x); }));
    return { top, bottom, left, right };
  }

  window.IK_PR = window.IK_PR || {};
  IK_PR.glyphs = { G, has, width, strokes, steps, points, isDot, pathD, layout, textWidth, extent, GAP, f };
})();
