#!/usr/bin/env python3
"""Party Questions Hub — clean party question games.
Static build, fleet pattern. Colour #E91E63 (hard party pink) on pure white.
Launched 7 December 2026.

Every card on this site was written in-house and passes the cleanliness
audit in tests/audit.py: kids / family / friends / work decks only — no
adult, dating, romance or drinking content anywhere. That is the brand.
"""
import json, os
import re
from data_decks import DECKS, BY_SLUG, deck_total, TOTAL_CARDS

BASE = "https://party-questions.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "11 December 2026"
INDEXNOW_KEY = "8d6ad9e2b5c769cd3b2dcf32090f5a8f"
BRAND = "Party Questions Hub"
N_DECKS = len(DECKS)

KIND_NAME = {"wyr": "Would You Rather", "tod": "Truth or Dare",
             "ice": "Icebreaker Questions", "nhie": "Never Have I Ever"}
PILE_LABEL = {"wyr": "Question", "ice": "Question", "nhie": "Statement"}

HOW_TO = {
    "wyr": [
        ("Draw a card", "Tap “Next card” and read the question out loud."),
        ("Everyone must choose", "Pick one of the two options — “both” and “neither” are not allowed. That rule is what makes it funny."),
        ("Say why", "The best part is the reason. Give everyone a moment to defend their choice."),
        ("Next player", "Pass the phone or tap for the next card. No scores, no losing — play until you run out of steam, then shuffle and go again."),
    ],
    "tod": [
        ("Take turns", "Sit in a circle (or pass the phone). On your turn, it is your choice: Truth or Dare."),
        ("Draw your card", "Tap the Truth or Dare button to draw from that pile. The counter keeps track of both piles."),
        ("Answer or do it", "Answer the truth honestly, or do the dare on the spot — every dare here can be done right where you are sitting."),
        ("The house rule", "Not feeling a card? Tap Pass and draw another. Nobody ever has to play a card they are not comfortable with, and the group never argues about it."),
    ],
    "ice": [
        ("Draw one card", "One card per person — or one card for the whole group to answer together."),
        ("Give it a minute", "30 to 60 seconds per answer is plenty. Short answers start conversations; speeches end them."),
        ("Introduce each other", "In a new class or team, pair up, swap answers, then introduce your partner to the group using what they said."),
        ("Keep it moving", "One question is a warm-up; three questions is a session. Stop while it is still fun."),
    ],
    "nhie": [
        ("Ten fingers up", "Every player holds up ten fingers. That is your score."),
        ("Read a card", "Tap “Next card” and read the statement out loud: “Never have I ever…”."),
        ("Done it? Finger down", "Anyone who HAS done the thing puts one finger down. Be honest — the family will catch you anyway."),
        ("Last fingers up wins", "When only one player still has fingers up, they win the round. Shuffle and play again."),
    ],
}

NAV = [("Would You Rather", "/would-you-rather-kids/"), ("Truth or Dare", "/truth-or-dare-kids/"),
       ("For Work", "/truth-or-dare-work/"), ("Icebreakers", "/icebreaker-questions/"),
       ("Never Have I Ever", "/never-have-i-ever-family/"), ("Printable Cards", "/printable-party-question-cards/"),
       ("How to Play", "/how-to-play-party-question-games/"), ("My Party Kit", "/my-party-kit/")]

# Query-led titles for the print sheets (what people actually search for),
# instead of the deck's internal name.
PRINT_TITLE = {
    "would-you-rather-kids": "Printable Would You Rather Questions for Kids",
    "would-you-rather-family": "Printable Would You Rather Questions for Families",
    "would-you-rather-funny": "Printable Funny Would You Rather Questions",
    "would-you-rather-hard": "Printable Hard Would You Rather Questions",
    "would-you-rather-work": "Printable Would You Rather Questions for Work",
    "truth-or-dare-kids": "Printable Truth or Dare Questions for Kids",
    "truth-or-dare-family": "Printable Truth or Dare Cards for Families",
    "truth-or-dare-friends": "Printable Truth or Dare Cards for Friends",
    "truth-or-dare-work": "Printable Truth or Dare Cards for Work",
    "icebreaker-questions": "Printable Icebreaker Questions for Work & Class",
    "never-have-i-ever-family": "Printable Never Have I Ever Cards for Families",
}


def head(title, desc, path, ld_extra="", noindex=False):
    url = BASE + path
    ld = ('{"@context":"https://schema.org","@type":"WebSite","name":"Party Questions Hub","url":"' + BASE + '/"}')
    robots = '<meta name="robots" content="noindex, follow">' if noindex else ''
    canon = '' if noindex else f'<link rel="canonical" href="{url}">'
    # GA property is created in the launch chain; the gtag block is added then (fleet pattern).
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta name="google-site-verification" content="4cG-Xgdo_r61ClE7yeh8MrbAPYSqcxFUXi9z2Y-alfo">
<meta name="msvalidate.01" content="1E87C6B7FD19545AFC1FB12AB9DDC39A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Party Questions Hub">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Party Questions Hub — clean Would You Rather, Truth or Dare, icebreaker and Never Have I Ever decks">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}/assets/og.png">
<meta name="twitter:image:alt" content="Party Questions Hub — clean party question decks for kids, families, friends and work">
<meta name="theme-color" content="#E91E63">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/favicon-16.png" sizes="16x16" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">{ld}</script>
{ld_extra}
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-head">
  <div class="head-in">
    <a class="brand" href="/"><img class="logo-mark" src="/assets/img/logo.svg" alt="" width="38" height="38">Party<span>Questions</span>&nbsp;Hub</a>
    <nav>{''.join(f'<a href="{h}">{t}</a>' for t, h in NAV)}</nav>
  </div>
</header>
<main id="main" tabindex="-1">
"""


SISTERS = [
    ("PartyMint", "P", "#651FFF", "https://partymint.pages.dev", "Multiplayer party games on phones — play together in the same room"),
    ("Playpocket", "P", "#FF1744", "https://playpocket.pages.dev", "200 free browser games for the same crowd"),
    ("Can Dogs Eat?", "D", "#00E676", "https://can-dogs-eat.pages.dev", "Which foods are safe for dogs — instant verdicts for pet owners"),
]


def sisters():
    cards = "".join(
        f'<a class="sister-card" style="--sc:{c}" href="{u}">'
        f'<span class="sister-mark">{m}</span><span class="sister-body"><strong>{n}</strong>'
        f'<span>{d}</span></span><span class="sister-go">Open →</span></a>'
        for n, m, c, u, d in SISTERS)
    return f"""<section class="sisters">
  <p class="eyebrow">Keep playing</p>
  <h2>Related sites</h2>
  <div class="sister-grid">{cards}</div>
