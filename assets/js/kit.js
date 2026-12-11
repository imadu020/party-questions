/* Party Questions Hub — My Party Kit.
   Build a custom mixed deck from the site's existing checked cards, save
   kits and game settings on THIS DEVICE ONLY (browser local storage),
   then play or print the kit. Nothing is uploaded, there is no account,
   and clearing browser storage deletes every saved kit.
   The pure core (buildKit / createKitStore / normalizeSettings) is shared
   by the kit page and the Node tests in tests/kit.test.mjs. */
(function (root) {
  "use strict";

  var PILE_LABEL = { wyr: "Question", ice: "Question", nhie: "Statement" };

  /* Mix the selected decks into one card list. Every card keeps its
     source deck name and its pile label (Truth / Dare / Question /
     Statement) so a mixed game still says where each card came from.
     Unknown slugs are ignored; an empty selection gives an empty kit. */
  function buildKit(decks, selectedSlugs, rng) {
    rng = rng || Math.random;
    var bySlug = {};
    (decks || []).forEach(function (d) { bySlug[d.slug] = d; });
    var cards = [];
    var seenSlugs = {}, seenText = {};
    (selectedSlugs || []).forEach(function (slug) {
      if (seenSlugs[slug]) return; /* a deck ticked twice never doubles its cards */
      seenSlugs[slug] = true;
      var d = bySlug[slug];
      if (!d) return;
      Object.keys(d.piles).forEach(function (pile) {
        var label = pile === "truth" ? "Truth" : pile === "dare" ? "Dare" : (PILE_LABEL[d.kind] || "Question");
        d.piles[pile].forEach(function (text) {
          var key = String(text).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
          if (seenText[key]) return; /* identical card text appears once in a kit */
          seenText[key] = true;
          cards.push({ text: text, deck: d.slug, deckName: d.name, pile: pile, label: label });
        });
      });
    });
    /* Fisher-Yates shuffle of the mixed list */
    for (var j = cards.length - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var tmp = cards[j]; cards[j] = cards[k]; cards[k] = tmp;
    }
    return cards;
  }

  function normalizeSettings(s) {
    s = (s && typeof s === "object") ? s : {};
    var players = parseInt(s.players, 10);
    if (isNaN(players)) players = 4;
    if (players < 1) players = 1;
    if (players > 50) players = 50;
    var slugs = Array.isArray(s.deckSlugs) ? s.deckSlugs.filter(function (x) { return typeof x === "string"; }) : [];
    return { players: players, deckSlugs: slugs };
  }

  /* Storage-backed store. `storage` is localStorage in the browser and a
     small shim in the tests. Corrupt or missing data falls back to empty
     defaults instead of throwing — a saved kit must never break the page. */
  function createKitStore(storage) {
    var KITS_KEY = "pqh.kits.v1";
    var SETTINGS_KEY = "pqh.settings.v1";
    function read(key, fallback) {
      try {
        var raw = storage.getItem(key);
        if (!raw) return fallback;
        var v = JSON.parse(raw);
        return (v === null || v === undefined) ? fallback : v;
      } catch (e) { return fallback; }
    }
    function write(key, value) {
      try { storage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    }
    function listKits() {
      var v = read(KITS_KEY, []);
      return Array.isArray(v) ? v : [];
    }
    return {
      listKits: listKits,
      getKit: function (id) {
        var kits = listKits();
        for (var i = 0; i < kits.length; i++) if (kits[i].id === id) return kits[i];
        return null;
      },
      saveKit: function (kit) {
        var kits = listKits().filter(function (k) { return k.id !== kit.id; });
        kits.unshift(kit);
        return write(KITS_KEY, kits) ? kit : null;
      },
      deleteKit: function (id) {
        return write(KITS_KEY, listKits().filter(function (k) { return k.id !== id; }));
      },
      saveSettings: function (s) { return write(SETTINGS_KEY, normalizeSettings(s)); },
      loadSettings: function () {
        var v = read(SETTINGS_KEY, null);
        return v ? normalizeSettings(v) : null;
      }
    };
  }

  var api = { buildKit: buildKit, createKitStore: createKitStore, normalizeSettings: normalizeSettings };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  root.PQKit = api;

  /* ---------------------------------------------------------- page wiring */
  function initKitPage() {
    var dataEl = document.getElementById("kit-data");
    if (!dataEl || typeof localStorage === "undefined") return;
    var decks = JSON.parse(dataEl.textContent).decks;
    var store = createKitStore(localStorage);
    var decksEl = document.querySelector("[data-kit-decks]");
    var countEl = document.querySelector("[data-kit-count]");
    var nameEl = document.querySelector("[data-kit-name]");
    var playersEl = document.querySelector("[data-kit-players]");
    var statusEl = document.querySelector("[data-kit-status]");
    var listEl = document.querySelector("[data-kit-list]");
    var playWrap = document.querySelector("[data-kit-playwrap]");
    var cardEl = document.querySelector("[data-kit-card]");
    var kindEl = document.querySelector("[data-kit-kind]");
    var counterEl = document.querySelector("[data-kit-counter]");
    var playTitle = document.querySelector("[data-kit-playtitle]");
    var printGrid = document.querySelector("[data-kit-print-grid]");
    var printTitle = document.querySelector("[data-kit-print-title]");
    var bySlug = {};
    decks.forEach(function (d) { bySlug[d.slug] = d; });

    /* Wave D: custom decks (PQExtras, assets/js/extras.js) — the
       visitor's own questions, saved on this device only and checked
       with the same cleanliness word list as the built-in cards. They
       appear as extra tick-boxes and mix into kits like any deck. */
    var Extras = root.PQExtras || null;
    var customStore = Extras ? Extras.createCustomStore(localStorage) : null;
    var customEl = document.querySelector("[data-custom-decks]");
    function customDeckObjects() {
      return customStore ? customStore.listDecks().map(Extras.customToDeck) : [];
    }
    function allDecks() { return decks.concat(customDeckObjects()); }
    function sizeOf(slug) {
      var all = allDecks();
      for (var i = 0; i < all.length; i++) if (all[i].slug === slug) return deckSize(all[i]);
      return 0;
    }

    function deckSize(d) {
      return Object.keys(d.piles).reduce(function (n, p) { return n + d.piles[p].length; }, 0);
    }
    function selectedSlugs() {
      var out = [];
      document.querySelectorAll("[data-kit-decks] input[type=checkbox]:checked, [data-custom-decks] input[type=checkbox]:checked")
        .forEach(function (cb) { out.push(cb.value); });
      return out;
    }
    function refreshCount() {
      var slugs = selectedSlugs();
      var n = slugs.reduce(function (sum, s) { return sum + sizeOf(s); }, 0);
      countEl.textContent = n + " cards from " + slugs.length + (slugs.length === 1 ? " deck" : " decks") + " selected";
      store.saveSettings({ players: playersEl.value, deckSlugs: slugs });
    }

    /* deck checklist */
    decks.forEach(function (d) {
      var label = document.createElement("label");
      label.className = "kit-deck-item";
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.value = d.slug;
      var txt = document.createElement("span");
      txt.innerHTML = "";
      var strong = document.createElement("strong"); strong.textContent = d.name;
      var meta = document.createElement("span"); meta.className = "small";
      meta.textContent = deckSize(d) + " cards · " + d.ages;
      txt.appendChild(strong); txt.appendChild(document.createElement("br")); txt.appendChild(meta);
      label.appendChild(cb); label.appendChild(txt);
      decksEl.appendChild(label);
      cb.addEventListener("change", refreshCount);
    });

    /* custom deck tick-boxes, rebuilt whenever custom decks change */
    function renderCustomCheckboxes() {
      if (!customEl) return;
      var keep = {};
      customEl.querySelectorAll("input[type=checkbox]:checked").forEach(function (cb) { keep[cb.value] = true; });
      customEl.innerHTML = "";
      var objs = customDeckObjects();
      if (!objs.length) {
        var p = document.createElement("p");
        p.className = "small";
        p.textContent = "No custom decks yet — write your own questions in the custom deck builder below and they will appear here, ready to mix in.";
        customEl.appendChild(p);
        return;
      }
      objs.forEach(function (d) {
        var label = document.createElement("label");
        label.className = "kit-deck-item";
        var cb = document.createElement("input");
        cb.type = "checkbox"; cb.value = d.slug;
        if (keep[d.slug]) cb.checked = true;
        var txt = document.createElement("span");
        var strong = document.createElement("strong"); strong.textContent = d.name;
        var meta = document.createElement("span"); meta.className = "small";
        meta.textContent = deckSize(d) + " cards · " + d.ages;
        txt.appendChild(strong); txt.appendChild(document.createElement("br")); txt.appendChild(meta);
        label.appendChild(cb); label.appendChild(txt);
        customEl.appendChild(label);
        cb.addEventListener("change", refreshCount);
      });
    }
    renderCustomCheckboxes();

    /* restore saved settings (device-only) */
    var saved = store.loadSettings();
    if (saved) {
      playersEl.value = saved.players;
      saved.deckSlugs.forEach(function (slug) {
        var cb = document.querySelector("[data-kit-decks] input[value='" + slug + "'], [data-custom-decks] input[value='" + slug + "']");
        if (cb) cb.checked = true;
      });
    }
    if (!selectedSlugs().length) {
      var first = decksEl.querySelector("input[value='would-you-rather-kids']");
      if (first) first.checked = true;
    }
    playersEl.addEventListener("change", refreshCount);
    refreshCount();

    /* ------------------------------------------------ play state */
    var play = null; /* { kit, order, pos, current } */
    function startPlay(kit, avoidText) {
      var order = [];
      for (var i = 0; i < kit.cards.length; i++) order.push(i);
      for (var j = order.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var t = order[j]; order[j] = order[k]; order[k] = t;
      }
      /* No immediate repeat across a shuffle of the same kit. */
      if (avoidText && order.length > 1 && kit.cards[order[0]].text === avoidText) {
        var swap = 1 + Math.floor(Math.random() * (order.length - 1));
        var t2 = order[0]; order[0] = order[swap]; order[swap] = t2;
      }
      play = { kit: kit, order: order, pos: 0, current: null };
      playWrap.hidden = false;
      playTitle.textContent = kit.name + " — " + kit.cards.length + " cards · " + kit.players + " players";
      showCard("Tap Next card to draw the first card from your kit.", "");
      renderPrint(kit);
      playWrap.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function showCard(text, label) {
      cardEl.textContent = text;
      kindEl.textContent = label || "";
      counterEl.textContent = play ? ("Card " + play.pos + " of " + play.kit.cards.length) : "";
      var prog = document.querySelector("[data-kit-progress]");
      if (prog) prog.style.width = (play && play.kit.cards.length ? Math.round(play.pos / play.kit.cards.length * 100) : 0) + "%";
      cardEl.classList.remove("flip"); void cardEl.offsetWidth; cardEl.classList.add("flip");
    }
    function draw() {
      if (!play) return;
      if (play.pos >= play.kit.cards.length) {
        play.current = null;
        showCard("That's the whole kit! Tap Shuffle to mix the cards and play again.", "");
        return;
      }
      var card = play.kit.cards[play.order[play.pos]];
      play.pos += 1; play.current = card;
      showCard(card.text, card.label + " · " + card.deckName);
    }
    function pass() {
      if (!play || !play.current) return;
      draw();
    }
    function renderPrint(kit) {
      printTitle.textContent = kit.name + " — printable cards (" + kit.cards.length + ")";
      printGrid.innerHTML = "";
      kit.cards.forEach(function (c) {
        var div = document.createElement("div");
        div.className = "print-card";
        var kind = document.createElement("span");
        kind.className = "pc-kind"; kind.textContent = (c.label + " — " + c.deckName).toUpperCase();
        var p = document.createElement("p"); p.textContent = c.text;
        div.appendChild(kind); div.appendChild(p);
        printGrid.appendChild(div);
      });
    }

    /* ------------------------------------------------ saved kits list */
    function renderList() {
      var kits = store.listKits();
      listEl.innerHTML = "";
      if (!kits.length) {
        var p = document.createElement("p");
        p.className = "small";
        p.textContent = "No saved kits yet. Tick some decks above, then tap Build & save my kit — it will be saved on this device only.";
        listEl.appendChild(p);
        return;
      }
      kits.forEach(function (kit) {
        var row = document.createElement("div");
        row.className = "kit-saved-row";
        var info = document.createElement("span");
        var strong = document.createElement("strong"); strong.textContent = kit.name;
        var meta = document.createElement("span"); meta.className = "small";
        meta.textContent = " — " + kit.cards.length + " cards · " + kit.players + " players · saved on this device";
        info.appendChild(strong); info.appendChild(meta);
        var playBtn = document.createElement("button");
        playBtn.type = "button"; playBtn.className = "btn"; playBtn.textContent = "Play this kit";
        playBtn.addEventListener("click", function () { startPlay(kit); });
        var delBtn = document.createElement("button");
        delBtn.type = "button"; delBtn.className = "btn ghost"; delBtn.textContent = "Delete";
        delBtn.addEventListener("click", function () {
          store.deleteKit(kit.id);
          if (play && play.kit.id === kit.id) { play = null; playWrap.hidden = true; }
          renderList();
        });
        row.appendChild(info); row.appendChild(playBtn); row.appendChild(delBtn);
        listEl.appendChild(row);
      });
    }

    document.querySelector("[data-kit-build]").addEventListener("click", function () {
      var slugs = selectedSlugs();
      if (!slugs.length) { statusEl.textContent = "Tick at least one deck first."; return; }
      var settings = normalizeSettings({ players: playersEl.value, deckSlugs: slugs });
      store.saveSettings(settings);
      var cards = buildKit(allDecks(), slugs, Math.random);
      var name = (nameEl.value || "").trim() || "My Party Kit";
      if (Extras) {
        var nameChk = Extras.checkClean(name);
        if (!nameChk.ok) { statusEl.textContent = nameChk.message; return; }
      }
      var kit = {
        id: "kit-" + Date.now().toString(36),
        name: name,
        players: settings.players,
        deckSlugs: slugs,
        cards: cards
      };
      if (!store.saveKit(kit)) {
        statusEl.textContent = "Your browser would not save the kit (storage may be full or blocked). You can still play it now.";
      } else {
        statusEl.textContent = "Saved on this device only — " + cards.length + " cards. Nothing was uploaded anywhere.";
      }
      renderList();
      startPlay(kit);
    });
    document.querySelector("[data-kit-draw]").addEventListener("click", draw);
    document.querySelector("[data-kit-pass]").addEventListener("click", pass);
    document.querySelector("[data-kit-shuffle]").addEventListener("click", function () {
      if (play) startPlay(play.kit, play.current ? play.current.text : null);
    });
    var kitShareStatus = document.querySelector("[data-kit-share-status]");
    var kitCopyBtn = document.querySelector("[data-kit-copy]");
    if (kitCopyBtn) kitCopyBtn.addEventListener("click", function () {
      if (!play || !play.current) { if (kitShareStatus) kitShareStatus.textContent = "Draw a card first, then copy it."; return; }
      if (Extras) Extras.copyText(play.current.text).then(function (ok) {
        if (kitShareStatus) kitShareStatus.textContent = ok ? "Card copied — paste it anywhere." : "Copying was blocked by the browser — long-press the card text to copy it.";
      });
    });
    var kitShareBtn = document.querySelector("[data-kit-share]");
    if (kitShareBtn) kitShareBtn.addEventListener("click", function () {
      if (!play || !play.current) { if (kitShareStatus) kitShareStatus.textContent = "Draw a card first, then share it."; return; }
      if (Extras) Extras.shareCard(play.current.text, document.title).then(function (msg) {
        if (kitShareStatus && msg) kitShareStatus.textContent = msg;
      });
    });
    document.querySelector("[data-kit-print]").addEventListener("click", function () { window.print(); });

    /* Wave D: TV mode + session scores on the kit play area */
    var playBoxEl = document.querySelector("[data-kit-playbox]");
    var extrasHandle = (Extras && playBoxEl) ? Extras.attachPlayExtras(playBoxEl, {
      storageKey: "pqh.score-session.v1:my-party-kit",
      onAdvance: function () { draw(); }
    }) : null;
    if (extrasHandle) {
      var origDraw = draw;
      draw = function () { origDraw(); extrasHandle.notifyAdvance(); };
      document.querySelector("[data-kit-draw]").addEventListener("click", function () { extrasHandle.notifyAdvance(); });
    }

    /* ------------------------------------------ custom deck builder */
    var cNameEl = document.querySelector("[data-custom-name]");
    var cQEl = document.querySelector("[data-custom-question]");
    var cPendingEl = document.querySelector("[data-custom-pending]");
    var cStatusEl = document.querySelector("[data-custom-status]");
    var cListEl = document.querySelector("[data-custom-list]");
    var cSaveBtn = document.querySelector("[data-custom-save]");
    var pending = [];
    var editingId = null;
    function renderPending() {
      if (!cPendingEl) return;
      cPendingEl.innerHTML = "";
      if (!pending.length) {
        var p = document.createElement("p");
        p.className = "small";
        p.textContent = "No questions yet. Type a question and tap Add question — each one is checked against the same clean list as our own cards before it can be added.";
        cPendingEl.appendChild(p);
        return;
      }
      pending.forEach(function (q, idx) {
        var row = document.createElement("div");
        row.className = "kit-saved-row";
        var span = document.createElement("span"); span.textContent = (idx + 1) + ". " + q;
        var rm = document.createElement("button");
        rm.type = "button"; rm.className = "btn ghost"; rm.textContent = "Remove";
        rm.addEventListener("click", function () { pending.splice(idx, 1); renderPending(); });
        row.appendChild(span); row.appendChild(rm);
        cPendingEl.appendChild(row);
      });
    }
    function renderCustomList() {
      if (!cListEl || !customStore) return;
      cListEl.innerHTML = "";
      var list = customStore.listDecks();
      if (!list.length) {
        var p = document.createElement("p");
        p.className = "small";
        p.textContent = "No custom decks saved yet. Your decks stay on this device only — never uploaded, no account, and clearing browser storage deletes them.";
        cListEl.appendChild(p);
        return;
      }
      list.forEach(function (deck) {
        var row = document.createElement("div");
        row.className = "kit-saved-row";
        var info = document.createElement("span");
        var strong = document.createElement("strong"); strong.textContent = deck.name;
        var meta = document.createElement("span"); meta.className = "small";
        meta.textContent = " — " + deck.questions.length + (deck.questions.length === 1 ? " question" : " questions") + " · saved on this device only · tick it in the kit builder above to mix it in";
        info.appendChild(strong); info.appendChild(meta);
        var editBtn = document.createElement("button");
        editBtn.type = "button"; editBtn.className = "btn"; editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
          editingId = deck.id;
          cNameEl.value = deck.name;
          pending = deck.questions.slice();
          if (cSaveBtn) cSaveBtn.textContent = "Save changes to this deck";
          renderPending();
          cStatusEl.textContent = "Editing “" + deck.name + "”. Change the name or questions, then save.";
          cNameEl.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        var delBtn = document.createElement("button");
        delBtn.type = "button"; delBtn.className = "btn ghost"; delBtn.textContent = "Delete";
        delBtn.addEventListener("click", function () {
          customStore.deleteDeck(deck.id);
          if (editingId === deck.id) { editingId = null; pending = []; cNameEl.value = ""; if (cSaveBtn) cSaveBtn.textContent = "Save my custom deck"; renderPending(); }
          cStatusEl.textContent = "Deleted “" + deck.name + "” from this device.";
          renderCustomList(); renderCustomCheckboxes(); refreshCount();
        });
        row.appendChild(info); row.appendChild(editBtn); row.appendChild(delBtn);
        cListEl.appendChild(row);
      });
    }
    var cAddBtn = document.querySelector("[data-custom-add]");
    if (cAddBtn && cQEl && customStore) {
      cAddBtn.addEventListener("click", function () {
        var q = cQEl.value.trim();
        if (!q) { cStatusEl.textContent = "Type a question first."; return; }
        var chk = Extras.checkClean(q);
        if (!chk.ok) { cStatusEl.textContent = chk.message; return; }
        pending.push(q);
        cQEl.value = "";
        cStatusEl.textContent = "Added — that question passed the clean check.";
        renderPending();
        cQEl.focus();
      });
    }
    if (cSaveBtn && customStore) {
      cSaveBtn.addEventListener("click", function () {
        var res = editingId
          ? customStore.updateDeck(editingId, cNameEl.value, pending)
          : customStore.createDeck(cNameEl.value, pending);
        if (!res.ok) { cStatusEl.textContent = res.message; return; }
        cStatusEl.textContent = "Saved on this device only — “" + res.deck.name + "” (" + res.deck.questions.length + (res.deck.questions.length === 1 ? " question" : " questions") + "). Nothing was uploaded. Tick it in the kit builder above to mix it with the built-in decks.";
        editingId = null; pending = []; cNameEl.value = "";
        cSaveBtn.textContent = "Save my custom deck";
        renderPending(); renderCustomList(); renderCustomCheckboxes(); refreshCount();
      });
    }
    renderPending();
    renderCustomList();

    renderList();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initKitPage);
    } else { initKitPage(); }
  }
})(typeof window !== "undefined" ? window : globalThis);
