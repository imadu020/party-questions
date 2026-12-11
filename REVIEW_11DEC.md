# Party Questions Hub — Deep Review + Six-Axis Build (11 Dec 2026)

Live: https://party-questions.pages.dev · Repo: imadu020/party-questions (main)
Colour: #E91E63 on white (unchanged). What it is: 700 clean party question
cards in 11 tap-to-play decks (Would You Rather ×5, Truth or Dare ×4,
Icebreakers, Never Have I Ever — Family) + My Party Kit mixed/custom decks,
TV mode, session scores, printable cut-out sheets for every deck.

## Phase 1 — inventory (recomputed from data_decks.py)
WYR Kids 70 · Family 60 · Funny 60 · Hard 50 · Work 50; Truth or Dare
Kids 40T+40D · Family 35+35 · Friends 40+40 · Work 30+30; Icebreakers 60;
Never Have I Ever Family 60. **Total 700.** 27 built pages (home, kit,
11 deck, 11 print, about, privacy, 404); sitemap 26 URLs = exact.

## Halal screen
- Corpus scan (audit banned list, word-boundary): **0 hits** before and after.
  No dating/adult/alcohol/drinking-game content existed — nothing to remove;
  count stays an honest 700.
- Broadened the screen in BOTH tests/audit.py and the custom-deck checker
  (extras.js, lists kept identical): astrology, horoscope, zodiac, psychic,
  tarot, fortune telling, booze, liquor, brewery, pork, bacon. Custom
  questions/deck names containing them are now refused (browser-verified
  with a horoscope question).
- Kit names were NOT clean-checked (custom deck names were) — fixed.

## Defects found & fixed
1. **2 duplicate cards** across decks (698 unique of 700): icebreaker
   "game you never get tired of playing" and work dare "speak only in
   questions" replaced with new cards → 700/700 unique; audit now asserts
   uniqueness permanently.
2. **Print sheets polluted**: auto "Related pages" block was injected into
   print pages and would print; kit hero + related block would print with
   kit cards. Print pages no longer get the block, related links exclude
   print URLs, and print CSS hides related/fleet/filter/progress.
3. **Mobile header ~180px** (nav wrapped 3 rows, sticky): now one
   scrollable row, 61px, nav links ≥44px.
4. **Space key hijack**: Space on a focused Pass/Shuffle button drew a card
   instead of activating the button. Fixed (also modifier-key guard).
5. **Reshuffle could repeat** the card just played as the first card of the
   new shuffle (deck + kit). Fixed; 300-seed test asserts never.
6. **Kit duplicates**: selecting a deck twice / identical card text from a
   custom deck doubled cards. buildKit now dedupes slugs and card text.
7. **Kit players stale**: build used saved settings over the typed player
   count. Now reads the input (browser-verified 7 players).
8. **Privacy overclaim**: "This site shows ads" while no ad keys exist →
   "may show ads in labelled slots; if ads are enabled…".
9. **Smartlink never rendered**: ads.js config comment promised a labelled
   footer link but no code rendered it. Implemented (renders only when a
   key exists; currently empty). No genuine download exists (browser
   print), so no download Smartlink — correct as settled.
10. SEO: 10 titles >60 chars and 13 descriptions outside 140–160 → all
    26 indexable pages now title ≤60, description 140–160 (asserted in
    build for print pages). Checked date updated to 11 December 2026.
11. Grammar: "1 questions" in custom-deck save status fixed.

## Competitor gaps closed (ideas only)
Checked current WYR/Truth-or-Dare generators (copy/share card, audience
filters, random Truth-or-Dare draw, favourites, print options):
- **Copy card + Share card** on every deck, home quick play and kit
  (share sheet → clipboard fallback; clipboard verified byte-equal).
- **Random** button on Truth or Dare decks (fair coin between piles with
  cards left; 5 draws verified across both piles).
- **Audience filter** on home deck library (All/Kids/Family/Friends/Work,
  honest counts, empty sections hide; Work=3, Kids=2 verified).
- **Progress bar** + aria-live stage card on deck/kit play areas.
Deferred: favourites list, print card-size/card-backs options, seeded
share-link decks (scope/clutter; kit + custom decks already cover mixing).

## Six-axis verification
- Working: deck 32/32, kit 28/28, extras 63/63, audit clean 700/700
  unique. Built-page simulation: every deck embedded = listed = printed
  = unique; sitemap exact; all JSON-LD parses; 0 broken internal links.
- Browser (headless Chromium, local): home/deck/kit flows, filter, copy,
  random, kit build/name-check/players, custom-deck refusal, print media
  hides header/footer/ads, no horizontal overflow PC+mobile, no <44px
  buttons on kit page. Only console errors were sandbox font-proxy
  failures, not site JS.
- Mobile: ≥44px targets, 16px inputs, single-row nav, overflow-x clip
  (100vw bleed bands).
- Ads: settled slots unchanged (page-top, deck/home/kit in-flow,
  page-bottom), all EMPTY — no Adsterra keys exist for this site in the
  fleet inventory; none invented. No Popunder/Social Bar. Registration +
  keys + GA4 remain owed (CHAIN_OWED.md).
- IndexNow: key file live at root; submit after deploy.
