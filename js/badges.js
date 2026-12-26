/* The Learner Badge and the certificates (owner, 2026-12-25: "a system where their badge upgrades, if a child is
   consistent and gets good percentage"). Settings: IK_CONFIG.badges and limits.certificates (js/config.js).

   WORDS. In the rest of the code "badges" means STICKERS (child.badges = the stickers a child has won). Everything of
   the Learner Badge is named "bg…" or lives in window.Badges, so the two never mix.

   THE BADGE. One per child, five levels (Bronze, Silver, Gold, Diamond, Champion). It only ever goes up and nothing
   is ever taken away. A child moves up when THREE things are reached together (the numbers are in the config):
     1. learning weeks       weeks (Monday to Sunday) with a finished activity on 3 different days. Weeks are counted,
                             not streaks: a missed day, a sick week or a holiday costs nothing.
     2. finished activities  a finished game or quiz, a won treasure-chest game, a finished colouring picture, a
                             finished Reading part or story. Later: Maths and First-words parts (see finished()).
     3. careful work         the share of STARS in the child's best games since their last badge. Stars are the site's
                             own fair score (3–4 year olds get one free mistake); only the best games count, so a bad
                             day never pulls a child down and the bar only ever fills.
   Only FINISHED work counts: never time spent, logging in, opening a page, pressing Play or leaving a game early.

   THE MOMENT. A new badge (or a certificate) is shown only at the achievement moment that reached it, in the same
   single reveal slot as the stickers: Stickers.check(childId, before, what) calls Badges.moment(), and when that
   returns something it IS the moment's one reveal. The sticker of that moment waits for a later one (the sticker
   rule's own "held" list). So there are never two reveals in a row, and never one on login or on a page opening.

   WHERE IT IS KEPT. Only numbers, inside child.tally (the lifetime counts the stickers already use): how many
   activities, how many 1/2/3-star games, which week each weekday was last active, the level and the dates. The tally
   is already saved with the child's progress and merged "highest number wins" on every device and on the server, so
   the badge can never go down and nothing new is sent: no names, no answers, no Reading detail.

   CERTIFICATES. One per badge level, and one per finished course (COURSES below). Earned for ever; a parent prints
   them from the child's page in the Parents' area (js/certificates.js makes the page; nothing is sent to a server). */