</section>
"""


DIRECTORY = [('Study & Scholarships',
  [('ScholarPath', 'https://web.scholarpath.workers.dev', 'Scholarships for Pakistani students'),
   ('Scholarship Deadline Wire', 'https://scholarship-deadline-wire.pages.dev', 'Verified scholarship deadlines, dated'),
   ('Test Arena', 'https://test-arena-1nz.pages.dev', 'Every type of test, every level — timed mocks'),
   ('Result Hub', 'https://result-hub.pages.dev', 'Board notifications, past papers & study PDFs'),
   ('Meritwala', 'https://meritwala.pages.dev', 'MDCAT merit calculator'),
   ('GradeHisab', 'https://gradehisab.pages.dev', 'GPA & CGPA calculator'),
   ('Typing Test Hub', 'https://typingtesthub.pages.dev', 'Typing speed test & courses'),
   ('FundsProof', 'https://fundsproof.pages.dev', 'Proof-of-funds calculator for visas')]),
 ('Travel & Visas',
  [('ETA Atlas', 'https://eta-atlas.pages.dev', 'ETA, ESTA & ETIAS checker'),
   ('Arrival Atlas', 'https://arrival-atlas.pages.dev', 'Digital arrival forms guide'),
   ('Travel Rules Wire', 'https://travel-rules-wire.pages.dev', 'Travel rules, dated changes'),
   ('Descent Atlas', 'https://citizenship-atlas.pages.dev', 'Citizenship by descent checker'),
   ('Work-Abroad Finder', 'https://work-abroad-finder.pages.dev', 'Work abroad by passport & age'),
   ('UAE Fines Hub', 'https://uae-fines-hub.pages.dev', 'UAE fines & overstay costs'),
   ('Gulf Settlement Wire', 'https://gulf-settlement-wire.pages.dev', 'Gulf gratuity & settlement rights'),
   ('PaperChain', 'https://paperchain.pages.dev', 'Apostille & attestation chain builder'),
   ('CanIPackIt', 'https://canipackit.pages.dev', 'Food & customs packing checker'),
   ('Family Rights Atlas', 'https://family-rights-atlas.pages.dev', 'Spouse & dependant rights abroad')]),
 ('Creator Tools',
  [('CreatorFlow', 'https://creatorsflow-ai.pages.dev', 'Free tools for YouTubers'),
   ('SubtitleFlow', 'https://subtitleflow-ai.pages.dev', 'Subtitle tools & converters'),
   ('Creator Money Wire', 'https://creator-money-wire.pages.dev', 'YouTube pay & policy news'),
   ('YT Earnings', 'https://yt-earnings.pages.dev', 'YouTube money calculator'),
   ('PriceMyDeal', 'https://pricemydeal.pages.dev', 'Brand-deal price calculator'),
   ('CutMint', 'https://cutmint.pages.dev', 'Auto video editor in your browser'),
   ('SoundMint', 'https://soundmint-b7t.pages.dev', 'Beat maker & voice studio'),
   ('ToonMint', 'https://toonmint.pages.dev', 'Cartoon & animation maker'),
   ('PhotoMint', 'https://photomint.pages.dev', 'Photo editor & ID photos'),
   ('GuestMint', 'https://guestmint.pages.dev', 'Record podcast guests remotely'),
   ('ClipMint', 'https://clipmint-580.pages.dev', 'Shorts clipping & captions service')]),
 ('Money & Pakistan Tools',
  [('PakCalc', 'https://pakcalc.pages.dev', 'Pakistan income tax calculator'),
   ('BijliHisab', 'https://bijlihisab.pages.dev', 'Electricity bill calculator'),
   ('PhoneHisab', 'https://phonehisab.pages.dev', 'Mobile PTA tax calculator')]),
 ('Everyday Tools',
  [('Data File Workbench', 'https://datafileworkbench.pages.dev', 'Convert & clean data files'),
   ('PDF Tools Hub', 'https://pdftoolshub.pages.dev', 'PDF tools in your browser'),
   ('Image Tools Hub', 'https://imagetoolshub-38j.pages.dev', 'Image tools in your browser'),
   ('Text Tools Hub', 'https://texttoolshub.pages.dev', 'Word counter & text tools'),
   ('DraftMint', 'https://draftmint.pages.dev', 'Writing tools & word finder'),
   ('Word Solver', 'https://word-solver-94j.pages.dev', 'Unscrambler, anagram solver & Wordle helper'),
   ('Datemint', 'https://datemint.pages.dev', 'Age & date calculators'),
   ('Qraftly', 'https://qraftly.pages.dev', 'QR code maker'),
   ('PehchanPhoto', 'https://pehchanphoto.pages.dev', 'ID photo maker')]),
 ('Fun, Food & Entertainment',
  [('Playpocket', 'https://playpocket.pages.dev', '200 free browser games'),
   ('Dreamland', 'https://dreamlandhd.pages.dev', 'Free legal movies & anime'),
   ('Dreamland Audio', 'https://dreamland-audio.pages.dev', 'Free audiobooks read aloud'),
   ('AniMint', 'https://animint.pages.dev', 'Anime charts, seasons & manga'),
   ('Anime Watch-Order Wire', 'https://anime-watch-order-wire.pages.dev', 'Anime watch orders & filler skips'),
   ('Mehndi Studio', 'https://mehndi-studio-bh9.pages.dev', 'Mehndi designs for every occasion'),
   ('Can Dogs Eat?', 'https://can-dogs-eat.pages.dev', 'Which foods are safe for dogs — instant verdicts'),
   ('CookTimes', 'https://cooking-times-alh.pages.dev', 'Cooking times & temperatures, answered instantly'),
   ('Party Questions Hub', 'https://party-questions.pages.dev', 'Clean party question games — every deck labelled & family-safe'),
   ('Whirlpop', 'https://whirlpop.pages.dev', 'Spin wheel & name picker'),
   ('PartyMint', 'https://partymint.pages.dev', 'Multiplayer party games on phones')]),
 ('Hub', [('WebMint', 'https://webmintpk.pages.dev', 'All our sites in one hub')])]


def directory():
    def esc(s):
        return s.replace("&", "&amp;")
    groups = ""
    for gname, entries in DIRECTORY:
        links = "".join(
            f'<li><a href="{u}"><strong>{esc(n)}</strong> — {esc(l)}</a></li>'
            for n, u, l in entries)
        groups += f'<div class="fleet-group"><h3>{esc(gname)}</h3><ul>{links}</ul></div>'
    return ('<section class="fleet-dir" id="all-our-websites">\n'
            '  <p class="eyebrow">The fleet</p>\n'
            '  <h2>All our websites</h2>\n'
            '  <p class="small">Every free tool and guide in the WebMint fleet — one family, no sign-ups.</p>\n'
            f'  <div class="fleet-grid">{groups}</div>\n'
            '</section>\n')


def foot(extra_scripts=""):
    # Smartlink: when this site's Adsterra Smartlink key exists, add the labelled
    # "Sponsored" footer link here (fleet pattern — see assets/js/ads.js config).
    return f"""<div class="ad-slot" data-slot="page-bottom"></div>
</main>
{sisters()}
<footer class="site-foot">
  <div class="site-foot-in">
  <p><strong>Party Questions Hub</strong> — {TOTAL_CARDS} clean question cards in {N_DECKS} decks. Every deck is age-labelled and checked clean: no adult, dating or drinking content, anywhere, ever.</p>
  <p class="foot-note">All questions and dares were written for this site and checked {CHECKED}. Dares are safe, in-the-room actions — and the Pass button always wins: nobody has to play a card they are not comfortable with.</p>
  <p class="small"><a href="/printable-party-question-cards/">Printable party question cards</a> · <a href="/how-to-play-party-question-games/">How to play party question games</a> · <a href="/about/">About &amp; our clean promise</a> · <a href="/privacy/">Privacy</a> · <a href="/#all-our-websites">All our websites</a></p>
  </div>
