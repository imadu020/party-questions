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
        var prev = state[name] ? state[name].current : null;
        var order = shuffledIndices(piles[name].length, rng);
        /* No immediate repeat across a reshuffle: if the card just played
           would come first again, swap it deeper into the deck. */
        if (prev !== null && order.length > 1 && piles[name][order[0]] === prev) {
          var swap = 1 + Math.floor(rng() * (order.length - 1));
          var t = order[0]; order[0] = order[swap]; order[swap] = t;
        }
        state[name] = { order: order, pos: 0, passes: 0, current: null };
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
    var currentText = null;
    var progressEl = document.querySelector("[data-progress]");
    var shareStatus = document.querySelector("[data-share-status]");
    var PILE_LABEL = { main: data.pileLabel || "Question", truth: "Truth", dare: "Dare" };

    function counterText() {
      if (isTod) {
        return "Truth " + game.seen("truth") + "/" + game.total("truth") +
               " · Dare " + game.seen("dare") + "/" + game.total("dare");
      }
      return "Card " + game.seen("main") + " of " + game.total("main");
    }
    function show(text, kindLabel, isCard) {
      cardEl.textContent = text;
      currentText = isCard ? text : null;
      if (kindEl) kindEl.textContent = kindLabel || "";
      counterEl.textContent = counterText();
      if (progressEl) {
        var seen = 0, total = 0;
        game.pileNames().forEach(function (n) { seen += game.seen(n); total += game.total(n); });
        progressEl.style.width = (total ? Math.round(seen / total * 100) : 0) + "%";
      }
      cardEl.classList.remove("flip");
      /* restart the flip animation */
      void cardEl.offsetWidth;
      cardEl.classList.add("flip");
    }
    function draw(pile) {
      if (pile === "random") {
        /* Fair coin between piles that still have cards. */
        var open = ["truth", "dare"].filter(function (n) { return !game.finished(n); });
        if (!open.length) {
          show("That's the whole deck! Tap Shuffle to mix the cards and play again.", "");
          return;
        }
        pile = open[Math.floor(Math.random() * open.length)];
      }
      activePile = pile;
      var card = game.draw(pile);
      if (card === null) {
        show("That's the whole " + (isTod ? PILE_LABEL[pile].toLowerCase() + " pile" : "deck") +
             "! Tap Shuffle to mix the cards and play again.", PILE_LABEL[pile]);
      } else {
        show(card, PILE_LABEL[pile], true);
      }
    }
    function pass() {
      if (!activePile || game.current(activePile) === null) return;
      var card = game.pass(activePile);
      if (card === null) {
        show("That's the whole " + (isTod ? PILE_LABEL[activePile].toLowerCase() + " pile" : "deck") +
             "! Tap Shuffle to mix the cards and play again.", PILE_LABEL[activePile]);
      } else {
        show(card, PILE_LABEL[activePile], true);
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
    var copyBtn = document.querySelector("[data-copy-card]");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (!currentText) { if (shareStatus) shareStatus.textContent = "Draw a card first, then copy it."; return; }
      if (root.PQExtras) root.PQExtras.copyText(currentText).then(function (ok) {
        if (shareStatus) shareStatus.textContent = ok ? "Card copied — paste it anywhere." : "Copying was blocked by the browser — long-press the card text to copy it.";
      });
    });
    var shareBtn = document.querySelector("[data-share-card]");
    if (shareBtn) shareBtn.addEventListener("click", function () {
      if (!currentText) { if (shareStatus) shareStatus.textContent = "Draw a card first, then share it."; return; }
      if (root.PQExtras) root.PQExtras.shareCard(currentText, document.title).then(function (msg) {
        if (shareStatus && msg) shareStatus.textContent = msg;
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      /* Space on a focused button/link activates that control (Pass,
         Shuffle…) — never hijack it into a draw. */
      if (e.key === " " && (tag === "BUTTON" || tag === "A")) return;
      e.preventDefault();
      if (activePile) draw(activePile); else if (!isTod) draw("main");
    });
    counterEl.textContent = counterText();
  }

  /* Home deck-library audience filter (Kids / Family / Friends / Work).
     Cards carry data-audience; whole sections hide when nothing in them
     matches, and the count is announced honestly. */
  function initFilter() {
    var chips = document.querySelectorAll("[data-filter]");
    if (!chips.length) return;
    var status = document.querySelector("[data-filter-status]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var want = chip.getAttribute("data-filter");
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        var shown = 0;
        document.querySelectorAll("[data-deck-card]").forEach(function (card) {
          var match = want === "all" || (" " + (card.getAttribute("data-audience") || "") + " ").indexOf(" " + want + " ") >= 0;
          card.hidden = !match;
          if (match) shown += 1;
        });
        document.querySelectorAll("[data-filter-section]").forEach(function (sec) {
          var any = false;
          sec.querySelectorAll("[data-deck-card]").forEach(function (c) { if (!c.hidden) any = true; });
          sec.hidden = !any;
        });
        if (status) status.textContent = want === "all"
          ? "Showing all decks."
          : "Showing " + shown + (shown === 1 ? " deck" : " decks") + " for " + want + ".";
      });
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { initDeckPage(); initFilter(); });
    } else { initDeckPage(); initFilter(); }
  }
})(typeof window !== "undefined" ? window : globalThis);
