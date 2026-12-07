# Launch chain owed — Party Questions Hub (built 7 Dec 2026, repo-complete, NOT live)

All steps need the owner's signed-in Chrome / fleet accounts, per the
standard fleet chain. Nothing here blocks the build; the site is complete
and verified locally (engine tests 31/31, cleanliness audit 0 hits on
700 cards, built-page simulation passed).

1. **GitHub repo** `imadu020/party-questions` — create in the cloud browser
   (the fleet PAT cannot create repos), then push this repo (branch `main`).
   As a generic subagent I cannot drive the live browser, so this step must
   be driven from the parent side.
2. **Cloudflare Pages** project `party-questions` (legacy import flow,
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
7. **Adsterra** — register the site (adult OFF; Native + 300×250 + 728×90 +
   Smartlink; NO popunder/social bar), paste invoke keys into
   `assets/js/ads.js` + the labelled footer Smartlink in build.py `foot()`,
   rebuild, push.
8. **WebMint hub card** — add Party Questions Hub to webmintpk.pages.dev
   (colour #E91E63) and bump the hub service worker version.
9. **Sibling directories** — sibling sites add Party Questions Hub to their
   fleet directories on their next rebuild (its own directory already lists
   the whole fleet, including itself).
