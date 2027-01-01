/* Reading, English: the course (owner decisions 2026-12-22: "Reading is its own section, age-appropriate and progressive,
   like school"). Plain data, read by js/reading.js and drawn by js/reading-ui.js.
   Five levels, in the usual UK school order (EYFS → Reception → Year 1, systematic synthetic phonics): the alphabet with
   pictures, then the letter sounds in the widely used teaching order (s a t p, i n m d, g o c k, ck e u r, h b f l, then
   j v w x, y z qu, ch sh th ng), then blending words, first sentences and little stories. Every word list, sentence, story
   and picture here is our own; no branded programme's names, characters, word lists or mnemonics are used.
   infra/check-reading.mjs checks this file: every word is spelt by the sounds taught so far, every clip is recorded.

   Voices: the owner's own recordings (git-ignored until the owner's go; infra/reading-clips.mjs) say the letter sounds,
   the letter names and the picture words they recorded (OWNER_WORDS). Brainy (js/voice.js, infra/build-voice.ps1) says
   everything else. The device's voice never says a letter sound.

   GRAPHEMES  grapheme → { snd: the sound clip it plays, names: the letter names said in the chant }
   OWNER_WORDS the picture words the owner recorded (w_<word>.mp3); every other word is said by Brainy
   LEVELS     the five levels: { n, key, icon, age, parts }; parts = lists of the level's page ids, in order. After each
              part comes one optional "can you find…?" check (Level 5: each story has its own two questions).
   ABC        Level 1: letter → [picture word (one the owner recorded), picture]
   SOUNDS     Level 2: grapheme → { pics: [[word, picture] …], end: true when the sound is at the end of the words }
   WORDS      Level 3: word → picture ('' = none). The sound buttons come from the word's graphemes (longest first).
   STEPS      Level 3: what each part adds (the parents' card and the part heading)
   SENTENCES  Level 4: [text, picture]; page id = its index
   STORIES    Level 5: { id, title, cover, pages: [[text, picture] …], q: [[question, [[picture, answer] …], right index] …] }
   TRICKY     words read by sight (not decodable yet with the sounds taught): allowed in Levels 4 and 5
   TIPS       one tip per level for practising at home (the parents' card) */