</footer>
<script src="/assets/js/ads.js" defer></script>
{extra_scripts}
</body>
</html>
"""


def breadcrumb_ld(crumbs):
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": name, "item": BASE + p}
                for i, (name, p) in enumerate(crumbs)]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def breadcrumb_html(crumbs):
    parts = []
    for i, (name, p) in enumerate(crumbs):
        if i == len(crumbs) - 1:
            parts.append(f'<span aria-current="page">{esc(name)}</span>')
        else:
            parts.append(f'<a href="{p}">{esc(name)}</a>')
    return ('<nav class="breadcrumbs no-print" aria-label="Breadcrumb">'
            + ' <span aria-hidden="true">›</span> '.join(parts) + '</nav>\n')


# 16 Dec 2026 ads audit: the 728x90 leader sits BELOW the hero, never
# above it (fleet pattern). head() no longer emits it; page() inserts
# it after the hero section, or at the top of the body on hero-less
# pages. The loader viewport-gates it on phones.
LEADER_SLOT = '<div class="ad-slot leader-slot" data-slot="page-top"></div>\n'


def _leader_below_hero(body):
    i = body.find('class="hero')
    if i == -1:
        i = body.find("hero-band")
    if i == -1:
        return LEADER_SLOT + body
    start = body.rfind("<section", 0, i)
    if start == -1:
        return LEADER_SLOT + body
    depth = 0
    for m in re.finditer(r"</?section\b[^>]*>", body[start:]):
        depth += -1 if m.group(0).startswith("</") else 1
        if depth == 0:
            end = start + m.end()
            return body[:end] + "\n" + LEADER_SLOT + body[end:]
    return LEADER_SLOT + body


def page(title, desc, path, body, ld_extra="", scripts="", crumbs=None):
    body = _leader_below_hero(body)
    if path != "/":
        if crumbs is None:
            crumbs = [("Party Questions Hub", "/"),
                      (title.split(" — ")[0].split(" | ")[0], path)]
        ld_extra = ld_extra + breadcrumb_ld(crumbs)
        body = breadcrumb_html(crumbs) + body
    return head(title, desc, path, ld_extra) + body + (directory() if path == "/" else "") + foot(scripts)


def faq_ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def faq_html(faqs):
    return "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)


def app_ld(name, path, desc=""):
    data = {"@context": "https://schema.org", "@type": "WebApplication",
            "name": name, "url": BASE + path, "applicationCategory": "GameApplication",
            "operatingSystem": "Any (browser)", "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
    if desc:
        data["description"] = desc
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;")


# ------------------------------------------------------------ deck pages
AUDIENCE = {
    "would-you-rather-kids": "kids family", "would-you-rather-family": "family friends",
    "would-you-rather-funny": "family friends", "would-you-rather-hard": "family friends",
    "would-you-rather-work": "work", "truth-or-dare-kids": "kids family",
    "truth-or-dare-family": "family", "truth-or-dare-friends": "friends family",
    "truth-or-dare-work": "work", "icebreaker-questions": "work family",
    "never-have-i-ever-family": "family friends",
}


def deck_card(d):
    total = deck_total(d)
    return (f'<a class="card" data-deck-card data-audience="{AUDIENCE[d["slug"]]}" data-kind="{d["kind"]}" href="/{d["slug"]}/">'
            f'<span class="card-tile"><span class="card-tile-kind">{esc(KIND_NAME[d["kind"]])}</span>'
            f'<span class="card-tile-count">{total}<small>cards</small></span></span>'
            f'<span class="card-title">{esc(d["name"])}</span>'
            f'<span class="chip-row"><span class="chip">{esc(d["ages"])}</span>'
            f'<span class="chip chip-players">{esc(d["players"])}</span></span>'
            f'<span class="card-ex">{esc(d["blurb"])}</span>'
            f'<span class="card-go">Play this deck →</span></a>')


def play_extras_html():
    """Wave D play extras: TV mode + optional session score-keeping.
    Wired by assets/js/extras.js on every play area (deck pages, home
    quick play, My Party Kit). Scores and settings stay on the device."""
    return """<div class="play-extras">
  <h3>TV mode — put this game on the big screen</h3>
  <div class="tv-controls">
    <button type="button" class="btn" data-tv-toggle>TV mode</button>
    <label>Auto-advance every
      <select class="kit-input" data-tv-seconds>
        <option value="0">Off</option>
        <option value="5">5</option>
        <option value="10">10</option>
        <option value="15" selected>15</option>
        <option value="30">30</option>
        <option value="60">60</option>
      </select> seconds</label>
  </div>
  <p class="small">TV mode makes the card huge and fullscreen — read it from across the room. Space or → still advances by hand, and the timer (3–120 seconds) can move the game along on its own. Great for classrooms, team sessions and showing the game to a crowd.</p>
  <h3>Keep score (optional)</h3>
  <p>
    <input type="text" class="kit-input" data-score-name aria-label="Player name" maxlength="40" placeholder="Player name">
    <button type="button" class="btn" data-score-add>Add player</button>
  </p>
  <p class="small" data-score-status></p>
  <div data-score-rows></div>
  <p>
    <button type="button" class="btn ghost" data-score-tally-btn>Show final tally</button>
    <button type="button" class="btn ghost" data-score-reset>Clear scores</button>
  </p>
  <p class="score-tally" data-score-tally hidden></p>
  <p class="small">Scores are just for this session: they are saved in your browser on this device only, never uploaded, and there is no leaderboard. Clear them any time.</p>
</div>"""


def play_box(d):
    total = deck_total(d)
    data = {"piles": d["piles"], "pileLabel": PILE_LABEL.get(d["kind"], "Question")}
    data_json = json.dumps(data).replace("</", "<\\/")
    if d["kind"] == "tod":
        first = "Choose Truth or Dare to draw your first card."
        buttons = ('<button type="button" class="btn" data-draw="truth">Truth</button>'
                   '<button type="button" class="btn" data-draw="dare">Dare</button>'
                   '<button type="button" class="btn ghost" data-draw="random">Random</button>')
        counter = f'Truth 0/{len(d["piles"]["truth"])} · Dare 0/{len(d["piles"]["dare"])}'
        kind0 = ""
    else:
        first = "Tap “Next card” to draw the first question."
        buttons = '<button type="button" class="btn" data-draw="main">Next card</button>'
        counter = f"Card 0 of {total}"
        kind0 = PILE_LABEL[d["kind"]]
    return f"""<section class="play-box" data-playbox>
  <div class="play-top">
    <span class="chip chip-big">{esc(d["ages"])}</span>
    <span class="counter" data-counter>{counter}</span>
  </div>
  <div class="stage-card" aria-live="polite">
    <span class="card-kind" data-card-kind>{kind0}</span>
    <p class="card-text" data-card>{first}</p>
  </div>
  <div class="progress" aria-hidden="true"><span data-progress></span></div>
  <div class="play-controls">
    {buttons}
    <button type="button" class="btn ghost" data-pass>Pass</button>
    <button type="button" class="btn ghost" data-shuffle>Shuffle</button>
    <button type="button" class="btn ghost" data-fullscreen>Fullscreen</button>
    <button type="button" class="btn ghost" data-copy-card>Copy card</button>
    <button type="button" class="btn ghost" data-share-card>Share card</button>
    <a class="btn ghost" href="/{d["slug"]}/print/">Print this deck</a>
  </div>
  <p class="small share-status" data-share-status role="status"></p>
  <p class="small">Keyboard: Space or → draws the next card. Everything runs on this page — no reloads, no account, nothing leaves your device.</p>
  {play_extras_html()}
</section>
<script type="application/json" id="deck-data">{data_json}</script>"""


def question_list(d):
    if d["kind"] == "tod":
        parts = []
        for pile, label in (("truth", "Truth questions"), ("dare", "Dares")):
            items = "".join(f"<li>{esc(q)}</li>" for q in d["piles"][pile])
            parts.append(f'<h3>{label} ({len(d["piles"][pile])})</h3><ol class="qlist">{items}</ol>')
        return "".join(parts)
    items = "".join(f"<li>{esc(q)}</li>" for q in d["piles"]["main"])
    return f'<ol class="qlist">{items}</ol>'


def deck_page(d):
    slug = d["slug"]
    path = f"/{slug}/"
    total = deck_total(d)
    steps = "".join(
        f'<div class="step"><strong>{esc(t)}</strong>{esc(x)}</div>' for t, x in HOW_TO[d["kind"]])
    rel = [o for o in DECKS if o["slug"] != slug]
    # Related = same game first, then same audience (a kids' deck should
    # also surface the other kids' deck, not only its own game family).
    def _rel_score(o):
        same_kind = 2 if o["kind"] == d["kind"] else 0
        overlap = len(set(AUDIENCE[o["slug"]].split()) & set(AUDIENCE[slug].split()))
        return -(same_kind + overlap)
    rel = sorted(rel, key=_rel_score)[:3]
    rel_cards = "".join(deck_card(o) for o in rel)
    body = f"""
