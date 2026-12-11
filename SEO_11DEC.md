# Party Questions Hub — SEO / Query Pass (11 Dec 2026)

Live: https://party-questions.pages.dev · Repo: imadu020/party-questions (main)
Base: masterpiece pass ac4fbd2 (700 cards / 11 decks, halal scan 0 hits).
This pass is the SEO/query layer only — no cards added, removed or reworded,
no ad keys invented (slots stay empty, no Popunder/Social Bar).

## Query research (competitor patterns, ideas only)
Searched the live SERPs for the site's query families. Ranking pages lead
with the exact query phrase in title + H1 ("Would You Rather Questions for
Kids", "Truth or Dare Questions for Kids"), publish the full question list
in the open, add a how-to-play/rules section, audience variants, and a
printable angle. This site already had the full-list + how-to structure;
the gaps were query phrasing on home/print pages, no printable hub, no
rules hub, generic H2s, and weak internal linking to print sheets.

Top 5 how-to queries this site can now honestly answer:
1. how to play would you rather (rules, both/neither rule, say why)
2. how to play truth or dare (truth/dare/pass house rule)
3. how to play never have i ever (ten fingers, finger down, last wins)
4. how to play icebreaker questions (one card per person, one minute)
5. printable party question cards / how to print and cut question cards

## What changed
- **2 new real hub pages** (unique content, no doorway pages):
  - `/printable-party-question-cards/` — all 11 printable decks with exact
    counts/ages, print-and-cut instructions, paper tips, FAQ (+FAQ schema).
  - `/how-to-play-party-question-games/` — rules for all 4 games, deck
    chooser by crowd (kids/family/friends/work), FAQ (+FAQ schema).
  Pages: 26 → 28 indexable (29 built incl. 404); sitemap 28 URLs = exact.
- **Home H1** query-led: "Clean party questions for kids, families & work"
  (was a slogan with no query phrase). Title/meta already query-led.
- **Print sheets** retitled to searched phrases, e.g. "Printable Would You
  Rather Questions for Kids" (was "Would You Rather — Kids — Printable
  Cards"); H1 matches title; lede adds print/cut/shuffle instructions.
- **Deck H2s** specific instead of generic: "How to play Would You Rather",
  "All 70 Would You Rather Questions for Kids cards", "… — common questions".
- **Visible breadcrumbs** on every non-home page, matching BreadcrumbList
  schema; print sheets now have a true 3-level trail (Hub › deck › print).
- **Internal linking**: nav + footer link both hubs sitewide; home gained a
  "Printable cards & how to play" section; deck pages link the rules hub
  and printable hub; related-deck picks now weigh same game AND same
  audience (kids' decks surface each other). Print sheets previously had
  exactly one inbound link each; now nav/footer/home/hub/deck all link in.
- **Schema/OG**: og:image width/height/alt, og:locale, twitter:image(+alt)
  added sitewide; ItemList gained name + numberOfItems; WebApplication
  gained description. Existing WebSite/FAQPage/BreadcrumbList kept; all
  JSON-LD parses on all 28 pages.
- **Sitemap** gained honest `<lastmod>2026-12-11</lastmod>` on all 28 URLs.
- **Build guard**: build.py now asserts every indexable page has title
  ≤60 chars and meta description 140–160 chars — permanently.
- Nav kept to one row at desktop (8 items) and one scrollable row mobile;
  breadcrumb links ≥44px; breadcrumbs hidden in print.

Already correct before this pass (verified, untouched): canonicals, robots
(Allow: / + sitemap), single H1 per page, alt attributes, age labels,
full card lists in the open, FAQ schema matching visible FAQs, deferred JS,
18KB CSS, 1200×630 OG image, no broken internal links.

## Own-result evidence (recomputed, not claimed)
- Audit: 11 decks, 700 cards scanned, banned-word hits 0, unique 700/700.
- Every deck: embedded JSON cards = listed cards = printed cards =
  deck_total (70/60/60/50/50, 80/70/80/60, 60, 60) — asserted in script.
- Engine tests: deck 32/32, kit 28/28, extras 63/63 (no-repeats/reshuffle
  logic included). Sitemap exact vs built pages; 0 duplicate titles;
  0 broken internal links; all JSON-LD parses.
- Headless Chromium screenshots: home desktop, both new hubs mobile —
  first viewport clean, no overflow, breadcrumbs render.

## Halal / ads / honesty
- No new cards; new hub copy is family-friendly rules/printing text only,
  re-scanned with the corpus audit (0 hits). No dating/adult/alcohol/
  gambling/astrology content added anywhere.
- Ads: slots exactly as settled and EMPTY — no Adsterra keys exist for
  this site; none invented. New hub pages carry only the standard empty
  page-top/page-bottom slots. No Popunder/Social Bar.
- Counts are recomputed from data_decks.py, never hand-typed into claims.
  Ranking #1 is the aim, never promised.

## Parked / deferred (honest)
- **GSC/Bing submission PARKED** — verification metas are in every head,
  but property creation + sitemap submission need the owner's signed-in
  accounts (CHAIN_OWED.md). IndexNow submitted after deploy instead.
- GA4 property + gtag still owed (owner Chrome). Adsterra registration +
  own keys still owed. WebMint hub card still owed.
- Deferred ideas: teen-audience decks (would need new halal-checked cards
  and change the 700 count everywhere — owner-scale decision), favourites
  list, seeded share-link decks (from REVIEW_11DEC.md).
