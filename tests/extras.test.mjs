/* Party Questions Hub — Wave D extras tests. Run: node tests/extras.test.mjs
   Covers: custom deck CRUD + blocked-word refusal on a seeded bad word,
   custom + built-in mix drawing from both sources, TV auto-advance
   timing (fake scheduler), and score tally maths. */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const X = require("../assets/js/extras.js");
const { buildKit } = require("../assets/js/kit.js");
const { mulberry32 } = require("../assets/js/deck.js");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  ok  " + name); }
  else { fail++; console.log("FAIL  " + name); }
}
function shim() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

/* 1. cleanliness check: clean passes, seeded blocked words refused */
{
  check("clean question passes", X.checkClean("Would you rather fly a kite or ride a bike?").ok === true);
  check("seeded blocked word is found", X.findBlockedWord("Would you rather drink a beer or a juice?") === "beer");
  const r = X.checkClean("Spin the bottle, truth or dare style");
  check("blocked phrase is refused", r.ok === false && r.word === "spin the bottle");
  check("refusal carries a plain message", typeof r.message === "string" && r.message.length > 20);
  check("matching is word-boundary (no false hit inside a longer word)", X.findBlockedWord("Would you rather update a poster or draw one?") === null);
  check("matching is case-insensitive", X.findBlockedWord("A CASINO trip or a picnic?") === "casino");
  check("non-string input is safe", X.findBlockedWord(null) === null && X.findBlockedWord(42) === null);
}

/* 2. custom deck CRUD */
{
  const store = X.createCustomStore(shim());
  check("no custom decks at first", store.listDecks().length === 0);
  const made = store.createDeck("Classroom Warm-Ups", ["What is your favourite colour?", "Name a fruit you like."]);
  check("createDeck succeeds for clean questions", made.ok === true && !!made.deck.id);
  check("created deck is listed", store.listDecks().length === 1);
  check("getDeck returns it with its questions",
    store.getDeck(made.deck.id).questions.length === 2);
  check("getDeck miss returns null", store.getDeck("nope") === null);

  const added = store.addQuestion(made.deck.id, "What animal would you keep as a pet?");
  check("addQuestion appends", added.ok === true && added.deck.questions.length === 3);
  const removed = store.removeQuestion(made.deck.id, 0);
  check("removeQuestion removes exactly that one",
    removed.ok === true && removed.deck.questions.length === 2 &&
    !removed.deck.questions.includes("What is your favourite colour?"));
  const renamed = store.updateDeck(made.deck.id, "Morning Warm-Ups", removed.deck.questions);
  check("updateDeck renames and keeps questions",
    renamed.ok === true && renamed.deck.name === "Morning Warm-Ups" && renamed.deck.questions.length === 2);
  check("updateDeck on a missing deck fails cleanly", store.updateDeck("nope", "X", ["Q?"]).ok === false);
  check("empty question list is refused", store.createDeck("Empty", []).ok === false);
  check("blank question is refused", store.createDeck("Blank", ["   "]).ok === false);
  check("blank name is refused", store.createDeck("  ", ["A fine question?"]).ok === false);
  store.deleteDeck(made.deck.id);
  check("deleteDeck removes it", store.listDecks().length === 0);
}

/* 3. blocked-word refusal inside the store: nothing dirty is ever saved */
{
  const store = X.createCustomStore(shim());
  const bad = store.createDeck("Party Mix", ["Would you rather visit a casino or a museum?"]);
  check("createDeck refuses a question with a seeded blocked word", bad.ok === false && bad.word === "casino");
  check("refused deck was not saved", store.listDecks().length === 0);
  const good = store.createDeck("Party Mix", ["Would you rather visit a museum or a library?"]);
  check("clean version of the deck saves", good.ok === true);
  const badAdd = store.addQuestion(good.deck.id, "Truth: have you ever had a crush on a teacher?");
  check("addQuestion refuses a blocked word too", badAdd.ok === false && badAdd.word === "crush");
  check("deck unchanged after refused add", store.getDeck(good.deck.id).questions.length === 1);
  const badName = store.createDeck("Wine Night", ["A perfectly clean question?"]);
  check("deck names are checked too", badName.ok === false && badName.word === "wine");
}

/* 4. corrupt storage falls back safely */
{
  const s = shim();
  const store = X.createCustomStore(s);
  s.setItem("pqh.custom-decks.v1", "{broken");
  check("corrupt custom-deck data falls back to empty", store.listDecks().length === 0);
  s.setItem("pqh.custom-decks.v1", JSON.stringify({ nope: 1 }));
  check("non-array custom-deck data falls back to empty", store.listDecks().length === 0);
}

