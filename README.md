# Party Questions Hub

**Clean party question games** — Would You Rather, Truth or Dare, icebreakers
and Never Have I Ever as tap-to-play card decks for kids, families, friends
and workplaces. The brand difference: every deck is age-labelled and checked
clean. No adult, dating, romance or drinking content anywhere — that is the
whole product, aimed at the US/CA audience that searches "would you rather
questions" (201K/mo US) and "truth or dare questions" (~110K/mo US) and gets
adult-skewed listicles today.

- Colour: **#E91E63** (hard party pink), accent-dark #C2185B, on pure white —
  Party Questions Hub's own fleet colour (checked against the fleet list:
  distinct from Playpocket #FF1744, CanIPackIt #AD1457, SoundMint #C51162,
  ClipMint #7C3AED).
- **700 cards in 11 decks**, all written in-house in `data_decks.py`:
  Would You Rather — Kids 70 · Family 60 · Funny 60 · Hard Choices 50 ·
  Work 50; Truth or Dare — Kids 40T+40D · Family 35T+35D · Friends 40T+40D ·
  Work 30T+30D; Icebreaker Questions 60; Never Have I Ever — Family 60.
- **The game, not a list:** each deck page embeds a shuffled deck
  (`assets/js/deck.js`) — big stage card, tap/click (or Space/→) to draw,
  Pass, Shuffle, live card counter, fullscreen party mode, all state in the
  page with zero reloads. Truth or Dare decks draw from independent Truth
  and Dare piles. The full card list is ALSO printed openly on each deck
  page (SEO + the "read before you play" promise), and every deck has a
  printable cut-out card sheet at `/{deck}/print/` for teachers, parents
  and party hosts.
- **Safety/age labelling is the brand:** Ages 6+, Family — all ages,
  Ages 10+, Work-safe and "100% clean" chips appear on deck cards, play
  screens and print sheets. Dares are safe, silly, doable-in-the-room
  actions only.
- **My Party Kit (Wave 4, 7 Dec 2026):** `/my-party-kit/` — build a custom
  mixed deck from the same 700 checked cards (tick any of the 11 decks,
  set a player count, name the kit), save kits + game settings (players,
  deck choices) in browser local storage **on the device only** (labelled
  as such everywhere; nothing uploaded, no account, no sync), then play
  the kit in-page or print it as cut-out cards. The home page also carries
  a one-tap **Quick play** box — the full Would You Rather — Kids deck
  shuffled and playable on the first screen — and an outcome-first hero
  with the one honest limit stated plainly (you can mix our checked cards,
  you cannot add your own questions). Kit engine: `assets/js/kit.js`
  (pure core shared with its tests).
- Build: `python3 build.py` → 27 static pages (home, kit page, 11 deck pages,
  11 print pages, about, privacy, 404) + sitemap.xml + robots.txt +
  IndexNow key file. SEO: WebSite / WebApplication / FAQPage /
  BreadcrumbList / ItemList JSON-LD, all from real on-page facts.
- Verify (all passing, 7 Dec 2026):
  - `node tests/deck.test.mjs` — **32/32** engine checks (shuffle is a true
    permutation, draw/pass/counter semantics, exhaustion, reshuffle,
    truth/dare pile independence).
  - `node tests/kit.test.mjs` — **28/28** kit checks (mixed-deck building
    keeps every selected card exactly once with Truth/Dare/Question/
    Statement labels, unknown slugs ignored, settings clamped, kit +
    settings storage round-trip, corrupt storage falls back safely).
  - `python3 tests/audit.py` — **cleanliness audit: 700 cards scanned,
    0 banned-word hits** (alcohol, dating/romance, gambling, weapons,
    risky/embarrassing-dare vocabulary, word-boundary matched), deck
    counts asserted.
  - Built-page simulation: each deck's embedded JSON drawn through the
    real engine — full decks, unique cards, counters exact; print grids
    carry every card; key routes serve 200. Wave 4 additions: the kit
    page's embedded data builds a 700-card full mix through the real kit
    engine, and the home quick-play deck draws all 70 cards uniquely.
- Ads: fleet Adsterra slot pattern (page-top 728×90, page-bottom 300×250 +
  Native, labelled footer Smartlink) plus Wave 4 in-flow structures:
  `deck-after-play` directly below the play area on every deck page,
  `home-mid` between the home deck sections, `kit-after-play` below the
  kit play area — all in-flow, labelled when filled, never overlaying or
  interrupting an active card or round, and print CSS keeps every ad slot
  out of printed sheets. Slots are empty placeholders until
  this site's own invoke keys are pasted into `assets/js/ads.js` during the
  launch chain. **No popunder, no social bar — ever.**
- Assumed production URL: https://party-questions.pages.dev (confirm at
  Pages creation; if the project name differs, update `BASE` in build.py
  and rebuild).
- IndexNow key: `8d6ad9e2b5c769cd3b2dcf32090f5a8f` (key file at repo root;
  submit with `tools/submit_indexnow.py` once live).
- Assets: `python3 tools/gen_assets.py` regenerates og.png + favicons (PIL).

Launch-chain steps still owed: see `CHAIN_OWED.md`.

## Live guides (20 Dec 2026)

- [Party questions by occasion](https://party-questions.pages.dev/party-questions-by-occasion/) — picker for game night, classroom, office, road trip and birthday.
- [Icebreaker questions for work meetings](https://party-questions.pages.dev/icebreaker-questions-for-work-meetings/) — 5-minute opener planner by team size.
- [Printable classroom question cards](https://party-questions.pages.dev/printable-classroom-question-cards/) — teacher planner for morning meeting, brain breaks and writing prompts.