(function () {
  const DAY = 864e5;
  const conf = () => (window.IK_CONFIG && IK_CONFIG.badges) || {};
  const LEVELS = () => conf().levels || [];
  const num = (T, k) => +(T && T[k]) || 0;

  // ====================== 1. The rules (numbers only: no screen, no storage) ======================
  // infra/sim-badges.mjs and infra/check-badges.mjs run these same functions.
  // What is kept in the tally (all numbers):
  //   bgN            finished activities          bg1 bg2 bg3   scored games finished with 1, 2, 3 stars
  //   bgA1 bgA2 bgA3 those three counts when the last badge was won ("since the last badge" = the difference)
  //   bgd0 … bgd6    for each weekday (0 = Monday): the last week in which something was finished on that day
  //   bgW            learning weeks               bgWc          the last week that was counted as one
  //   bgL            badge level, 0 (none) to 5   bgT0          when counting started; bgT1 … bgT5 when each badge was won
  //   bgC<course>    when a course certificate was won          bgP   when a parent last opened the certificate list
  const dayNum = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 6e4) / DAY);   // the device's own calendar day
  const weekOf = day => Math.floor((day + 3) / 7);                                         // weeks start on Monday
  const weekday = day => (((day + 3) % 7) + 7) % 7;                                        // 0 = Monday … 6 = Sunday
  const DAYS = [0, 1, 2, 3, 4, 5, 6].map(k => 'bgd' + k), GOT = ['', 'bg1', 'bg2', 'bg3'], AT = ['', 'bgA1', 'bgA2', 'bgA3'];

  // The newest week with activity becomes a learning week once it has enough different days (counted once).
  function countWeek(T) {
    let wk = 0, days = 0;
    for (let k = 0; k < 7; k++) wk = Math.max(wk, num(T, DAYS[k]));
    if (!wk || wk <= num(T, 'bgWc')) return;
    for (let k = 0; k < 7; k++) if (num(T, DAYS[k]) === wk) days++;
    if (days >= (conf().learnDays || 3)) { T.bgW = num(T, 'bgW') + 1; T.bgWc = wk; }
  }

  // Where the child stands: the level, and the three numbers towards the next badge.
  function progress(T) {
    const level = Math.min(num(T, 'bgL'), LEVELS().length), next = LEVELS()[level] || null;
    const out = { level, next, weeks: num(T, 'bgW'), done: num(T, 'bgN'), games: 0, stars: 0, starsNeed: 0, ok: false };
    if (!next) return out;
    let left = next.best;
    for (let v = 3; v >= 1; v--) {                  // the best games first: 3 stars, then 2, then 1
      const n = Math.max(0, num(T, GOT[v]) - num(T, AT[v])), k = Math.min(left, n);
      out.games += n; out.stars += v * k; left -= k;
    }
    out.starsNeed = Math.ceil(next.best * 3 * next.share / 100);
    out.ok = out.weeks >= next.weeks && out.done >= next.done && out.stars >= out.starsNeed;
    return out;
  }

  // One finished activity. what: { kind, stars, quiet } (stars 1–3 for a scored game or quiz; none for the others).
  // Changes T and returns the new badge level when this activity won one (else 0). One level per activity at most:
  // "careful work" starts again from the new badge, so the next one can never come at the same moment.
  // quiet: the activity counts, but a badge is not given now (there is no result screen to show it on, e.g. a Reading
  // part in the middle of a level). Nothing is lost: the three numbers never go down, so the badge comes with the
  // next finished activity that has a result screen.
  function record(T, what, now) {
    if (!num(T, 'bgT0')) T.bgT0 = now;
    T.bgN = num(T, 'bgN') + 1;
    const s = Math.round(+(what && what.stars) || 0);
    if (s >= 1 && s <= 3) T[GOT[s]] = num(T, GOT[s]) + 1;
    countWeek(T);                                   // a week completed on another device (after a sync)
    const day = dayNum(now), d = DAYS[weekday(day)];
    T[d] = Math.max(num(T, d), weekOf(day));
    countWeek(T);
    if (what && what.quiet) return 0;
    const p = progress(T);
    if (!p.ok) return 0;
    T.bgL = p.level + 1; T['bgT' + T.bgL] = now;
    for (let v = 1; v <= 3; v++) T[AT[v]] = num(T, GOT[v]);
    return T.bgL;
  }
  const Rules = { dayNum, weekOf, weekday, countWeek, progress, record };

  // ====================== 2. On or off; the child's numbers; the courses ======================
  // IK_CONFIG.badges.live (true since the owner's go of 2026-12-25) puts the feature on intellokids.com and in the app.
  // While it is false the feature exists only on a local copy (file://, localhost): online nothing is shown and
  // nothing is counted (the rule Reading had before its go).
  const localCopy = () => {
    const loc = window.location || {}, cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) return false;
    return loc.protocol === 'file:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  };
  const on = () => !!conf().enabled && LEVELS().length > 0 && (!!conf().live || localCopy());
  const esc = s => Art.esc(s);
  const tallyOf = c => (c && window.Store ? Store.tally(c) : (c && c.tally) || {});
  const state = c => progress(tallyOf(c));
  const idOf = level => (LEVELS()[level - 1] || {}).id || null;
  const safe = fn => { try { return fn(); } catch (e) { return false; } };

  // The "whole course finished" certificates. One entry per course: done(child) says whether the child has finished
  // it, emblem draws the middle of its seal, sub (optional) makes the small line on the certificate. Its texts are
  // cert_n_<id> (its name), cert_for_<id> and cert_sub_<id> (the two lines on the certificate) and cert_wow_<id>
  // (Brainy's cheer). A new course (Maths, a First-words language) = one entry here, its id in IK_CONFIG.badges.courses
  // and those texts; nothing else changes. A child who had already finished a course before the feature started gets
  // its certificate at their next finished activity.
  const COURSES = {
    reading: {
      done(c) { const R = window.Reading, d = (c.reading && c.reading.done) || {}, L = R ? R.levels() : []; return L.length > 0 && L.every(x => d[x.n]); },
      sub: () => [1, 2, 3, 4, 5].map(n => t('rd_l' + n)).join(' · '),
      emblem: (ink, line) => `<path d="M60 44 C54 39 45 38 38 41 V67 C45 64 54 65 60 70 C66 65 75 64 82 67 V41 C75 38 66 39 60 44 Z" fill="${ink}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M60 44 V70 M44 48 q6 -1.5 11 1 M44 55 q6 -1.5 11 1 M65 49 q5 -2.5 11 -1 M65 56 q5 -2.5 11 -1" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/>`
    },
    adventure: {
      // All 100 levels of one age path (the keys of child.completed are "<age group>:<level 0–99>").
      done(c) {
        const n = {};
        Object.entries(c.completed || {}).forEach(([k, stars]) => { const m = /^([a-z]+):(\d+)$/.exec(k); if (m && stars > 0 && +m[2] < 100) n[m[1]] = (n[m[1]] || 0) + 1; });
        return Object.values(n).some(x => x >= 100);
      },
      emblem: (ink, line) => `<path d="M36 70 L52 46 L60 57 L67 49 L84 70 Z" fill="${ink}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M52 46 V32" stroke="${line}" stroke-width="2.2" stroke-linecap="round"/><path d="M52 32 L65 36 L52 41 Z" fill="#EF4444" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M47 53.5 l5 4 l4.5 -4" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
    }
    // Later, one entry each (the test is the only code needed from the feature):
    // maths: { done: c => !!(window.Maths && Maths.finished(c)), emblem: … },
    // words: { done: c => !!(window.Words && Words.finished(c)), emblem: … },
  };

  // ====================== 3. The pictures ======================
  // A medal for each badge: its own outline (so a badge not won yet is still told apart as a grey shape), metal, ribbon
  // and middle: 1, 2, 3 stars, a diamond, a crown. viewBox 120 × 140.
  const METAL = {
    bronze:   { hi: '#F8C592', mid: '#D98A45', lo: '#8F5320', rib: '#E4572E', rib2: '#B93E1C' },
    silver:   { hi: '#FFFFFF', mid: '#C9D2DC', lo: '#7F8B99', rib: '#3B82F6', rib2: '#1E5FCC' },
    gold:     { hi: '#FFF4B8', mid: '#FFC83D', lo: '#C28A00', rib: '#EF4444', rib2: '#B91C1C' },
    diamond:  { hi: '#F2FDFF', mid: '#7ADCF8', lo: '#1F93BC', rib: '#0E6E7E', rib2: '#08474F' },
    champion: { hi: '#F6E8FF', mid: '#B675F7', lo: '#6B21A8', rib: '#FFC83D', rib2: '#C28A00' },
    course:   { hi: '#FFF4B8', mid: '#FFC83D', lo: '#C28A00', rib: '#0E6E7E', rib2: '#08474F' }
  };
  const GREY = { hi: '#EEF3F5', mid: '#D9E3E8', lo: '#BECDD3', rib: '#D5DFE4', rib2: '#C6D2D8' };
  const ring = (cx, cy, n, R, r) => {
    let p = '';
    for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; p += (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1) + ' '; }
    return p.trim();
  };
  const starAt = (cx, cy, R, fill, line) => `<polygon points="${ring(cx, cy, 5, R, R * 0.46)}" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const OUTLINE = {
    bronze: () => '<circle cx="60" cy="54" r="42"/>',
    silver: () => '<circle cx="60" cy="54" r="37"/>' + Array.from({ length: 12 }, (_, i) => { const a = Math.PI * i / 6; return `<circle cx="${(60 + 36 * Math.cos(a)).toFixed(1)}" cy="${(54 + 36 * Math.sin(a)).toFixed(1)}" r="8.5"/>`; }).join(''),
    gold: () => `<polygon points="${ring(60, 54, 16, 46, 38)}" stroke-linejoin="round"/>`,
    diamond: () => `<polygon points="${ring(60, 54, 3, 47, 47)}" stroke-linejoin="round"/>`,
    champion: () => `<polygon points="${ring(60, 54, 5, 53, 35)}" stroke-linejoin="round"/>`,
    course: () => `<polygon points="${ring(60, 54, 20, 46, 40)}" stroke-linejoin="round"/>`
  };
  const EMBLEM = {
    bronze: (ink, line) => starAt(60, 55, 18, ink, line),
    silver: (ink, line) => starAt(48, 56, 12.5, ink, line) + starAt(72, 56, 12.5, ink, line),
    gold: (ink, line) => starAt(60, 43, 11.5, ink, line) + starAt(47, 63, 11.5, ink, line) + starAt(73, 63, 11.5, ink, line),
    diamond: (ink, line) => `<path d="M42 48 L51 37 H69 L78 48 L60 73 Z" fill="${ink}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42 48 H78 M51 37 L55 48 L60 73 M69 37 L65 48 L60 73 M60 37 V48" fill="none" stroke="${line}" stroke-width="1.4" stroke-linejoin="round" opacity=".8"/>`,
    champion: (ink, line, locked) => `<path d="M43 66 L39 44 L50 53 L60 38 L70 53 L81 44 L77 66 Z" fill="${locked ? ink : '#FFD21F'}" stroke="${locked ? line : '#B07A00'}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="43" y="66" width="34" height="6.5" rx="2.5" fill="${locked ? ink : '#FFB703'}" stroke="${locked ? line : '#B07A00'}" stroke-width="2"/>
      ${locked ? '' : '<circle cx="39" cy="44" r="3" fill="#F47C8A"/><circle cx="60" cy="38" r="3.2" fill="#3ED8E8"/><circle cx="81" cy="44" r="3" fill="#5CCB6F"/>'}`
  };
  let artN = 0;
  // art(id, { locked, attrs, label }): the medal of a badge level, or the seal of a course certificate, as an <svg>.
  function art(id, opts) {
    opts = opts || {};
    const course = !EMBLEM[id], key = course ? 'course' : id, locked = !!opts.locked;
    const M = locked ? GREY : METAL[key], g = 'bgG' + (++artN), shape = OUTLINE[key]();
    const ink = locked ? '#F6F9FA' : '#FFFDF2', line = M.lo;
    const emblem = course ? (COURSES[id] && COURSES[id].emblem ? COURSES[id].emblem(ink, line) : starAt(60, 55, 18, ink, line)) : EMBLEM[key](ink, line, locked);
    const label = opts.label != null ? opts.label : t((course ? 'cert_n_' : 'bg_n_') + id);
    return `<svg class="bg-art${locked ? ' locked' : ''}" viewBox="0 0 120 140" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}${opts.attrs ? ' ' + opts.attrs : ''}>
      <defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="22" y1="12" x2="98" y2="98"><stop offset="0" stop-color="${M.hi}"/><stop offset=".5" stop-color="${M.mid}"/><stop offset="1" stop-color="${M.lo}"/></linearGradient></defs>
      <path d="M41 78 L25 134 L41 124 L53 138 L63 88 Z" fill="${M.rib}"/><path d="M79 78 L95 134 L79 124 L67 138 L57 88 Z" fill="${M.rib2}"/>
      <g fill="${M.lo}" stroke="${M.lo}" stroke-width="3">${shape}</g>
      <g fill="url(#${g})" transform="translate(60 54) scale(.9) translate(-60 -54)">${shape}</g>
      <circle cx="60" cy="54" r="27" fill="${locked ? '#E4ECEF' : M.mid}" stroke="${M.lo}" stroke-opacity=".55" stroke-width="2"/>
      ${locked ? '' : '<path d="M36 41 A29 29 0 0 1 58 25" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4.5" stroke-linecap="round"/>'}
      ${emblem}
    </svg>`;
  }

  // ====================== 4. A finished activity, and the one reveal of the moment ======================
  // finished(childId, what): one finished activity is counted. what: { kind, stars, quiet }.
  //   kind   'game' | 'quiz' (with stars 1–3; 0 stars = not finished, nothing counts) | 'chest' (a WON chest game) |
  //          'picture' (a finished colouring picture) | 'reading' (a finished Reading part or story). Later features
  //          call it the same way, e.g. { kind: 'maths', stars }.
  // Returns what the child has just won, or null: { learner: true, kind: 'badge' | 'course', id }. (The mark is
  // "learner", not "bg": every sticker definition has a "bg", its colours.)
  // A screen with a result screen never calls this itself: it passes "what" to Stickers.check(), which calls moment()
  // below, so the badge and the sticker share the single reveal of that moment.
  function finished(childId, what) {
    if (!on() || !window.Store || !what) return null;
    if ((what.kind === 'game' || what.kind === 'quiz') && !(what.stars > 0)) return null;
    const now = Date.now();
    let level = 0, course = null;
    Store.updateChild(childId, c => {
      const T = c.tally = Object.assign({}, Store.tally(c));
      level = record(T, what, now);
      if (level || what.quiet) return;
      // A whole course finished: its certificate. One thing per moment: when a badge takes this one, the certificate
      // comes with the next finished activity.
      course = (conf().courses || []).find(k => COURSES[k] && !num(T, 'bgC' + k) && safe(() => COURSES[k].done(c))) || null;
      if (course) T['bgC' + course] = now;
    });
    return level ? { learner: true, kind: 'badge', id: idOf(level) } : course ? { learner: true, kind: 'course', id: course } : null;
  }
  const moment = (childId, what) => safe(() => finished(childId, what)) || null;

  // Would opening this Reading page finish a part (Levels 1–4: every page of the part seen) or a story (Level 5)?
  // Asked BEFORE the page is marked as seen. A part or a story counts once, the first time.
  function readingPart(kid, n, id) {
    if (!on() || !window.Reading) return false;
    return safe(() => {
      const seen = Reading.seen(kid, n);
      if (seen.has(id)) return false;
      if (n === 5) return true;
      const P = Reading.parts(n)[Reading.partOf(n, id)] || [];
      return P.length > 0 && P.every(x => x === id || seen.has(x));
    });
  }

  // ---------- certificates ----------
  // Every certificate the child has won, oldest first: { id, kind: 'badge' | 'course', at }.
  function certificates(c) {
    const T = tallyOf(c), out = [];
    LEVELS().forEach((l, k) => { if (num(T, 'bgL') > k) out.push({ id: l.id, kind: 'badge', at: num(T, 'bgT' + (k + 1)) }); });
    Object.keys(COURSES).forEach(id => { if (num(T, 'bgC' + id)) out.push({ id, kind: 'course', at: num(T, 'bgC' + id) }); });
    return out.sort((a, b) => a.at - b.at);
  }
  // May this family print this certificate? Yes during the free trial and with a plan (Store.limits is null then);
  // otherwise only the ones listed in limits.certificates (null = all).
  function canPrint(id, u) {
    const L = Store.limits(u);
    if (!L || L.certificates == null) return true;
    return Array.isArray(L.certificates) && L.certificates.includes(id);
  }
  // Can this device print at all? Not inside the Android app: its web view has no print window.
  const printsHere = () => typeof window.print === 'function' && !safe(() => Store.inApp());
  const certName = x => t((x.kind === 'badge' ? 'bg_n_' : 'cert_n_') + x.id);
  function fmtDate(ms) {
    const opts = { day: 'numeric', month: 'long', year: 'numeric' };
    try { return new Date(ms).toLocaleDateString(I18N.voice(), opts); } catch (e) { return new Date(ms).toLocaleDateString(undefined, opts); }
  }
  // Everything js/certificates.js needs to draw one certificate, in the current language.
  function certData(c, x) {
    const L = LEVELS().find(l => l.id === x.id), C = COURSES[x.id];
    return {
      name: c.name, title: t('cert_title'), awarded: t('cert_to'),
      line: x.kind === 'badge' ? t('cert_for_badge', { badge: t('bg_n_' + x.id) }) : t('cert_for_' + x.id),
      sub: x.kind === 'badge' ? t('cert_sub_badge', { weeks: L ? L.weeks : '', done: L ? L.done : '' }) : C && C.sub ? C.sub() : t('cert_sub_' + x.id),
      date: fmtDate(x.at || Date.now()), dateLabel: t('cert_date'), signLabel: t('cert_sign'), site: 'intellokids.com',
      seal: art(x.id, { label: '' })
    };
  }

  // ---------- the reveal (child) ----------
  // The gift line on a result screen, and the reveal itself. Stickers.giftText / Stickers.celebrate send a badge
  // moment here, so every result screen keeps its one gift button and its one reveal.
  const giftText = it => t(it && it.kind === 'course' ? 'cert_gift' : 'bg_gift');
  function burst(box) {
    const colours = ['#FFD21F', '#3ED8E8', '#F47C8A', '#5CCB6F', '#A855F7', '#FF8A3D'], shapes = ['⭐', '✨', '🎉', '🌟'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i'), emo = i % 7 === 0;
      p.className = 'cf' + (emo ? ' emo' : '');
      if (emo) p.textContent = shapes[i % shapes.length]; else p.style.background = colours[i % colours.length];
      const a = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 260;
      p.style.setProperty('--x', Math.cos(a) * dist + 'px');
      p.style.setProperty('--y', Math.sin(a) * dist - 80 + 'px');
      p.style.setProperty('--r', Math.random() * 720 - 360 + 'deg');
      p.style.animationDelay = Math.random() * 0.15 + 's';
      box.appendChild(p);
    }
  }
  function reveal(it, modal, done) {
    const badge = it.kind === 'badge', printable = !!safe(() => canPrint(it.id)) && printsHere();
    const certLine = t(printable ? 'cert_kid' : 'cert_kidShow');
    const m = modal(`<div class="bg-reveal">
        <div class="rays"></div>
        <p class="reveal-title">${t(badge ? 'bg_newBadge' : 'cert_newKid')}</p>
        <div class="bg-reveal-art">${art(it.id, { label: '' })}</div>
        <h2>${t((badge ? 'bg_n_' : 'cert_n_') + it.id)}</h2>
        <p class="bg-reveal-cert"><span aria-hidden="true">📜</span> ${certLine}</p>
        <button type="button" class="btn primary big" data-ok>${t('bg_yay')} ✨</button>
        <div class="confetti"></div></div>`);
    m.el.classList.add('reveal-back');
    GK.sfx('win');
    burst(m.el.querySelector('.confetti'));
    GK.speak(t((badge ? 'bg_wow_' : 'cert_wow_') + it.id) + ' ' + certLine);
    m.el.querySelector('[data-ok]').onclick = () => { m.close(); if (done) done(); };
  }

  // ====================== 5. The child's screens ======================
  // The small badge beside the child's picture on their home: one tap opens the badge screen.
  function chip(kid) {
    if (!on()) return '';
    const id = idOf(state(kid).level);
    return `<a class="bg-chip${id ? '' : ' none'}" href="#/kid/${kid.id}/badge" aria-label="${esc(t('bg_kidTitle') + (id ? ': ' + t('bg_n_' + id) : ''))}">${art(id || LEVELS()[0].id, { locked: !id, label: '' })}</a>`;
  }
  // #/kid/<id>/badge: the five badges as a ladder and the three bars to the next one. Brainy reads it aloud.
  // h: the app's helpers { renderTopbar, go }.
  function view(app, kid, h) {
    if (!on()) return h.go('#/kid/' + kid.id);
    h.renderTopbar(kid);
    const s = state(kid), L = LEVELS(), cur = idOf(s.level), next = s.next;
    const steps = L.map((l, k) => {
      const got = k < s.level;
      return `<li class="bg-step${got ? ' got' : ''}${k === s.level - 1 ? ' here' : ''}${k === s.level ? ' next' : ''}" style="--k:${k}">
          <span class="bg-step-art">${art(l.id, { locked: !got, label: t('bg_n_' + l.id) + (got ? ' ✓' : '') })}</span>
          <span class="bg-step-name">${t('bg_' + l.id)}</span><span class="bg-stair" aria-hidden="true"></span></li>`;
    }).join('');
    const bar = (key, icon, have, need) => {
      const full = have >= need;
      return `<button type="button" class="bg-bar${full ? ' full' : ''}" data-say="${key}">
          <span class="bg-bar-icon" aria-hidden="true">${icon}</span>
          <span class="bg-bar-main"><span class="bg-bar-name">${t('bg_' + key)}</span><span class="bar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(have / need * 100))}%"></i></span></span>
          <span class="bg-bar-num">${full ? '<span class="bg-tick" aria-hidden="true">✓</span> ' : ''}${Math.min(have, need)} / ${need}</span></button>`;
    };
    app.innerHTML = `
      <section class="page bg-page">
        <div class="kid-head"><a class="round-btn" href="#/kid/${kid.id}" aria-label="${t('home')}">🏠</a><h1>🏅 ${t('bg_kidTitle')}</h1></div>
        <div class="card bg-card">
          <ol class="bg-ladder">${steps}</ol>
          ${next ? `<div class="bg-next">
            <h2><span class="bg-next-art">${art(next.id, { label: '' })}</span><span>${t('bg_nextBadge', { badge: t('bg_' + next.id) })}</span></h2>
            ${bar('weeks', '📅', s.weeks, next.weeks)}
            ${bar('done', '✅', s.done, next.done)}
            ${bar('stars', '⭐', s.stars, s.starsNeed)}
          </div>` : `<div class="bg-next bg-top"><h2>🎉 ${t('bg_topKid')}</h2></div>`}
          <button type="button" class="btn ghost bg-listen" data-listen>🔊 ${t('bg_listen')}</button>
        </div>
      </section>`;
    const line = next ? (cur ? t('bg_sayHave_' + cur) : t('bg_say0')) + ' ' + t('bg_sayHow') : t('bg_sayTop');
    app.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => GK.speak(t('bg_say_' + b.dataset.say)); });
    app.querySelector('[data-listen]').onclick = () => GK.speak(line);
    GK.speak(line);
  }

  // ====================== 6. The parents' page ======================
  const paper = () => {
    let p = null;
    try { p = localStorage.getItem('ik_cert_paper'); } catch (e) { /* ignore */ }
    if (p === 'a4' || p === 'letter') return p;
    // US Letter is the paper of the United States, Canada, Mexico and a few neighbours; everywhere else it is A4.
    return /-(US|CA|MX|PH|CL|CO|VE|GT|CR|PA|DO|PR)\b/i.test(navigator.language || '') ? 'letter' : 'a4';
  };
  // A note on the child's card in the Parents' area when a certificate has been won since the parent last looked.
  function parentChip(c) {
    if (!on()) return '';
    const seen = num(tallyOf(c), 'bgP');
    return certificates(c).some(x => x.at > seen) ? `<span class="chat-badge bg-new">📜 ${t('cert_new')}</span>` : '';
  }
  // The card on the child's progress page: the badge, the three numbers to the next one, and the certificates.
  function parentCard(c) {
    if (!on()) return '';
    const s = state(c), T = tallyOf(c), cur = idOf(s.level), next = s.next, name = esc(c.name), certs = certificates(c), u = Store.currentUser();
    const row = (label, hint, have, need) => `<div class="bg-p-row${have >= need ? ' full' : ''}">
        <div class="bg-p-label"><b>${label}</b><span class="muted small">${hint}</span></div>
        <div class="bar" role="img" aria-label="${Math.min(have, need)} / ${need}"><i style="width:${Math.min(100, Math.round(have / need * 100))}%"></i></div>
        <span class="bg-p-num">${Math.min(have, need)} / ${need}${have >= need ? ' ✓' : ''}</span></div>`;
    const here = printsHere(), anyHeld = certs.some(x => !canPrint(x.id, u));
    const item = x => {
      const open = canPrint(x.id, u);
      return `<li class="cert-item">
          <button type="button" class="cert-thumb" data-cert-view="${x.id}" aria-label="${esc(t('cert_view') + ': ' + certName(x))}">${Certificates.svg(certData(c, x), paper())}</button>
          <div class="cert-item-txt"><b>${certName(x)}</b><span class="muted small">${fmtDate(x.at)}</span>
            <div class="row cert-item-btns">
              <button type="button" class="btn small ghost" data-cert-view="${x.id}">🔍 ${t('cert_view')}</button>
              ${here && open ? `<button type="button" class="btn small primary" data-cert-print="${x.id}">🖨️ ${t('cert_print')}</button>` : ''}
            </div></div></li>`;
    };
    const papers = here && certs.some(x => canPrint(x.id, u)) ? `<div class="cert-paper" role="radiogroup" aria-label="${t('cert_paper')}"><span>${t('cert_paper')}</span>
        ${['a4', 'letter'].map(p => `<label><input type="radio" name="cert-paper" value="${p}"${paper() === p ? ' checked' : ''}> ${t('cert_' + p)}</label>`).join('')}
        <span class="muted small">${t('cert_tip')}</span></div>` : '';
    const notes = (!here ? `<p class="cert-note">🖥️ ${t('cert_appNote')}</p>` : '')
      + (here && anyHeld ? `<p class="cert-note">⭐ ${t('cert_planNote', { name })}${Store.plansOn() ? ` <a href="#/plans">${t('sub_seePlans')}</a>` : ''}</p>` : '');
    return `<article class="card bg-parent" id="bg-parent">
        <h2>🏅 ${t('bg_pTitle')}</h2>
        <div class="bg-p-top">
          <div class="bg-p-art">${art(cur || LEVELS()[0].id, { locked: !cur, label: cur ? t('bg_n_' + cur) : '' })}</div>
          <div><p class="bg-p-now">${cur ? t('bg_pHas', { name, badge: t('bg_n_' + cur) }) : t('bg_pNone', { name })}</p>
            <p class="muted small">${t('bg_pIntro')}${T.bgT0 ? ' ' + t('bg_pSince', { date: fmtDate(T.bgT0) }) : ''}</p></div>
        </div>
        ${next ? `<h3>${t('bg_pNext', { badge: t('bg_n_' + next.id) })}</h3>
          ${row(t('bg_weeks'), t('bg_pWeeksHint', { n: conf().learnDays || 3 }), s.weeks, next.weeks)}
          ${row(t('bg_done'), t('bg_pDoneHint'), s.done, next.done)}
          ${row(t('bg_pCare'), t('bg_pCareHint', { n: next.best, share: next.share }), s.stars, s.starsNeed)}` : `<p class="bg-p-topnote">🎉 ${t('bg_pTop', { name })}</p>`}
        <h3>📜 ${t('cert_pTitle')}</h3>
        <p class="muted small">${t('cert_pIntro')}</p>
        ${certs.length ? papers + `<ul class="cert-list">${certs.map(item).join('')}</ul>` + notes : `<p class="muted">${t('cert_pNone')}</p>`}
      </article>`;
  }
  // The card's buttons. h: { modal }. Opening the page also marks the certificates as seen by the parent.
  function bindParent(root, c, h) {
    const card = root.querySelector('#bg-parent');
    if (!card) return;
    const find = id => certificates(c).find(x => x.id === id);
    const chosen = () => { const r = card.querySelector('input[name="cert-paper"]:checked'); return r ? r.value : paper(); };
    card.querySelectorAll('input[name="cert-paper"]').forEach(r => { r.onchange = () => { try { localStorage.setItem('ik_cert_paper', r.value); } catch (e) { /* ignore */ } }; });
    const print = id => { const x = find(id); if (x && canPrint(x.id) && printsHere()) Certificates.print(certData(c, x), chosen()); };
    card.querySelectorAll('[data-cert-print]').forEach(b => { b.onclick = () => print(b.dataset.certPrint); });
    card.querySelectorAll('[data-cert-view]').forEach(b => {
      b.onclick = () => {
        const x = find(b.dataset.certView);
        if (!x) return;
        const open = canPrint(x.id) && printsHere();
        const m = h.modal(`<div class="cert-view"><h2 class="sr-only">${certName(x)}</h2>${Certificates.svg(certData(c, x), chosen())}
            <div class="row center">${open ? `<button type="button" class="btn primary" data-go>🖨️ ${t('cert_print')}</button>` : ''}<button type="button" class="btn" data-x>${t('ct_close')}</button></div></div>`);
        m.el.classList.add('wide');
        m.el.querySelector('[data-x]').onclick = m.close;
        const go = m.el.querySelector('[data-go]');
        if (go) go.onclick = () => print(x.id);
      };
    });
    // Seen: the "new certificate" notes go once the parent has opened this page.
    const newest = certificates(c).reduce((a, x) => Math.max(a, x.at), 0);
    if (newest > num(tallyOf(c), 'bgP')) Store.updateChild(c.id, k => { k.tally = Object.assign({}, Store.tally(k)); k.tally.bgP = Date.now(); });
  }

  window.Badges = {
    Rules, conf, on, state, finished, moment, readingPart, certificates, canPrint, printsHere, certData, giftText, reveal,
    art, chip, view, parentChip, parentCard, bindParent, COURSES, _fmtDate: fmtDate
  };
})();
