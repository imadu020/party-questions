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
- Build: `python3 build.py` → 26 static pages (home, 11 deck pages,
  11 print pages, about, privacy, 404) + sitemap.xml + robots.txt +
  IndexNow key file. SEO: WebSite / WebApplication / FAQPage /
  BreadcrumbList / ItemList JSON-LD, all from real on-page facts.
- Verify (all passing, 7 Dec 2026):
  - `node tests/deck.test.mjs` — **31/31** engine checks (shuffle is a true
    permutation, draw/pass/counter semantics, exhaustion, reshuffle,
    truth/dare pile independence).
  - `python3 tests/audit.py` — **cleanliness audit: 700 cards scanned,
    0 banned-word hits** (alcohol, dating/romance, gambling, weapons,
    risky/embarrassing-dare vocabulary, word-boundary matched), deck
    counts asserted.
  - Built-page simulation: each deck's embedded JSON drawn through the
    real engine — full decks, unique cards, counters exact; print grids
    carry every card; key routes serve 200.
- Ads: fleet Adsterra slot pattern (page-top 728×90, page-bottom 300×250 +
  Native, labelled footer Smartlink). Slots are empty placeholders until
  this site's own invoke keys are pasted into `assets/js/ads.js` during the
  launch chain. **No popunder, no social bar — ever.**
- Assumed production URL: https://party-questions.pages.dev (confirm at
  Pages creation; if the project name differs, update `BASE` in build.py
  and rebuild).
- IndexNow key: `8d6ad9e2b5c769cd3b2dcf32090f5a8f` (key file at repo root;
  submit with `tools/submit_indexnow.py` once live).
- Assets: `python3 tools/gen_assets.py` regenerates og.png + favicons (PIL).

Launch-chain steps still owed: see `CHAIN_OWED.md`.