<section class="hero">
  <p class="kicker">{esc(KIND_NAME[d["kind"]])}</p>
  <h1>{esc(d["title"])}</h1>
  <p class="lede">{esc(d["blurb"])}</p>
  <p class="chip-row">
    <span class="chip chip-big">{esc(d["ages"])}</span>
    <span class="chip chip-big">{total} cards</span>
    <span class="chip chip-big">{esc(d["players"])}</span>
    <span class="chip chip-big chip-clean">100% clean — checked {CHECKED}</span>
  </p>
</section>
{play_box(d)}
<div class="ad-slot" data-slot="deck-after-play"></div>
<section>
  <p class="eyebrow">How to play</p>
  <h2>How to play {esc(KIND_NAME[d["kind"]])}</h2>
  <div class="steps">{steps}</div>
  <p class="small">New to party question games? Read the <a href="/how-to-play-party-question-games/">full rules for all four games</a>, or <a href="/printable-party-question-cards/">print this deck as cut-out cards</a> instead of passing a phone around.</p>
</section>
<section>
  <p class="eyebrow">Full deck</p>
  <h2>All {total} {esc(d["title"].replace(" (Clean)", ""))} cards</h2>
  <p>All {total} cards, in the open — this is the same deck the game above draws from, so you can check every single card before you hand it to a child, a class or a team. That is the difference between this site and a random list.</p>
  {question_list(d)}
</section>
<section>
  <p class="eyebrow">Good to know</p>
  <h2>{esc(d["title"].replace(" (Clean)", ""))} — common questions</h2>
  {faq_html(d["faqs"])}
</section>
<section>
  <p class="eyebrow">Keep playing</p>
  <h2>More decks</h2>
  <div class="cards">{rel_cards}</div>
</section>
"""
    _t = f'{d["title"]} — Party Questions Hub'
    if len(_t) > 60:
        _t = f'{d["title"]} | Party Questions'
    if len(_t) > 60:
        _t = d["title"]
    return page(_t, d["desc"], path, body,
                faq_ld(d["faqs"]) + app_ld(d["name"], path, d["desc"]),
                '<script src="/assets/js/extras.js" defer></script><script src="/assets/js/deck.js" defer></script>',
                crumbs=[("Party Questions Hub", "/"), (d["title"].replace(" (Clean)", ""), path)])


def print_page(d):
    slug = d["slug"]
    path = f"/{slug}/print/"
    blocks = []
    if d["kind"] == "tod":
        for pile, label in (("truth", "TRUTH"), ("dare", "DARE")):
            cards = "".join(
                f'<div class="print-card"><span class="pc-kind">{label}</span><p>{esc(q)}</p></div>'
                for q in d["piles"][pile])
            blocks.append(f'<h2>{label.title()} cards ({len(d["piles"][pile])})</h2><div class="print-grid">{cards}</div>')
    else:
        label = {"wyr": "WOULD YOU RATHER", "ice": "ICEBREAKER", "nhie": "NEVER HAVE I EVER"}[d["kind"]]
        cards = "".join(
            f'<div class="print-card"><span class="pc-kind">{label}</span><p>{esc(q)}</p></div>'
            for q in d["piles"]["main"])
        blocks.append(f'<div class="print-grid">{cards}</div>')
    body = f"""
<section class="hero">
  <p class="kicker">Printable deck · {esc(d["ages"])} · {deck_total(d)} cards</p>
  <h1>{esc(PRINT_TITLE[slug])}</h1>
  <p class="lede">All {deck_total(d)} cards from the {esc(d["name"])} deck ({esc(d["ages"])}), laid out to print and cut out. Free for home, classroom and workplace use — print on plain paper or card, cut along the borders, and shuffle.</p>
  <p class="no-print"><button type="button" class="btn" onclick="window.print()">Print these cards</button>
  <a class="btn ghost" href="/{slug}/">Play online instead</a></p>
</section>
{''.join(blocks)}
<p class="small">Party Questions Hub — {esc(d["name"])} · {esc(d["ages"])} · 100% clean. Print a set for the classroom, the office party or the family game night.</p>
"""
    _pd = f"Print all {deck_total(d)} cards from the {d['name']} deck ({d['ages']}) as free cut-out question cards for home, classroom, parties and workplace use."
    assert 140 <= len(_pd) <= 160, (len(_pd), _pd)
    return page(PRINT_TITLE[slug], _pd, path, body,
                crumbs=[("Party Questions Hub", "/"),
                        (d["title"].replace(" (Clean)", ""), f"/{slug}/"),
                        ("Printable cards", path)])


# ------------------------------------------------------------ home / static
HOME_FAQS = [
    ("What is Party Questions Hub?",
     f"One site with {TOTAL_CARDS} party question cards in {N_DECKS} decks: Would You Rather, Truth or Dare, icebreakers and Never Have I Ever. Each deck is a tap-to-play card game on its page — not a list to scroll — and every deck is also printable."),
    ("Are the questions really clean?",
     "Yes, and it is the reason this site exists. Most question lists online mix adult, dating and drinking content into 'family' lists. Here, every card was written in-house for kids, families, friends or workplaces, every deck carries an age or work-safe label, and the whole bank passes a banned-content check before it is published. There are no adult decks on this site at all."),
    ("Do I need an account or an app?",
     "No. Every deck runs in the browser on its page — tap, draw, play. Nothing to install, nothing to sign up for, and the game sends nothing anywhere."),
    ("Can I print the decks?",
     "Yes. Every deck page has a Print button that opens a printable sheet of all its cards as cut-outs — free for home, classroom and workplace use. Teachers and team leaders: print a set and keep it in a drawer."),
    ("How many questions are there in total?",
     f"{TOTAL_CARDS} cards across {N_DECKS} decks, and every single one is listed openly on its deck page — you can read the whole deck before anyone plays it."),
    ("What is My Party Kit?",
     f"Your own mixed deck. On the My Party Kit page you tick any of the {N_DECKS} decks, set your player count, and save the mix — it is stored in your browser on your own device only, never uploaded, and you can play it or print it whenever you come back. You can mix our checked cards freely, and on the same page you can also write your own questions into a private custom deck — it stays on your device only, and every question you add must pass the same clean check as our own cards before it can be saved."),
    ("Is Party Questions Hub free?",
     "Yes, completely — playing and printing are free."),
]


def home_page():
    wyr = "".join(deck_card(d) for d in DECKS if d["kind"] == "wyr")
    tod = "".join(deck_card(d) for d in DECKS if d["kind"] == "tod")
    more = "".join(deck_card(d) for d in DECKS if d["kind"] in ("ice", "nhie"))
    quick = BY_SLUG["would-you-rather-kids"]
    fan_tod = BY_SLUG["truth-or-dare-family"]
    fan_ice = BY_SLUG["icebreaker-questions"]
    fan = f"""
  <div class="fan">
    <div class="fan-card fan-card-1">
      <span class="fan-kind">Truth or Dare · Family</span>
      <p class="fan-text">{esc(fan_tod["piles"]["dare"][0])}</p>
      <span class="fan-deck">{esc(fan_tod["name"])} · {esc(fan_tod["ages"])} · {deck_total(fan_tod)} cards</span>
    </div>
    <div class="fan-card fan-card-2">
      <span class="fan-kind">Would You Rather · Kids</span>
      <p class="fan-text">{esc(quick["piles"]["main"][0])}</p>
      <span class="fan-deck">{esc(quick["name"])} · {esc(quick["ages"])} · {deck_total(quick)} cards</span>
    </div>
    <div class="fan-card fan-card-3">
      <span class="fan-kind">Icebreaker Questions</span>
      <p class="fan-text">{esc(fan_ice["piles"]["main"][0])}</p>
      <span class="fan-deck">{esc(fan_ice["name"])} · {esc(fan_ice["ages"])} · {deck_total(fan_ice)} cards</span>
    </div>
  </div>"""
    items_ld = {"@context": "https://schema.org", "@type": "ItemList",
                "name": f"Clean party question decks — {TOTAL_CARDS} cards in {N_DECKS} decks",
                "numberOfItems": N_DECKS,
                "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": d["name"],
                                     "url": BASE + "/" + d["slug"] + "/"} for i, d in enumerate(DECKS)]}
    body = f"""
