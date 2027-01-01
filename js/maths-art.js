/* Maths drawings (js/maths.js is the engine, js/maths-ui.js the screens). Every picture in Maths is drawn here as SVG:
   our own simple objects to count and sort, and the models children meet at school: five and ten frames, number lines,
   part-whole models, arrays, tens and ones blocks, hundred squares, fraction shapes and fraction walls.
   Original artwork only (plain shapes in the IntelloKids colours): no brand's characters, pictures or layouts.
   Everything is drawn from numbers given by the course (js/maths/course.js), so a picture always shows exactly the
   amount the page talks about; infra/check-maths.mjs counts the drawn objects again. */
(function () {
  const INK = '#1F3A44', TEAL = '#0E6E7E', CYAN = '#3ED8E8', SUN = '#FFD21F', SOFT = '#EAFBFD';
  const C = { red: '#EF4444', blue: '#3B82F6', yellow: '#FFD21F', green: '#5CCB6F', orange: '#FB923C', purple: '#A855F7', pink: '#F472B6',
    teal: '#14B8A6', brown: '#C68642', cream: '#FFF7E6', grey: '#CBD5DA', white: '#FFFFFF' };
  const col = c => C[c] || c || C.red;
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const f = n => (Math.round(n * 10) / 10).toString();

  // ---------- objects: each is drawn in a 100 × 100 box ----------
  const star = (cx, cy, R, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, d = i % 2 ? r : R; p += f(cx + Math.cos(a) * d) + ',' + f(cy + Math.sin(a) * d) + ' '; } return p.trim(); };
  const OBJ = {
    counter: c => `<circle cx="50" cy="50" r="42" fill="${col(c)}" ${S}/><path d="M26 40 Q34 24 52 21" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`,
    apple: c => `<path d="M50 32 C38 21 13 27 13 54 C13 78 32 94 45 91 C48 90 52 90 55 91 C68 94 87 78 87 54 C87 27 62 21 50 32 Z" fill="${col(c || 'red')}" ${S}/>
      <path d="M50 32 Q49 20 55 12" fill="none" stroke="#7A4B21" stroke-width="5" stroke-linecap="round"/>
      <path d="M56 17 Q69 5 80 15 Q68 28 56 17 Z" fill="${C.green}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="31" cy="50" rx="6" ry="11" fill="#fff" opacity=".45" transform="rotate(-18 31 50)"/>`,
    banana: () => `<path d="M14 28 Q14 72 56 86 Q80 92 90 78 Q88 72 84 70 Q58 72 38 52 Q28 40 28 22 Q20 18 14 28 Z" fill="${C.yellow}" ${S}/>
      <path d="M14 28 Q20 18 28 22" fill="none" stroke="#7A4B21" stroke-width="6" stroke-linecap="round"/><path d="M24 44 Q34 68 62 78" fill="none" stroke="#E0B100" stroke-width="3" stroke-linecap="round"/>`,
    orange: () => `<circle cx="50" cy="54" r="38" fill="${C.orange}" ${S}/><path d="M50 16 Q60 6 70 12 Q62 22 50 16 Z" fill="${C.green}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="34" cy="42" rx="6" ry="10" fill="#fff" opacity=".4" transform="rotate(-25 34 42)"/>`,
    ball: c => `<circle cx="50" cy="50" r="42" fill="${col(c || 'blue')}" ${S}/><path d="M10 40 Q50 62 90 40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
      <path d="M50 8 Q32 50 50 92" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>`,
    star: c => `<polygon points="${star(50, 53, 46, 20)}" fill="${col(c || 'yellow')}" ${S}/>`,
    fish: c => `<polygon points="66,50 95,26 95,74" fill="${col(c || 'orange')}" ${S}/><ellipse cx="42" cy="50" rx="36" ry="25" fill="${col(c || 'orange')}" ${S}/>
      <circle cx="25" cy="43" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="24" cy="44" r="3" fill="${INK}"/>
      <path d="M40 34 Q52 50 40 66" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`,
    flower: c => `<path d="M50 62 V96" stroke="#3FAE52" stroke-width="6" stroke-linecap="round"/><path d="M50 84 Q66 70 74 80 Q64 92 50 84 Z" fill="${C.green}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 44 C28 44 22 8 50 6 C78 8 72 44 50 44 Z" fill="${col(c || 'pink')}" ${S}/><path d="M50 62 C22 62 12 32 22 22 C34 22 44 30 50 44 C56 30 66 22 78 22 C88 32 78 62 50 62 Z" fill="${col(c || 'pink')}" ${S}/>`,
    duck: () => `<path d="M22 52 L6 44 L18 64 Z" fill="${C.yellow}" ${S}/><ellipse cx="46" cy="66" rx="32" ry="23" fill="${C.yellow}" ${S}/><circle cx="68" cy="36" r="20" fill="${C.yellow}" ${S}/>
      <path d="M86 32 L99 39 L86 45 Z" fill="${C.orange}" ${S}/><circle cx="73" cy="31" r="3.5" fill="${INK}"/><path d="M32 62 Q46 52 58 64 Q46 78 32 62 Z" fill="#F5B800" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    car: c => `<path d="M24 48 L34 26 H64 L76 48 Z" fill="${col(c || 'red')}" ${S}/><rect x="6" y="46" width="88" height="28" rx="11" fill="${col(c || 'red')}" ${S}/>
      <path d="M36 44 L41 32 H50 V44 Z M56 44 V32 H61 L68 44 Z" fill="#D7F3FF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="28" cy="76" r="12" fill="${INK}"/><circle cx="28" cy="76" r="5" fill="#CBD5DA"/><circle cx="72" cy="76" r="12" fill="${INK}"/><circle cx="72" cy="76" r="5" fill="#CBD5DA"/>`,
    biscuit: () => `<circle cx="50" cy="50" r="42" fill="#E9B872" stroke="#8A5A22" stroke-width="4"/><circle cx="34" cy="36" r="6" fill="#6B3F17"/><circle cx="62" cy="34" r="5" fill="#6B3F17"/>
      <circle cx="50" cy="58" r="6" fill="#6B3F17"/><circle cx="30" cy="62" r="4.5" fill="#6B3F17"/><circle cx="70" cy="60" r="5" fill="#6B3F17"/>`,
    leaf: () => `<path d="M14 86 Q10 30 84 14 Q92 76 30 88 Q22 90 14 86 Z" fill="${C.green}" ${S}/><path d="M16 84 Q44 54 78 22" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
    sock: c => `<path d="M34 8 H66 V50 Q66 58 74 62 L84 68 Q96 76 88 88 Q82 96 66 92 L42 84 Q32 80 32 66 Z" fill="${col(c || 'purple')}" ${S}/>
      <path d="M34 8 H66 V24 H34 Z" fill="#fff" ${S}/><path d="M34 16 H66" stroke="${INK}" stroke-width="2.5" opacity=".5"/>`,
    cupcake: c => `<path d="M24 56 H76 L69 92 H31 Z" fill="#F5B800" ${S}/><path d="M38 58 L41 90 M50 58 V90 M62 58 L59 90" stroke="${INK}" stroke-width="2.5" opacity=".45"/>
      <path d="M20 57 Q14 40 32 38 Q34 20 50 20 Q66 20 68 38 Q86 40 80 57 Z" fill="${col(c || 'pink')}" ${S}/><circle cx="50" cy="17" r="8" fill="${C.red}" stroke="${INK}" stroke-width="3"/>`,
    egg: () => `<path d="M50 8 C72 8 86 44 86 62 C86 82 70 94 50 94 C30 94 14 82 14 62 C14 44 28 8 50 8 Z" fill="${C.cream}" ${S}/><ellipse cx="36" cy="38" rx="6" ry="11" fill="#fff" opacity=".9" transform="rotate(-18 36 38)"/>`,
    teddy: () => `<circle cx="24" cy="26" r="15" fill="${C.brown}" ${S}/><circle cx="76" cy="26" r="15" fill="${C.brown}" ${S}/><circle cx="24" cy="26" r="6" fill="#F1D3A8"/><circle cx="76" cy="26" r="6" fill="#F1D3A8"/>
      <circle cx="50" cy="54" r="38" fill="${C.brown}" ${S}/><ellipse cx="50" cy="66" rx="17" ry="13" fill="#F1D3A8"/><circle cx="36" cy="46" r="4.5" fill="${INK}"/><circle cx="64" cy="46" r="4.5" fill="${INK}"/>
      <ellipse cx="50" cy="60" rx="6" ry="4.5" fill="${INK}"/><path d="M50 64 V70 M42 72 Q50 78 58 72" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    block: c => `<rect x="8" y="8" width="84" height="84" rx="12" fill="${col(c || 'blue')}" ${S}/><path d="M22 30 Q22 22 30 22 H56" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>`,
    balloon: c => `<path d="M50 78 Q44 88 52 98" fill="none" stroke="#7A8B90" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="42" rx="32" ry="37" fill="${col(c || 'red')}" ${S}/>
      <path d="M44 78 H56 L50 71 Z" fill="${col(c || 'red')}" ${S}/><ellipse cx="38" cy="28" rx="6" ry="11" fill="#fff" opacity=".45" transform="rotate(-20 38 28)"/>`,
    boat: c => `<path d="M10 66 H90 L78 88 H22 Z" fill="${col(c || 'blue')}" ${S}/><path d="M48 62 V10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M52 12 L84 56 H52 Z" fill="#fff" ${S}/>`,
    bee: () => `<ellipse cx="38" cy="30" rx="16" ry="12" fill="#D7F3FF" stroke="${INK}" stroke-width="3" transform="rotate(-20 38 30)"/><ellipse cx="62" cy="28" rx="16" ry="12" fill="#D7F3FF" stroke="${INK}" stroke-width="3" transform="rotate(20 62 28)"/>
      <ellipse cx="50" cy="60" rx="34" ry="26" fill="${C.yellow}" ${S}/><path d="M40 36 Q34 60 40 84 M58 35 Q64 60 58 85" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="24" cy="54" r="3.5" fill="${INK}"/><path d="M20 64 Q25 68 30 64" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
    sweet: c => `<path d="M30 50 L8 30 V70 Z M70 50 L92 30 V70 Z" fill="${col(c || 'purple')}" ${S}/><ellipse cx="50" cy="50" rx="26" ry="22" fill="${col(c || 'purple')}" ${S}/>
      <path d="M40 34 Q34 50 40 66 M60 34 Q66 50 60 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`,
    cup: c => `<path d="M72 40 Q94 40 92 58 Q90 72 70 70" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M72 40 Q94 40 92 58 Q90 72 70 70" fill="none" stroke="${col(c || 'teal')}" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 26 H76 L70 80 Q69 88 60 88 H30 Q21 88 20 80 Z" fill="${col(c || 'teal')}" ${S}/><path d="M16 38 H74" stroke="#fff" stroke-width="5" opacity=".5"/>`,
    tree: () => `<rect x="42" y="56" width="16" height="38" rx="4" fill="#8A5A22" ${S}/><circle cx="50" cy="36" r="30" fill="${C.green}" ${S}/><circle cx="30" cy="48" r="18" fill="${C.green}" ${S}/><circle cx="70" cy="48" r="18" fill="${C.green}" ${S}/>
      <circle cx="50" cy="40" r="26" fill="${C.green}"/>`,
    hat: c => `<path d="M30 62 Q28 18 50 18 Q72 18 70 62 Z" fill="${col(c || 'purple')}" ${S}/><ellipse cx="50" cy="66" rx="44" ry="12" fill="${col(c || 'purple')}" ${S}/><path d="M31 50 H69" stroke="${C.yellow}" stroke-width="8"/>`,
    window: () => `<rect x="10" y="10" width="80" height="80" rx="4" fill="#BFE9FF" ${S}/><path d="M50 10 V90 M10 50 H90" stroke="${INK}" stroke-width="4"/>`,
    door: () => `<rect x="22" y="4" width="56" height="92" rx="4" fill="#C2410C" ${S}/><rect x="31" y="14" width="38" height="30" rx="3" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".5"/><circle cx="68" cy="54" r="4.5" fill="${C.yellow}" stroke="${INK}" stroke-width="2"/>`,
    pizza: () => `<path d="M50 94 L10 24 Q50 2 90 24 Z" fill="#F5C24B" ${S}/><path d="M10 24 Q50 2 90 24" fill="none" stroke="#B4690E" stroke-width="9" stroke-linecap="round"/>
      <circle cx="42" cy="40" r="7" fill="${C.red}"/><circle cx="60" cy="48" r="6" fill="${C.red}"/><circle cx="50" cy="66" r="5.5" fill="${C.red}"/>`,
    clock: () => `<circle cx="50" cy="50" r="42" fill="#fff" ${S}/><path d="M50 50 V24 M50 50 L66 58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${C.red}"/>
      <path d="M50 12 V18 M50 82 V88 M12 50 H18 M82 50 H88" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    jar: (c, o) => `<rect x="30" y="4" width="40" height="12" rx="4" fill="#B8C7CB" ${S}/><path d="M24 22 Q24 16 32 16 H68 Q76 16 76 22 V84 Q76 94 66 94 H34 Q24 94 24 84 Z" fill="#F4FBFD" ${S}/>
      ${o && o.full ? `<path d="M27 26 H73 V84 Q73 91 66 91 H34 Q27 91 27 84 Z" fill="${col(c || 'orange')}" opacity=".85"/>` : ''}<path d="M34 28 V70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
    pencil: c => `<path d="M4 50 L20 38 V62 Z" fill="#F1D3A8" ${S}/><path d="M4 50 L10 45.5 V54.5 Z" fill="${INK}"/><rect x="20" y="38" width="64" height="24" fill="${col(c || 'yellow')}" ${S}/><rect x="84" y="38" width="12" height="24" rx="3" fill="${C.pink}" ${S}/>`
  };
  // The plain shapes of Level 1 (the same outlines as the Shapes game, Art.shape).
  const SHAPES = {
    circle: (c, a) => `<circle cx="50" cy="50" r="42" fill="${c}" ${a}/>`,
    square: (c, a) => `<rect x="10" y="10" width="80" height="80" rx="5" fill="${c}" ${a}/>`,
    triangle: (c, a) => `<polygon points="50,8 94,90 6,90" fill="${c}" ${a}/>`,
    rectangle: (c, a) => `<rect x="4" y="24" width="92" height="52" rx="5" fill="${c}" ${a}/>`
  };
  Object.keys(SHAPES).forEach(k => { OBJ[k] = c => SHAPES[k](col(c || { circle: 'red', square: 'blue', triangle: 'green', rectangle: 'orange' }[k]), S); });
  // The signs of Levels 4 to 6, as big round badges.
  const SIGNS = { plus: '+', minus: '−', equals: '=', times: '×', divide: '÷', greater: '>', less: '<' };
  Object.keys(SIGNS).forEach(k => { OBJ[k] = () => `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${TEAL}" stroke-width="4"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="64" font-weight="700" fill="${TEAL}" font-family="Fredoka, Nunito, sans-serif">${SIGNS[k]}</text>`; });

  // An object at (x, y) (its top-left corner), size px wide. o: { c: colour, sx: stretch sideways, full }
  function obj(name, x, y, size, o) {
    o = o || {};
    const k = size / 100, draw = OBJ[name] || OBJ.counter;
    // class mt-o + data-o: one drawn thing and its kind (infra/check-maths.mjs counts them against the page's numbers).
    return `<g class="mt-o" data-o="${OBJ[name] ? name : 'counter'}" transform="translate(${f(x)} ${f(y)}) scale(${f(k * (o.sx || 1))} ${f(k * (o.sy || 1))})">${draw(o.c, o)}</g>`;
  }
  // A tappable thing (the screens find it by data-i).
  const it = (i, inner, cls) => `<g class="mt-it${cls ? ' ' + cls : ''}" data-i="${i}">${inner}</g>`;
  const svg = (w, h, inner, label) => `<svg class="mt-svg" viewBox="0 0 ${f(w)} ${f(h)}" style="aspect-ratio:${f(w)}/${f(h)};--mw:${f(w)}px" role="img" aria-label="${String(label || '').replace(/"/g, '&quot;')}">${inner}</svg>`;
  const num = (x, y, v, size, fill, extra) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700" fill="${fill || TEAL}" font-family="Fredoka, Nunito, sans-serif"${extra || ''}>${v}</text>`;

  // ---------- where things go ----------
  // n places of the given size in rows of up to `per`, centred in a w-wide area starting at (x0, y0). Returns [[x, y] …].
  function grid(n, per, size, gap, w, x0, y0) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / per), inRow = Math.min(per, n - r * per), k = i % per;
      const rowW = inRow * size + (inRow - 1) * gap;
      out.push([x0 + (w - rowW) / 2 + k * (size + gap), y0 + r * (size + gap)]);
    }
    return out;
  }
  // Scattered places that never overlap (a fixed, pleasant jumble for each n: no randomness, so a page always looks the same).
  const SCATTER = {
    3: [[.18, .2], [.62, .12], [.4, .58]], 4: [[.1, .14], [.56, .06], [.3, .56], [.74, .5]], 5: [[.06, .1], [.42, .02], [.76, .16], [.22, .56], [.6, .58]],
    6: [[.04, .08], [.36, .0], [.7, .1], [.16, .52], [.5, .46], [.8, .56]], 7: [[.02, .06], [.28, .0], [.56, .08], [.82, .02], [.12, .52], [.44, .5], [.74, .56]],
    8: [[.0, .04], [.26, .0], [.52, .06], [.8, .0], [.1, .5], [.36, .56], [.62, .5], [.86, .56]]
  };
  function scatter(n, size, w, h, x0, y0) {
    const P = SCATTER[n];
    if (!P) return grid(n, 5, size, 16, w, x0, y0);
    return P.map(([px, py]) => [x0 + px * (w - size), y0 + py * (h - size) * 1.6]);
  }
  function ring(n, size, cx, cy, r) {
    return Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * i / n - Math.PI / 2; return [cx + Math.cos(a) * r - size / 2, cy + Math.sin(a) * r - size / 2]; });
  }
  // Dice-style dot patterns for 1 to 6 (in a 3 × 3 grid of places).
  const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function dice(n, x, y, size, o) {
    const s = size / 100, c = (o && o.c) || INK;
    const dots = DICE[n].map(k => `<circle cx="${22 + (k % 3) * 28}" cy="${22 + Math.floor(k / 3) * 28}" r="9.5" fill="${c}"/>`).join('');
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" ${S}/>${dots}</g>`;
  }

  // ---------- frames ----------
  // A five frame (1 × 5) or ten frame (2 × 5) at (x, y) with `cell`-sized boxes. Returns { html, cells: [[cx, cy] …] } with
  // the cells in counting order: the top row left to right, then the bottom row.
  function frame(x, y, cell, rows) {
    const w = cell * 5, h = cell * rows, cells = [];
    let lines = '';
    for (let i = 1; i < 5; i++) lines += `<path d="M${f(x + i * cell)} ${f(y)} V${f(y + h)}" stroke="${TEAL}" stroke-width="3"/>`;
    if (rows === 2) lines += `<path d="M${f(x)} ${f(y + cell)} H${f(x + w)}" stroke="${TEAL}" stroke-width="3"/>`;
    for (let r = 0; r < rows; r++) for (let k = 0; k < 5; k++) cells.push([x + k * cell + cell / 2, y + r * cell + cell / 2]);
    return { html: `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="8" fill="#fff" stroke="${TEAL}" stroke-width="5"/>${lines}`, cells, w, h };
  }
  const counterAt = (cx, cy, r, c) => `<circle class="mt-c" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${col(c)}" stroke="${INK}" stroke-width="3"/>`;

  // ---------- number line / number track ----------
  // from…to in steps of `step`, across [x0, x1] at height y. Returns { html, x(v) }. labels: every `every`-th number.
  function line(from, to, step, x0, x1, y, o) {
    o = o || {};
    const n = Math.round((to - from) / step), dx = (x1 - x0) / n, X = v => x0 + (v - from) / step * dx;
    const size = o.size || Math.max(15, Math.min(34, dx * 0.62)), every = o.every || 1;
    let h = `<path d="M${f(x0 - 14)} ${y} H${f(x1 + 14)}" stroke="${TEAL}" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i <= n; i++) {
      const v = from + i * step, x = X(v), big = i % every === 0;
      h += `<path d="M${f(x)} ${y - (big ? 13 : 8)} V${y + (big ? 13 : 8)}" stroke="${TEAL}" stroke-width="${big ? 4 : 3}" stroke-linecap="round"/>`;
      if (big) h += `<g class="mt-tick" data-v="${v}">${num(x, y + 13 + size * 0.75, o.label ? o.label(v) : v, size, INK)}</g>`;
    }
    return { html: h, x: X, dx, size };
  }
  // A hop (an arc) from a to b above the line.
  const hop = (xa, xb, y, cls) => { const hgt = Math.min(64, Math.abs(xb - xa) * 0.62 + 14); return `<path class="mt-hop ${cls || ''}" d="M${f(xa)} ${y - 16} Q${f((xa + xb) / 2)} ${f(y - 16 - hgt * 1.5)} ${f(xb)} ${y - 16}" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>`; };
  // The little jumper that sits on the line.
  const jumper = (x, y) => `<g class="mt-jump" transform="translate(${f(x)} ${y})"><circle cx="0" cy="-34" r="19" fill="${SUN}" stroke="${INK}" stroke-width="3.5"/><circle cx="-6" cy="-38" r="2.6" fill="${INK}"/><circle cx="6" cy="-38" r="2.6" fill="${INK}"/><path d="M-7 -29 Q0 -23 7 -29" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>`;

  // ---------- tens and ones ----------
  // A ten rod (10 small cubes joined) and a single cube; u = the side of one cube.
  function rod(x, y, u, c) {
    let h = `<rect x="${f(x)}" y="${f(y)}" width="${f(u)}" height="${f(u * 10)}" rx="3" fill="${col(c || 'teal')}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let i = 1; i < 10; i++) h += `<path d="M${f(x)} ${f(y + i * u)} H${f(x + u)}" stroke="${INK}" stroke-width="1.6" opacity=".55"/>`;
    return h;
  }
  const unit = (x, y, u, c) => `<rect x="${f(x)}" y="${f(y)}" width="${f(u)}" height="${f(u)}" rx="3" fill="${col(c || 'yellow')}" stroke="${INK}" stroke-width="2.5"/>`;

  // ---------- fractions ----------
  // A whole cut into parts. shape: circle | bar | square. equal: false draws parts of clearly different sizes (a
  // non-example). cut: 'diag' for a square cut corner to corner. Each part is a tappable piece (data-i = its index).
  function fraction(shape, parts, x, y, size, o) {
    o = o || {};
    const on = o.on || 0, fill = col(o.c || 'orange'), off = '#fff', pieces = [];
    const P = (i, d) => pieces.push(`<path class="mt-part${i < on ? ' on' : ''}" data-i="${i}" d="${d}" fill="${i < on ? fill : off}" data-fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    if (shape === 'circle') {
      const cx = x + size / 2, cy = y + size / 2, r = size / 2 - 3;
      if (parts === 1) pieces.push(`<circle class="mt-part${on ? ' on' : ''}" data-i="0" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${on ? fill : off}" data-fill="${fill}" stroke="${INK}" stroke-width="4"/>`);
      else if (o.equal === false) {
        // Unequal: straight cuts side by side (the classic "not thirds" picture), or one cut off-centre.
        const cuts = parts === 2 ? [0.3] : parts === 3 ? [0.3, 0.7] : [0.22, 0.5, 0.78];
        const xs = [0].concat(cuts, [1]).map(t => cx - r + 2 * r * t);
        const yAt = px => Math.sqrt(Math.max(0, r * r - (px - cx) * (px - cx)));
        for (let i = 0; i < parts; i++) {
          const a = xs[i], b = xs[i + 1], ya = yAt(a), yb = yAt(b);
          P(i, `M${f(a)} ${f(cy - ya)} A${f(r)} ${f(r)} 0 0 1 ${f(b)} ${f(cy - yb)} L${f(b)} ${f(cy + yb)} A${f(r)} ${f(r)} 0 0 1 ${f(a)} ${f(cy + ya)} Z`);
        }
      } else {
        for (let i = 0; i < parts; i++) {
          const a0 = Math.PI * 2 * i / parts - Math.PI / 2, a1 = Math.PI * 2 * (i + 1) / parts - Math.PI / 2;
          P(i, `M${f(cx)} ${f(cy)} L${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))} A${f(r)} ${f(r)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))} Z`);
        }
      }
    } else if (shape === 'square' && o.cut === 'diag' && parts === 2) {
      P(0, `M${f(x)} ${f(y)} L${f(x + size)} ${f(y)} L${f(x)} ${f(y + size)} Z`);
      P(1, `M${f(x + size)} ${f(y)} L${f(x + size)} ${f(y + size)} L${f(x)} ${f(y + size)} Z`);
    } else if (shape === 'square' && parts === 4 && o.equal !== false) {
      const hlf = size / 2;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], i) => P(i, `M${f(x + a * hlf)} ${f(y + b * hlf)} h${f(hlf)} v${f(hlf)} h${f(-hlf)} Z`));
    } else {
      // A bar (or a square) cut by upright lines.
      const w = shape === 'bar' ? (o.w || size * 2.6) : size, h = shape === 'bar' ? (o.h || size * 0.62) : size;
      const cuts = o.equal === false ? (parts === 2 ? [0, 0.3, 1] : parts === 3 ? [0, 0.2, 0.52, 1] : [0, 0.16, 0.38, 0.66, 1]) : Array.from({ length: parts + 1 }, (_, i) => i / parts);
      for (let i = 0; i < parts; i++) P(i, `M${f(x + cuts[i] * w)} ${f(y)} H${f(x + cuts[i + 1] * w)} V${f(y + h)} H${f(x + cuts[i] * w)} Z`);
    }
    return pieces.join('');
  }
  // A fraction written the school way: one number above the other with a line between. Returns SVG at (cx, cy).
  function fracText(nu, de, cx, cy, size, fill) {
    return `<g class="mt-frac">${num(cx, cy - size * 0.56, nu, size, fill)}<path d="M${f(cx - size * 0.42)} ${f(cy)} H${f(cx + size * 0.42)}" stroke="${fill || TEAL}" stroke-width="${f(size * 0.09)}" stroke-linecap="round"/>${num(cx, cy + size * 0.6, de, size, fill)}</g>`;
  }

  // ---------- containers ----------
  const plate = (cx, cy, rx, ry) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" stroke="${TEAL}" stroke-width="4"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * 0.8)}" ry="${f(ry * 0.74)}" fill="${SOFT}" stroke="${CYAN}" stroke-width="2.5"/>`;
  const hoop = (x, y, w, h, c) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w, h) * 0.3)}" fill="${SOFT}" stroke="${col(c || TEAL)}" stroke-width="5" stroke-dasharray="1 0"/>`;
  const box = (x, y, w, h, c) => `<path d="M${f(x)} ${f(y)} H${f(x + w)} L${f(x + w - 12)} ${f(y + h)} H${f(x + 12)} Z" fill="${col(c)}" opacity=".22"/><path d="M${f(x)} ${f(y)} H${f(x + w)} L${f(x + w - 12)} ${f(y + h)} H${f(x + 12)} Z" fill="none" stroke="${col(c)}" stroke-width="6" stroke-linejoin="round"/>`;

  window.MathsArt = { C, col, INK, TEAL, CYAN, SUN, SOFT, OBJ, SHAPES, SIGNS, obj, it, svg, num, grid, scatter, ring, dice, DICE, frame, counterAt, line, hop, jumper, rod, unit, fraction, fracText, plate, hoop, box, f };
})();
