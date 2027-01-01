/* Maths: the course, the same for every language (the words are in js/maths/<lang>.js). Plain data, read by js/maths.js,
   drawn by js/maths-ui.js with js/maths-art.js, checked by infra/check-maths.mjs (every number here is worked out again).

   Seven levels in the order schools in England teach maths (the early years, then Years 1 to 4), in our own words with
   our own drawings: 1 Sort and match (age 3, no numbers at all), 2 Counting to 10 (4), 3 Numbers to 20 (5),
   4 Adding and taking away (6), 5 Tens and ones (7), 6 Times tables (8), 7 Fractions (9 and over).
   Concrete first (things to count), then pictures (frames, number lines, part-whole models, arrays), then symbols.
   No branded programme's names, characters, mnemonics, sequences or artwork are used.

   LEVELS: [{ n, key, icon, age, parts: [{ key, pages: [page …], checks: [check …] }] }]
   A page teaches ONE small idea: { id, m: the model that draws it, …the numbers and things it shows }. Models:
     look     things to look at and tap; each says its own short line           items: [[thing, { c, s, … }] …], pick, eq
     sort     tap a thing and it goes to its own box                             items: [[thing, opts, box 0|1] …], bins
     pattern  a repeating row with the last place(s) hidden                      unit, n, hide
     pairs    one for each (same amount, more, fewer; no counting)               top, nTop, bot, nBot
     count    n things, counted one by one                                       n, o, lay: row | scatter | ring
     frame    counters in a five frame, a ten frame or two ten frames            size: 5 | 10 | 20, n
     faces    dot patterns to know at a glance                                   faces
     stairs   towers of 1, 2, 3 … blocks                                         to
     sub      a things, b of them taken away (down: counts down as they go)      a, b, o, down
     line     a number line with a jumper                                        from, to, step, every, at, hops, by, eq
     change   one more or one less                                               n, d: 1 | -1, o
     seq      a row of numbers with one hiding                                   nums, gap
     compare  two rows matched one to one (blocks: tens and ones; sym: < > =)    a, b, sym, blocks
     order    numbers put in order                                               nums, desc
     pw       the part-whole model                                               whole, a, b, o, hide
     add      two groups put together                                            a, b, o
     swap     the same sum the other way round                                   a, b
     bond     how many more to fill the ten frame                                a (the whole is 10)
     family   one part-whole model, four facts                                   a, b
     tens2    two ten frames: adding or taking away through ten                  a, b, op: '+' | '-'
     blocks   ten rods and single cubes                                          tens, ones, join
     square   the hundred square                                                 at, d | rows
     double   a row and the same again                                           n, o, eq
     half     a group split into two equal groups                                n, o
     evens    things in pairs: even, or odd with one left over                   n, o
     groups   equal groups (sizes: unequal ones; plates: on plates)               g, n, o, eq, sizes, plates
     array    rows and columns (turn: the same array turned round)               r, c, o, turn, inv
     table    a times table built row by row, 1 to 12                            of
     share    sharing one at a time between plates                               total, g, o, eq
     grouping putting a total into groups of a size                              total, size, o
     frac     a whole cut into equal (or unequal) parts, some shaded             shape, parts, on, equal, cut, cutFirst, sym
     wall     a fraction wall                                                    dens
     fcompare two fractions of the same whole, side by side                      a: [num, den], b: [num, den]
     fracof   a fraction of an amount, by sharing                                total, den, num, o
     fline    a number line from 0 to 1                                          den, hops
     fname    what the two numbers of a fraction mean                            num, den
   A check is one optional "Can you find …?" after a part: { q: its text key in the language file, ask: a picture that
   goes with the question (optional), opts: three (or two) answers, right: the index of the right one }. An answer is a
   number, a fraction [num, den] or a picture { p: [thing, opts] }. One check of a part is asked each time. */
