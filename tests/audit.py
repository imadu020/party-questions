#!/usr/bin/env python3
"""Party Questions Hub — cleanliness + count audit.
Run: python3 tests/audit.py

The brand promise is that every card is clean: kids / family / friends /
work only. This audit greps the ENTIRE question corpus (all piles of all
decks) for a banned-words list — alcohol, dating/romance, gambling,
weapons, risky or embarrassing-dare vocabulary — using word boundaries,
and asserts the deck counts. It must report ZERO hits.
"""
import re, sys, os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from data_decks import DECKS, deck_total, TOTAL_CARDS

BANNED = [
    # alcohol / drinking
    "beer", "wine", "alcohol", "vodka", "whiskey", "whisky", "champagne",
    "cocktail", "tequila", "drunk", "bar", "pub", "shots",
    # dating / romance / adult
    "kiss", "kissing", "dating", "date", "boyfriend", "girlfriend",
    "crush", "romance", "romantic", "marry", "married", "wedding",
    "sexy", "flirt", "strip", "naked", "underwear", "love", "spin the bottle",
    # gambling
    "casino", "gamble", "gambling", "bet", "bets", "lottery",
    # smoking / drugs
    "smoke", "smoking", "cigarette", "vape", "drug", "drugs",
    # violence / weapons
    "gun", "knife", "blood", "kill", "murder", "fight", "punch",
    # confession-style / unkind content kept out of family decks
    "steal", "stolen", "cheat", "cheated", "lie", "lied", "lying",
    "hate", "stupid", "dumb", "idiot", "butt",
    # risky-dare vocabulary
    "jump off", "embarrass", "embarrassing", "embarrassed", "hot",
    "club",
    # halal screen additions (11 Dec): fortune-telling + alcohol slang + pork
    "astrology", "horoscope", "zodiac", "psychic", "tarot", "fortune telling",
    "booze", "liquor", "brewery", "pork", "bacon",
]

MIN_PER_DECK = 50


def main():
    corpus = []
    for d in DECKS:
        for pile, cards in d["piles"].items():
            for c in cards:
                corpus.append((d["slug"], pile, c))
    hits = []
    for w in BANNED:
        pat = re.compile(r"\b" + re.escape(w) + r"\b", re.I)
        for slug, pile, c in corpus:
            if pat.search(c):
                hits.append((w, slug, pile, c))
    print(f"decks: {len(DECKS)}  cards scanned: {len(corpus)}")
    for d in DECKS:
        print(f"  {d['slug']:<28} {deck_total(d):>4} cards")
    print(f"total cards: {TOTAL_CARDS}")
    problems = 0
    if hits:
        problems += len(hits)
        print(f"\nBANNED-WORD HITS: {len(hits)}")
        for h in hits:
            print("  ", h)
    else:
        print("banned-word hits: 0")
    for d in DECKS:
        if deck_total(d) < MIN_PER_DECK:
            problems += 1
            print(f"DECK TOO SMALL: {d['slug']} has {deck_total(d)} (< {MIN_PER_DECK})")
    if TOTAL_CARDS < 600:
        problems += 1
        print(f"TOTAL TOO SMALL: {TOTAL_CARDS} (< 600)")
    seen = {}
    for slug, pile, c in corpus:
        key = re.sub(r"[^a-z0-9 ]", "", c.lower()).strip()
        if key in seen:
            problems += 1
            print(f"DUPLICATE CARD: {c!r} in {seen[key]} and {slug}/{pile}")
        seen[key] = f"{slug}/{pile}"
    print(f"unique cards: {len(seen)} of {len(corpus)}")
    print("AUDIT:", "FAILED" if problems else "PASSED — corpus is clean")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
