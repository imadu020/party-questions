/* Party Questions Hub — My Party Kit tests. Run: node tests/kit.test.mjs */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { buildKit, createKitStore, normalizeSettings } = require("../assets/js/kit.js");
const { mulberry32 } = require("../assets/js/deck.js");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  ok  " + name); }
  else { fail++; console.log("FAIL  " + name); }
}

const DECKS = [
  { slug: "wyr-a", name: "Would You Rather — A", kind: "wyr", ages: "Ages 6+",
    piles: { main: ["A1?", "A2?", "A3?"] } },
  { slug: "tod-b", name: "Truth or Dare — B", kind: "tod", ages: "Family — all ages",
    piles: { truth: ["T1?", "T2?"], dare: ["D1!"] } },
  { slug: "nhie-c", name: "Never Have I Ever — C", kind: "nhie", ages: "Family — all ages",
    piles: { main: ["N1", "N2"] } },
];

/* 1. buildKit: single deck, exact contents */
{
  const kit = buildKit(DECKS, ["wyr-a"], mulberry32(1));
  check("single-deck kit has all 3 cards", kit.length === 3);
  check("single-deck kit texts match the deck", ["A1?", "A2?", "A3?"].every((t) => kit.some((c) => c.text === t)));
  check("wyr cards labelled Question with deck name",
    kit.every((c) => c.label === "Question" && c.deckName === "Would You Rather — A" && c.deck === "wyr-a"));
}

/* 2. buildKit: mixing decks keeps every card exactly once, piles labelled */
{
  const kit = buildKit(DECKS, ["wyr-a", "tod-b", "nhie-c"], mulberry32(2));
  check("mixed kit has 3+3+2 = 8 cards", kit.length === 8);
  check("mixed kit cards are unique", new Set(kit.map((c) => c.text)).size === 8);
  const truth = kit.filter((c) => c.pile === "truth");
  const dare = kit.filter((c) => c.pile === "dare");
  check("truth cards labelled Truth", truth.length === 2 && truth.every((c) => c.label === "Truth"));
  check("dare cards labelled Dare", dare.length === 1 && dare.every((c) => c.label === "Dare"));
  check("nhie cards labelled Statement", kit.filter((c) => c.deck === "nhie-c").every((c) => c.label === "Statement"));
}

/* 3. buildKit: edge cases */
{
  check("empty selection gives an empty kit", buildKit(DECKS, [], mulberry32(3)).length === 0);
  check("unknown slug is ignored", buildKit(DECKS, ["nope"], mulberry32(3)).length === 0);
  check("unknown slug among real ones is ignored", buildKit(DECKS, ["nope", "nhie-c"], mulberry32(3)).length === 2);
}

/* 4. normalizeSettings */
{
  check("defaults: players 4, no decks", (() => { const s = normalizeSettings(null); return s.players === 4 && s.deckSlugs.length === 0; })());
  check("players clamped low", normalizeSettings({ players: 0 }).players === 1);
  check("players clamped high", normalizeSettings({ players: 999 }).players === 50);
  check("non-string deck slugs filtered out", normalizeSettings({ deckSlugs: ["a", 5, null, "b"] }).deckSlugs.join(",") === "a,b");
}

/* 5. store: kits round-trip on a storage shim */
function shim() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}
{
  const store = createKitStore(shim());
  check("no kits at first", store.listKits().length === 0);
  const kit = { id: "kit-1", name: "Test Kit", players: 4, deckSlugs: ["wyr-a"], cards: buildKit(DECKS, ["wyr-a"], mulberry32(4)) };
  store.saveKit(kit);
  check("saved kit is listed", store.listKits().length === 1);
  check("getKit returns the saved kit", store.getKit("kit-1") && store.getKit("kit-1").name === "Test Kit");
  check("getKit misses return null", store.getKit("nope") === null);
  store.saveKit({ id: "kit-2", name: "Second", players: 2, deckSlugs: [], cards: [] });
  check("second kit listed too, newest first", store.listKits().length === 2 && store.listKits()[0].id === "kit-2");
  store.deleteKit("kit-1");
  check("delete removes only that kit", store.listKits().length === 1 && store.listKits()[0].id === "kit-2");
}

/* 6. store: settings round-trip + corrupt data safety */
{
  const s = shim();
  const store = createKitStore(s);
  check("no settings at first", store.loadSettings() === null);
  store.saveSettings({ players: 6, deckSlugs: ["wyr-a", "tod-b"] });
  const back = store.loadSettings();
  check("settings round-trip", back.players === 6 && back.deckSlugs.join(",") === "wyr-a,tod-b");
  s.setItem("pqh.kits.v1", "{not json");
  check("corrupt kits data falls back to empty list", store.listKits().length === 0);
  s.setItem("pqh.kits.v1", JSON.stringify({ nope: true }));
  check("non-array kits data falls back to empty list", store.listKits().length === 0);
  s.setItem("pqh.settings.v1", "42");
  check("non-object settings fall back to defaults", store.loadSettings().players === 4);
}

/* 7. dedupe: same slug twice / identical card text (11 Dec) */
{
  const twice = buildKit(DECKS, ["wyr-a", "wyr-a"], mulberry32(3));
  check("same deck selected twice does not double cards", twice.length === 3);
  const dupDecks = [
    { slug: "x", name: "X", kind: "wyr", ages: "Family", piles: { main: ["Same card?", "Only X?"] } },
    { slug: "y", name: "Y", kind: "wyr", ages: "Family", piles: { main: ["same card", "Only Y?"] } },
  ];
  const kit = buildKit(dupDecks, ["x", "y"], mulberry32(3));
  check("identical card text appears once in a kit", kit.length === 3);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
