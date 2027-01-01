/* First words in another language: the drawings of ours, for the words that have no good emoji picture
   (js/words/data.js: "pic": "art:<id>"): the ten colours, the numbers 1 to 10, the body, clothes and things at home.
   Simple flat SVG in the site's colours, all original (no copied art, no brands, no photos). Every drawing has to be
   recognisable as its word without the label. A topic is shown only when every picture of it exists. */
(function () {
  const svg = inner => `<svg class="wd-art" viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
  const INK = '#1F3A44';
  const SKIN = '#E8B48A', SKIN2 = '#D29A6E', SKIN3 = '#B5774C';      // the skin of the body pictures, its shade, its lines
  const WOOD = '#C8763B', WOOD2 = '#92573A';
  const A = {};

  // ---------- colours: one paint splat each ----------
  const SPLAT = 'M60 13 C78 8 97 20 99 38 C112 45 113 63 102 71 C106 88 93 103 77 100 C69 111 51 111 45 100 C29 104 15 91 20 75 C7 67 8 49 21 43 C21 25 41 11 60 13 Z';
  const splat = (fill, edge, shine) => svg(`
    <path d="${SPLAT}" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="105" cy="97" r="6" fill="${fill}" stroke="${edge}" stroke-width="2.5"/><circle cx="16" cy="101" r="4.5" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>
    <circle cx="101" cy="13" r="4" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>
    <ellipse cx="45" cy="40" rx="14" ry="7.5" fill="#fff" opacity="${shine}" transform="rotate(-28 45 40)"/>`);
  Object.entries({ red: '#EF4444', blue: '#3B82F6', yellow: '#FFD21F', green: '#5CCB6F', orange: '#FB923C', pink: '#F472B6', purple: '#A855F7', brown: '#8B5A2B' })
    .forEach(([k, c]) => { A[k] = splat(c, 'rgba(0,0,0,.18)', '.4'); });
  A.black = splat('#1F2933', '#000', '.22');
  // White on a white card: a grey edge and a soft shade keep it a splat of white paint.
  // White on a white card: a soft grey disc behind it, so the splat of white paint shows.
  A.white = svg(`
    <circle cx="60" cy="60" r="58" fill="#C3D3DA"/>
    <g transform="translate(60 60) scale(.8) translate(-60 -60)">
      <path d="${SPLAT}" fill="#fff" stroke="#8FA3AA" stroke-width="3" stroke-linejoin="round"/>
      <path d="M28 82 C40 98 66 104 88 90 C80 100 60 106 46 98 C36 100 30 92 28 82 Z" fill="#E3ECEF"/>
      <circle cx="105" cy="97" r="6" fill="#fff" stroke="#8FA3AA" stroke-width="2.5"/><circle cx="16" cy="101" r="4.5" fill="#fff" stroke="#8FA3AA" stroke-width="2.5"/>
      <circle cx="101" cy="13" r="4" fill="#fff" stroke="#8FA3AA" stroke-width="2.5"/>
    </g>`);

  // ---------- numbers: the numeral and as many dots ----------
  const DOT = ['#EF4444', '#3B82F6', '#5CCB6F', '#FB923C', '#A855F7'];
  function number(n) {
    const dots = [], gap = 17, x0 = 60 - 2 * gap;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 5), inRow = row === 0 ? Math.min(n, 5) : n - 5, col = i % 5;
      const x = n <= 5 ? 60 - (inRow - 1) * gap / 2 + col * gap : x0 + col * gap, y = (n <= 5 ? 100 : 91) + row * 17;
      dots.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="${DOT[row ? (col + 2) % 5 : col]}"/>`);
    }
    return svg(`<text x="60" y="${n <= 5 ? 76 : 70}" text-anchor="middle" font-family="Fredoka, 'Baloo 2', 'Comic Sans MS', sans-serif" font-weight="700" font-size="${n <= 5 ? 84 : 76}" fill="#0E6E7E">${n}</text>${dots.join('')}`);
  }
  for (let n = 1; n <= 10; n++) A['n' + n] = number(n);

  // ---------- my body ----------
  A.head = svg(`
    <path d="M22 120 C22 100 40 95 60 95 C80 95 98 100 98 120 Z" fill="#3ED8E8"/>
    <rect x="51" y="80" width="18" height="20" rx="7" fill="${SKIN2}"/>
    <circle cx="27" cy="58" r="8" fill="${SKIN}"/><circle cx="93" cy="58" r="8" fill="${SKIN}"/>
    <ellipse cx="60" cy="54" rx="33" ry="35" fill="${SKIN}"/>
    <path d="M26 54 C20 24 40 8 62 8 C84 8 100 24 94 54 C90 40 80 31 68 30 C56 29 50 36 40 36 C33 36 28 44 26 54 Z" fill="#5B3A29"/>
    <circle cx="47" cy="58" r="4.5" fill="${INK}"/><circle cx="73" cy="58" r="4.5" fill="${INK}"/>
    <circle cx="38" cy="69" r="5.5" fill="#F47C8A" opacity=".55"/><circle cx="82" cy="69" r="5.5" fill="#F47C8A" opacity=".55"/>
    <path d="M48 72 Q60 83 72 72" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
  A.eye = svg(`
    <path d="M8 62 Q60 14 112 62 Q60 108 8 62 Z" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="60" cy="61" r="23" fill="#3B82F6"/><circle cx="60" cy="61" r="11.5" fill="${INK}"/><circle cx="68" cy="52" r="5.5" fill="#fff"/>
    <path d="M27 36 L20 26 M43 26 L39 14 M60 22 V9 M77 26 L81 14 M93 36 L100 26" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`);
  A.ear = svg(`
    <path d="M66 10 C40 10 26 30 26 52 C26 68 36 76 42 86 C47 95 48 110 62 110 C77 110 84 97 81 86 C79 78 86 73 92 63 C101 47 96 10 66 10 Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M64 26 C50 25 41 38 41 52 C41 62 48 68 53 76" stroke="${SKIN3}" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    <path d="M58 44 C67 42 74 49 71 58 C69 65 61 67 61 76 C61 84 66 91 70 89" stroke="${SKIN3}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`);
  A.nose = svg(`
    <path d="M60 8 C51 8 50 22 48 40 C46 57 28 66 24 82 C20 99 35 108 46 101 C53 110 67 110 74 101 C85 108 100 99 96 82 C92 66 74 57 72 40 C70 22 69 8 60 8 Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="43" cy="91" rx="8" ry="5" fill="${SKIN3}" transform="rotate(-18 43 91)"/><ellipse cx="77" cy="91" rx="8" ry="5" fill="${SKIN3}" transform="rotate(18 77 91)"/>
    <path d="M55 24 C53 40 52 52 46 62" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>`);
  A.mouth = svg(`
    <path d="M12 44 Q60 28 108 44 Q103 104 60 104 Q17 104 12 44 Z" fill="#7A1F2B"/>
    <path d="M21 46 Q60 35 99 46 L97 59 Q60 50 23 59 Z" fill="#fff"/>
    <path d="M34 88 Q60 70 86 88 Q76 104 60 104 Q44 104 34 88 Z" fill="#F47C8A"/>
    <path d="M12 44 Q60 28 108 44 Q103 104 60 104 Q17 104 12 44 Z" fill="none" stroke="#E0455A" stroke-width="8" stroke-linejoin="round"/>`);
  A.tooth = svg(`
    <path d="M36 14 C21 14 14 30 18 46 C22 60 25 71 29 87 C32 99 41 111 47 98 C51 88 50 72 60 72 C70 72 69 88 73 98 C79 111 88 99 91 87 C95 71 98 60 102 46 C106 30 99 14 84 14 C74 14 70 21 60 21 C50 21 46 14 36 14 Z" fill="#fff" stroke="#8FA3AA" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M33 29 C28 34 28 41 31 47" stroke="#CFE4EA" stroke-width="6" stroke-linecap="round" fill="none"/>`);
  // An open hand (also the shape of the glove): fingers and thumb are round-ended strokes that join the palm.
  const FINGERS = 'M41 64 V31 M57 64 V19 M73 64 V23 M88 66 V37', THUMB = 'M45 95 L20 69', PALM = 'M33 60 H96 V84 C96 100 84 110 64 110 C46 110 33 100 33 84 Z';
  const hand = (fill, edge) => `
    <path d="${FINGERS}" stroke="${edge}" stroke-width="20" stroke-linecap="round" fill="none"/><path d="${THUMB}" stroke="${edge}" stroke-width="22" stroke-linecap="round" fill="none"/>
    <path d="${PALM}" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>
    <path d="${FINGERS}" stroke="${fill}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="${THUMB}" stroke="${fill}" stroke-width="16" stroke-linecap="round" fill="none"/>`;
  A.hand = svg(`${hand(SKIN, SKIN2)}
    <path d="M47 86 C56 94 74 94 84 83" stroke="${SKIN2}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  A.arm = svg(`
    <path d="M26 88 H74 V40" stroke="${SKIN2}" stroke-width="31" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M26 88 H74 V40" stroke="${SKIN}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="57" y="8" width="34" height="32" rx="14" fill="${SKIN}" stroke="${SKIN2}" stroke-width="3"/>
    <path d="M60 30 C66 24 76 24 84 30" stroke="${SKIN2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M4 68 H34 V108 H4 Z" fill="#3ED8E8"/><path d="M34 68 V108" stroke="#0E6E7E" stroke-width="4"/>`);
  A.leg = svg(`
    <path d="M56 26 V86" stroke="${SKIN2}" stroke-width="32" fill="none"/><path d="M56 26 V86" stroke="${SKIN}" stroke-width="26" fill="none"/>
    <path d="M47 56 Q56 62 65 56" stroke="${SKIN2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M34 4 H80 V34 H34 Z" fill="#3B82F6"/><path d="M34 34 H80" stroke="#1D4ED8" stroke-width="4"/>
    <rect x="41" y="78" width="30" height="16" rx="3" fill="#fff" stroke="#8FA3AA" stroke-width="2.5"/>
    <path d="M40 92 H72 L96 100 C104 103 104 116 96 116 H40 Z" fill="#EF4444"/><rect x="38" y="110" width="64" height="7" rx="3.5" fill="#fff" stroke="#8FA3AA" stroke-width="2"/>`);
  A.foot = svg(`
    <path d="M42 46 C26 49 25 70 32 88 C37 102 44 114 59 114 C74 114 78 99 78 85 C78 69 87 61 83 49 C79 38 56 43 42 46 Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="3.5" stroke-linejoin="round"/>
    <g fill="${SKIN}" stroke="${SKIN2}" stroke-width="3"><circle cx="38" cy="30" r="10.5"/><circle cx="57" cy="24" r="8"/><circle cx="71" cy="27" r="7"/><circle cx="82" cy="34" r="6.2"/><circle cx="90" cy="45" r="5.6"/></g>`);

  // ---------- clothes ----------
  A.hat = svg(`
    <ellipse cx="60" cy="86" rx="54" ry="15" fill="#E0B100"/>
    <path d="M27 86 C25 44 40 22 60 22 C80 22 95 44 93 86 C80 92 40 92 27 86 Z" fill="#FFD21F"/>
    <path d="M27.5 70 C40 77 80 77 92.5 70 L93 86 C80 92 40 92 27 86 Z" fill="#EF4444"/>`);
  A.shoe = svg(`
    <path d="M10 78 C10 58 18 44 30 44 C38 44 40 52 48 54 C60 57 62 66 84 70 C100 73 112 80 110 92 H10 Z" fill="#3B82F6"/>
    <path d="M30 44 C38 44 40 52 48 54 L40 70 C30 72 20 66 16 56 C20 48 24 44 30 44 Z" fill="#1D4ED8"/>
    <path d="M52 58 L44 70 M61 62 L53 74 M70 66 L62 78" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <rect x="8" y="90" width="104" height="13" rx="6.5" fill="#fff" stroke="#8FA3AA" stroke-width="2.5"/>`);
  A.sock = svg(`
    <path d="M42 14 H78 V62 C78 70 83 74 91 78 C106 85 106 108 88 108 H62 C50 108 42 100 42 86 Z" fill="#F472B6"/>
    <path d="M42 40 H78 M42 54 H78" stroke="#fff" stroke-width="6"/>
    <path d="M94 80 C106 87 105 108 88 108 H78 C80 96 86 86 94 80 Z" fill="#DB2777"/>
    <rect x="39" y="8" width="42" height="16" rx="5" fill="#DB2777"/>`);
  A.shirt = svg(`
    <path d="M40 16 L24 24 L4 52 L22 68 L34 54 V110 H86 V54 L98 68 L116 52 L96 24 L80 16 L60 30 Z" fill="#3ED8E8" stroke="#0E6E7E" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 16 L60 44 L80 16 L72 12 H48 Z" fill="#fff" stroke="#0E6E7E" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 44 V110" stroke="#0E6E7E" stroke-width="3"/>
    <circle cx="60" cy="60" r="3.5" fill="#0E6E7E"/><circle cx="60" cy="76" r="3.5" fill="#0E6E7E"/><circle cx="60" cy="92" r="3.5" fill="#0E6E7E"/>
    <rect x="66" y="56" width="13" height="13" rx="2" fill="none" stroke="#0E6E7E" stroke-width="2.5"/>`);
  A.dress = svg(`
    <path d="M44 8 H52 Q60 20 68 8 H76 L80 40 Q72 47 78 54 L104 104 Q60 118 16 104 L42 54 Q48 47 40 40 Z" fill="#F472B6" stroke="#DB2777" stroke-width="3" stroke-linejoin="round"/>
    <path d="M41 47 Q60 56 79 47" stroke="#A855F7" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="84" r="4" fill="#fff"/><circle cx="60" cy="78" r="4" fill="#fff"/><circle cx="80" cy="84" r="4" fill="#fff"/><circle cx="50" cy="98" r="4" fill="#fff"/><circle cx="70" cy="98" r="4" fill="#fff"/>`);
  A.skirt = svg(`
    <path d="M36 30 H84 L108 98 Q60 112 12 98 Z" fill="#A855F7" stroke="#7C3AED" stroke-width="3" stroke-linejoin="round"/>
    <path d="M48 32 L36 104 M60 32 V108 M72 32 L84 104" stroke="#7C3AED" stroke-width="3" stroke-linecap="round"/>
    <rect x="33" y="16" width="54" height="16" rx="6" fill="#7C3AED"/><circle cx="60" cy="24" r="4" fill="#FFD21F"/>`);
  A.coat = svg(`
    <path d="M40 10 L22 18 L2 74 L22 82 L32 56 V114 H88 V56 L98 82 L118 74 L98 18 L80 10 L60 26 Z" fill="#FB923C" stroke="#C2410C" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 10 L60 52 L80 10 L60 26 Z" fill="#C2410C"/>
    <path d="M60 52 V114" stroke="#C2410C" stroke-width="3"/>
    <circle cx="52" cy="66" r="4" fill="#7C2D12"/><circle cx="52" cy="84" r="4" fill="#7C2D12"/><circle cx="68" cy="66" r="4" fill="#7C2D12"/><circle cx="68" cy="84" r="4" fill="#7C2D12"/>
    <path d="M36 92 H50 M70 92 H84" stroke="#7C2D12" stroke-width="5" stroke-linecap="round"/>`);
  A.scarf = svg(`
    <path d="M34 44 L26 104 H46 L52 46 Z" fill="#EF4444"/><path d="M64 46 L76 96 H96 L82 42 Z" fill="#DC2626"/>
    <path d="M28 88 H46 M31 74 H48 M72 80 H90 M68 66 H86" stroke="#fff" stroke-width="5"/>
    <path d="M27 104 V114 M33 104 V114 M39 104 V114 M45 104 V114 M77 96 V106 M83 96 V106 M89 96 V106 M95 96 V106" stroke="#B91C1C" stroke-width="3" stroke-linecap="round"/>
    <path d="M16 34 C16 14 104 14 104 34 C104 54 16 54 16 34 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3"/>
    <ellipse cx="60" cy="30" rx="27" ry="8" fill="#B91C1C"/>
    <path d="M30 44 C32 40 36 38 40 37 M82 37 C86 38 90 41 92 44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`);
  A.glove = svg(`<g transform="translate(0 -8)">${hand('#5CCB6F', '#2F7D3E')}</g>
    <rect x="29" y="92" width="71" height="22" rx="6" fill="#2F7D3E"/>
    <path d="M41 94 V112 M53 94 V112 M65 94 V112 M77 94 V112 M89 94 V112" stroke="#5CCB6F" stroke-width="3"/>
    <path d="M36 74 H94 M36 84 H94" stroke="#fff" stroke-width="4" opacity=".75"/>`);
  A.boot = svg(`
    <path d="M36 12 H74 V64 C74 71 80 75 90 79 C104 85 110 94 108 104 H36 Z" fill="#FFD21F" stroke="#E0B100" stroke-width="3" stroke-linejoin="round"/>
    <rect x="33" y="8" width="44" height="13" rx="5" fill="#E0B100"/>
    <rect x="32" y="100" width="80" height="12" rx="6" fill="#B45309"/>
    <path d="M46 34 V60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>`);

  // ---------- at home ----------
  A.house = svg(`
    <rect x="80" y="14" width="13" height="30" fill="${WOOD2}"/>
    <rect x="18" y="56" width="84" height="54" fill="#FFE9A8" stroke="#E0B100" stroke-width="3"/>
    <path d="M6 60 L60 10 L114 60 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="3" stroke-linejoin="round"/>
    <rect x="50" y="74" width="21" height="36" rx="3" fill="${WOOD}" stroke="${WOOD2}" stroke-width="3"/><circle cx="66" cy="93" r="2.5" fill="#FFD21F"/>
    <rect x="26" y="68" width="17" height="17" rx="2" fill="#BDF3F8" stroke="#fff" stroke-width="3"/><rect x="78" y="68" width="17" height="17" rx="2" fill="#BDF3F8" stroke="#fff" stroke-width="3"/>`);
  A.door = svg(`
    <rect x="24" y="6" width="72" height="110" rx="5" fill="${WOOD2}"/>
    <rect x="31" y="13" width="58" height="103" rx="3" fill="${WOOD}"/>
    <rect x="39" y="22" width="42" height="36" rx="3" fill="#E09A5A"/><rect x="39" y="68" width="42" height="40" rx="3" fill="#E09A5A"/>
    <circle cx="82" cy="64" r="5" fill="#FFD21F" stroke="#E0B100" stroke-width="2"/>`);
  A.window = svg(`
    <rect x="12" y="12" width="96" height="88" rx="6" fill="#BDF3F8" stroke="${WOOD2}" stroke-width="7"/>
    <path d="M60 12 V100 M12 56 H108" stroke="${WOOD2}" stroke-width="6"/>
    <path d="M24 44 L44 24 M70 44 L90 24 M24 88 L38 74" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <rect x="4" y="98" width="112" height="12" rx="5" fill="${WOOD}"/>`);
  A.bed = svg(`
    <rect x="6" y="24" width="13" height="82" rx="5" fill="${WOOD2}"/><rect x="101" y="52" width="13" height="54" rx="5" fill="${WOOD2}"/>
    <rect x="14" y="66" width="92" height="26" rx="5" fill="#fff" stroke="#8FA3AA" stroke-width="3"/>
    <rect x="20" y="50" width="34" height="20" rx="10" fill="#BDF3F8" stroke="#3ED8E8" stroke-width="3"/>
    <path d="M50 62 C50 58 54 56 58 56 H100 C104 56 106 58 106 62 V90 H50 Z" fill="#3B82F6"/>
    <path d="M50 70 H106" stroke="#fff" stroke-width="5" opacity=".7"/>`);
  A.chair = svg(`
    <path d="M30 8 H76 C80 8 82 10 82 14 V62 H24 V14 C24 10 26 8 30 8 Z" fill="${WOOD}" stroke="${WOOD2}" stroke-width="3"/>
    <rect x="35" y="18" width="10" height="34" rx="4" fill="#FFE9A8"/><rect x="48" y="18" width="10" height="34" rx="4" fill="#FFE9A8"/><rect x="61" y="18" width="10" height="34" rx="4" fill="#FFE9A8"/>
    <path d="M26 110 V70 M48 104 V74 M94 110 V74 M72 104 V74" stroke="${WOOD2}" stroke-width="8" stroke-linecap="round"/>
    <path d="M22 60 H84 L100 76 H36 Z" fill="#E09A5A" stroke="${WOOD2}" stroke-width="3" stroke-linejoin="round"/>`);
  A.table = svg(`
    <path d="M22 60 V110 M98 60 V110" stroke="${WOOD2}" stroke-width="10" stroke-linecap="round"/>
    <path d="M40 54 V92 M80 54 V92" stroke="${WOOD2}" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <path d="M26 36 H94 L114 58 H6 Z" fill="#E09A5A" stroke="${WOOD2}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="6" y="58" width="108" height="9" rx="3" fill="${WOOD}"/>`);
  A.lamp = svg(`
    <path d="M22 60 L10 92 M40 64 L36 98 M80 64 L84 98 M98 60 L110 92" stroke="#FFE38A" stroke-width="5" stroke-linecap="round"/>
    <rect x="55" y="56" width="10" height="44" fill="#557079"/>
    <path d="M36 110 C36 100 46 98 60 98 C74 98 84 100 84 110 Z" fill="#557079"/>
    <path d="M42 10 H78 L98 58 H22 Z" fill="#FFD21F" stroke="#E0B100" stroke-width="3" stroke-linejoin="round"/>`);
  A.key = svg(`
    <g transform="rotate(-35 60 60)">
      <circle cx="30" cy="60" r="20" fill="none" stroke="#E0B100" stroke-width="13"/>
      <rect x="48" y="53.5" width="64" height="13" rx="4" fill="#E0B100"/>
      <rect x="84" y="64" width="10" height="19" rx="2.5" fill="#E0B100"/><rect x="100" y="64" width="10" height="14" rx="2.5" fill="#E0B100"/>
      <path d="M17 50 A16 16 0 0 1 36 45" stroke="#FFE38A" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>`);
  A.cup = svg(`
    <path d="M44 26 C40 20 48 16 44 8 M62 26 C58 20 66 16 62 8" stroke="#8FA3AA" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M86 52 C110 50 110 84 84 84" stroke="#3ED8E8" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M22 38 H88 V72 C88 92 74 100 55 100 C36 100 22 92 22 72 Z" fill="#3ED8E8" stroke="#0E6E7E" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="55" cy="39" rx="33" ry="6" fill="#7A4A2A"/>
    <ellipse cx="55" cy="106" rx="46" ry="8" fill="#0E6E7E"/>`);
  A.book = svg(`
    <path d="M8 26 C26 18 46 20 60 30 C74 20 94 18 112 26 V100 C94 92 74 94 60 104 C46 94 26 92 8 100 Z" fill="#fff" stroke="#EF4444" stroke-width="6" stroke-linejoin="round"/>
    <path d="M60 30 V104" stroke="#EF4444" stroke-width="4"/>
    <path d="M20 42 C30 39 40 40 50 44 M20 56 C30 53 40 54 50 58 M20 70 C30 67 40 68 50 72 M70 44 C80 40 90 39 100 42 M70 58 C80 54 90 53 100 56 M70 72 C80 68 90 67 100 70" stroke="#8FA3AA" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);

  window.IK_WORDS_ART = A;
})();
