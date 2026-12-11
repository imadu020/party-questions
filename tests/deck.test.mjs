/* Party Questions Hub — deck engine tests. Run: node tests/deck.test.mjs */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { createGame, shuffledIndices, mulberry32 } = require("../assets/js/deck.js");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("  ok  " + name); }
  else { fail++; console.log("FAIL  " + name); }
}

/* 1. shuffle is a true permutation */
{
  const idx = shuffledIndices(50, mulberry32(42));
  const sorted = [...idx].sort((a, b) => a - b);
  check("shuffle is a permutation of 0..49", sorted.every((v, i) => v === i));
  check("shuffle actually shuffles (seeded)", idx.some((v, i) => v !== i));
}

/* 2. single-pile draw + counter */
{
  const cards = Array.from({ length: 10 }, (_, i) => "Q" + i);
  const g = createGame({ main: cards }, mulberry32(7));
  check("total is 10", g.total("main") === 10);
  check("seen starts at 0", g.seen("main") === 0);
  const c1 = g.draw("main");
  check("draw returns a card from the pile", cards.includes(c1));
  check("seen is 1 after one draw", g.seen("main") === 1);
  check("remaining is 9", g.remaining("main") === 9);
  check("current matches the drawn card", g.current("main") === c1);
  check("not finished after 1 draw", g.finished("main") === false);
}

/* 3. drawing the whole deck: every card exactly once, then null */
{
  const cards = Array.from({ length: 25 }, (_, i) => "C" + i);
  const g = createGame({ main: cards }, mulberry32(99));
  const drawn = [];
  let c;
  while ((c = g.draw("main")) !== null) drawn.push(c);
  check("drew all 25 cards", drawn.length === 25);
  check("all drawn cards unique", new Set(drawn).size === 25);
  check("drawn set equals the pile", cards.every((x) => drawn.includes(x)));
  check("finished() is true at the end", g.finished("main") === true);
  check("extra draw returns null", g.draw("main") === null);
  check("seen stays at 25 after extra draw", g.seen("main") === 25);
}

/* 4. pass: only after a draw, advances and counts */
{
  const cards = Array.from({ length: 5 }, (_, i) => "P" + i);
  const g = createGame({ main: cards }, mulberry32(3));
  check("pass before any draw returns null", g.pass("main") === null);
  check("pass before any draw does not count", g.passes("main") === 0);
  g.draw("main");
  const next = g.pass("main");
  check("pass returns the next card", next !== null && cards.includes(next));
  check("pass counted once", g.passes("main") === 1);
  check("seen advanced to 2 after draw+pass", g.seen("main") === 2);
}

/* 5. reshuffle resets and the deck is fully drawable again */
{
  const cards = Array.from({ length: 8 }, (_, i) => "R" + i);
  const g = createGame({ main: cards }, mulberry32(11));
  g.draw("main"); g.draw("main"); g.draw("main");
  g.reshuffle("main");
  check("seen reset to 0", g.seen("main") === 0);
  check("current cleared", g.current("main") === null);
  check("passes reset", g.passes("main") === 0);
  let n = 0; while (g.draw("main") !== null) n++;
  check("full deck drawable after reshuffle", n === 8);
}

/* 6. truth/dare piles are independent */
{
  const g = createGame(
    { truth: ["T1", "T2", "T3"], dare: ["D1", "D2"] },
    mulberry32(5)
  );
  check("pile names are truth+dare", g.pileNames().sort().join(",") === "dare,truth");
  const t = g.draw("truth");
  check("truth draw comes from truth pile", ["T1", "T2", "T3"].includes(t));
  check("dare pile untouched", g.seen("dare") === 0 && g.remaining("dare") === 2);
  const d = g.draw("dare");
  check("dare draw comes from dare pile", ["D1", "D2"].includes(d));
  check("truth progress kept", g.seen("truth") === 1);
  g.reshuffleAll();
  check("reshuffleAll resets both piles", g.seen("truth") === 0 && g.seen("dare") === 0);
}

/* 7. unknown pile throws */
{
  const g = createGame({ main: ["x"] }, mulberry32(1));
  let threw = false;
  try { g.draw("nope"); } catch (e) { threw = true; }
  check("unknown pile throws", threw);
}

/* 8. reshuffle never repeats the card just played first (11 Dec) */
{
  let repeats = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const g = createGame({ main: ["A", "B", "C", "D", "E"] }, mulberry32(seed));
    let last = null, c;
    while ((c = g.draw("main")) !== null) last = c;
    g.reshuffle("main");
    if (g.draw("main") === last) repeats++;
  }
  check("reshuffle first card never repeats last played (300 seeds)", repeats === 0);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