(function () {
  const G = (snd, names) => ({ snd, names: names.split(' ') });
  const GRAPHEMES = {
    s: G('s', 's'), a: G('a', 'a'), t: G('t', 't'), p: G('p', 'p'), i: G('i', 'i'), n: G('n', 'n'), m: G('m', 'm'), d: G('d', 'd'),
    g: G('g', 'g'), o: G('o', 'o'), c: G('k', 'c'), k: G('k', 'k'), ck: G('k', 'c k'), e: G('e', 'e'), u: G('u', 'u'), r: G('r', 'r'),
    h: G('h', 'h'), b: G('b', 'b'), f: G('f', 'f'), ff: G('f', 'f f'), l: G('l', 'l'), ll: G('l', 'l l'), ss: G('s', 's s'),
    j: G('j', 'j'), v: G('v', 'v'), w: G('w', 'w'), x: G('x', 'x'), y: G('y', 'y'), z: G('z', 'z'), zz: G('z', 'z z'),
    q: G('qu', 'q'), qu: G('qu', 'q u'), ch: G('ch', 'c h'), sh: G('sh', 's h'), th: G('th', 't h'), ng: G('ng', 'n g')
  };
  const OWNER_WORDS = ('ant bed bell big box cat chick chip cup dad dig dog duck egg fan fish fox gift hat hen insect jam juice king leg man '
    + 'map net nut octopus pat pig pin pot queen quiz rabbit rat red ring sat sheep ship sit sun tent thin thumb tip umbrella van vet '
    + 'web wet yes yo-yo zebra zip').split(' ');

  // ---- Level 1: My ABC (age 3). One picture word per letter, all in the owner's voice. ----
  const ABC = {
    a: ['ant', '🐜'], b: ['bed', '🛏️'], c: ['cat', '🐱'], d: ['dog', '🐶'], e: ['egg', '🥚'], f: ['fish', '🐟'], g: ['gift', '🎁'],
    h: ['hat', '🎩'], i: ['insect', '🐛'], j: ['juice', '🧃'], k: ['king', '🤴'], l: ['leg', '🦵'], m: ['map', '🗺️'], n: ['nut', '🥜'],
    o: ['octopus', '🐙'], p: ['pig', '🐷'], q: ['queen', '👸'], r: ['rabbit', '🐰'], s: ['sun', '☀️'], t: ['tent', '⛺'],
    u: ['umbrella', '☂️'], v: ['van', '🚐'], w: ['web', '🕸️'], x: ['fox', '🦊'], y: ['yo-yo', '🪀'], z: ['zebra', '🦓']
  };

  // ---- Level 2: Letter sounds (age 4), in teaching order. The first picture is the chant's word (the owner's). ----
  const S = (pics, end) => ({ pics: pics.split(', ').map(p => p.split(' ')), end: !!end });
  const SOUNDS = {
    s: S('sun ☀️, sock 🧦, snake 🐍'), a: S('ant 🐜, apple 🍎, alligator 🐊'), t: S('tent ⛺, tiger 🐯, teddy 🧸'),
    p: S('pig 🐷, panda 🐼, pizza 🍕'), i: S('insect 🐛, ill 🤒'), n: S('nut 🥜, net 🥅, nose 👃'),
    m: S('map 🗺️, moon 🌙, mouse 🐭'), d: S('dog 🐶, duck 🦆, drum 🥁'), g: S('gift 🎁, goat 🐐, guitar 🎸'),
    o: S('octopus 🐙, orange 🍊, otter 🦦'), c: S('cat 🐱, cup ☕, car 🚗'), k: S('king 🤴, kite 🪁, key 🔑'),
    ck: S('duck 🦆, sock 🧦, clock 🕰️', true), e: S('egg 🥚, elephant 🐘, envelope ✉️'), u: S('umbrella ☂️, up ⬆️'),
    r: S('rabbit 🐰, rainbow 🌈, robot 🤖'), h: S('hat 🎩, hen 🐔, horse 🐴'), b: S('bed 🛏️, ball ⚽, banana 🍌'),
    f: S('fish 🐟, fox 🦊, frog 🐸'), l: S('leg 🦵, lion 🦁, lemon 🍋'), j: S('juice 🧃, jeans 👖, jigsaw 🧩'),
    v: S('van 🚐, violin 🎻, volcano 🌋'), w: S('web 🕸️, watch ⌚, wolf 🐺'), x: S('fox 🦊, box 📦, six 6️⃣', true),
    y: S('yo-yo 🪀, yellow 💛, yawn 🥱'), z: S('zebra 🦓, zip 🤐, zero 0️⃣'), qu: S('queen 👸, quiz ❓'),
    ch: S('chick 🐥, cheese 🧀, chair 🪑'), sh: S('sheep 🐑, ship 🚢, shell 🐚'), th: S('thumb 👍, three 3️⃣'),
    ng: S('ring 💍, king 🤴', true)
  };

  // ---- Level 3: Making words (ages 4–5): blending, step by step. ----
  const WORDS = {
    sat: '', pin: '📌', tap: '🚰', pan: '🍳', tin: '🥫', sit: '',
    map: '🗺️', dog: '🐶', pot: '🍯', dig: '⛏️', man: '👨', top: '',
    cat: '🐱', cup: '☕', net: '🥅', sun: '☀️', red: '🔴', nut: '🥜',
    hat: '🎩', hen: '🐔', bed: '🛏️', bus: '🚌', leg: '🦵', log: '',
    duck: '🦆', sock: '🧦', bell: '🔔', kiss: '💋', hill: '⛰️', off: '',
    jam: '', van: '🚐', web: '🕸️', box: '📦', yes: '✅', zip: '🤐', buzz: '🐝',
    chip: '🍟', ship: '🚢', fish: '🐟', shop: '🏪', ring: '💍', king: '🤴',
    frog: '🐸', drum: '🥁', crab: '🦀', flag: '🚩', hand: '✋', tent: '⛺', milk: '🥛', nest: ''
  };
  // What each Level 3 part brings (graphemes first met in that part; the parents' card lists them).
  const STEPS = ['s a t p i n', 'm d g o', 'c k e u r', 'h b f l', 'ck ff ll ss', 'j v w x y z zz qu', 'ch sh th ng', ''];

  // ---- Level 4: First sentences (ages 5–6): taught sounds + tricky words only. ----
  const SENTENCES = [
    ['A cat sat on a mat.', '🐱'], ['The dog can dig.', '🐶'], ['I sit in the sun.', '☀️'], ['A pig is in the mud.', '🐷'],
    ['The hen is red.', '🐔'], ['Get the big hat.', '🎩'],
    ['He can run to the bus.', '🚌'], ['She has a red cup.', '☕'], ['We go up the hill.', '⛰️'], ['No, the cat is not in the box.', '📦'],
    ['The duck got into the pond.', '🦆'], ['Can you get me the bell?', '🔔'],
    ['My dog was wet.', '🐶💦'], ['They had fun in the van.', '🚐'], ['Mum said, “Get in bed.”', '🛏️'], ['You can pat the cat.', '🐱'],
    ['Dad got a big fish.', '🐟'], ['The fox ran to his den.', '🦊'],
    ['The ship is big.', '🚢'], ['A chick is in the shed.', '🐥'], ['The king has a ring.', '💍'], ['Fish and chips! Yum!', '🍟'],
    ['Tom sang a song.', '🎵'], ['That moth is on the lamp.', '💡'],
    ['The frog can jump on a log.', '🐸'], ['A crab is on the sand.', '🦀'], ['Jess can swim fast.', '🏊'], ['The wind is strong.', '🌬️'],
    ['A big black cat sat on the step.', '🐈'], ['Brad has a drum and a flag.', '🥁']
  ];

  // ---- Level 5: Little stories (ages 6–7). Our own decodable stories; two easy questions at the end of each. ----
  const STORIES = [
    { id: 'pup', title: 'Sam and the Pup', cover: '🐶', pages: [
      ['Sam has a pup. The pup is Max.', '🐶'], ['Max can run and jump.', '🐶💨'], ['Max ran into the mud!', '🐶🟫'],
      ['Max is a mess. Sam gets a big tub.', '🛁'], ['Max is in the tub. Splish, splash!', '🛁🧼']],
      q: [['Who is Max?', [['🐶', 'a pup'], ['🐱', 'a cat'], ['🐔', 'a hen']], 0], ['What did Sam get?', [['🎩', 'a hat'], ['🛁', 'a tub'], ['🚌', 'a bus']], 1]] },
    { id: 'bus', title: 'The Big Red Bus', cover: '🚌', pages: [
      ['Dad and Jess get on the bus.', '🚌'], ['The bus is big and red.', '🚌🔴'], ['It stops at the shops.', '🏪'],
      ['Jess gets a hat. Dad gets a red cup.', '🎩☕'], ['The bus gets them back. What fun!', '🚌🏠']],
      q: [['What colour is the bus?', [['🔵', 'blue'], ['🟢', 'green'], ['🔴', 'red']], 2], ['What did Jess get?', [['🎩', 'a hat'], ['🐟', 'a fish'], ['⚽', 'a ball']], 0]] },
    { id: 'fox', title: 'The Fox and the Hen', cover: '🦊', pages: [
      ['A fox is in his den.', '🦊'], ['The fox can smell a hen.', '🦊🐔'], ['The hen is on a log. She pecks at a bug.', '🐔'],
      ['The fox runs at the hen. Quick, hen, quick!', '🦊💨'], ['The hen flaps up on top of the shed. The fox did not get the hen!', '🐔🏠']],
      q: [['Who sat on the log?', [['🦊', 'the fox'], ['🐔', 'the hen'], ['🐶', 'a dog']], 1], ['Where did the hen go?', [['🏠', 'on the shed'], ['🛁', 'in a tub'], ['🚌', 'on a bus']], 0]] },
    { id: 'fish', title: 'Pip the Fish', cover: '🐟', pages: [
      ['Pip is a little fish.', '🐟'], ['Pip swims in the pond with his mum.', '🐟🐟'], ['A big crab gets in the pond.', '🦀'],
      ['Pip swims to the rocks. The crab cannot get him!', '🐟🌊'], ['Pip and Mum are snug and glad.', '🐟💙']],
      q: [['What is Pip?', [['🐸', 'a frog'], ['🦀', 'a crab'], ['🐟', 'a fish']], 2], ['Who got in the pond?', [['🦀', 'a crab'], ['🐶', 'a dog'], ['🦆', 'a duck']], 0]] },
    { id: 'chick', title: 'Chip the Chick', cover: '🐥', pages: [
      ['Chip is a little chick.', '🐥'], ['Chip got up and ran to the pond.', '🐥💨'], ['He met a frog on a log.', '🐸'],
      ['“Hop with me!” said the frog. Chip and the frog hop and hop.', '🐥🐸'], ['Then Chip ran back to his mum. “I had such fun!” said Chip.', '🐔🐥']],
      q: [['Who did Chip meet?', [['🐱', 'a cat'], ['🐸', 'a frog'], ['🐷', 'a pig']], 1], ['Where did Chip go at the end?', [['🐔', 'to his mum'], ['🚌', 'to the bus'], ['🛁', 'to the tub']], 0]] },
    { id: 'ring', title: 'The King and the Ring', cover: '🤴', pages: [
      ['The king had a ring. It was his best ring.', '🤴💍'], ['The ring fell off his hand. It was lost!', '💍❓'],
      ['The king ran to the pond. No ring!', '🤴'], ['He ran to the shed. No ring!', '🏠'],
      ['Then a duck went quack. It had the ring in its bill!', '🦆💍']],
      q: [['What did the king lose?', [['🎩', 'a hat'], ['🔔', 'a bell'], ['💍', 'a ring']], 2], ['Who had the ring?', [['🦆', 'a duck'], ['🐸', 'a frog'], ['🐶', 'a dog']], 0]] },
    { id: 'wet', title: 'Jim Gets Wet', cover: '☔', pages: [
      ['Jim and Meg went to the shop.', '🏪'], ['Drip, drop! Big drops fell on Jim.', '💧💧'], ['Meg had an umbrella. Jim did not.', '☂️'],
      ['Jim got wet. He was a big wet mess!', '💦'], ['Meg held the umbrella up. “Get in, Jim!” said Meg.', '☔']],
      q: [['Where did Jim and Meg go?', [['🏪', 'to the shop'], ['🏊', 'to swim'], ['🛏️', 'to bed']], 0], ['Who got wet?', [['☂️', 'Meg'], ['💦', 'Jim'], ['🐶', 'the dog']], 1]] },
    { id: 'sun', title: 'Fun in the Sun', cover: '☀️', pages: [
      ['It is hot. Mum, Dad and Tom go to the sand.', '☀️🏖️'], ['Tom digs a big pit in the sand.', '🕳️'], ['Dad has a nap on a mat.', '😴'],
      ['Mum and Tom swim and splash.', '🏊💦'], ['Then they all sit and have chips. Yum!', '🍟']],
      q: [['What did Tom dig?', [['⛺', 'a tent'], ['🕳️', 'a pit'], ['🛏️', 'a bed']], 1], ['What did they all have at the end?', [['🍟', 'chips'], ['🍰', 'cake'], ['🍎', 'apples']], 0]] }
  ];

  const TRICKY = ['the', 'I', 'to', 'go', 'no', 'into', 'he', 'she', 'we', 'me', 'be', 'was', 'my', 'you', 'they', 'said', 'are', 'all',
    'her', 'have', 'like', 'so', 'do', 'some', 'come', 'were', 'there', 'little', 'one', 'out', 'what', 'of', 'is', 'his', 'has', 'as'];

  const L = (n, key, icon, age, parts) => ({ n, key, icon, age, parts });
  const chunks = (list, size) => list.reduce((a, x, i) => { if (i % size === 0) a.push([]); a[a.length - 1].push(x); return a; }, []);
  const ids = n => Array.from({ length: n }, (_, i) => String(i));
  const LEVELS = [
    L(1, 'abc', '🔤', 3, [['a', 'b', 'c', 'd', 'e'], ['f', 'g', 'h', 'i', 'j'], ['k', 'l', 'm', 'n', 'o'], ['p', 'q', 'r', 's', 't'], ['u', 'v', 'w', 'x', 'y', 'z']]),
    L(2, 'sounds', '👂', 4, [['s', 'a', 't', 'p', 'i', 'n'], ['m', 'd', 'g', 'o', 'c', 'k'], ['ck', 'e', 'u', 'r', 'h', 'b'], ['f', 'l', 'j', 'v', 'w', 'x'],
      ['y', 'z', 'qu', 'ch', 'sh', 'th', 'ng']]),
    L(3, 'words', '🧩', 5, [['sat', 'pin', 'tap', 'pan', 'tin', 'sit'], ['map', 'dog', 'pot', 'dig', 'man', 'top'], ['cat', 'cup', 'net', 'sun', 'red', 'nut'],
      ['hat', 'hen', 'bed', 'bus', 'leg', 'log'], ['duck', 'sock', 'bell', 'kiss', 'hill', 'off'], ['jam', 'van', 'web', 'box', 'yes', 'zip', 'buzz'],
      ['chip', 'ship', 'fish', 'shop', 'ring', 'king'], ['frog', 'drum', 'crab', 'flag', 'hand', 'tent', 'milk', 'nest']]),
    L(4, 'sentences', '✏️', 6, chunks(ids(SENTENCES.length), 6)),
    L(5, 'stories', '📚', 7, [STORIES.map(s => s.id)])
  ];

  const TIPS = {
    1: 'Point out letters on signs, boxes and books. Say the letter’s name, then its picture word: “B… bed!”',
    2: 'Play “I spy” with sounds: “I spy something that starts with sss…”. Keep the sounds short and clean: “sss”, not “suh”.',
    3: 'Say a word in sounds and let your child put them together: “c-a-t… cat!”. Then swap: you say the word, they say the sounds.',
    4: 'Read the sentence together, pointing at each word. Let your child sound out the words they know.',
    5: 'Read a little story together each day. Ask who was in it and what happened, and let your child read the words they can.'
  };

  window.IK_READING = window.IK_READING || {};
  IK_READING.en = { GRAPHEMES, OWNER_WORDS, ABC, SOUNDS, WORDS, STEPS, SENTENCES, STORIES, TRICKY, LEVELS, TIPS };
})();