/* 5. custom + built-in mix draws from BOTH sources */
{
  const builtIn = [
    { slug: "wyr-a", name: "Would You Rather — A", kind: "wyr", ages: "Ages 6+",
      piles: { main: ["A1?", "A2?", "A3?"] } },
    { slug: "tod-b", name: "Truth or Dare — B", kind: "tod", ages: "Family — all ages",
      piles: { truth: ["T1?"], dare: ["D1!"] } },
  ];
  const store = X.createCustomStore(shim());
  const made = store.createDeck("My Own", ["Mine one?", "Mine two?"]);
  const customDeck = X.customToDeck(made.deck);
  check("customToDeck shape fits the kit engine",
    customDeck.slug === "custom:" + made.deck.id && customDeck.piles.main.length === 2);
  const all = builtIn.concat([customDeck]);
  const kit = buildKit(all, ["wyr-a", "tod-b", customDeck.slug], mulberry32(9));
  check("mixed kit total is 3+2+2 = 7", kit.length === 7);
  check("mixed kit contains every built-in card",
    ["A1?", "A2?", "A3?", "T1?", "D1!"].every((t) => kit.some((c) => c.text === t)));
  check("mixed kit contains every custom card",
    ["Mine one?", "Mine two?"].every((t) => kit.some((c) => c.text === t)));
  check("custom cards are labelled with the custom deck name",
    kit.filter((c) => c.deck === customDeck.slug).every((c) => c.deckName === "My Own (your deck)" && c.label === "Question"));
  check("no card is duplicated in the mix", new Set(kit.map((c) => c.text)).size === 7);
}

/* 6. TV auto-advance timing (fake scheduler) */
{
  check("clamp: 0 / blank / Off means no auto-advance",
    X.clampTvSeconds(0) === 0 && X.clampTvSeconds("") === 0 && X.clampTvSeconds("off") === 0);
  check("clamp: below minimum rises to 3s", X.clampTvSeconds(1) === 3);
  check("clamp: above maximum falls to 120s", X.clampTvSeconds(999) === 120);
  check("clamp: a normal value passes through", X.clampTvSeconds(15) === 15);

  let captured = null, cleared = 0;
  const fakeScheduler = {
    set: (fn, ms) => { captured = { fn, ms }; return 77; },
    clear: (id) => { if (id === 77) cleared++; },
  };
  let advances = 0;
  const timer = X.createTvTimer(() => { advances++; }, fakeScheduler);
  check("timer is not running before start", timer.isRunning() === false);
  timer.setSeconds(10);
  check("setSeconds alone does not start the timer", timer.isRunning() === false);
  timer.start();
  check("start registers a 10000 ms interval", timer.isRunning() === true && captured && captured.ms === 10000);
  captured.fn(); captured.fn(); captured.fn();
  check("each interval tick advances exactly once", advances === 3);
  timer.setSeconds(30);
  check("changing seconds re-registers at 30000 ms", captured.ms === 30000);
  captured.fn();
  check("ticks keep advancing after the change", advances === 4);
  timer.stop();
  check("stop clears the interval and halts the timer", cleared >= 1 && timer.isRunning() === false);
  timer.setSeconds(0);
  timer.start();
  check("with seconds at 0, start runs nothing", timer.isRunning() === false);
}

/* 7. score tally maths */
{
  const k = X.createScoreKeeper(["Ana", "Bilal", "Chen"]);
  check("players start at zero", k.players().every((p) => p.score === 0) && k.totalPoints() === 0);
  k.tap(0, 1); k.tap(0, 1); k.tap(0, 1);
  k.tap(1, 1); k.tap(1, 1);
  k.tap(2, 1);
  check("taps add up per player",
    k.players()[0].score === 3 && k.players()[1].score === 2 && k.players()[2].score === 1);
  check("total points is the sum", k.totalPoints() === 6);
  const tally = k.tally();
  check("tally is sorted highest first",
    tally[0].name === "Ana" && tally[0].score === 3 && tally[2].name === "Chen" && tally[2].score === 1);
  check("leader is the top of the tally", k.leader().name === "Ana");
  k.tap(2, -1); k.tap(2, -1); k.tap(2, -1);
  check("scores never go below zero", k.players()[2].score === 0);
  check("tap on a missing player returns null", k.tap(9, 1) === null);
  k.tap(1, 2);
  const tally2 = k.tally();
  check("tally re-sorts after new taps (tie keeps join order)",
    tally2[0].name === "Bilal" && tally2[0].score === 4 && tally2[1].name === "Ana");
  check("tally does not mutate join order",
    k.players().map((p) => p.name).join(",") === "Ana,Bilal,Chen");
  check("addPlayer appends at zero", k.addPlayer("Dana") === true && k.players()[3].score === 0);
  check("addPlayer refuses a blank name", k.addPlayer("   ") === false && k.players().length === 4);
  check("removePlayer removes exactly that player",
    k.removePlayer(3) === true && k.players().length === 3);
}

/* 8. score session persists on-device and reloads */
{
  const s = shim();
  const storeA = X.createScoreStore(s, "test-score-key");
  const k = X.createScoreKeeper(["Ana", "Bilal"]);
  k.tap(0, 5); k.tap(1, 2);
  check("session save succeeds", storeA.save(k) === true);
  const back = X.createScoreStore(s, "test-score-key").load();
  check("session reloads with the same scores",
    back !== null && back.players()[0].score === 5 && back.players()[1].score === 2);
  check("reloaded session tally matches", back.tally()[0].name === "Ana" && back.totalPoints() === 7);
  s.setItem("test-score-key", "{broken");
  check("corrupt session data loads as null", X.createScoreStore(s, "test-score-key").load() === null);
  check("clear removes the session", (() => { const st = X.createScoreStore(s, "k2"); st.save(X.createScoreKeeper(["Zed"])); st.clear(); return st.load() === null; })());
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
