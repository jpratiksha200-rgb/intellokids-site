/*
 * IntelloKids configuration.
 * Paddle (payments on the website): the client-side token and the two price IDs are in the "paddle" block below.
 * The client-side token is public by design (it can only open checkouts and preview prices). The Paddle API key is
 * SECRET and never goes in any website file. To test with a Paddle sandbox account, set environment 'sandbox' and a
 * test_ token; production needs environment 'production' and a live_ token (checked before checkout opens).
 */
window.IK_CONFIG = {
  // Payments (owner, 2026-11-15: live payments on intellokids.com with Paddle).
  //   enabled: true → the public Pricing and Refund pages, the Pricing and Refund links in the footers and the
  //            payment note. It does NOT bring back the old free-week lockout: nobody is ever locked out
  //            (Store.hasAccess), the trial below decides what is open, and after it families keep the free part.
  //   live:    true → "Subscribe" on the plans screen (#/plans, parents only, behind the parent gate) opens Paddle's
  //            secure checkout. false → it says that online payment is opening soon.
  //   provider: 'paddle' (the only one wired up). Paddle is never loaded in the Android app (Google Play policy).
  payments: { enabled: true, live: true, provider: 'paddle' },

  // 7-day free trial, then the free part (owner decision 2026-11-13: option D from the trial paper, plus the
  // "ask a grown-up" locks from option E). This switch works on its own; payments.enabled and live don't change it.
  //   enabled: true → each parent account gets ONE trial of `days` days with everything open (no payment
  //            details). It starts when the account adds its first child; accounts that already have children
  //            start theirs the first time they open the site. After it ends the `limits` below apply again,
  //            nothing is charged, and progress, stars and stickers are kept. Parents see a trial banner,
  //            reminders on the last 2 days, a one-time "trial ended" pop-up and a plans screen (#/plans, behind
  //            a parent gate, prices from paddle.displayPrices). Children only ever see "Ask a grown-up".
  //            Subscribing opens Paddle's checkout while payments.live is true (otherwise "opening soon").
  //   enabled: false → no trial and no plan or subscribe wording; the limits apply to everyone, as before.
  //   reminderDays: the parents' reminder (stronger banner + one pop-up) shows on the last N days.
  // Before the Play Store release, the plans/subscribe screens must be hidden in the Android app or moved to
  // Google Play Billing (docs/ANDROID.md).
  // The "7" is also written in the home-page texts (lp_trialLine, faq8a in js/i18n/<lang>.js) and the SEO page copy
  // (infra/seo/content/<lang>.js: ctaText and the games FAQ). Change them too if the length changes.
  trial: { enabled: true, days: 7, reminderDays: 2 },

  // Online family accounts (docs/BACKEND.md). OFF until the owner approves the move to Cloudflare.
  //   enabled: false → accounts stay on this device, exactly as before ("Forgot your password?" explains that we
  //            can't reset a device-only password and gives the contact email).
  //   enabled: true  → sign-up needs a confirmed email (6-digit code or link), log-in and password reset go through
  //            the server, children's progress is saved online and the server decides the free week and paid access.
  //   url:     the API's address. '' = this website's own address (the API lives at /api on the same site);
  //            the Android app sets https://intellokids.com (the CSP's connect-src allows it).
  // Live since 2026-11-15 (go-live): the API runs on Cloudflare at https://api.intellokids.com (data in the EU).
  backend: { enabled: true, url: 'https://api.intellokids.com' },

  // The free part: what every family can open without a subscription (owner decisions 2026-11-08 and 2026-11-13).
  // Locked parts show a padlock. With the trial on, children hear "Ask a grown-up to unlock this!" (never a price);
  // with it off, "locked for now, it will open later". Each line is one switch:
  //   enabled:   false opens everything.
  //   maxLevel:  adventure levels 1 to maxLevel can be played on every age path (100 = all).
  //   videos:    ids of the videos that can be played. Other videos that have a file show a padlock.
  //   colouring: colouring pictures that stay open, as a list of picture ids (the classics in PICS in
  //              js/colouring.js, or pack ids like 'a5-pony') or a number (the first N classics).
  //   colouringPerAge: plus the first N pictures of every age's pack (js/colouring/age3.js … age10.js).
  //              Drawing on a blank page always stays open.
  //   quizzes:   quizzes each child can finish in the Quiz section (the quiz at the end of each world doesn't count).
  //              null = no limit.
  //   chat:      false locks Talk to Brainy, true opens it (for the ages set in brainyChat.minAge below).
  //   reading:   the Reading levels that stay open (levels 1 to N; owner 2026-12-22: Level 1, My ABC, is free for everyone).
  //   maths:     the Maths levels that stay open (levels 1 to N: Level 1, Sort and match, is free for everyone).
  //   printables: the printable worksheets a family without a plan can open and print after the trial, as a list of
  //              sheet ids (js/printables/: 'letter-a', 'maze-1', 'times-2'…). [] = none: after the free trial the
  //              worksheets are locked; subscribers open and print everything (owner 2026-12-26). To give free samples
  //              later, list their ids here (a free sample never counts against the trial's prints a day).
  //   certificates: [badges] the certificates a family WITHOUT a plan can PRINT, as a list of certificate ids
  //              ('bronze', 'silver', 'gold', 'diamond', 'champion', 'reading', 'adventure'). [] = none: printing is
  //              part of the plan. null = every certificate can be printed by everyone. Earning a certificate is never
  //              limited: every child earns them and keeps them (js/badges.js).
  // During the free trial (above) and for subscribers (Store.hasPaid), everything is open (the worksheets: every sheet
  // opens in the trial, but printing has a daily number there: printables.trialPerDay below).
  limits: { enabled: true, maxLevel: 10, videos: ['shapes', 'count10', 'abc', 'planets', 'big-feelings', 'sink-or-float', 'water-cycle'], colouring: ['cat', 'unicorn', 'rocket'], colouringPerAge: 3, quizzes: 15, chat: true, reading: 1, maths: 1, printables: [], certificates: [] },

  // Children per parent account (owner, 2026-11-12): up to 4, for every family (not one of the limits above).
  // Accounts that already have more keep all their children; they just can't add another one.
  // The number is also written in the SEO page copy (infra/seo/content/<lang>.js: ctaText and the games FAQ).
  maxChildren: 4,

  // Brainy's recorded voice (the kid voice from the videos). Languages listed here play the recordings in
  // audio/brainy/<lang>/ (made by infra/build-voice.ps1). Other languages use the device's voice.
  // To switch a language back to the device voice, remove it from this list.
  brainyVoice: { recorded: ['en', 'fr', 'es'] },

  // Reading (owner decisions 2026-12-22): its own section on the child's playground (📖 Reading), five levels like school
  // (1 My ABC, 2 Letter sounds, 3 Making words, 4 First sentences, 5 Little stories). js/reading.js, js/reading-ui.js,
  // course in js/reading/<lang>.js. English only for now (langs): in French and Spanish there is no Reading tile.
  //   startByAge: the level a child opens at, by age (3 → 1, 4 → 2, 5 → 3, 6 → 4, 7 and over → 5). Every level can be
  //               opened; this is where Continue goes. Parents can move the child up or down.
  //   live: true since 2026-12-23 (owner: "put it live"): the owner's own voice (the letter sounds, letter names and
  //         picture words, audio/reading/<lang>/) is published with the site. While false the clip list is only looked
  //         for on a local copy (file://, localhost) and the /phonics-reading/ page and its links are not built
  //         (infra/build-seo.ps1).
  //   The free part is limits.reading (above).
  reading: { enabled: true, live: true, langs: ['en'], startByAge: { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5 } },

  // ---- Maths: start (owner 2026-12-25: "build the math feature", built like Reading) ----
  // Its own section on the child's playground (🔢 Maths, right after Reading), seven levels in the order schools in
  // England teach maths: 1 Sort and match, 2 Counting to 10, 3 Numbers to 20, 4 Adding and taking away, 5 Tens and ones,
  // 6 Times tables, 7 Fractions. js/maths.js, js/maths-ui.js, js/maths-art.js; course in js/maths/course.js, its words in
  // js/maths/<lang>.js. Everything spoken is Brainy's recorded voice (never the device's).
  //   langs:      the languages that have Maths (their whole course is written and recorded). Others: no Maths tile.
  //   startByAge: the level a child opens at, by age (3 → 1 … 9 and over → 7). Level 1 has no numbers at all (three-year-olds
  //               don't count yet). Every level can be opened; this is where Continue goes. Parents can move the child.
  //   live: true since the owner's go of 2026-12-26 ("the math section approved."): Maths is on intellokids.com and in
  //         the app, and infra/build-seo.ps1 builds the /maths-lessons/ page with its footer link and sitemap entry.
  //         While false, Maths is shown only on a local copy (file://, localhost; node infra/preview-maths.mjs) and the
  //         page and its links are not built.
  //   The free part is limits.maths (above).
  maths: { enabled: true, live: true, langs: ['en'], startByAge: { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7 } },
  // ---- Maths: end ----

  // >>> printables (feature/printables) >>>
  // Printable worksheets for parents (owner, 2026-12-25: "printable worksheets will be for those who subscribe").
  // One page each, to print at home: letters, sounds, words, numbers, sums, mazes, one sheet after each video.
  // js/printables.js (the Parents' area card and the #/printables screens), js/printables/ (the sheets), css/printables.css.
  //   enabled: the switch for the whole feature.
  //   live:    false → nothing shows on intellokids.com or in the Android app; only a copy on this computer shows it
  //            (node infra/preview-printables.mjs). true → live for every family, and infra/build-seo.ps1 builds the
  //            public page /printable-worksheets/ with its links. Nothing goes live without the owner's go.
  //            LIVE since the owner's go of 2026-12-25 ("worksheet too put live").
  //   trialPerDay: during the 7-day free trial, how many worksheets a family can print a day (owner, 2026-12-26: "allow
  //            5 prints per day during the 7 day trial. after that the worksheet lock, only subscribers gets full access
  //            and unlimitted printing"). Every sheet can be opened in the trial. Counted per family (the parent's
  //            account, on this device), per day by the device's clock (it starts again at midnight). Printing the same
  //            sheet again that day, or a "New version" of it, does not count again; "Save as PDF" is the same Print
  //            button and counts the same. Subscribers: no limit at all. After the trial without a plan: locked (a
  //            padlock and the plan note), except the free samples in limits.printables (above). Certificates
  //            (js/certificates.js) are not counted. The number is also in the public page's copy as {perDay}
  //            (infra/seo/content/worksheets.js): run infra\build-seo.ps1 after changing it.
  printables: { enabled: true, live: true, trialPerDay: 5 },
  // <<< printables <<<

  // ----- [badges] start: the Learner Badge and the printable certificates (built 2026-12-25; js/badges.js, js/certificates.js) -----
  // Switched ON for everyone on the owner's go of 2026-12-25 ("the badges and certificate make it live").
  // One badge per child that only ever goes up: Bronze, Silver, Gold, Diamond, Champion. It rewards steady, careful
  // learning, and counts only FINISHED work (a finished game or quiz, a won treasure-chest game, a finished colouring
  // picture, a finished Reading part): never time spent, logging in, pressing Play or leaving early.
  //   enabled: false removes the feature everywhere.
  //   live:    true → it is on for everyone, on intellokids.com and in the Android app; every child counts from the
  //            day it started for them (no backfill, like the age sticker albums). false → the feature exists only
  //            on a local copy (file://, localhost): online nothing is shown and nothing is counted. It also takes
  //            the badge off the public pages (the feature line, the FAQ question and the pricing line in
  //            js/landing.js): run infra\build-seo.ps1 after changing it.
  //   learnDays: a "learning week" is a week (Monday to Sunday) with a finished activity on at least this many
  //            different days. Weeks are counted, not streaks: a missed day or a holiday never costs anything.
  //   levels:  the five badges in order. A child wins one when ALL THREE are reached:
  //              weeks       learning weeks in all (since the feature started for the child)
  //              done        finished activities in all (since the feature started for the child)
  //              best, share careful work: `share` % of the stars in the child's `best` best scored games since
  //                          their last badge. Only the best games count, so a bad day never pulls a child down and
  //                          the bar only ever fills; a careful child gets there sooner.
  //            Calibrated with infra/sim-badges.mjs (run it again after changing a number). The public FAQ answer
  //            (faq10a in js/i18n/*.js) names the five badges and the 3 days of a learning week: change it with them.
  //   courses: the "whole course finished" certificates that are switched on (their tests are COURSES in js/badges.js;
  //            a new course such as Maths plugs in with one entry there and its id here).
  // Printing a certificate follows limits.certificates (above). Certificates are made in the browser: nothing is sent.
  badges: {
    enabled: true, live: true, learnDays: 3,
    levels: [
      { id: 'bronze',   weeks: 2,  done: 20,  best: 10,  share: 60 },
      { id: 'silver',   weeks: 6,  done: 60,  best: 20,  share: 70 },
      { id: 'gold',     weeks: 12, done: 150, best: 45,  share: 75 },
      { id: 'diamond',  weeks: 24, done: 300, best: 75,  share: 80 },
      { id: 'champion', weeks: 40, done: 500, best: 100, share: 85 }
    ],
    courses: ['reading', 'adventure']
  },
  // ----- [badges] end -----

  // Paddle (live account, catalog created by the owner 2026-11-15: product "intellokids", no Paddle trial).
  //   environment: exactly 'production' (live_ token) or 'sandbox' (test_ token). Anything else, or a token that
  //                doesn't match, and checkout refuses to open (a clear error in the console).
  //   prices:      the two Paddle price IDs (Monthly USD 9.99, Yearly USD 79.99, recurring, no trial).
  //   successUrl:  where Paddle sends the parent after paying (the thank-you screen).
  paddle: {
    environment: 'production',
    clientToken: 'live_070689129f3fd9e20b43ab2fdd8',
    prices: {
      monthly: 'pri_01m7f6md4svtgnvm7fd698r2s3',
      yearly: 'pri_01m7f6qnzjg6pz57ttyh7ydjtp'
    },
    successUrl: 'https://intellokids.com/#/welcome',
    // Fallback prices, shown when Paddle can't be reached (normally the plans screen shows Paddle's own localized
    // prices from Paddle.PricePreview). Keep them equal to the USD prices in Paddle; the static Pricing page and the
    // yearly saving ("about $6.67 a month, save 33%") use them too. Owner, 2026-11-13: $9.99 a month, $79.99 a year.
    displayPrices: { monthly: '$9.99', yearly: '$79.99' }
    // Payment methods switched on in Paddle (2026-11-15): card, Apple Pay, Google Pay, PayPal (and Bancontact for
    // Belgium). The plans screen and the Pricing page name them in the pl_payMethods text (js/i18n/<lang>.js):
    // change that text if a method is switched on or off in Paddle > Checkout > Checkout settings.
  },

  // Social media profiles (owner, 2026-11-17): the full https:// address of each IntelloKids profile. Each one that is
  // filled in shows a round icon link in the footer of the home page and every public page (never in the Android app),
  // and is listed as the Organization "sameAs" for search engines. Empty = hidden. After changing them, run
  // infra/build-seo.ps1 so the static pages get them too.
  // Owner, 2026-11-19: TikTok, Instagram, Facebook, X and LinkedIn are live; YouTube will follow. An icon is only added once the
  // owner sends its link. Use profile addresses, not share links (infra/seo/build.js keeps share links out of sameAs).
  social: { tiktok: 'https://www.tiktok.com/@intellokid', instagram: 'https://www.instagram.com/intellokids/', facebook: 'https://www.facebook.com/profile.php?id=61596820496191', youtube: '', x: 'https://x.com/Intellokids', linkedin: 'https://www.linkedin.com/in/intello-kids-1ba608450/' },

  // Supported languages. Add more here, in js/i18n.js, and a flag in Art.flag (js/characters.js).
  // dir: 'rtl' for right-to-left languages.
  // Owner, 2026-11-13: the site is in English, French and Spanish only. German (de) and Chinese (zh) are parked in
  // parked/languages/ (outside website/, so not published) and will come back later: see parked/languages/README.md.
  // No "More languages coming soon" line in the language pickers any more (owner, 2026-11-15).
  languages: [
    { code: 'en', name: 'English', flag: 'gb', voice: 'en-GB', locale: 'en_GB' },
    { code: 'fr', name: 'Français', flag: 'fr', voice: 'fr-FR', locale: 'fr_FR' },
    { code: 'es', name: 'Español', flag: 'es', voice: 'es-ES', locale: 'es_ES' }
  ],

  // Talk to Brainy (js/brainy-chat.js). Answers are made on the device; nothing typed is sent anywhere.
  // dailyLimit: messages a child can send per day (keeps the chat a helper, not a time sink).
  // minAge: Talk to Brainy is only for children this age and over (owner decision 2026-11-09). Younger children
  //         don't see it at all: no tile, no padlock. 3 = every child.
  // Parents can switch the chat off per child in that child's progress dashboard.
  brainyChat: { enabled: true, minAge: 6, dailyLimit: 60, maxLength: 150 },

  // Parent feedback (owner, 2026-11-09; logged-in parents only since 2026-11-15): a card at the bottom of the Parents'
  // area since 2026-11-18 (#/feedback leads there). Optional stars and a message, sent to the owner's inbox.
  // Owner, 2026-11-18: sent to our own API (POST /api/v1/feedback: stored in our database and emailed to the team), no
  // third-party form service any more. Needs the online accounts (backend above); without them the card offers
  // "Email us instead".
  //   email:    where parents can write if sending fails (the mailto link).
  //   cooldown: seconds between two sends from the same browser. maxLength: longest message, in characters.
  feedback: { enabled: true, email: 'help@intellokids.com', cooldown: 30, maxLength: 2000 },

  // Educational videos. Add a "url" (an .mp4 in website/videos/, 720p, under ~15 MB) to make a video playable,
  // plus a "poster" thumbnail (640x360 .jpg). "lang" is the language spoken in the video.
  // "langs" lists the other languages the video also exists in (owner decision 2026-11-09), as
  // website/videos/<lang>/<id>.mp4 + <id>.jpg. The site plays the version in its current language and falls back to
  // the main one; limits.videos still works by id for every language.
  // The .mp4 files are NOT served by intellokids.com (too big for GitHub Pages): the player streams them from
  // mediaBase + the same path (https://media.intellokids.com/videos/...), a separate Cloudflare Pages project. A new
  // or changed .mp4 only reaches children after `node scripts/upload-media.mjs` (docs/DEPLOYMENT.md, "Media files").
  // Posters (.jpg) stay on the site. mediaVersion: bump it (e.g. '2') when a video is re-made under the SAME name,
  // so browsers fetch the new file instead of their cached copy (the media files are cached for a year).
  mediaBase: 'https://media.intellokids.com/',
  mediaVersion: '',
  // "group" is the age tab the video shows in (owner, 2026-11-12): 'tiny' 3–4, 'junior' 5–6, 'explorer' 7–10.
  // "subject" adds a small chip on the card: science, maths, words, world, feelings, creative or coding
  // (the icons are VIDEO_SUBJECTS in js/app.js, the names are the vs_* texts).
  // An entry with url: '' is a planned video: it shows as a "Coming soon" card (its emoji on the age's colour)
  // and is never playable. Its title is the v_<id> text in every language. Give it a url to make it a real video.
  videos: [
    { id: 'shapes',  emoji: '🔺', group: 'tiny',     subject: 'maths',   url: 'videos/shapes.mp4',  poster: 'videos/shapes.jpg',  lang: 'en', langs: ['fr', 'es'] },
    { id: 'colours', emoji: '🌈', group: 'tiny',     subject: 'creative', url: 'videos/colours.mp4', poster: 'videos/colours.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'count10', emoji: '🔢', group: 'tiny',     subject: 'maths',   url: 'videos/count10.mp4', poster: 'videos/count10.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'abc',     emoji: '🔤', group: 'junior',   subject: 'words',   url: 'videos/abc.mp4',     poster: 'videos/abc.jpg',     lang: 'en', langs: ['fr', 'es'] },
    { id: 'animals', emoji: '🦁', group: 'junior',   subject: 'science', url: 'videos/animals.mp4', poster: 'videos/animals.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'planets', emoji: '🪐', group: 'explorer', subject: 'science', url: 'videos/planets.mp4', poster: 'videos/planets.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'plants',  emoji: '🌱', group: 'explorer', subject: 'science', url: 'videos/plants.mp4', poster: 'videos/plants.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'world',   emoji: '🌍', group: 'explorer', subject: 'world',   url: 'videos/world.mp4', poster: 'videos/world.jpg', lang: 'en', langs: [] },
    // Planned (research 2026-11-12), Little Learners, 3–4:
    { id: 'big-feelings',     emoji: '😊', group: 'tiny',     subject: 'feelings', url: 'videos/big-feelings.mp4', poster: 'videos/big-feelings.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'five-senses',      emoji: '👀', group: 'tiny',     subject: 'science',  url: 'videos/five-senses.mp4', poster: 'videos/five-senses.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'weather',          emoji: '☀️', group: 'tiny',     subject: 'science',  url: 'videos/weather.mp4', poster: 'videos/weather.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'wiggly-body',      emoji: '🤸', group: 'tiny',     subject: 'science',  url: 'videos/wiggly-body.mp4', poster: 'videos/wiggly-body.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'wash-hands',       emoji: '🧼', group: 'tiny',     subject: 'science',  url: 'videos/wash-hands.mp4', poster: 'videos/wash-hands.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'opposites',        emoji: '↕️', group: 'tiny',     subject: 'words',    url: 'videos/opposites.mp4', poster: 'videos/opposites.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'rhyme-time',       emoji: '🐱', group: 'tiny',     subject: 'words',    url: 'videos/rhyme-time.mp4', poster: 'videos/rhyme-time.jpg', lang: 'en', langs: [] },
    { id: 'in-on-under',      emoji: '📦', group: 'tiny',     subject: 'maths',    url: 'videos/in-on-under.mp4', poster: 'videos/in-on-under.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'patterns',         emoji: '🔁', group: 'tiny',     subject: 'maths',    url: 'videos/patterns.mp4', poster: 'videos/patterns.jpg', lang: 'en', langs: [] },
    { id: 'taking-turns',     emoji: '🤝', group: 'tiny',     subject: 'feelings', url: 'videos/taking-turns.mp4', poster: 'videos/taking-turns.jpg', lang: 'en', langs: [] },
    { id: 'clap-band',        emoji: '🥁', group: 'tiny',     subject: 'creative', url: 'videos/clap-band.mp4', poster: 'videos/clap-band.jpg', lang: 'en', langs: [] },
    { id: 'helpers',          emoji: '🚒', group: 'tiny',     subject: 'world',    url: 'videos/helpers.mp4', poster: 'videos/helpers.jpg', lang: 'en', langs: [] },
    // Planned (research 2026-11-12), Junior Thinkers, 5–6:
    { id: 'sink-or-float',    emoji: '🛁', group: 'junior',   subject: 'science',  url: 'videos/sink-or-float.mp4', poster: 'videos/sink-or-float.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'push-and-pull',    emoji: '🛒', group: 'junior',   subject: 'science',  url: 'videos/push-and-pull.mp4', poster: 'videos/push-and-pull.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'four-seasons',     emoji: '🍂', group: 'junior',   subject: 'science',  url: 'videos/four-seasons.mp4', poster: 'videos/four-seasons.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'butterfly',        emoji: '🦋', group: 'junior',   subject: 'science',  url: 'videos/butterfly.mp4', poster: 'videos/butterfly.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'wobbly-tooth',     emoji: '🦷', group: 'junior',   subject: 'science',  url: 'videos/wobbly-tooth.mp4', poster: 'videos/wobbly-tooth.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'make-ten',         emoji: '🔟', group: 'junior',   subject: 'maths',    url: 'videos/make-ten.mp4', poster: 'videos/make-ten.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'clock-time',       emoji: '🕐', group: 'junior',   subject: 'maths',    url: 'videos/clock-time.mp4', poster: 'videos/clock-time.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'sound-it-out',     emoji: '🔊', group: 'junior',   subject: 'words',    url: 'videos/sound-it-out.mp4', poster: 'videos/sound-it-out.jpg', lang: 'en', langs: [] },
    { id: 'say-hello',        emoji: '🗺️', group: 'junior',   subject: 'world',    url: 'videos/say-hello.mp4', poster: 'videos/say-hello.jpg', lang: 'en', langs: [] },
    { id: 'mistakes-ok',      emoji: '💪', group: 'junior',   subject: 'feelings', url: 'videos/mistakes-ok.mp4', poster: 'videos/mistakes-ok.jpg', lang: 'en', langs: [] },
    { id: 'draw-with-shapes', emoji: '✏️', group: 'junior',   subject: 'creative', url: 'videos/draw-with-shapes.mp4', poster: 'videos/draw-with-shapes.jpg', lang: 'en', langs: [] },
    { id: 'robot-steps',      emoji: '🤖', group: 'junior',   subject: 'coding',   url: 'videos/robot-steps.mp4', poster: 'videos/robot-steps.jpg', lang: 'en', langs: [] },
    // Planned (research 2026-11-12), Young Explorers, 7–10:
    { id: 'water-cycle',      emoji: '🌧️', group: 'explorer', subject: 'science',  url: 'videos/water-cycle.mp4', poster: 'videos/water-cycle.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'magnets',          emoji: '🧲', group: 'explorer', subject: 'science',  url: 'videos/magnets.mp4', poster: 'videos/magnets.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'food-journey',     emoji: '🍌', group: 'explorer', subject: 'science',  url: 'videos/food-journey.mp4', poster: 'videos/food-journey.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'life-cycles',      emoji: '🐸', group: 'explorer', subject: 'science',  url: 'videos/life-cycles.mp4', poster: 'videos/life-cycles.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'day-and-night',    emoji: '🌗', group: 'explorer', subject: 'science',  url: 'videos/day-and-night.mp4', poster: 'videos/day-and-night.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'circuits',         emoji: '💡', group: 'explorer', subject: 'science',  url: 'videos/circuits.mp4', poster: 'videos/circuits.jpg', lang: 'en', langs: [] },
    { id: 'volcanoes',        emoji: '🌋', group: 'explorer', subject: 'science',  url: 'videos/volcanoes.mp4', poster: 'videos/volcanoes.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'fossils',          emoji: '🦕', group: 'explorer', subject: 'science',  url: 'videos/fossils.mp4', poster: 'videos/fossils.jpg', lang: 'en', langs: [] },
    { id: 'times-tables',     emoji: '✖️', group: 'explorer', subject: 'maths',    url: 'videos/times-tables.mp4', poster: 'videos/times-tables.jpg', lang: 'en', langs: [] },
    { id: 'fractions',        emoji: '🍕', group: 'explorer', subject: 'maths',    url: 'videos/fractions.mp4', poster: 'videos/fractions.jpg', lang: 'en', langs: ['fr', 'es'] },
    { id: 'story-maker',      emoji: '📖', group: 'explorer', subject: 'words',    url: 'videos/story-maker.mp4', poster: 'videos/story-maker.jpg', lang: 'en', langs: [] },
    { id: 'calm-brain',       emoji: '🧠', group: 'explorer', subject: 'feelings', url: 'videos/calm-brain.mp4', poster: 'videos/calm-brain.jpg', lang: 'en', langs: [] },
    { id: 'loops-and-bugs',   emoji: '🐞', group: 'explorer', subject: 'coding',   url: 'videos/loops-and-bugs.mp4', poster: 'videos/loops-and-bugs.jpg', lang: 'en', langs: [] },
    { id: 'flipbook',         emoji: '🎞️', group: 'explorer', subject: 'creative', url: 'videos/flipbook.mp4', poster: 'videos/flipbook.jpg', lang: 'en', langs: [] }
  ],

  // "Coming soon" cards for the planned videos above (the ones with url: ''), in each age tab of the
  // Learning videos page, so families see what is on the way. false hides every one of them at once
  // (the finished videos are not affected). Tapping one only shows a short "coming soon" message.
  videosComingSoon: true
};

/* ===== First words in another language (js/words.js, owner 2026-12-25): start of block =====
   Its own section on the child's playground (🌍 Languages): 100 everyday words in 10 topics, each with a picture, the
   written word and a RECORDED native voice (js/words/data.js, audio/words/<lang>/).
     enabled: false hides the section everywhere.
     live:    true since the owner's go (2027-01-01: "i approve the language feature. put live."). With false the section
              shows only on a local copy (file://, localhost), never on intellokids.com or in the app.
     langs:   the languages that can be learned (their clips are recorded and checked). A child is offered the ones
              that are not the site's own language. To add one: js/words/data.js explains how.
   limits.words: how many topics stay open without a plan after the free trial (0 = none: for subscribers only; 1 would
              open the first topic, Animals, for everyone). During the trial and with a plan everything is open. */
window.IK_CONFIG.words = { enabled: true, live: true, langs: ['en', 'fr', 'es'] };
window.IK_CONFIG.limits.words = 0;
/* ===== First words: end of block ===== */