<section class="hero hero-home on-deep">
  <p class="eyebrow">Clean party question games</p>
  <h1>Clean party questions for <span>kids, families &amp; work.</span></h1>
  <p class="lede">{TOTAL_CARDS} cards in {N_DECKS} tap-to-play decks — Would You Rather, Truth or Dare, icebreakers and Never Have I Ever — written for kids, families, friends and workplaces. Every deck is age-labelled and checked clean before it is published.</p>
  <p class="hero-ctas"><a class="btn" href="#quick-play">Play now — one tap, no sign-up</a>
  <a class="btn ghost" href="/my-party-kit/">Build My Party Kit</a></p>
  <div class="proof">
    <div class="stat"><b>{TOTAL_CARDS}</b><span>question cards</span></div>
    <div class="stat"><b>{N_DECKS}</b><span>labelled decks</span></div>
    <div class="stat"><b>4</b><span>game types</span></div>
    <div class="stat"><b>100%</b><span>checked clean</span></div>
  </div>
  <p class="small">Free to play and to print, on any device. One honest note: every card in our decks is one we wrote and checked — that is what keeps the clean promise true. On the kit page you can also write your own questions into a private custom deck: your words stay on your device only, and each one must pass the same clean check as our cards before it can be saved.</p>
  {fan}
</section>
<section id="quick-play" class="band">
  <p class="eyebrow">Quick play</p>
  <h2>A game running in under 30 seconds.</h2>
  <p>No picking, no setup: this is the full Would You Rather — Kids deck ({deck_total(quick)} cards, Ages 6+), shuffled and ready right here. Tap Next card and you are playing.</p>
  {play_box(quick)}
  <p class="small">Want a different crowd? Every deck below plays exactly like this, on its own page.</p>
</section>
<section class="promise band band-tint bleed">
  <p class="eyebrow">Our promise</p>
  <h2>The clean promise</h2>
  <div class="steps">
    <div class="step"><strong>Written clean, on purpose</strong>Every card on this site was written in-house for a labelled audience — Ages 6+, Family, Ages 10+ or Work-safe.</div>
    <div class="step"><strong>Checked, not hoped</strong>The full card bank passes a banned-content check (alcohol, dating, romance, gambling, risky dares) before anything is published.</div>
    <div class="step"><strong>Read before you play</strong>Every deck page lists all of its cards in the open. Check the whole deck before a child, a class or a team sees a single card.</div>
    <div class="step"><strong>Pass always wins</strong>Every game has a Pass button, and the house rule is printed on every page: nobody has to play a card they are not comfortable with.</div>
  </div>
</section>
<section class="band" data-filter-section>
  <p class="eyebrow">Deck library</p>
  <h2>Find a deck for your crowd</h2>
  <div class="filter-bar" role="group" aria-label="Filter decks by audience">
    <button type="button" class="filter-chip is-active" data-filter="all" aria-pressed="true">All decks</button>
    <button type="button" class="filter-chip" data-filter="kids" aria-pressed="false">Kids</button>
    <button type="button" class="filter-chip" data-filter="family" aria-pressed="false">Family</button>
    <button type="button" class="filter-chip" data-filter="friends" aria-pressed="false">Friends</button>
    <button type="button" class="filter-chip" data-filter="work" aria-pressed="false">Work</button>
  </div>
  <p class="small" data-filter-status role="status">Showing all {N_DECKS} decks.</p>
  <h3 class="deck-group-title">Would You Rather decks</h3>
  <div class="cards">{wyr}</div>
</section>
<div class="ad-slot" data-slot="home-mid"></div>
<section class="band band-tint bleed" data-filter-section>
  <p class="eyebrow">Deck library</p>
  <h2>Truth or Dare decks — the clean kind</h2>
  <div class="cards">{tod}</div>
</section>
<section class="band" data-filter-section>
  <p class="eyebrow">Deck library</p>
  <h2>Icebreakers &amp; Never Have I Ever</h2>
  <div class="cards">{more}</div>
</section>
<section class="band band-tint bleed">
  <p class="eyebrow">My Party Kit</p>
  <h2>My Party Kit — your own mixed deck</h2>
  <div class="steps">
    <div class="step"><strong>1. Tick the decks</strong>Mix any of the {N_DECKS} decks — a few kids' decks for a birthday, work decks for a team session, or all {TOTAL_CARDS} cards at once.</div>
    <div class="step"><strong>2. Save your kit</strong>Your mixed deck and your game settings (players, deck choices) are saved in your browser, on this device only. Nothing is uploaded and there is no account.</div>
    <div class="step"><strong>3. Play it any time</strong>Your saved kits are waiting on the kit page next visit — draw, pass and shuffle like any deck here.</div>
    <div class="step"><strong>4. Or print your kit</strong>Print your mixed deck as cut-out cards, free for home, classroom and workplace use.</div>
  </div>
  <p><a class="btn" href="/my-party-kit/">Open My Party Kit</a></p>
</section>
<section class="band">
  <p class="eyebrow">Print or learn the rules</p>
  <h2>Printable cards &amp; how to play</h2>
  <div class="steps">
    <div class="step"><strong><a href="/printable-party-question-cards/">Printable party question cards</a></strong>Every one of the {N_DECKS} decks as a free cut-out sheet — all {TOTAL_CARDS} cards, with the age label on the sheet. Print a set for the classroom drawer, the office party or family game night.</div>
    <div class="step"><strong><a href="/how-to-play-party-question-games/">How to play party question games</a></strong>Simple rules for Would You Rather, Truth or Dare, icebreaker questions and Never Have I Ever — player counts, the pass rule, and which deck fits which crowd.</div>
  </div>
</section>
<section class="band">
  <p class="eyebrow">How it works</p>
  <h2>How it works</h2>
  <div class="steps">
    <div class="step"><strong>1. Pick a deck</strong>Choose by audience — kids, family, friends or work. The label on the deck is a promise about every card inside it.</div>
    <div class="step"><strong>2. Tap to draw</strong>The deck is already shuffled on the page. Tap the button, read the card aloud, play it. Space bar works too.</div>
    <div class="step"><strong>3. Pass freely</strong>Any player can pass any card, no questions asked. Shuffle any time to start the deck over.</div>
    <div class="step"><strong>4. Or print it</strong>Every deck has a free printable version — cut-out cards for classrooms, office parties and game nights.</div>
  </div>
</section>
<section class="band">
  <p class="eyebrow">Questions</p>
  <h2>Questions</h2>
  {faq_html(HOME_FAQS)}
</section>
<section class="band band-deep bleed closing on-deep">
  <p class="eyebrow">Party Questions Hub</p>
  <h2>Start a clean party game in one tap.</h2>
  <p>{TOTAL_CARDS} checked cards in {N_DECKS} decks are shuffled and waiting — no account, no download, and every card listed openly before anyone plays it.</p>
  <p class="hero-ctas"><a class="btn" href="#quick-play">Play now — one tap, no sign-up</a></p>
  <p class="small">Pass always wins: nobody has to play a card they are not comfortable with.</p>
