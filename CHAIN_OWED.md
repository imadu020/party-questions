# Launch chain owed — Party Questions Hub

UPDATE 11 Dec 2026: site IS live at https://party-questions.pages.dev
(repo + Pages done). Still owed from the list below: GA4 property + gtag,
Adsterra registration + own keys (slots built, empty; no popunder/social
bar), WebMint hub card. GSC/Bing verification metas are in every head.

All steps need the owner's signed-in Chrome / fleet accounts, per the
standard fleet chain. Nothing here blocks the build; the site is complete
and verified locally (engine tests 32/32, cleanliness audit 0 hits on
700 cards, built-page simulation passed).

1. ~~**GitHub repo**~~ — done.
2. ~~**Cloudflare Pages**~~ — done, live URL confirmed. (legacy import flow,
   production branch `main`, framework None, build command EMPTY, output `/`)
   → confirms the live URL https://party-questions.pages.dev. If the name is
   taken and a suffixed URL is issued instead, update `BASE` in build.py,
   rebuild, and re-push before continuing.
3. **IndexNow** — ping all sitemap URLs once live (key
   `8d6ad9e2b5c769cd3b2dcf32090f5a8f`, key file already at repo root;
   `python3 tools/submit_indexnow.py`).
4. **GSC** — create property, verify (account token meta already in every
   head: `4cG-Xgdo_...`), submit sitemap.
5. **Bing** — add + verify (msvalidate meta already in every head), submit sitemap.
6. **GA4** — create a property in account "Imad's Websites" (417567704),
   then add the gtag block to `head()` in build.py (marked in code), rebuild, push.
7. **Adsterra** — register the site (adult OFF; NO popunder/social bar),
   then paste this site's own invoke keys into `assets/js/ads.js` +
   the labelled footer Smartlink in build.py `foot()`, rebuild, push.
   Units owed at registration (slot structures already built in-flow and
   verified empty-safe — empty slots remove themselves):
   - `page-top` — 728×90 banner (every page).
   - `page-bottom` — 300×250 banner + Native banner (every page).
   - `deck-after-play` — NEW Wave 4: in-flow slot directly below the play
     area on all 11 deck pages (never over a card, never mid-round);
     fill with a 300×250 or Native invoke.
   - `home-mid` — NEW Wave 4: in-flow slot between the home page deck
     sections; fill with a 300×250 or Native invoke.
   - `kit-after-play` — NEW Wave 4: in-flow slot below the My Party Kit
     play area; fill with a 300×250 or Native invoke.
   - Labelled footer **Smartlink** — owed with its key at registration.
   - **Download pattern: NOT APPLICABLE** — printable sheets (deck print
     pages and kit printing) are browser print (`window.print()`); there
     is no file download anywhere on this site, so no Smartlink goes on a
     download and none is to be invented. Print CSS already excludes all
     ad slots from the printed area.
8. **WebMint hub card** — add Party Questions Hub to webmintpk.pages.dev
   (colour #E91E63) and bump the hub service worker version.
9. **Sibling directories** — sibling sites add Party Questions Hub to their
   fleet directories on their next rebuild (its own directory already lists
   the whole fleet, including itself).