(function () {
  const P = (id, m, o) => Object.assign({ id, m }, o);
  const pic = (thing, o) => ({ p: [thing, o || {}] });
  const part = (key, pages, checks) => ({ key, pages, checks });
  const Q = (q, opts, right, ask) => Object.assign({ q, opts, right }, ask ? { ask } : {});

  // ================= Level 1: Sort and match (age 3). No numerals, no counting, no number words. =================
  const L1 = [
    part('same', [
      P('same', 'look', { items: [['star', {}], ['star', {}]] }),
      P('diff', 'look', { items: [['ball', {}], ['ball', {}], ['duck', {}]] }),
      P('colour', 'look', { items: [['block', { c: 'red' }], ['block', { c: 'red' }], ['block', { c: 'blue' }]] }),
      P('match', 'look', { items: [['sock', { c: 'purple' }], ['sock', { c: 'green' }], ['sock', { c: 'purple' }]] }),
      P('samefish', 'look', { items: [['fish', {}], ['car', {}], ['fish', {}]] })
    ], [
      Q('q_diff', [pic('apple'), pic('apple'), pic('banana')], 2),
      Q('q_diff', [pic('car'), pic('fish'), pic('fish')], 0),
      Q('q_diff', [pic('block', { c: 'yellow' }), pic('block', { c: 'green' }), pic('block', { c: 'yellow' })], 1)
    ]),
    part('size', [
      P('big', 'look', { items: [['teddy', { s: 1.45 }], ['teddy', { s: 0.7 }]] }),
      P('tall', 'look', { items: [['tree', { s: 1.5 }], ['tree', { s: 0.75 }]] }),
      P('long', 'look', { stack: true, items: [['pencil', { sx: 2.6 }], ['pencil', { sx: 1.2 }]] }),
      P('biggest', 'look', { items: [['ball', { s: 0.6 }], ['ball', { s: 1 }], ['ball', { s: 1.45 }]] }),
      P('full', 'look', { items: [['jar', { full: true, s: 1.2 }], ['jar', { s: 1.2 }]] })
    ], [
      Q('q_big', [pic('teddy', { s: 0.6 }), pic('teddy', { s: 1.4 })], 1),
      Q('q_small', [pic('star', { s: 1.4 }), pic('star', { s: 0.6 })], 1),
      Q('q_tall', [pic('tree', { s: 1.4 }), pic('tree', { s: 0.7 })], 0)
    ]),
    part('shapes', [
      P('circle', 'look', { items: [['circle', { s: 1.3 }], ['ball', {}], ['clock', {}]] }),
      P('square', 'look', { items: [['square', { s: 1.3 }], ['window', {}], ['block', { c: 'green' }]] }),
      P('triangle', 'look', { items: [['triangle', { s: 1.3 }], ['pizza', {}], ['boat', {}]] }),
      P('rectangle', 'look', { items: [['rectangle', { s: 1.3 }], ['door', {}]] }),
      P('shapes', 'look', { items: [['circle', {}], ['square', {}], ['triangle', {}], ['rectangle', {}]] })
    ], [
      Q('q_circle', [pic('square'), pic('circle'), pic('triangle')], 1),
      Q('q_square', [pic('square'), pic('rectangle'), pic('circle')], 0),
      Q('q_triangle', [pic('circle'), pic('rectangle'), pic('triangle')], 2),
      Q('q_rectangle', [pic('triangle'), pic('rectangle'), pic('circle')], 1)
    ]),
    part('sort', [
      P('bycolour', 'sort', { bins: [['block', { c: 'red' }], ['block', { c: 'blue' }]],
        items: [['block', { c: 'red' }, 0], ['block', { c: 'blue' }, 1], ['block', { c: 'blue' }, 1], ['block', { c: 'red' }, 0], ['block', { c: 'red' }, 0], ['block', { c: 'blue' }, 1]] }),
      P('bykind', 'sort', { bins: [['apple', {}], ['fish', {}]],
        items: [['fish', {}, 1], ['apple', {}, 0], ['apple', {}, 0], ['fish', {}, 1], ['apple', {}, 0], ['fish', {}, 1]] }),
      P('bysize', 'sort', { bins: [['star', { s: 1 }], ['star', { s: 0.55 }]],
        items: [['star', { s: 1 }, 0], ['star', { s: 0.55 }, 1], ['star', { s: 1 }, 0], ['star', { s: 0.55 }, 1], ['star', { s: 0.55 }, 1], ['star', { s: 1 }, 0]] }),
      P('byshape', 'sort', { bins: [['circle', { c: 'yellow' }], ['square', { c: 'yellow' }]],
        items: [['square', { c: 'purple' }, 1], ['circle', { c: 'green' }, 0], ['circle', { c: 'pink' }, 0], ['square', { c: 'orange' }, 1], ['circle', { c: 'blue' }, 0], ['square', { c: 'red' }, 1]] })
    ], [
      Q('q_withApples', [pic('fish'), pic('apple'), pic('car')], 1, { row: [['apple', {}], ['apple', {}], ['apple', {}]] }),
      Q('q_withRed', [pic('block', { c: 'blue' }), pic('block', { c: 'yellow' }), pic('block', { c: 'red' })], 2, { row: [['block', { c: 'red' }], ['block', { c: 'red' }], ['block', { c: 'red' }]] }),
      Q('q_withCircles', [pic('circle', { c: 'purple' }), pic('square', { c: 'purple' }), pic('triangle', { c: 'purple' })], 0, { row: [['circle', { c: 'green' }], ['circle', { c: 'orange' }], ['circle', { c: 'blue' }]] })
    ]),
    part('more', [
      P('more', 'look', { pick: 0, items: [['plate', { o: 'apple', n: 6 }], ['plate', { o: 'apple', n: 2 }]] }),
      P('fewer', 'look', { pick: 0, items: [['plate', { o: 'biscuit', n: 1 }], ['plate', { o: 'biscuit', n: 5 }]] }),
      P('each', 'pairs', { top: ['teddy', {}], nTop: 3, bot: ['cup', {}], nBot: 3 }),
      P('morebees', 'pairs', { top: ['flower', {}], nTop: 3, bot: ['bee', {}], nBot: 4 }),
      P('fewerhats', 'pairs', { top: ['duck', {}], nTop: 4, bot: ['hat', {}], nBot: 3 })
    ], [
      Q('q_more', [pic('plate', { o: 'apple', n: 2 }), pic('plate', { o: 'apple', n: 6 })], 1),
      Q('q_fewer', [pic('plate', { o: 'star', n: 5 }), pic('plate', { o: 'star', n: 1 })], 1),
      Q('q_more', [pic('plate', { o: 'fish', n: 7 }), pic('plate', { o: 'fish', n: 3 })], 0)
    ]),
    part('patterns', [
      P('pcolour', 'pattern', { unit: [['counter', { c: 'red' }], ['counter', { c: 'blue' }]], n: 6, hide: 1 }),
      P('pthings', 'pattern', { unit: [['apple', {}], ['banana', {}]], n: 6, hide: 1 }),
      P('psize', 'pattern', { unit: [['star', { s: 1 }], ['star', { s: 0.55 }]], n: 5, hide: 1 }),
      P('pshape', 'pattern', { unit: [['circle', { c: 'green' }], ['square', { c: 'purple' }]], n: 6, hide: 2 })
    ], [
      Q('q_next', [pic('counter', { c: 'red' }), pic('counter', { c: 'yellow' }), pic('counter', { c: 'green' })], 0, { row: [['counter', { c: 'red' }], ['counter', { c: 'yellow' }], ['counter', { c: 'red' }], ['counter', { c: 'yellow' }]], gap: true }),
      Q('q_next', [pic('duck'), pic('fish'), pic('car')], 1, { row: [['duck', {}], ['fish', {}], ['duck', {}], ['fish', {}], ['duck', {}]], gap: true }),
      Q('q_next', [pic('triangle', { c: 'orange' }), pic('circle', { c: 'blue' }), pic('square', { c: 'blue' })], 1, { row: [['circle', { c: 'blue' }], ['triangle', { c: 'orange' }], ['circle', { c: 'blue' }], ['triangle', { c: 'orange' }]], gap: true })
    ])
  ];

  // ================= Level 2: Counting to 10 (age 4) =================
  const L2 = [
    part('to3', [
      P('c1', 'count', { n: 1, o: ['duck', {}] }),
      P('c2', 'count', { n: 2, o: ['car', {}] }),
      P('c3', 'count', { n: 3, o: ['fish', {}] }),
      P('c3any', 'count', { n: 3, o: ['apple', {}], lay: 'scatter' }),
      P('stairs3', 'stairs', { to: 3 })
    ], [
      Q('q_find', [1, 2, 3], 1, { v: 2 }),
      Q('q_find', [3, 1, 2], 0, { v: 3 }),
      Q('q_has', [pic('plate', { o: 'apple', n: 2 }), pic('plate', { o: 'apple', n: 3 }), pic('plate', { o: 'apple', n: 1 })], 1, { v: 3 })
    ]),
    part('to5', [
      P('c4', 'count', { n: 4, o: ['star', {}] }),
      P('c5', 'count', { n: 5, o: ['duck', {}] }),
      P('frame5', 'frame', { size: 5, n: 5, c: 'red' }),
      P('frame4', 'frame', { size: 5, n: 4, c: 'blue' }),
      P('c5ring', 'count', { n: 5, o: ['flower', {}], lay: 'ring' }),
      P('c4any', 'count', { n: 4, o: ['ball', {}], lay: 'scatter' }),
      P('faces', 'faces', { faces: [1, 2, 3, 4, 5] })
    ], [
      Q('q_find', [3, 4, 5], 2, { v: 5 }),
      Q('q_find', [4, 2, 5], 0, { v: 4 }),
      Q('q_has', [pic('plate', { o: 'star', n: 4 }), pic('plate', { o: 'star', n: 5 }), pic('plate', { o: 'star', n: 3 })], 0, { v: 4 })
    ]),
    part('to10', [
      P('c6', 'frame', { size: 10, n: 6, c: 'red' }),
      P('c7', 'frame', { size: 10, n: 7, c: 'blue' }),
      P('c8', 'frame', { size: 10, n: 8, c: 'green' }),
      P('c9', 'frame', { size: 10, n: 9, c: 'purple' }),
      P('c10', 'frame', { size: 10, n: 10, c: 'orange' }),
      P('c7things', 'count', { n: 7, o: ['apple', {}] }),
      P('c10things', 'count', { n: 10, o: ['star', {}] })
    ], [
      Q('q_find', [6, 8, 9], 1, { v: 8 }),
      Q('q_find', [10, 7, 6], 0, { v: 10 }),
      Q('q_frame', [{ frame: 6 }, { frame: 7 }, { frame: 9 }], 1, { v: 7 })
    ]),
    part('order', [
      P('zero', 'sub', { a: 3, b: 3, o: ['biscuit', {}], down: true }),
      P('track', 'line', { from: 0, to: 10, at: 0, hops: 10, by: 1 }),
      P('stairs5', 'stairs', { to: 5 }),
      P('back', 'line', { from: 0, to: 10, at: 10, hops: 10, by: -1 }),
      P('after', 'line', { from: 0, to: 10, at: 4, hops: 1, by: 1 }),
      P('before', 'line', { from: 0, to: 10, at: 7, hops: 1, by: -1 })
    ], [
      Q('q_find', [0, 6, 10], 0, { v: 0 }),
      Q('q_after', [5, 7, 8], 1, { v: 6 }),
      Q('q_before', [8, 10, 7], 0, { v: 9 })
    ]),
    part('onemore', [
      P('more3', 'change', { n: 2, d: 1, o: ['apple', {}] }),
      P('more6', 'change', { n: 5, d: 1, o: ['duck', {}] }),
      P('more10', 'change', { n: 9, d: 1, o: ['star', {}] }),
      P('less3', 'change', { n: 4, d: -1, o: ['car', {}] }),
      P('less7', 'change', { n: 8, d: -1, o: ['balloon', {}] }),
      P('less0', 'change', { n: 1, d: -1, o: ['fish', {}] })
    ], [
      Q('q_onemore', [5, 6, 7], 2, { v: 6 }),
      Q('q_oneless', [4, 5, 6], 0, { v: 5 }),
      Q('q_onemore', [9, 10, 8], 1, { v: 9 })
    ])
  ];

  // ================= Level 3: Numbers to 20 (age 5) =================
  const teen = (n, c) => P('n' + n, 'frame', { size: 20, n, c });
  const L3 = [
    part('to15', [teen(11, 'red'), teen(12, 'blue'), teen(13, 'green'), teen(14, 'purple'), teen(15, 'orange')], [
      Q('q_find', [12, 13, 15], 1, { v: 13 }),
      Q('q_find', [15, 11, 14], 0, { v: 15 }),
      Q('q_frames', [{ frame: 12 }, { frame: 14 }, { frame: 15 }], 1, { v: 14 })
    ]),
    part('to20', [teen(16, 'red'), teen(17, 'blue'), teen(18, 'green'), teen(19, 'purple'), teen(20, 'orange')], [
      Q('q_find', [16, 18, 19], 1, { v: 18 }),
      Q('q_find', [17, 19, 20], 2, { v: 20 }),
      Q('q_frames', [{ frame: 19 }, { frame: 16 }, { frame: 17 }], 2, { v: 17 })
    ]),
    part('line20', [
      P('on', 'line', { from: 0, to: 20, at: 10, hops: 10, by: 1 }),
      P('back', 'line', { from: 0, to: 20, at: 20, hops: 10, by: -1 }),
      P('after', 'line', { from: 0, to: 20, at: 14, hops: 1, by: 1 }),
      P('before', 'line', { from: 0, to: 20, at: 20, hops: 1, by: -1 }),
      P('gap', 'seq', { nums: [11, 12, 13, 14, 15], gap: 2 }),
      P('more17', 'line', { from: 0, to: 20, at: 16, hops: 1, by: 1 }),
      P('less11', 'line', { from: 0, to: 20, at: 12, hops: 1, by: -1 })
    ], [
      Q('q_after', [15, 17, 18], 1, { v: 16 }),
      Q('q_before', [10, 11, 13], 1, { v: 12 }),
      Q('q_onemore', [18, 19, 20], 2, { v: 19 })
    ]),
    part('compare', [
      P('cmore', 'compare', { a: 6, b: 4 }),
      P('cless', 'compare', { a: 5, b: 9 }),
      P('cequal', 'compare', { a: 7, b: 7 }),
      P('cmore15', 'compare', { a: 12, b: 15 }),
      P('cless11', 'compare', { a: 18, b: 11 }),
      P('online', 'line', { from: 0, to: 20, marks: [8, 14], hops: 0 })
    ], [
      Q('q_moreThan', [7, 9, 14], 2, { v: 10 }),
      Q('q_lessThan', [5, 11, 16], 0, { v: 8 }),
      Q('q_moreThan', [12, 19, 15], 1, { v: 15 })
    ]),
    part('order', [
      P('order3', 'order', { nums: [7, 3, 5] }),
      P('order15', 'order', { nums: [12, 9, 15] }),
      P('orderdown', 'order', { nums: [16, 20, 18], desc: true })
    ], [
      Q('q_smallest', [13, 6, 18], 1),
      Q('q_greatest', [9, 17, 12], 1),
      Q('q_smallest', [11, 20, 14], 0)
    ])
  ];

  // ================= Level 4: Adding and taking away (age 6), within 10 =================
  const L4 = [
    part('parts', [
      P('pw5', 'pw', { whole: 5, a: 3, b: 2, o: ['apple', {}] }),
      P('pw5b', 'pw', { whole: 5, a: 4, b: 1, o: ['apple', {}] }),
      P('pw6', 'pw', { whole: 6, a: 4, b: 2 }),
      P('pw7', 'pw', { whole: 7, a: 5, b: 2 }),
      P('pw8', 'pw', { whole: 8, a: 3, b: 5 })
    ], [
      Q('q_make', [4, 5, 6], 1, { a: 3, b: 2 }),
      Q('q_make', [5, 6, 7], 1, { a: 4, b: 2 }),
      Q('q_make', [7, 8, 9], 1, { a: 3, b: 5 })
    ]),
    part('add', [
      P('add3', 'add', { a: 2, b: 1, o: ['duck', {}] }),
      P('add5', 'add', { a: 3, b: 2, o: ['apple', {}] }),
      P('signs', 'look', { eq: [3, '+', 2, '=', 5], items: [['plus', {}], ['equals', {}]] }),
      P('add7', 'add', { a: 4, b: 3, o: ['car', {}] }),
      P('add9', 'add', { a: 5, b: 4, o: ['star', {}] }),
      P('add0', 'add', { a: 4, b: 0, o: ['fish', {}] }),
      P('counton', 'line', { from: 0, to: 10, at: 6, hops: 3, by: 1, eq: 'add' }),
      P('swap', 'swap', { a: 2, b: 5 })
    ], [
      Q('q_add', [6, 7, 8], 1, { a: 4, b: 3 }),
      Q('q_add', [0, 5, 6], 1, { a: 5, b: 0 }),
      Q('q_add', [8, 9, 10], 0, { a: 6, b: 2 })
    ]),
    part('bonds', [
      P('b9', 'bond', { a: 9 }), P('b8', 'bond', { a: 8 }), P('b7', 'bond', { a: 7 }), P('b6', 'bond', { a: 6 }), P('b5', 'bond', { a: 5 }),
      P('b10', 'pw', { whole: 10, a: 10, b: 0 })
    ], [
      Q('q_bond', [2, 3, 4], 1, { a: 7 }),
      Q('q_bond', [4, 5, 6], 0, { a: 6 }),
      Q('q_bond', [1, 2, 9], 1, { a: 8 })
    ]),
    part('takeaway', [
      P('sub2', 'sub', { a: 3, b: 1, o: ['balloon', {}] }),
      P('sub3', 'sub', { a: 5, b: 2, o: ['biscuit', {}] }),
      P('sub6', 'sub', { a: 6, b: 4, o: ['apple', {}] }),
      P('minus', 'look', { eq: [5, '−', 2, '=', 3], items: [['minus', {}], ['equals', {}]] }),
      P('sub8', 'sub', { a: 8, b: 3, o: ['star', {}] }),
      P('suball', 'sub', { a: 4, b: 4, o: ['fish', {}] }),
      P('sub0', 'sub', { a: 7, b: 0, o: ['car', {}] }),
      P('countback', 'line', { from: 0, to: 10, at: 9, hops: 4, by: -1, eq: 'sub' })
    ], [
      Q('q_sub', [2, 3, 7], 1, { a: 5, b: 2 }),
      Q('q_sub', [4, 5, 6], 1, { a: 8, b: 3 }),
      Q('q_sub', [0, 6, 12], 0, { a: 6, b: 6 })
    ]),
    part('families', [
      P('fam7', 'family', { a: 3, b: 4 }),
      P('fam8', 'family', { a: 2, b: 6 }),
      P('diff3', 'compare', { a: 7, b: 4, diff: true }),
      P('diff9', 'compare', { a: 9, b: 6, diff: true }),
      P('missing', 'pw', { whole: 9, a: 4, b: 5, hide: 'b' })
    ], [
      Q('q_diffOf', [2, 3, 11], 1, { a: 7, b: 4 }),
      Q('q_missing', [4, 5, 6], 1, { a: 4, c: 9 }),
      Q('q_diffOf', [4, 14, 5], 0, { a: 9, b: 5 })
    ])
  ];

  // ================= Level 5: Tens and ones (age 7): numbers to 100, to 20 through ten, doubles and halves =================
  const L5 = [
    part('tens', [
      P('ten', 'blocks', { tens: 1, ones: 0, join: true }),
      P('t30', 'blocks', { tens: 3, ones: 0 }),
      P('t70', 'blocks', { tens: 7, ones: 0 }),
      P('intens', 'line', { from: 0, to: 100, step: 10, at: 0, hops: 10, by: 10 })
    ], [
      Q('q_tens', [14, 40, 44], 1, { v: 4 }),
      Q('q_tens', [60, 16, 6], 0, { v: 6 }),
      Q('q_tensMake100', [1, 10, 100], 1)
    ]),
    part('tensones', [
      P('n12', 'blocks', { tens: 1, ones: 2 }),
      P('n25', 'blocks', { tens: 2, ones: 5 }),
      P('n34', 'blocks', { tens: 3, ones: 4 }),
      P('n47', 'blocks', { tens: 4, ones: 7 }),
      P('n60', 'blocks', { tens: 6, ones: 0 }),
      P('n99', 'blocks', { tens: 9, ones: 9 })
    ], [
      Q('q_tensOnes', [34, 43, 7], 0, { a: 3, b: 4 }),
      Q('q_tensOnes', [25, 52, 7], 1, { a: 5, b: 2 }),
      Q('q_tensOnes', [8, 80, 18], 1, { a: 8, b: 0 })
    ]),
    part('square', [
      P('rows', 'square', { rows: true }),
      P('more1', 'square', { at: 23, d: 1 }),
      P('more10', 'square', { at: 23, d: 10 }),
      P('less10', 'square', { at: 58, d: -10 }),
      P('less1', 'square', { at: 40, d: -1 })
    ], [
      Q('q_tenMore', [24, 33, 13], 1, { v: 23 }),
      Q('q_tenLess', [48, 57, 68], 0, { v: 58 }),
      Q('q_tenMore', [75, 66, 56], 0, { v: 65 })
    ]),
    part('compare', [
      P('tensfirst', 'compare', { a: 34, b: 27, blocks: true, sym: true }),
      P('less', 'compare', { a: 45, b: 52, blocks: true, sym: true }),
      P('ones', 'compare', { a: 63, b: 68, blocks: true, sym: true }),
      P('signs', 'look', { eq: [34, '>', 27], items: [['greater', {}], ['less', {}], ['equals', {}]] }),
      P('digits', 'compare', { a: 41, b: 14, blocks: true, sym: true })
    ], [
      Q('q_greaterThan', [15, 48, 62], 2, { v: 50 }),
      Q('q_lessThan', [27, 33, 72], 0, { v: 30 }),
      Q('q_greatest', [39, 93, 90], 1)
    ]),
    part('to20', [
      P('make13', 'tens2', { a: 8, b: 5, op: '+' }),
      P('make13b', 'tens2', { a: 9, b: 4, op: '+' }),
      P('make12', 'tens2', { a: 7, b: 5, op: '+' }),
      P('add17', 'tens2', { a: 12, b: 5, op: '+' }),
      P('back8', 'tens2', { a: 13, b: 5, op: '-' }),
      P('back8b', 'tens2', { a: 15, b: 7, op: '-' }),
      P('fam13', 'family', { a: 8, b: 5 })
    ], [
      Q('q_add', [12, 13, 14], 1, { a: 8, b: 5 }),
      Q('q_sub', [7, 8, 9], 1, { a: 13, b: 5 }),
      Q('q_add', [15, 16, 17], 1, { a: 9, b: 7 })
    ]),
    part('doubles', [
      P('double3', 'double', { n: 3, o: ['apple', {}] }),
      P('double5', 'double', { n: 5, o: ['star', {}] }),
      P('double7', 'double', { n: 7, o: ['counter', { c: 'blue' }] }),
      P('half8', 'half', { n: 8, o: ['biscuit', {}] }),
      P('half10', 'half', { n: 10, o: ['fish', {}] }),
      P('even8', 'evens', { n: 8, o: ['sock', {}] }),
      P('odd7', 'evens', { n: 7, o: ['sock', {}] }),
      P('twos', 'line', { from: 0, to: 20, at: 0, hops: 10, by: 2 })
    ], [
      Q('q_double', [8, 12, 66], 1, { v: 6 }),
      Q('q_half', [2, 5, 20], 1, { v: 10 }),
      Q('q_odd', [4, 7, 10], 1)
    ])
  ];

  // ================= Level 6: Times tables (age 8) =================
  const L6 = [
    part('groups', [
      P('g3x2', 'groups', { g: 3, n: 2, o: ['sock', {}], eq: 'add' }),
      P('g2x5', 'groups', { g: 2, n: 5, o: ['apple', {}], eq: 'add' }),
      P('unequal', 'groups', { sizes: [3, 2, 4], o: ['biscuit', {}] }),
      P('g4x3', 'groups', { g: 4, n: 3, o: ['star', {}], eq: 'add' }),
      P('times', 'groups', { g: 3, n: 4, o: ['fish', {}], eq: 'times' })
    ], [
      Q('q_groupsOf', [5, 6, 8], 1, { a: 3, b: 2 }),
      Q('q_equalGroups', [{ groups: [2, 2, 2] }, { groups: [3, 1, 2] }, { groups: [1, 3, 3] }], 0),
      Q('q_groupsOf', [9, 12, 7], 1, { a: 4, b: 3 })
    ]),
    part('arrays', [
      P('a2x3', 'array', { r: 2, c: 3, o: ['counter', { c: 'red' }] }),
      P('a3x5', 'array', { r: 3, c: 5, o: ['star', {}] }),
      P('turn', 'array', { r: 3, c: 4, o: ['counter', { c: 'blue' }], turn: true }),
      P('turn2', 'array', { r: 2, c: 6, o: ['counter', { c: 'green' }], turn: true }),
      P('a4x5', 'array', { r: 4, c: 5, o: ['counter', { c: 'purple' }] })
    ], [
      Q('q_times', [7, 12, 14], 1, { a: 3, b: 4 }),
      Q('q_rowsOf', [7, 10, 25], 1, { a: 2, b: 5 }),
      Q('q_times', [15, 8, 20], 0, { a: 3, b: 5 })
    ]),
    part('x2', [
      P('twos', 'line', { from: 0, to: 24, at: 0, hops: 12, by: 2, every: 2 }),
      P('table2', 'table', { of: 2 }),
      P('double', 'double', { n: 6, o: ['counter', { c: 'red' }], eq: 'times' }),
      P('pairs', 'groups', { g: 5, n: 2, o: ['sock', {}], eq: 'times' })
    ], [
      Q('q_times', [8, 12, 62], 1, { a: 6, b: 2 }),
      Q('q_times', [9, 14, 16], 1, { a: 7, b: 2 }),
      Q('q_times', [18, 11, 20], 0, { a: 9, b: 2 })
    ]),
    part('x10', [
      P('tens', 'line', { from: 0, to: 100, step: 10, at: 0, hops: 10, by: 10 }),
      P('table10', 'table', { of: 10 }),
      P('rods', 'blocks', { tens: 4, ones: 0, eq: 'times' })
    ], [
      Q('q_times', [13, 30, 310], 1, { a: 3, b: 10 }),
      Q('q_times', [80, 18, 810], 0, { a: 8, b: 10 }),
      Q('q_times', [60, 70, 17], 1, { a: 7, b: 10 })
    ]),
    part('x5', [
      P('fives', 'line', { from: 0, to: 60, step: 5, at: 0, hops: 12, by: 5 }),
      P('table5', 'table', { of: 5 }),
      P('a6x5', 'array', { r: 6, c: 5, o: ['counter', { c: 'orange' }] })
    ], [
      Q('q_times', [9, 20, 45], 1, { a: 4, b: 5 }),
      Q('q_times', [12, 30, 35], 2, { a: 7, b: 5 }),
      Q('q_times', [45, 14, 95], 0, { a: 9, b: 5 })
    ]),
    part('x3x4', [
      P('threes', 'line', { from: 0, to: 36, step: 3, at: 0, hops: 12, by: 3 }),
      P('table3', 'table', { of: 3 }),
      P('fours', 'line', { from: 0, to: 48, step: 4, at: 0, hops: 12, by: 4 }),
      P('table4', 'table', { of: 4 })
    ], [
      Q('q_times', [8, 15, 53], 1, { a: 5, b: 3 }),
      Q('q_times', [10, 24, 64], 1, { a: 6, b: 4 }),
      Q('q_times', [21, 10, 24], 0, { a: 7, b: 3 })
    ]),
    part('x1x0', [
      P('ones', 'groups', { g: 4, n: 1, o: ['apple', {}], eq: 'times' }),
      P('onegroup', 'groups', { g: 1, n: 6, o: ['star', {}], eq: 'times' }),
      P('zero', 'groups', { g: 3, n: 0, o: ['biscuit', {}], eq: 'times', plates: true })
    ], [
      Q('q_times', [1, 5, 6], 1, { a: 5, b: 1 }),
      Q('q_times', [0, 9, 90], 0, { a: 9, b: 0 }),
      Q('q_times', [8, 1, 9], 0, { a: 1, b: 8 })
    ]),
    part('share', [
      P('share6', 'share', { total: 6, g: 2, o: ['biscuit', {}] }),
      P('share12', 'share', { total: 12, g: 3, o: ['apple', {}] }),
      P('divide', 'share', { total: 10, g: 2, o: ['star', {}], eq: true }),
      P('grouping', 'grouping', { total: 12, size: 4, o: ['counter', { c: 'green' }] }),
      P('inverse', 'array', { r: 3, c: 5, o: ['counter', { c: 'red' }], inv: true })
    ], [
      Q('q_shared', [3, 4, 9], 1, { a: 12, b: 3 }),
      Q('q_divide', [5, 8, 20], 0, { a: 10, b: 2 }),
      Q('q_shared', [4, 6, 10], 0, { a: 8, b: 2 })
    ])
  ];

  // ================= Level 7: Fractions (age 9 and over) =================
  const fr = (shape, parts, on, o) => Object.assign({ frac: [shape, parts, on] }, o || {});
  const L7 = [
    part('halves', [
      P('cut2', 'frac', { shape: 'circle', parts: 2, on: 0, cutFirst: true }),
      P('half', 'frac', { shape: 'bar', parts: 2, on: 1, sym: true }),
      P('nothalf', 'frac', { shape: 'circle', parts: 2, on: 0, equal: false }),
      P('ways', 'frac', { shape: 'square', parts: 2, on: 1, cut: 'diag' }),
      P('whole2', 'frac', { shape: 'circle', parts: 2, on: 2 })
    ], [
      Q('q_showsHalf', [fr('circle', 2, 1), fr('circle', 2, 1, { equal: false }), fr('circle', 4, 1)], 0),
      Q('q_showsHalf', [fr('bar', 3, 1), fr('bar', 2, 1), fr('bar', 2, 1, { equal: false })], 1),
      Q('q_cutHalves', [fr('square', 2, 0, { equal: false }), fr('square', 4, 0), fr('square', 2, 0)], 2)
    ]),
    part('quarters', [
      P('cut4', 'frac', { shape: 'circle', parts: 4, on: 0, cutFirst: true }),
      P('quarter', 'frac', { shape: 'bar', parts: 4, on: 1, sym: true }),
      P('notquarter', 'frac', { shape: 'bar', parts: 4, on: 0, equal: false }),
      P('twoq', 'frac', { shape: 'square', parts: 4, on: 2 }),
      P('threeq', 'frac', { shape: 'circle', parts: 4, on: 3, sym: true }),
      P('whole4', 'frac', { shape: 'bar', parts: 4, on: 4 })
    ], [
      Q('q_showsQuarter', [fr('bar', 4, 1), fr('bar', 2, 1), fr('bar', 3, 1)], 0),
      Q('q_showsThreeQ', [fr('circle', 4, 1), fr('circle', 4, 3), fr('circle', 2, 1)], 1),
      Q('q_showsQuarter', [fr('circle', 2, 1), fr('circle', 4, 1, { equal: false }), fr('circle', 4, 1)], 2)
    ]),
    part('thirds', [
      P('cut3', 'frac', { shape: 'bar', parts: 3, on: 0, cutFirst: true }),
      P('third', 'frac', { shape: 'circle', parts: 3, on: 1, sym: true }),
      P('twothirds', 'frac', { shape: 'bar', parts: 3, on: 2, sym: true }),
      P('notthirds', 'frac', { shape: 'circle', parts: 3, on: 0, equal: false }),
      P('whole3', 'frac', { shape: 'circle', parts: 3, on: 3 })
    ], [
      Q('q_showsThird', [fr('bar', 3, 1), fr('bar', 4, 1), fr('bar', 2, 1)], 0),
      Q('q_showsTwoThirds', [fr('circle', 3, 1), fr('circle', 4, 2), fr('circle', 3, 2)], 2),
      Q('q_showsThird', [fr('circle', 3, 1, { equal: false }), fr('circle', 3, 1), fr('circle', 2, 1)], 1)
    ]),
    part('meaning', [
      P('name', 'fname', { num: 1, den: 4 }),
      P('name34', 'fname', { num: 3, den: 4 }),
      P('wall', 'wall', { dens: [1, 2, 3, 4] }),
      P('bigger', 'fcompare', { a: [1, 2], b: [1, 4] }),
      P('bigger3', 'fcompare', { a: [1, 3], b: [1, 4] }),
      P('same', 'fcompare', { a: [1, 2], b: [2, 4] })
    ], [
      Q('q_fracSmallest', [[1, 2], [1, 3], [1, 4]], 2),
      Q('q_fracBiggest', [[1, 4], [1, 2], [1, 3]], 1),
      Q('q_sameAsHalf', [[2, 4], [1, 4], [3, 4]], 0)
    ]),
    part('amounts', [
      P('half8', 'fracof', { total: 8, den: 2, num: 1, o: ['apple', {}] }),
      P('half12', 'fracof', { total: 12, den: 2, num: 1, o: ['star', {}] }),
      P('quarter8', 'fracof', { total: 8, den: 4, num: 1, o: ['biscuit', {}] }),
      P('quarter12', 'fracof', { total: 12, den: 4, num: 1, o: ['fish', {}] }),
      P('third9', 'fracof', { total: 9, den: 3, num: 1, o: ['counter', { c: 'red' }] }),
      P('threeq12', 'fracof', { total: 12, den: 4, num: 3, o: ['counter', { c: 'blue' }] })
    ], [
      Q('q_half', [2, 5, 20], 1, { v: 10 }),
      Q('q_quarterOf', [2, 4, 32], 0, { v: 8 }),
      Q('q_thirdOf', [2, 4, 12], 1, { v: 12 })
    ]),
    part('line', [
      P('halfline', 'fline', { den: 2, hops: 2 }),
      P('quarterline', 'fline', { den: 4, hops: 4 }),
      P('thirdline', 'fline', { den: 3, hops: 3 })
    ], [
      Q('q_quartersWhole', [2, 3, 4], 2),
      Q('q_halvesWhole', [2, 4, 1], 0),
      Q('q_thirdsWhole', [3, 2, 4], 0)
    ])
  ];

  const L = (n, key, icon, age, parts) => ({ n, key, icon, age, parts });
  window.IK_MATHS_COURSE = {
    LEVELS: [
      L(1, 'sort', '🧸', 3, L1), L(2, 'count', '🔢', 4, L2), L(3, 'twenty', '🔟', 5, L3), L(4, 'add', '➕', 6, L4),
      L(5, 'tens', '💯', 7, L5), L(6, 'times', '✖️', 8, L6), L(7, 'fractions', '🍕', 9, L7)
    ]
  };
})();