</section>
"""
    return page("Clean Party Questions — Would You Rather & Truth or Dare",
                f"{TOTAL_CARDS} clean party cards in {N_DECKS} tap-to-play decks: Would You Rather, Truth or Dare, icebreakers and Never Have I Ever. Age-labelled and printable.",
                "/", body, faq_ld(HOME_FAQS) + app_ld("Party Questions Hub", "/") +
                '<script type="application/ld+json">' + json.dumps(items_ld) + '</script>',
                '<script src="/assets/js/extras.js" defer></script><script src="/assets/js/deck.js" defer></script>')


def kit_page():
    data = {"decks": [{"slug": d["slug"], "name": d["name"], "kind": d["kind"],
                       "ages": d["ages"], "piles": d["piles"]} for d in DECKS]}
    data_json = json.dumps(data).replace("</", "<\\/")
    body = f"""
<section class="hero no-print">
  <p class="kicker">My Party Kit · saved on this device only</p>
  <h1>Build your own <span>mixed deck</span></h1>
  <p class="lede">Tick any of the {N_DECKS} decks below and the kit builder mixes their cards into one shuffled deck — up to all {TOTAL_CARDS} cards at once. You can also write your own questions into a private custom deck (below) and mix those in too: your words stay on this device only, and every custom question has to pass the same clean check as our own cards before it can be saved. Save the kit together with your game settings (players, deck choices), then play it here or print it as cut-out cards. Free, no account, and nothing leaves your device: kits live in your browser's own storage, so clearing that storage deletes them.</p>
</section>
<section class="kit-screen">
  <p class="eyebrow">Step one</p>
  <h2>1. Build your kit</h2>
  <p>
    <label>Kit name<br><input type="text" class="kit-input" data-kit-name maxlength="60" placeholder="e.g. Saturday family kit"></label>
  </p>
  <p>
    <label>Players<br><input type="number" class="kit-input kit-num" data-kit-players min="1" max="50" value="4"></label>
  </p>
  <div class="kit-deck-list" data-kit-decks></div>
  <h3>Your custom decks</h3>
  <div class="kit-deck-list" data-custom-decks></div>
  <p class="kit-count" data-kit-count></p>
  <p><button type="button" class="btn" data-kit-build>Build &amp; save my kit</button></p>
  <p class="small" data-kit-status></p>
</section>
<section class="kit-screen">
  <p class="eyebrow">Your words</p>
  <h2>Write your own custom deck</h2>
  <p class="small">Your questions, your deck — saved on this device only, never uploaded, no account. Every question has to pass the same clean check as our own cards before it can be added, so a custom deck stays classroom- and family-safe. Once a deck is saved, tick it under “Your custom decks” in the kit builder above to mix it with the built-in decks.</p>
  <p>
    <label>Deck name<br><input type="text" class="kit-input" data-custom-name maxlength="60" placeholder="e.g. Our family questions"></label>
  </p>
  <p>
    <label>Your question<br><input type="text" class="kit-input" data-custom-question maxlength="240" placeholder="Type a clean question…"></label>
    <button type="button" class="btn" data-custom-add>Add question</button>
  </p>
  <div data-custom-pending></div>
  <p><button type="button" class="btn" data-custom-save>Save my custom deck</button></p>
  <p class="small" data-custom-status></p>
  <h3>Your saved custom decks</h3>
  <div data-custom-list></div>
</section>
<section class="kit-screen" data-kit-playwrap hidden>
  <p class="eyebrow">Step two</p>
  <h2>2. Play your kit</h2>
  <div class="play-box" data-kit-playbox>
    <div class="play-top">
      <span class="chip chip-big" data-kit-playtitle>Your kit</span>
      <span class="counter" data-kit-counter></span>
    </div>
    <div class="stage-card" aria-live="polite">
      <span class="card-kind" data-kit-kind></span>
      <p class="card-text" data-kit-card>Tap Next card to draw the first card from your kit.</p>
    </div>
    <div class="progress" aria-hidden="true"><span data-kit-progress></span></div>
    <div class="play-controls">
      <button type="button" class="btn" data-kit-draw>Next card</button>
      <button type="button" class="btn ghost" data-kit-pass>Pass</button>
      <button type="button" class="btn ghost" data-kit-shuffle>Shuffle</button>
      <button type="button" class="btn ghost" data-kit-copy>Copy card</button>
      <button type="button" class="btn ghost" data-kit-share>Share card</button>
      <button type="button" class="btn ghost" data-kit-print>Print this kit</button>
    </div>
    <p class="small share-status" data-kit-share-status role="status"></p>
    <p class="small">Every card still shows which deck it came from. Pass always wins: nobody has to play a card they are not comfortable with.</p>
  {play_extras_html()}
  </div>
</section>
<div class="ad-slot" data-slot="kit-after-play"></div>
<section class="kit-screen">
  <p class="eyebrow">On this device</p>
  <h2>Your saved kits</h2>
  <p class="small">Saved on this device only — they are stored in this browser, never uploaded, and no account is involved. A kit saved here will not appear on another phone or browser.</p>
  <div data-kit-list></div>
</section>
<section class="kit-screen">
  <p class="eyebrow">How it works</p>
  <h2>How My Party Kit works</h2>
  <div class="steps">
    <div class="step"><strong>Same checked cards</strong>A kit contains cards from the {N_DECKS} decks on this site — the same cards you can read in full on each deck page — plus any custom decks you wrote yourself above and ticked; your own questions pass the same clean check before they can be saved.</div>
    <div class="step"><strong>Settings remembered</strong>Your player count and deck choices are restored next visit, so rebuilding a favourite kit takes seconds.</div>
    <div class="step"><strong>Device-only, honestly</strong>There is no sync and no backup — that is the trade for zero accounts and zero uploads. Print a kit if you want a copy that outlives the browser.</div>
    <div class="step"><strong>Print your mix</strong>Play a kit, then tap Print this kit for a cut-out sheet of exactly the cards in it — free for home, classroom and workplace use.</div>
  </div>
</section>
<section class="kit-print">
  <h2 data-kit-print-title>My Party Kit — printable cards</h2>
  <div class="print-grid" data-kit-print-grid></div>
  <p class="small">Party Questions Hub — My Party Kit · 100% clean, checked {CHECKED}. Print a set for the classroom, the office party or the family game night.</p>
