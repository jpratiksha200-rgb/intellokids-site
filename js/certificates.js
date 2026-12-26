/* Printable certificates (owner, 2026-12-25). Small and self-contained: this file only DRAWS a certificate and sends it
   to the printer. Which certificates a child has won, and who may print, is decided in js/badges.js.

   A certificate is one SVG picture, laid out for the chosen paper (A4 or US Letter, landscape), made in the browser:
   nothing is sent to a server. The child's first name comes from this device.
     Certificates.svg(cert, paper)    the picture, as text
     Certificates.print(cert, paper)  opens the browser's print window with just that page
     cert: { name, title, awarded, line, sub, date, dateLabel, signLabel, seal, site }
           (texts already in the parent's language; seal = an <svg> picture, e.g. Badges.art('gold'))
   The print rules use NAMED pages (ik-cert-a4, ik-cert-letter), so they never change how any other page of the site
   prints (the worksheets have their own). */
(function () {
  // Paper sizes in CSS pixels (96 per inch): A4 297 × 210 mm, US Letter 11 × 8.5 in.
  const PAPERS = { a4: { w: 1123, h: 794, css: 'A4 landscape' }, letter: { w: 1056, h: 816, css: 'letter landscape' } };
  const TEAL = '#0E6E7E', DARK = '#08474F', GOLD = '#F2B705', SOFT = '#557079', CYAN = '#3ED8E8';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/certificates\.js(\?.*)?$/, '') : '';
  })();
  const HEAD = "'Fredoka', 'Baloo 2', 'Comic Sans MS', system-ui, sans-serif", BODY = "'Nunito', system-ui, 'Segoe UI', sans-serif";

  // A picture (an <svg …>…</svg> text) placed inside the certificate.
  const place = (svg, x, y, w, h) => String(svg || '').replace(/^\s*<svg\b/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
  const star = (cx, cy, R, fill, op) => {
    let p = '';
    for (let i = 0; i < 10; i++) { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? R * 0.45 : R; p += (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1) + ' '; }
    return `<polygon points="${p.trim()}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
  };
  // A text that always fits its width: long names and long lines get a smaller size.
  function fit(text, max, size, perChar) { return Math.max(18, Math.min(size, Math.floor(max / (Math.max(1, String(text).length) * perChar)))); }

  let n = 0;
  function svg(c, paper) {
    const P = PAPERS[paper] || PAPERS.a4, W = P.w, H = P.h, cx = W / 2, id = 'ikc' + (++n);
    const name = String(c.name || '').trim() || '…';
    const nameSize = fit(name, W - 420, 92, 0.56);
    const lineSize = fit(c.line, W - 330, 31, 0.5), subSize = fit(c.sub, W - 380, 20, 0.47);
    // Soft cloud puffs in the corners (Brainy is a cloud), kept inside the frame.
    const puffs = [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => {
      const sx = x ? -1 : 1, sy = y ? -1 : 1;
      return [[40, 40, 120], [170, 30, 78], [30, 170, 78], [250, 20, 46], [20, 250, 46]].map(([dx, dy, r]) => `<circle cx="${x + sx * dx}" cy="${y + sy * dy}" r="${r}"/>`).join('');
    }).join('');
    const sprinkle = [[.2, .2, 9, GOLD], [.26, .31, 6, CYAN], [.8, .2, 9, GOLD], [.74, .31, 6, '#F47C8A'], [.14, .5, 7, '#F47C8A'], [.86, .5, 7, CYAN], [.31, .14, 5, '#5CCB6F'], [.69, .14, 5, '#A855F7']]
      .map(([fx, fy, r, col]) => star(W * fx, H * fy, r, col, .8)).join('');
    const lineW = Math.min(250, W * 0.21), gap = 54, ly = H - 128;   // the date and signature lines stay clear of Brainy and the seal
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="cert" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(c.title + ': ' + name + ', ' + c.line)}">
      <defs><clipPath id="${id}"><rect x="27" y="27" width="${W - 54}" height="${H - 54}" rx="20"/></clipPath></defs>
      <rect width="${W}" height="${H}" fill="#FFFFFF"/>
      <rect x="27" y="27" width="${W - 54}" height="${H - 54}" rx="20" fill="#FFFEF7"/>
      <g clip-path="url(#${id})" fill="#E3F8FB">${puffs}</g>
      <rect x="27" y="27" width="${W - 54}" height="${H - 54}" rx="20" fill="none" stroke="${TEAL}" stroke-width="8"/>
      <rect x="42" y="42" width="${W - 84}" height="${H - 84}" rx="11" fill="none" stroke="${GOLD}" stroke-width="3"/>
      <rect x="50" y="50" width="${W - 100}" height="${H - 100}" rx="7" fill="none" stroke="${TEAL}" stroke-width="1" stroke-dasharray="2 7" stroke-linecap="round" opacity=".55"/>
      ${sprinkle}
      <image href="${esc(BASE)}assets/logo-md.png" xlink:href="${esc(BASE)}assets/logo-md.png" x="${cx - 81}" y="58" width="162" height="120" preserveAspectRatio="xMidYMid meet"/>
      <text x="${cx}" y="234" text-anchor="middle" font-family="${HEAD}" font-weight="600" font-size="${fit(c.title, W - 360, 50, 0.6)}" letter-spacing="1.5" fill="${TEAL}">${esc(c.title)}</text>
      <text x="${cx}" y="276" text-anchor="middle" font-family="${BODY}" font-weight="700" font-size="21" fill="${SOFT}">${esc(c.awarded)}</text>
      <text x="${cx}" y="${H * 0.5 + 12}" text-anchor="middle" font-family="${HEAD}" font-weight="700" font-size="${nameSize}" fill="${DARK}">${esc(name)}</text>
      <g transform="translate(${cx} ${H * 0.5 + 44})">
        <path d="M-210 0 H-26 M26 0 H210" stroke="${GOLD}" stroke-width="3.5" stroke-linecap="round"/>${star(0, 0, 13, GOLD)}
        <circle cx="-222" cy="0" r="3.5" fill="${GOLD}"/><circle cx="222" cy="0" r="3.5" fill="${GOLD}"/>
      </g>
      <text x="${cx}" y="${H * 0.5 + 98}" text-anchor="middle" font-family="${BODY}" font-weight="800" font-size="${lineSize}" fill="#1F3A44">${esc(c.line)}</text>
      <text x="${cx}" y="${H * 0.5 + 134}" text-anchor="middle" font-family="${BODY}" font-weight="700" font-size="${subSize}" fill="${SOFT}">${esc(c.sub)}</text>
      ${place(window.Art ? Art.brainy({ mood: 'cheer' }) : '', 58, H - 250, 180, 180)}
      ${place(c.seal, W - 252, H - 280, 180, 210)}
      <g font-family="${BODY}" text-anchor="middle">
        <text x="${cx - gap - lineW / 2}" y="${ly - 12}" font-weight="700" font-size="22" fill="#1F3A44">${esc(c.date)}</text>
        <path d="M${cx - gap - lineW} ${ly} h${lineW} M${cx + gap} ${ly} h${lineW}" stroke="${DARK}" stroke-width="2" stroke-linecap="round"/>
        <text x="${cx - gap - lineW / 2}" y="${ly + 24}" font-weight="700" font-size="15" fill="${SOFT}">${esc(c.dateLabel)}</text>
        <text x="${cx + gap + lineW / 2}" y="${ly + 24}" font-weight="700" font-size="15" fill="${SOFT}">${esc(c.signLabel)}</text>
        <text x="${cx}" y="${H - 62}" font-weight="800" font-size="15" letter-spacing=".5" fill="${TEAL}">${esc(c.site || 'intellokids.com')}</text>
      </g>
    </svg>`;
  }

  // ---------- printing ----------
  // The page to print is added to the document (hidden on screen); while it prints, everything else is hidden.
  const CSS = `
    .cert-print { display: none; }
    @page ik-cert-a4 { size: A4 landscape; margin: 0; }
    @page ik-cert-letter { size: letter landscape; margin: 0; }
    @media print {
      html.cert-printing, html.cert-printing body { background: #fff !important; margin: 0 !important; padding: 0 !important; min-height: 0 !important; height: auto !important; }
      html.cert-printing body > *:not(.cert-print) { display: none !important; }
      html.cert-printing .cert-print { display: block; width: 100vw; height: 100vh; overflow: hidden; break-inside: avoid; page-break-inside: avoid; }
      html.cert-printing .cert-print.cert-a4 { page: ik-cert-a4; }
      html.cert-printing .cert-print.cert-letter { page: ik-cert-letter; }
      html.cert-printing .cert-print svg.cert { display: block; width: 100%; height: 100%; }
      .cert-print, .cert-print * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }`;
  function ready() {
    if (document.getElementById('ik-cert-css')) return;
    const s = document.createElement('style');
    s.id = 'ik-cert-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function clear() {
    document.documentElement.classList.remove('cert-printing');
    document.querySelectorAll('.cert-print').forEach(el => el.remove());
  }
  // Puts the page in place, ready to print. Returns a promise that ends once its pictures and fonts are loaded.
  function stage(cert, paper) {
    ready(); clear();
    // One thing prints at a time. A worksheet's own print box (js/printables.js) is taken away when its screen is left;
    // should one ever still be in the page, it would print in place of the certificate, so it goes first.
    if (window.Printables && Printables.clearPrint) Printables.clearPrint();
    const key = PAPERS[paper] ? paper : 'a4', host = document.createElement('div');
    host.className = 'cert-print cert-' + key;
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = svg(cert, key);
    document.body.appendChild(host);
    document.documentElement.classList.add('cert-printing');
    const img = host.querySelector('image'), src = img && img.getAttribute('href');
    const logo = new Promise(res => { if (!src) return res(); const i = new Image(); i.onload = i.onerror = () => res(); i.src = src; setTimeout(res, 3000); });
    const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("700 40px 'Fredoka'"), document.fonts.load("800 20px 'Nunito'")]).catch(() => { }) : Promise.resolve();
    return Promise.all([logo, fonts]);
  }
  function print(cert, paper) {
    return stage(cert, paper).then(() => {
      window.addEventListener('afterprint', clear, { once: true });
      window.print();
    });
  }

  window.Certificates = { PAPERS, svg, print, stage, clear };
})();
