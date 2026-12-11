/* Party Questions Hub — Wave D extras.
   Three features share this file:
   1. Custom decks — visitors write their own questions into a private
      deck saved in browser storage ON THIS DEVICE ONLY. Every custom
      question runs through the SAME cleanliness word check as the
      built-in cards (the list below mirrors tests/audit.py exactly);
      a question containing a blocked word is refused with a plain
      message and is never saved.
   2. TV mode — a huge-type fullscreen display for a deck or kit in
      play, with an optional auto-advance timer.
   3. Session score-keeping — optional per-player point taps during
      play, saved with the session on this device only, shown as a
      simple final tally. No accounts, no leaderboards, nothing sent
      anywhere.
   The pure core (findBlockedWord / createCustomStore / customToDeck /
   createScoreKeeper / createScoreStore / clampTvSeconds /
   createTvTimer) is shared by the pages and tests/extras.test.mjs. */
(function (root) {
  "use strict";

  /* The cleanliness list. This MUST stay identical to BANNED in
     tests/audit.py — the audit asserts the two lists match. */
  var BANNED_WORDS = [
    "beer", "wine", "alcohol", "vodka", "whiskey", "whisky", "champagne",
    "cocktail", "tequila", "drunk", "bar", "pub", "shots",
    "kiss", "kissing", "dating", "date", "boyfriend", "girlfriend",
    "crush", "romance", "romantic", "marry", "married", "wedding",
    "sexy", "flirt", "strip", "naked", "underwear", "love", "spin the bottle",
    "casino", "gamble", "gambling", "bet", "bets", "lottery",
    "smoke", "smoking", "cigarette", "vape", "drug", "drugs",
    "gun", "knife", "blood", "kill", "murder", "fight", "punch",
    "steal", "stolen", "cheat", "cheated", "lie", "lied", "lying",
    "hate", "stupid", "dumb", "idiot", "butt",
    "jump off", "embarrass", "embarrassing", "embarrassed", "hot",
    "club",
    /* halal screen additions (11 Dec): fortune-telling + alcohol slang + pork */
    "astrology", "horoscope", "zodiac", "psychic", "tarot", "fortune telling",
    "booze", "liquor", "brewery", "pork", "bacon"
  ];

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /* Returns the first blocked word or phrase found in text, or null.
     Word-boundary matching, same as the Python audit. */
  function findBlockedWord(text) {
    if (typeof text !== "string") return null;
    for (var i = 0; i < BANNED_WORDS.length; i++) {
      var w = BANNED_WORDS[i];
      var pat = new RegExp("\\b" + escapeRegExp(w) + "\\b", "i");
      if (pat.test(text)) return w;
    }
    return null;
  }

  function checkClean(text) {
    var w = findBlockedWord(text);
    if (w) {
      return { ok: false, word: w,
        message: "That cannot be saved here: it contains a word on this site's clean list. Every card on Party Questions Hub — yours included — has to pass the same check. Please reword it and try again." };
    }
    return { ok: true, word: null, message: "" };
  }

  /* ------------------------------------------------ custom decks */
  var MAX_DECKS = 20, MAX_QUESTIONS = 100, MAX_Q_LEN = 240, MAX_NAME_LEN = 60;

  function cleanQuestionList(questions) {
    if (!Array.isArray(questions)) return { ok: false, word: null, message: "Questions must be a list." };
    var out = [];
    for (var i = 0; i < questions.length; i++) {
      var q = (typeof questions[i] === "string") ? questions[i].trim() : "";
      if (!q) return { ok: false, word: null, message: "A question is empty — remove it or write it in full." };
      if (q.length > MAX_Q_LEN) return { ok: false, word: null, message: "A question is too long (max " + MAX_Q_LEN + " characters)." };
      var chk = checkClean(q);
      if (!chk.ok) return chk;
      out.push(q);
    }
    if (!out.length) return { ok: false, word: null, message: "Add at least one question first." };
    if (out.length > MAX_QUESTIONS) return { ok: false, word: null, message: "One custom deck can hold at most " + MAX_QUESTIONS + " questions." };
    return { ok: true, questions: out };
  }

  function cleanDeckName(name) {
    var n = (typeof name === "string") ? name.trim() : "";
    if (!n) return { ok: false, word: null, message: "Give the deck a name first." };
    if (n.length > MAX_NAME_LEN) return { ok: false, word: null, message: "That name is too long (max " + MAX_NAME_LEN + " characters)." };
    var chk = checkClean(n);
    if (!chk.ok) return chk;
    return { ok: true, name: n };
  }

  /* Storage-backed custom deck store. Same pattern as the kit store:
     corrupt or missing data falls back to empty instead of throwing. */
  function createCustomStore(storage) {
    var KEY = "pqh.custom-decks.v1";
    function readAll() {
      try {
        var raw = storage.getItem(KEY);
        if (!raw) return [];
        var v = JSON.parse(raw);
        return Array.isArray(v) ? v : [];
      } catch (e) { return []; }
    }
    function writeAll(decks) {
      try { storage.setItem(KEY, JSON.stringify(decks)); return true; }
      catch (e) { return false; }
    }
    function listDecks() { return readAll(); }
    function getDeck(id) {
      var decks = readAll();
      for (var i = 0; i < decks.length; i++) if (decks[i].id === id) return decks[i];
      return null;
    }
    function validate(name, questions) {
      var nv = cleanDeckName(name);
      if (!nv.ok) return nv;
      var qv = cleanQuestionList(questions);
      if (!qv.ok) return qv;
      return { ok: true, name: nv.name, questions: qv.questions };
    }
    return {
      listDecks: listDecks,
      getDeck: getDeck,
      validate: validate,
      createDeck: function (name, questions) {
        var decks = readAll();
        if (decks.length >= MAX_DECKS) {
          return { ok: false, word: null, message: "You already have " + MAX_DECKS + " custom decks on this device. Delete one to make room." };
        }
        var v = validate(name, questions);
        if (!v.ok) return v;
        var deck = { id: "custom-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e6).toString(36),
                     name: v.name, questions: v.questions };
        decks.unshift(deck);
        if (!writeAll(decks)) return { ok: false, word: null, message: "Your browser would not save the deck (storage may be full or blocked)." };
        return { ok: true, deck: deck };
      },
      updateDeck: function (id, name, questions) {
        var decks = readAll();
        var idx = -1;
        for (var i = 0; i < decks.length; i++) if (decks[i].id === id) idx = i;
        if (idx < 0) return { ok: false, word: null, message: "That deck is no longer saved on this device." };
        var v = validate(name, questions);
        if (!v.ok) return v;
        decks[idx] = { id: id, name: v.name, questions: v.questions };
        if (!writeAll(decks)) return { ok: false, word: null, message: "Your browser would not save the deck (storage may be full or blocked)." };
        return { ok: true, deck: decks[idx] };
      },
      deleteDeck: function (id) {
        return writeAll(readAll().filter(function (d) { return d.id !== id; }));
      },
      addQuestion: function (id, question) {
        var deck = getDeck(id);
        if (!deck) return { ok: false, word: null, message: "That deck is no longer saved on this device." };
        return this.updateDeck(id, deck.name, deck.questions.concat([question]));
      },
      removeQuestion: function (id, index) {
        var deck = getDeck(id);
        if (!deck) return { ok: false, word: null, message: "That deck is no longer saved on this device." };
        if (typeof index !== "number" || index < 0 || index >= deck.questions.length) {
          return { ok: false, word: null, message: "That question is not in the deck." };
        }
        var qs = deck.questions.slice();
        qs.splice(index, 1);
        if (!qs.length) return { ok: false, word: null, message: "A deck needs at least one question — delete the deck instead." };
        return this.updateDeck(id, deck.name, qs);
      }
    };
  }

  /* Convert a saved custom deck into the deck shape buildKit and the
     play engines use, so custom cards mix with built-in cards. */
  function customToDeck(deck) {
    return { slug: "custom:" + deck.id, name: deck.name + " (your deck)",
             kind: "custom", ages: "Your own · on this device only",
             piles: { main: deck.questions.slice() } };
  }

  /* ------------------------------------------------ score-keeping */
  /* Pure score keeper: players in join order, point taps, tally maths.
     Scores never go below zero. Tally returns a sorted copy — highest
     first, ties keep join order — and never mutates the session. */
  function createScoreKeeper(playerNames) {
    var players = [];
    (playerNames || []).forEach(function (n) {
      var name = (typeof n === "string") ? n.trim() : "";
      if (name) players.push({ name: name, score: 0 });
    });
    return {
      players: function () {
        return players.map(function (p) { return { name: p.name, score: p.score }; });
      },
      addPlayer: function (name) {
        var n = (typeof name === "string") ? name.trim() : "";
        if (!n) return false;
        players.push({ name: n, score: 0 });
        return true;
      },
      removePlayer: function (index) {
        if (index < 0 || index >= players.length) return false;
        players.splice(index, 1);
        return true;
      },
      tap: function (index, delta) {
        if (index < 0 || index >= players.length) return null;
        var d = (typeof delta === "number" && isFinite(delta)) ? Math.round(delta) : 0;
        players[index].score = Math.max(0, players[index].score + d);
        return players[index].score;
      },
      totalPoints: function () {
        return players.reduce(function (sum, p) { return sum + p.score; }, 0);
      },
      tally: function () {
        return players
          .map(function (p, i) { return { name: p.name, score: p.score, order: i }; })
          .sort(function (a, b) { return (b.score - a.score) || (a.order - b.order); })
          .map(function (p) { return { name: p.name, score: p.score }; });
      },
      leader: function () {
        var t = this.tally();
        return t.length ? t[0] : null;
      }
    };
  }

  /* Persist a score session (players + scores) on this device only. */
  function createScoreStore(storage, key) {
    var KEY = key || "pqh.score-session.v1";
    return {
      save: function (keeper) {
        try { storage.setItem(KEY, JSON.stringify({ players: keeper.players() })); return true; }
        catch (e) { return false; }
      },
      load: function () {
        try {
          var raw = storage.getItem(KEY);
          if (!raw) return null;
          var v = JSON.parse(raw);
          if (!v || !Array.isArray(v.players)) return null;
          var keeper = createScoreKeeper([]);
          v.players.forEach(function (p) {
            if (p && typeof p.name === "string" && keeper.addPlayer(p.name)) {
              var idx = keeper.players().length - 1;
              var target = (typeof p.score === "number" && p.score > 0) ? Math.floor(p.score) : 0;
              if (target) keeper.tap(idx, target);
            }
          });
          return keeper;
        } catch (e) { return null; }
      },
      clear: function () {
        try { storage.removeItem(KEY); return true; } catch (e) { return false; }
      }
    };
  }

  /* ------------------------------------------------ TV mode timer */
  var TV_MIN_SECONDS = 3, TV_MAX_SECONDS = 120, TV_DEFAULT_SECONDS = 15;

  function clampTvSeconds(value) {
    var n = parseInt(value, 10);
    if (isNaN(n) || n <= 0) return 0; /* 0 / blank / Off means no auto-advance */
    if (n < TV_MIN_SECONDS) return TV_MIN_SECONDS;
    if (n > TV_MAX_SECONDS) return TV_MAX_SECONDS;
    return n;
  }

  /* Auto-advance timer with an injectable scheduler so the timing is
     testable without a browser. scheduler: {set(fn, ms)->id, clear(id)};
     defaults to the real interval functions. */
  function createTvTimer(onAdvance, scheduler) {
    var sched = scheduler || {
      set: function (fn, ms) { return setInterval(fn, ms); },
      clear: function (id) { clearInterval(id); }
    };
    var seconds = 0, timerId = null;
    function stop() {
      if (timerId !== null) { sched.clear(timerId); timerId = null; }
    }
    function start() {
      stop();
      if (seconds > 0) timerId = sched.set(function () { onAdvance(); }, seconds * 1000);
      return timerId !== null;
    }
    return {
      setSeconds: function (value) { seconds = clampTvSeconds(value); if (timerId !== null) start(); return seconds; },
      getSeconds: function () { return seconds; },
      start: start,
      stop: stop,
      isRunning: function () { return timerId !== null; },
      restart: function () { if (timerId !== null) start(); }
    };
  }

  /* Copy / share the card on the table. Clipboard API first, legacy
     textarea fallback; share uses the device share sheet when present
     and falls back to copying. Returns a Promise of a plain message. */
  function copyText(text) {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return !!ok;
    } catch (e) { return false; }
  }
  function shareCard(text, title) {
    var payload = text + "\n— Party Questions Hub: " + location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      return navigator.share({ title: title || "Party Questions Hub", text: text, url: location.href })
        .then(function () { return "Shared."; }, function () { return ""; });
    }
    return copyText(payload).then(function (ok) {
      return ok ? "No share sheet here, so the card was copied instead — paste it anywhere." : "Copying was blocked by the browser — long-press the card text to copy it.";
    });
  }

  var api = {
    copyText: copyText,
    shareCard: shareCard,
    BANNED_WORDS: BANNED_WORDS,
    findBlockedWord: findBlockedWord,
    checkClean: checkClean,
    createCustomStore: createCustomStore,
    customToDeck: customToDeck,
    createScoreKeeper: createScoreKeeper,
    createScoreStore: createScoreStore,
    clampTvSeconds: clampTvSeconds,
    createTvTimer: createTvTimer,
    TV_DEFAULT_SECONDS: TV_DEFAULT_SECONDS
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  root.PQExtras = api;

  /* ------------------------------------------------ DOM: play extras
     Attaches TV mode + score-keeping to a play area. The host page
     supplies onAdvance (draw the next card). Elements are looked up
     inside `box` by data attributes: data-tv-toggle, data-tv-seconds,
     data-score-* — pages without those elements simply get nothing. */
  function attachPlayExtras(box, opts) {
    if (!box || typeof localStorage === "undefined") return null;
    opts = opts || {};
    var storageKey = opts.storageKey || ("pqh.score-session.v1:" + location.pathname);
    var scoreStore = createScoreStore(localStorage, storageKey);
    var keeper = scoreStore.load() || createScoreKeeper([]);
    var timer = createTvTimer(function () { if (opts.onAdvance) opts.onAdvance(); });

    /* TV mode */
    var tvBtn = box.querySelector("[data-tv-toggle]");
    var tvSel = box.querySelector("[data-tv-seconds]");
    function applyTvSeconds() {
      if (!tvSel) return;
      var s = timer.setSeconds(tvSel.value);
      if (box.classList.contains("tv-on") && s > 0) timer.start(); else if (s === 0) timer.stop();
    }
    if (tvSel) {
      tvSel.value = String(TV_DEFAULT_SECONDS);
      timer.setSeconds(TV_DEFAULT_SECONDS);
      tvSel.addEventListener("change", applyTvSeconds);
    }
    if (tvBtn) {
      tvBtn.addEventListener("click", function () {
        var on = box.classList.toggle("tv-on");
        tvBtn.textContent = on ? "Exit TV mode" : "TV mode";
        if (on) {
          if (box.requestFullscreen) { try { box.requestFullscreen(); } catch (e) {} }
          if (timer.getSeconds() > 0) timer.start();
          box.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          timer.stop();
          if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) {} }
        }
      });
      document.addEventListener("fullscreenchange", function () {
        if (!document.fullscreenElement && box.classList.contains("tv-on")) {
          box.classList.remove("tv-on");
          tvBtn.textContent = "TV mode";
          timer.stop();
        }
      });
    }

    /* Score-keeping */
    var rowsEl = box.querySelector("[data-score-rows]");
    var tallyEl = box.querySelector("[data-score-tally]");
    var nameInput = box.querySelector("[data-score-name]");
    var addBtn = box.querySelector("[data-score-add]");
    var statusEl = box.querySelector("[data-score-status]");
    function renderScores(showTally) {
      if (!rowsEl) return;
      rowsEl.innerHTML = "";
      var ps = keeper.players();
      if (!ps.length) {
        var p = document.createElement("p");
        p.className = "small";
        p.textContent = "No players yet — add a name to start keeping score. Scores are optional and stay on this device.";
        rowsEl.appendChild(p);
      }
      ps.forEach(function (pl, idx) {
        var row = document.createElement("div");
        row.className = "score-row";
        var label = document.createElement("span");
        label.className = "score-name";
        label.textContent = pl.name + ": " + pl.score;
        var plus = document.createElement("button");
        plus.type = "button"; plus.className = "btn score-btn"; plus.textContent = "+1 point";
        plus.addEventListener("click", function () { keeper.tap(idx, 1); scoreStore.save(keeper); renderScores(false); });
        var minus = document.createElement("button");
        minus.type = "button"; minus.className = "btn ghost score-btn"; minus.textContent = "−1";
        minus.addEventListener("click", function () { keeper.tap(idx, -1); scoreStore.save(keeper); renderScores(false); });
        var del = document.createElement("button");
        del.type = "button"; del.className = "btn ghost score-btn"; del.textContent = "Remove";
        del.addEventListener("click", function () { keeper.removePlayer(idx); scoreStore.save(keeper); renderScores(false); });
        row.appendChild(label); row.appendChild(plus); row.appendChild(minus); row.appendChild(del);
        rowsEl.appendChild(row);
      });
      if (tallyEl) {
        if (showTally && ps.length) {
          var lines = keeper.tally().map(function (t, i) { return (i + 1) + ". " + t.name + " — " + t.score; });
          tallyEl.textContent = "Final tally: " + lines.join(" · ") + " (total points: " + keeper.totalPoints() + "). Just for this session, on this device — no leaderboard, nothing uploaded.";
          tallyEl.hidden = false;
        } else if (!showTally) {
          tallyEl.hidden = true;
        }
      }
    }
    if (addBtn && nameInput) {
      addBtn.addEventListener("click", function () {
        var name = nameInput.value.trim();
        if (!name) { if (statusEl) statusEl.textContent = "Type a player name first."; return; }
        var chk = checkClean(name);
        if (!chk.ok) { if (statusEl) statusEl.textContent = chk.message; return; }
        keeper.addPlayer(name);
        scoreStore.save(keeper);
        nameInput.value = "";
        if (statusEl) statusEl.textContent = name + " added. Tap +1 point whenever they earn one.";
        renderScores(false);
      });
    }
    var tallyBtn = box.querySelector("[data-score-tally-btn]");
    if (tallyBtn) tallyBtn.addEventListener("click", function () { renderScores(true); });
    var resetBtn = box.querySelector("[data-score-reset]");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      keeper = createScoreKeeper([]);
      scoreStore.clear();
      if (statusEl) statusEl.textContent = "Scores cleared on this device.";
      renderScores(false);
    });
    renderScores(false);

    return { timer: timer, keeper: function () { return keeper; }, renderScores: renderScores,
             notifyAdvance: function () { timer.restart(); } };
  }

  api.attachPlayExtras = attachPlayExtras;
})(typeof window !== "undefined" ? window : globalThis);