</section>
<script type="application/json" id="kit-data">{data_json}</script>"""
    return page("My Party Kit — Build a Mixed Deck | Party Questions",
                f"Build a mixed party-question deck from {TOTAL_CARDS} clean cards in {N_DECKS} decks, add your own checked questions, save on this device, play or print free.",
                "/my-party-kit/", body, app_ld("My Party Kit — Party Questions Hub", "/my-party-kit/"),
                '<script src="/assets/js/extras.js" defer></script><script src="/assets/js/kit.js" defer></script>')


PRINTABLE_FAQS = [
    ("Are the printable party question cards really free?",
     f"Yes. All {N_DECKS} decks — {TOTAL_CARDS} cards in total — print free from your browser for home, classroom and workplace use. There is no sign-up, no download to install and no watermark on the cards."),
    ("What paper should I print the cards on?",
     "Plain paper works fine. Card stock or a sheet of thicker paper lasts longer if the set will be shuffled every week, and laminating a classroom set makes it wipe-clean. Print in colour if you can; the cards still read clearly in black and white."),
    ("Can I print only some of the cards?",
     "Yes. Every deck page lists all of its cards in the open, so you can check the whole deck first. To print a smaller set, build a mixed deck on the My Party Kit page and print exactly the cards in your kit."),
    ("Which printable deck is right for my group?",
     "Match the label to the crowd: Ages 6+ decks for young children, Family decks for mixed ages together, Ages 10+ for older children and friends, and Work-safe decks for meetings and office parties. The label is printed on each sheet."),
]

HOWTO_FAQS = [
    ("How many players do you need for party question games?",
     "Two is enough for Would You Rather and icebreaker questions. Truth or Dare and Never Have I Ever work best with three or more, and every game here still works with a whole classroom or team taking turns."),
    ("What is the pass rule?",
     "Any player can pass any card, at any time, with no penalty and no explanation. It is the house rule on every deck on this site, and it is what keeps a clean game fun for shy players and mixed ages."),
    ("Which party question game is best for a family game night?",
     "Start with a Family Would You Rather deck — everyone answers every card, so nobody waits long for a turn. Move to Truth or Dare for Families when the group wants to perform a little, and finish with Never Have I Ever for the stories."),
    ("How do I run these games for a class or a work team?",
     "Use the Work-safe and classroom decks, put one phone or laptop where everyone can see it, and turn on TV mode on the deck page so the card fills the screen. One icebreaker card per person warms up a meeting in about five minutes."),
]


def printable_page():
    rows = "".join(
        f'<div class="step"><strong><a href="/{d["slug"]}/print/">{esc(PRINT_TITLE[d["slug"]])}</a></strong>'
        f'{deck_total(d)} cards · {esc(d["ages"])} · {esc(d["players"])}. {esc(d["blurb"])} '
        f'<a href="/{d["slug"]}/">Play online instead</a></div>'
        for d in DECKS)
    body = f"""
<section class="hero">
  <p class="kicker">Printable decks · free cut-out cards</p>
  <h1>Printable Party Question Cards</h1>
  <p class="lede">All {TOTAL_CARDS} clean cards from our {N_DECKS} decks, as free printable cut-out sheets — Would You Rather, Truth or Dare, icebreaker questions and Never Have I Ever. Every sheet carries its age or work-safe label, so the promise travels with the cards into the classroom, the office party or family game night.</p>
</section>
<section>
  <p class="eyebrow">All {N_DECKS} printable decks</p>
  <h2>Choose a printable deck</h2>
  <div class="steps">{rows}</div>
</section>
<section>
  <p class="eyebrow">Printing tips</p>
  <h2>How to print and cut the cards</h2>
  <div class="steps">
    <div class="step"><strong>1. Open a deck sheet</strong>Pick a deck above and tap “Print these cards”. The sheet prints only the cards — no menus, no adverts, nothing else on the page.</div>
    <div class="step"><strong>2. Pick your paper</strong>Plain paper is fine for one party. Card stock survives weekly shuffling, and a laminated set is wipe-clean for a classroom.</div>
    <div class="step"><strong>3. Cut along the borders</strong>Each card has its own border. Scissors work; a paper trimmer makes a full set in a couple of minutes.</div>
    <div class="step"><strong>4. Shuffle and play</strong>Shuffle the cut cards, draw one at a time, and keep the pass rule: nobody has to play a card they are not comfortable with.</div>
  </div>
  <p>Want a smaller or mixed set? <a href="/my-party-kit/">Build a kit</a> from any decks you like and print exactly those cards. New to the games themselves? Read <a href="/how-to-play-party-question-games/">how to play party question games</a> first.</p>
</section>
<section>
  <p class="eyebrow">Good to know</p>
  <h2>Printable party question cards — common questions</h2>
  {faq_html(PRINTABLE_FAQS)}
</section>
"""
    return page("Printable Party Question Cards — Free Cut-Out Decks",
                f"Print all {TOTAL_CARDS} clean party question cards as free cut-out decks: Would You Rather, Truth or Dare, icebreakers and Never Have I Ever, age-labelled.",
                "/printable-party-question-cards/", body, faq_ld(PRINTABLE_FAQS),
                crumbs=[("Party Questions Hub", "/"),
                        ("Printable Party Question Cards", "/printable-party-question-cards/")])


def howto_page():
    sections = ""
    for kind, heading, intro, slugs in (
        ("wyr", "How to play Would You Rather",
         "The easiest party question game to start: two choices, everyone picks one, and the reasons are the fun. Works for 2 or more players, needs no equipment, and a round takes under a minute.",
         ["would-you-rather-kids", "would-you-rather-family", "would-you-rather-funny",
          "would-you-rather-hard", "would-you-rather-work"]),
        ("tod", "How to play Truth or Dare",
         "On your turn you choose: answer a truth question honestly, or do a dare on the spot. Every dare on this site is a safe, silly action you can do in the room you are sitting in — and the pass rule always wins.",
         ["truth-or-dare-kids", "truth-or-dare-family", "truth-or-dare-friends", "truth-or-dare-work"]),
        ("ice", "How to play icebreaker questions",
         "One question per person, answered in under a minute. Icebreakers are the warm-up for a new class, a team meeting or a first session — they get every voice in the room heard early, kindly.",
         ["icebreaker-questions", "would-you-rather-work", "truth-or-dare-work"]),
        ("nhie", "How to play Never Have I Ever",
         "Everyone holds up ten fingers. A statement is read aloud; if you have done the thing, one finger goes down. The last player with fingers up wins the round — and the stories behind each finger are the real game.",
         ["never-have-i-ever-family", "would-you-rather-family", "truth-or-dare-family"]),
    ):
        steps = "".join(
            f'<div class="step"><strong>{esc(t)}</strong>{esc(x)}</div>' for t, x in HOW_TO[kind])
        links = " · ".join(
            f'<a href="/{s}/">{esc(BY_SLUG[s]["name"])} ({deck_total(BY_SLUG[s])} cards)</a>' for s in slugs)
        sections += f"""
<section>
  <p class="eyebrow">Rules</p>
  <h2>{esc(heading)}</h2>
  <p>{esc(intro)}</p>
  <div class="steps">{steps}</div>
  <p class="small">Play it here: {links}. Prefer paper? Every deck also prints as <a href="/printable-party-question-cards/">free cut-out cards</a>.</p>
</section>"""
    body = f"""
<section class="hero">
  <p class="kicker">Rules for 4 games · 2+ players · no equipment</p>
  <h1>How to Play Party Question Games</h1>
  <p class="lede">Simple rules for Would You Rather, Truth or Dare, icebreaker questions and Never Have I Ever — the four games behind our {TOTAL_CARDS} clean cards in {N_DECKS} age-labelled decks. Pick a game, draw a card, and keep the one house rule that matters: pass always wins.</p>
</section>
{sections}
<section>
  <p class="eyebrow">Choosing a deck</p>
  <h2>Which deck fits your crowd?</h2>
  <div class="steps">
    <div class="step"><strong>Young children (Ages 6+)</strong>Start with <a href="/would-you-rather-kids/">Would You Rather for Kids</a> or <a href="/truth-or-dare-kids/">Truth or Dare for Kids</a> — short cards, silly choices, gentle dares.</div>
    <div class="step"><strong>The whole family together</strong>Family decks are written for grandparents and grandkids at the same table: <a href="/would-you-rather-family/">Would You Rather for Families</a>, <a href="/truth-or-dare-family/">Truth or Dare for Families</a> and <a href="/never-have-i-ever-family/">Never Have I Ever — Family</a>.</div>
    <div class="step"><strong>Friends and older children (Ages 10+)</strong>Try the <a href="/would-you-rather-hard/">hard choices</a>, the <a href="/would-you-rather-funny/">funny deck</a> or <a href="/truth-or-dare-friends/">Truth or Dare for Friends</a>.</div>
    <div class="step"><strong>Classrooms and work teams</strong>Work-safe decks only: <a href="/icebreaker-questions/">icebreaker questions</a>, <a href="/would-you-rather-work/">Would You Rather for Work</a> and <a href="/truth-or-dare-work/">Truth or Dare for Work</a>. TV mode on each deck page puts the card on the big screen.</div>
  </div>
  <p>Mixing crowds? <a href="/my-party-kit/">My Party Kit</a> shuffles any decks together into one deck of your own, saved on your device.</p>
