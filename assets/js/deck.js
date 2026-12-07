/* Party Questions Hub — deck engine.
   The pure core (createGame) is shared by the deck pages and the Node
   tests in tests/deck.test.mjs. All state lives in the page: no reloads,
   no server, nothing is sent anywhere. */
(function (root) {
  "use strict";

  /* Deterministic RNG (mulberry32) — used by the tests; pages use Math.random. */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Fisher–Yates shuffle of [0..n-1]. */
  function shuffledIndices(n, rng) {
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var tmp = idx[j]; idx[j] = idx[k]; idx[k] = tmp;
    }
    return idx;
  }

  /* A game over one or more named piles of cards.
     piles: { main: [...] } or { truth: [...], dare: [...] } */
  function createGame(piles, rng) {
    rng = rng || Math.random;
    var state = {};
    function pileState(name) {
      if (!piles[name]) throw new Error("unknown pile: " + name);
      if (!state[name]) {
        state[name] = { order: shuffledIndices(piles[name].length, rng), pos: 0, passes: 0, current: null };
      }
      return state[name];
    }
    var game = {
      pileNames: function () { return Object.keys(piles); },
      total: function (name) { return piles[name].length; },
      seen: function (name) { return pileState(name).pos; },
      passes: function (name) { return pileState(name).passes; },
      current: function (name) { return pileState(name).current; },
      remaining: function (name) { return piles[name].length - pileState(name).pos; },
      finished: function (name) { return pileState(name).pos >= piles[name].length; },
      draw: function (name) {
        var s = pileState(name);
        if (s.pos >= piles[name].length) return null;
        s.current = piles[name][s.order[s.pos]];
        s.pos += 1;
        return s.current;
      },
      pass: function (name) {
        var s = pileState(name);
        if (s.current === null) return null; /* nothing on the table to pass */
        s.passes += 1;
        return game.draw(name);
      },
      reshuffle: function (name) {
        state[name] = { order: shuffledIndices(piles[name].length, rng), pos: 0, passes: 0, current: null };
      },
      reshuffleAll: function () {
        Object.keys(piles).forEach(function (n) { game.reshuffle(n); });
      }
    };
    return game;
  }

  var api = { createGame: createGame, shuffledIndices: shuffledIndices, mulberry32: mulberry32 };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  root.PQDeck = api;

  /* ---------------------------------------------------------- page wiring */
  function initDeckPage() {
    var dataEl = document.getElementById("deck-data");
    if (!dataEl) return;
    var data = JSON.parse(dataEl.textContent);
    var game = createGame(data.piles, Math.random);
    var box = document.querySelector("[data-playbox]");
    var cardEl = document.querySelector("[data-card]");
    var kindEl = document.querySelector("[data-card-kind]");
    var counterEl = document.querySelector("[data-counter]");
    var isTod = !!data.piles.truth;
    var activePile = isTod ? null : "main";
    var PILE_LABEL = { main: data.pileLabel || "Question", truth: "Truth", dare: "Dare" };

    function counterText() {
      if (isTod) {
        return "Truth " + game.seen("truth") + "/" + game.total("truth") +
               " · Dare " + game.seen("dare") + "/" + game.total("dare");
      }
      return "Card " + game.seen("main") + " of " + game.total("main");
    }
    function show(text, kindLabel) {
      cardEl.textContent = text;
      if (kindEl) kindEl.textContent = kindLabel || "";
      counterEl.textContent = counterText();
      cardEl.classList.remove("flip");
      /* restart the flip animation */
      void cardEl.offsetWidth;
      cardEl.classList.add("flip");
    }
    function draw(pile) {
      activePile = pile;
      var card = game.draw(pile);
      if (card === null) {
        show("That's the whole " + (isTod ? PILE_LABEL[pile].toLowerCase() + " pile" : "deck") +
             "! Tap Shuffle to mix the cards and play again.", PILE_LABEL[pile]);
      } else {
        show(card, PILE_LABEL[pile]);
      }
    }
    function pass() {
      if (!activePile || game.current(activePile) === null) return;
      var card = game.pass(activePile);
      if (card === null) {
        show("That's the whole " + (isTod ? PILE_LABEL[activePile].toLowerCase() + " pile" : "deck") +
             "! Tap Shuffle to mix the cards and play again.", PILE_LABEL[activePile]);
      } else {
        show(card, PILE_LABEL[activePile]);
      }
    }
    document.querySelectorAll("[data-draw]").forEach(function (btn) {
      btn.addEventListener("click", function () { draw(btn.getAttribute("data-draw")); });
    });
    var passBtn = document.querySelector("[data-pass]");
    if (passBtn) passBtn.addEventListener("click", pass);
    var shufBtn = document.querySelector("[data-shuffle]");
    if (shufBtn) shufBtn.addEventListener("click", function () {
      game.reshuffleAll();
      activePile = isTod ? null : "main";
      show(isTod ? "Piles shuffled! Choose Truth or Dare to draw a card."
                 : "Deck shuffled! Tap Next card to draw the first question.",
           isTod ? "" : PILE_LABEL.main);
    });
    var fsBtn = document.querySelector("[data-fullscreen]");
    if (fsBtn && box) fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement) { document.exitFullscreen(); }
      else if (box.requestFullscreen) { box.requestFullscreen(); }
    });
    /* Wave D: TV mode (huge-type fullscreen + auto-advance) and
       optional session score-keeping, from assets/js/extras.js. */
    var extrasHandle = null;
    if (root.PQExtras && box) {
      extrasHandle = root.PQExtras.attachPlayExtras(box, {
        onAdvance: function () { if (activePile) draw(activePile); }
      });
    }
    if (extrasHandle) {
      document.querySelectorAll("[data-draw]").forEach(function (btn) {
        btn.addEventListener("click", function () { extrasHandle.notifyAdvance(); });
      });
      if (passBtn) passBtn.addEventListener("click", function () { extrasHandle.notifyAdvance(); });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " && e.key !== "ArrowRight") return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      e.preventDefault();
      if (activePile) draw(activePile); else if (!isTod) draw("main");
    });
    counterEl.textContent = counterText();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initDeckPage);
    } else { initDeckPage(); }
  }
})(typeof window !== "undefined" ? window : globalThis);