</section>
<section>
  <p class="eyebrow">Good to know</p>
  <h2>Party question games — common questions</h2>
  {faq_html(HOWTO_FAQS)}
</section>
"""
    return page("How to Play Party Question Games — Rules for 4 Games",
                "How to play Would You Rather, Truth or Dare, icebreaker questions and Never Have I Ever: simple rules, player counts, pass rule and tips for any group.",
                "/how-to-play-party-question-games/", body, faq_ld(HOWTO_FAQS),
                crumbs=[("Party Questions Hub", "/"),
                        ("How to Play Party Question Games", "/how-to-play-party-question-games/")])


def about_page():
    body = f"""
<section class="hero"><h1>About <span>Party Questions Hub</span></h1></section>
<section>
<p>Party Questions Hub exists because of a familiar moment: you search for party questions, open a
“family” list, and three questions in there is one you would never read aloud in front of your kids,
your class or your boss. The big question sites are built for clicks, and adult content is what
clicks — so it leaks into everything.</p>
<h2>What we do differently</h2>
<ul class="notes">
<li><strong>Every card is written here.</strong> All {TOTAL_CARDS} cards across {N_DECKS} decks were written for this site, for a named audience: Ages 6+, Family (all ages), Ages 10+, or Work-safe.</li>
<li><strong>Every deck is labelled.</strong> The label is on the deck card, on the play screen and on the printable sheet — so the promise travels with the cards.</li>
<li><strong>The bank is machine-checked.</strong> Before publication, the whole card bank is scanned for a banned list — alcohol and drinking-game terms, dating and romance, gambling, weapons, and the vocabulary of risky or embarrassing dares. The scan must return zero hits. (Last checked {CHECKED}: zero.)</li>
<li><strong>Dares are a genre of their own here.</strong> A dare on this site is a safe, silly action you can do in the room you are sitting in — impressions, dances, drawings, kind acts. Never anything risky, painful, humiliating or about contacting anyone.</li>
<li><strong>Everything is in the open.</strong> Each deck page lists every card it contains. No surprises mid-game, ever.</li>
<li><strong>Pass always wins.</strong> Every game has a Pass button and the rule is printed on the page: nobody has to play a card they are not comfortable with.</li>
</ul>
<h2>What this site will never publish</h2>
<p>Adult or “spicy” decks, couples and dating decks, drinking games, dares that involve leaving the
room, contacting strangers, eating anything unusual, or doing anything risky or embarrassing. If a
deck cannot be read aloud in a classroom, it does not belong here.</p>
<h2>Printing</h2>
<p>Every deck has a free printable version, offered for home, classroom and workplace use. Print a
set, cut the cards out, keep them in a drawer for the next party, lesson or team session.</p>
<p class="small">Card bank checked {CHECKED}.</p>
</section>"""
    return page("About Party Questions Hub — The Clean Promise",
                "Why Party Questions Hub exists: clean party decks for kids, families, friends and work, age-labelled, machine-checked, fully listed and printable free.",
                "/about/", body)


def privacy_page():
    body = """
<section class="hero"><h1>Privacy</h1></section>
<section>
<p>Every game on Party Questions Hub runs entirely in your browser. The decks live in the page,
the shuffle happens on your device, and no answer, score or card history is sent to a server,
logged, or shared. There is no account and we ask for no personal details. If you build a kit on
the My Party Kit page, that kit, your game settings (players, deck choices), any custom decks you
write there, and any session scores you keep are stored in your
browser's own storage on your device so they are there next time — they are never sent to us or
anyone else, they do not appear on your other devices, and clearing your browser storage deletes
them. This site may show ads served by Adsterra in labelled slots; if ads are enabled, ad partners may use cookies to show and measure them.</p>
</section>"""
    return page("Privacy — Party Questions Hub",
                "Party Questions Hub games run in your browser: kits, custom decks and scores stay on your device, nothing is uploaded, and there is no account to create.",
                "/privacy/", body)


def not_found():
    return head("Page not found — Party Questions Hub", "That page is not here.", "/404.html", noindex=True) + """
<section class="hero"><h1>404 — <span>that card is not in the deck</span></h1>
<p class="lede">The page does not exist, but the decks do:</p>
<p><a class="btn" href="/">See all decks</a></p></section>""" + foot()


PAGES = {}
PAGES["index.html"] = home_page()
PAGES["my-party-kit/index.html"] = kit_page()
for _d in DECKS:
    PAGES[f'{_d["slug"]}/index.html'] = deck_page(_d)
    PAGES[f'{_d["slug"]}/print/index.html'] = print_page(_d)
PAGES["printable-party-question-cards/index.html"] = printable_page()
PAGES["how-to-play-party-question-games/index.html"] = howto_page()
PAGES["about/index.html"] = about_page()
PAGES["privacy/index.html"] = privacy_page()
PAGES["404.html"] = not_found()


def build():
    import re
    _titles = {}
    for _rel, _h in PAGES.items():
        _m = re.search(r"<title>(.*?)</title>", _h)
        _titles[_rel] = _m.group(1) if _m else _rel
    _order = [_r for _r in PAGES if _r not in ("index.html", "404.html")]
    for rel, html in PAGES.items():
        if rel not in ("index.html", "404.html") and "/print/" not in rel and "Related pages" not in html and "More decks" not in html:
            _idx = _order.index(rel)
            _picks = [r for r in (_order[(_idx + _k) % len(_order)] for _k in range(1, len(_order))) if "/print/" not in r][:5]
            _links = "".join(
                f'<li><a href="/{_pp.replace("index.html", "")}">{_titles[_pp].split(" — ")[0].split(" | ")[0]}</a></li>'
                for _pp in _picks)
            _block = f'<section class="no-print related-pages"><h2>Related pages</h2><ul class="notes">{_links}</ul></section>\n'
            html = html.replace('<div class="ad-slot" data-slot="page-bottom"></div>',
                                _block + '<div class="ad-slot" data-slot="page-bottom"></div>', 1)
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
    # SEO guard: every indexable page keeps a query-led title <=60 chars and
    # a meta description of 140-160 chars (11 Dec SEO pass).
    for _rel, _h in PAGES.items():
        if _rel == "404.html":
            continue
        _t = re.search(r"<title>(.*?)</title>", _h).group(1)
        _d = re.search(r'name="description" content="([^"]*)"', _h).group(1)
        assert len(_t) <= 60, (_rel, len(_t), _t)
        assert 140 <= len(_d) <= 160, (_rel, len(_d), _d)
    urls = [BASE + ("/" if rel == "index.html" else "/" + rel.replace("index.html", "")) for rel in PAGES if rel != "404.html"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{u}</loc><lastmod>2026-12-11</lastmod></url>" for u in sorted(urls)]
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    with open(os.path.join(ROOT, INDEXNOW_KEY + ".txt"), "w", encoding="utf-8") as f:
        f.write(INDEXNOW_KEY + "\n")
    manifest = {"name": "Party Questions Hub", "short_name": "Party Questions", "start_url": "/",
                "display": "standalone", "background_color": "#ffffff", "theme_color": "#E91E63",
                "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
                          {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}]}
    with open(os.path.join(ROOT, "site.webmanifest"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1)
    print(f"Party Questions Hub built: {len(PAGES)} pages (incl. 404), {N_DECKS} decks, {TOTAL_CARDS} cards")


if __name__ == "__main__":
    build()
