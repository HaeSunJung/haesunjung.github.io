/* Tabs, colour theme, the publication cell (year picker + list) and the paper map.
   Data: data/publications.js (papers) and data/paper-map.js (map coordinates). */
(function () {
  "use strict";

  var ME = "Jung, H. S.";
  var TOPICS = { crypto: "Crypto & finance", esg: "ESG", society: "AI & society" };
  var TOPIC_ICONS = { crypto: "chart-candlestick", esg: "leaf", society: "users-round" };
  var TOPIC_ORDER = ["crypto", "esg", "society"];
  var TYPE_NAMES = { journal: "journal article", conference: "conference paper" };
  var VIEWS = ["about", "publications", "projects", "awards", "teaching"];
  var THEME_COLORS = { light: "#eceeec", dark: "#090d0b" };
  var SVG_NS = "http://www.w3.org/2000/svg";
  var SITE_TITLE = document.title;
  var root = document.documentElement;

  /* ---------- Small helpers ---------- */
  function byId(id) { return document.getElementById(id); }
  function all(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function svg(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (name) { node.setAttribute(name, attrs[name]); });
    return node;
  }
  function icon(name) {
    var node = svg("svg", { "class": "icon", "aria-hidden": "true" });
    node.appendChild(svg("use", { href: "#i-" + name }));
    return node;
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ---------- Data: number the papers J1, J2 ... and C1, C2 ... from oldest to newest ---------- */
  var pubs = (window.PUBLICATIONS || []).slice();
  var counters = { journal: 0, conference: 0 };
  for (var i = pubs.length - 1; i >= 0; i--) {
    var entry = pubs[i];
    if (!TOPICS[entry.topic]) entry.topic = "society";
    if (entry.type !== "conference") entry.type = "journal";
    counters[entry.type] += 1;
    entry.tag = (entry.type === "journal" ? "J" : "C") + counters[entry.type];
    entry.id = "pub-" + entry.tag.toLowerCase();
    entry.order = pubs.length - 1 - i; // 0 = oldest
    entry.pos = null;
    entry.near = [];
  }

  var years = [];
  pubs.forEach(function (p) {
    if (years.indexOf(p.year) === -1) years.push(p.year);
  });
  years.sort(function (a, b) { return b - a; });

  /* Map coordinates are matched to papers by title: lower case, letters and digits only
     (the same rule as tools/build_map.py). */
  var mapData = window.PAPER_MAP || null;
  var links = [];
  (function attachMap() {
    var pattern = null;
    try { pattern = new RegExp("[^\\p{L}\\p{N}]+", "gu"); } catch (error) { pattern = null; }
    if (!mapData || !mapData.points || !pattern) return;
    var byKey = {};
    pubs.forEach(function (p) {
      var key = String(p.title).toLowerCase().replace(pattern, "");
      var xy = mapData.points[key];
      if (xy && xy.length === 2) {
        p.pos = { x: Number(xy[0]), y: Number(xy[1]) };
        byKey[key] = p;
      }
    });
    (mapData.links || []).forEach(function (link) {
      var a = byKey[link[0]];
      var b = byKey[link[1]];
      if (!a || !b || a === b) return;
      var weight = Number(link[2]) || 0;
      links.push({ a: a, b: b, w: weight });
      a.near.push({ p: b, w: weight });
      b.near.push({ p: a, w: weight });
    });
    pubs.forEach(function (p) { p.near.sort(function (x, y) { return y.w - x.w; }); });
  })();
  var placed = pubs.filter(function (p) { return p.pos; });
  var hasMap = placed.length >= 3;

  var state = {
    view: "about",
    year: years.length ? String(years[0]) : "all", // the newest year is open first
    topic: "all",
    mode: "list",   // "list" or "map"
    selected: null, // id of the paper chosen on the map
    listYear: null  // the year the list was on before the map opened
  };

  function findPub(id) {
    for (var k = 0; k < pubs.length; k++) if (pubs[k].id === id) return pubs[k];
    return null;
  }
  function inYear(p) { return state.year === "all" || String(p.year) === state.year; }
  function inTopic(p) { return state.topic === "all" || p.topic === state.topic; }
  function matches(p) { return inYear(p) && inTopic(p); }

  /* ---------- Elements ---------- */
  var stage = document.querySelector(".stage");
  var tabs = byId("tabs");
  var yearsBox = byId("years");
  var listPane = byId("publist");
  var mapPane = byId("pubmap");
  var listBox = byId("pubs");
  var scroller = byId("pub-scroll");
  var heading = byId("pub-heading");
  var mapHeading = byId("map-heading");
  var emptyLine = byId("pub-empty");
  var emptyText = byId("pub-empty-text");
  var statusLine = byId("pub-status");
  var mapCanvas = byId("map-canvas");
  var bigMap = byId("map-svg");
  var mapCard = byId("map-card");
  var miniBox = byId("mini-map");
  var miniMap = byId("mini-svg");
  var tip = byId("tip");

  /* ---------- Pieces of one paper ---------- */
  function tile(p) {
    var node = el("span", "tile tile--" + p.topic + (p.type === "conference" ? " tile--hollow" : ""));
    node.appendChild(icon(TOPIC_ICONS[p.topic]));
    return node;
  }

  function titleNode(p, tag) {
    var title = el(tag, "pub__title");
    if (/[가-힣]/.test(p.title)) title.lang = "ko";
    if (p.doi) {
      var link = el("a", null, p.title);
      link.href = "https://doi.org/" + p.doi;
      link.rel = "noopener";
      title.appendChild(link);
    } else {
      title.textContent = p.title;
    }
    return title;
  }

  function authorsNode(text) {
    var node = el("p", "pub__authors");
    String(text || "").split(ME).forEach(function (part, index) {
      if (index > 0) node.appendChild(el("b", null, ME));
      if (part) node.appendChild(document.createTextNode(part));
    });
    return node;
  }

  function venueNode(p, withYear) {
    var venue = el("p", "pub__venue");
    venue.appendChild(el("i", null, p.venue));
    // Word joiners keep page ranges such as 1339–1357 on one line.
    if (p.details) venue.appendChild(document.createTextNode(", " + p.details.replace(/(\d)–(\d)/g, "$1⁠–⁠$2")));
    if (withYear) venue.appendChild(document.createTextNode(" (" + p.year + ")"));
    return venue;
  }

  function pubNode(p) {
    var item = el("li", "pub");
    item.id = p.id;

    var lead = el("div", "pub__lead");
    lead.appendChild(tile(p));
    lead.appendChild(el("span", "pub__num", p.tag));
    lead.appendChild(el("span", "visually-hidden", ", " + TOPICS[p.topic] + ", " + TYPE_NAMES[p.type]));
    item.appendChild(lead);

    var body = el("div", "pub__body");
    body.appendChild(titleNode(p, "h4"));
    body.appendChild(authorsNode(p.authors));
    body.appendChild(venueNode(p, false));
    if (p.note) body.appendChild(el("p", "pub__note", p.note));
    item.appendChild(body);

    if (p.doi) {
      // Same destination as the title link, shown for readers who look for a DOI button.
      var doi = el("a", "pub__doi", "DOI");
      doi.href = "https://doi.org/" + p.doi;
      doi.rel = "noopener";
      doi.tabIndex = -1;
      doi.setAttribute("aria-hidden", "true");
      doi.appendChild(icon("arrow-up-right"));
      item.appendChild(doi);
    }
    return item;
  }

  /* ---------- Year picker ---------- */
  function yearButton(value, label, papers) {
    var button = el("button", "year");
    button.type = "button";
    button.dataset.year = value;
    button.appendChild(el("span", "year__label", label));
    button.appendChild(el("span", "year__count"));

    if (value !== "all") {
      var units = el("span", "year__units");
      units.setAttribute("aria-hidden", "true");
      papers.slice().sort(function (a, b) {
        return (TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic)) ||
          ((a.type === "conference") - (b.type === "conference")) ||
          (a.order - b.order);
      }).forEach(function (p) {
        var unit = el("i", p.type === "conference" ? "is-conf" : null);
        unit.dataset.topic = p.topic;
        unit.style.setProperty("--c", "var(--" + p.topic + ")");
        units.appendChild(unit);
      });
      button.appendChild(units);
    }
    return button;
  }

  function renderYears() {
    if (!yearsBox) return;
    years.forEach(function (year) {
      yearsBox.appendChild(yearButton(String(year), String(year), pubs.filter(function (p) { return p.year === year; })));
    });
    yearsBox.appendChild(yearButton("all", "All years", pubs));
  }

  function updateYears() {
    all(".year", yearsBox).forEach(function (button) {
      var value = button.dataset.year;
      var papers = pubs.filter(function (p) { return value === "all" || String(p.year) === value; });
      var matching = papers.filter(inTopic).length;
      button.setAttribute("aria-pressed", String(value === state.year));
      button.querySelector(".year__count").textContent = matching;
      button.setAttribute("aria-label",
        (value === "all" ? "All years" : value) + ", " +
        (state.topic === "all" ? plural(papers.length, "publication") : matching + " of " + plural(papers.length, "publication")));
      all(".year__units i", button).forEach(function (unit) {
        unit.classList.toggle("is-dim", state.topic !== "all" && unit.dataset.topic !== state.topic);
      });
    });
  }

  function updateTools() {
    all(".chip[data-topic]").forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.dataset.topic === state.topic));
    });
    all(".seg__btn[data-mode]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.mode === state.mode));
    });
  }

  /* ---------- Paper list for the chosen year and topic ---------- */
  function renderList() {
    if (!listBox) return;
    var shown = pubs.filter(matches);
    var yearName = state.year === "all" ? "All years" : state.year;
    var summary = plural(shown.length, "publication") + (state.topic === "all" ? "" : " in " + TOPICS[state.topic]);

    listBox.textContent = "";
    var lastYear = null;
    shown.forEach(function (p) {
      if (state.year === "all" && p.year !== lastYear) {
        listBox.appendChild(el("li", "pubs__year", String(p.year)));
        lastYear = p.year;
      }
      listBox.appendChild(pubNode(p));
    });
    if (scroller) {
      scroller.scrollTop = 0;
      // Restart the short fade so a new year visibly replaces the old one.
      scroller.classList.remove("is-swapping");
      void scroller.offsetWidth;
      scroller.classList.add("is-swapping");
    }

    if (heading) {
      heading.textContent = yearName;
      heading.appendChild(el("span", null, summary));
    }
    if (emptyLine) {
      emptyLine.hidden = shown.length !== 0;
      if (emptyText) emptyText.textContent = "No " + (TOPICS[state.topic] || "") + " publications in " + yearName.toLowerCase() + ".";
    }
    if (statusLine) statusLine.textContent = yearName + ": " + summary;
    updateHints();
  }

  function flash(id) {
    var node = byId(id);
    if (!node) return;
    node.scrollIntoView({ block: "center" });
    node.classList.add("is-target");
    window.setTimeout(function () { node.classList.remove("is-target"); }, 1800);
  }

  /* ---------- Paper map ---------- */
  var bigNodes = [];
  var miniNodes = [];

  // Turn 0..1 coordinates into pixels, then nudge dots apart so that none overlap.
  function layout(width, height, pad, minDist) {
    var nodes = placed.map(function (p) {
      return {
        p: p,
        x: pad.left + p.pos.x * (width - pad.left - pad.right),
        y: pad.top + p.pos.y * (height - pad.top - pad.bottom)
      };
    });
    for (var pass = 0; pass < 60; pass++) {
      var moved = false;
      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var dx = nodes[b].x - nodes[a].x;
          var dy = nodes[b].y - nodes[a].y;
          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance >= minDist) continue;
          if (distance < 0.01) { dx = 1; dy = (a + b) % 2 ? 0.4 : -0.4; distance = Math.sqrt(dx * dx + dy * dy); }
          var push = (minDist - distance) / 2;
          nodes[a].x -= dx / distance * push; nodes[a].y -= dy / distance * push;
          nodes[b].x += dx / distance * push; nodes[b].y += dy / distance * push;
          moved = true;
        }
      }
      nodes.forEach(function (n) {
        n.x = Math.min(width - pad.right, Math.max(pad.left, n.x));
        n.y = Math.min(height - pad.bottom, Math.max(pad.top, n.y));
      });
      if (!moved) break;
    }
    return nodes;
  }

  function nodeLabel(p) {
    return p.tag + ". " + p.title + ". " + TOPICS[p.topic] + ", " + TYPE_NAMES[p.type] + ", " + p.year + ".";
  }

  function drawMap(target, options) {
    var box = target.getBoundingClientRect();
    var width = Math.round(box.width);
    var height = Math.round(box.height);
    target.textContent = "";
    if (width < 80 || height < 80) return [];
    target.setAttribute("viewBox", "0 0 " + width + " " + height);

    var nodes = layout(width, height, options.pad, options.r * 2 + options.gap);
    var lookup = {};
    nodes.forEach(function (n) { lookup[n.p.id] = n; });

    var linkLayer = svg("g", { "class": "map__links" });
    links.forEach(function (link) {
      var a = lookup[link.a.id];
      var b = lookup[link.b.id];
      if (!a || !b) return;
      var line = svg("line", {
        "class": "map__link", x1: a.x.toFixed(1), y1: a.y.toFixed(1), x2: b.x.toFixed(1), y2: b.y.toFixed(1),
        "data-a": link.a.id, "data-b": link.b.id
      });
      // Stronger similarity draws a firmer line.
      line.style.setProperty("--o", (0.4 + Math.min(link.w, 0.3) / 0.3 * 0.5).toFixed(2));
      linkLayer.appendChild(line);
    });
    target.appendChild(linkLayer);

    var ranks = nodes.slice().sort(function (a, b) { return a.x - b.x; });
    var nodeLayer = svg("g", { "class": "map__nodes" });
    nodes.forEach(function (n, index) {
      var group = svg("g", {
        "class": "node node--" + n.p.type,
        transform: "translate(" + n.x.toFixed(1) + " " + n.y.toFixed(1) + ")",
        "data-pub": n.p.id
      });
      group.style.setProperty("--c", "var(--" + n.p.topic + ")");
      group.style.setProperty("--i", ranks.indexOf(n));
      group.appendChild(svg("circle", { "class": "node__halo", r: (options.r * 2.2).toFixed(1) }));
      group.appendChild(svg("circle", { "class": "node__ring", r: options.r + 4 }));
      group.appendChild(svg("circle", { "class": "node__dot", r: options.r }));
      if (options.labels) {
        var onRight = n.x < width - 44;
        var label = svg("text", {
          "class": "node__tag", x: onRight ? options.r + 5 : -(options.r + 5), y: 3.6,
          "text-anchor": onRight ? "start" : "end"
        });
        label.textContent = n.p.tag;
        group.appendChild(label);
      }
      if (options.interactive) {
        group.setAttribute("role", "button");
        group.setAttribute("tabindex", index === 0 ? "0" : "-1");
        group.setAttribute("aria-label", nodeLabel(n.p));
      }
      nodeLayer.appendChild(group);
    });
    target.appendChild(nodeLayer);
    return nodes;
  }

  // Highlight one paper with its linked papers (hover, keyboard focus or selection).
  function spotlight(target, id) {
    if (!target) return;
    var anchor = id ? findPub(id) : null;
    var near = {};
    if (anchor) anchor.near.forEach(function (n) { near[n.p.id] = true; });
    target.classList.toggle("has-focus", !!anchor);
    all(".node", target).forEach(function (node) {
      var pub = node.getAttribute("data-pub");
      node.classList.toggle("is-hot", !!anchor && pub === id);
      node.classList.toggle("is-near", !!anchor && !!near[pub]);
    });
    all(".map__link", target).forEach(function (line) {
      line.classList.toggle("is-on", !!anchor && (line.getAttribute("data-a") === id || line.getAttribute("data-b") === id));
    });
  }

  function refreshBigMap() {
    if (!bigMap) return;
    var dim = {};
    placed.forEach(function (p) { dim[p.id] = !matches(p); });
    all(".node", bigMap).forEach(function (node) {
      var pub = node.getAttribute("data-pub");
      node.classList.toggle("is-dim", !!dim[pub]);
      node.classList.toggle("is-selected", pub === state.selected);
    });
    all(".map__link", bigMap).forEach(function (line) {
      line.classList.toggle("is-dim", !!dim[line.getAttribute("data-a")] || !!dim[line.getAttribute("data-b")]);
    });
    spotlight(bigMap, state.selected);

    var shown = placed.filter(matches).length;
    var filtered = state.year !== "all" || state.topic !== "all";
    var summary = filtered ? shown + " of " + plural(placed.length, "paper") + " highlighted" : plural(placed.length, "paper");
    if (mapHeading) {
      mapHeading.textContent = "Paper map";
      mapHeading.appendChild(el("span", null, summary));
    }
    if (statusLine) statusLine.textContent = "Paper map: " + summary;
  }

  function drawBigMap(animate) {
    if (!bigMap || !hasMap || state.mode !== "map" || state.view !== "publications") return;
    bigNodes = drawMap(bigMap, {
      r: 7, gap: 10, labels: true, interactive: true,
      pad: { top: 26, right: 40, bottom: 26, left: 26 }
    });
    refreshBigMap();
    placeMapCard();
    if (animate && !reducedMotion()) {
      bigMap.classList.add("is-entering");
      window.setTimeout(function () { bigMap.classList.remove("is-entering"); }, 1300);
    }
  }

  function drawMiniMap() {
    if (!miniBox || !miniMap || !hasMap) return;
    if (window.getComputedStyle(miniBox).display === "none") return;
    // The card gives the map whatever height is left over, so measure it in its full state.
    miniBox.classList.remove("is-collapsed", "is-headless");
    var box = miniBox.getBoundingClientRect();
    var head = miniBox.firstElementChild.getBoundingClientRect();
    // Below this the dots are not worth showing; the heading stays as a link if at least that fits.
    var roomy = miniMap.getBoundingClientRect().height >= 76;
    miniBox.classList.toggle("is-collapsed", !roomy);
    miniBox.classList.toggle("is-headless", !roomy && head.bottom > box.bottom + 0.5);
    if (!roomy) { miniMap.textContent = ""; miniNodes = []; return; }
    miniNodes = drawMap(miniMap, {
      r: 4.5, gap: 3, labels: false, interactive: false,
      pad: { top: 10, right: 10, bottom: 10, left: 10 }
    });
  }

  /* The card for the paper chosen on the map */
  function renderMapCard() {
    if (!mapCard) return;
    var p = state.selected ? findPub(state.selected) : null;
    mapCard.textContent = "";
    mapCard.hidden = !p;
    if (!p) return;

    var head = el("div", "mapcard__head");
    head.appendChild(tile(p));
    head.appendChild(el("b", null, p.tag));
    head.appendChild(el("span", null, TOPICS[p.topic] + ", " + TYPE_NAMES[p.type]));
    var close = el("button", "iconbtn iconbtn--sm");
    close.type = "button";
    close.id = "map-card-close";
    close.setAttribute("aria-label", "Close paper details");
    close.appendChild(icon("x"));
    head.appendChild(close);
    mapCard.appendChild(head);

    mapCard.appendChild(titleNode(p, "h4"));
    mapCard.appendChild(authorsNode(p.authors));
    mapCard.appendChild(venueNode(p, true));

    var foot = el("div", "mapcard__foot");
    if (p.near.length) {
      foot.appendChild(el("span", null, "Most similar"));
      p.near.slice(0, 3).forEach(function (n) {
        var button = el("button", "minitag");
        button.type = "button";
        button.dataset.pub = n.p.id;
        button.setAttribute("aria-label", "Show " + n.p.tag + ": " + n.p.title);
        var mark = el("span", "swatch" + (n.p.type === "conference" ? " swatch--hollow" : ""));
        mark.style.setProperty("--c", "var(--" + n.p.topic + ")");
        button.appendChild(mark);
        button.appendChild(document.createTextNode(n.p.tag));
        foot.appendChild(button);
      });
    }
    var show = el("button", "btn");
    show.type = "button";
    show.id = "map-card-list";
    show.appendChild(icon("list"));
    show.appendChild(document.createTextNode("Show in list"));
    foot.appendChild(show);
    mapCard.appendChild(foot);
    placeMapCard();
  }

  // Keep the card away from the chosen dot: if the dot sits low, the card moves to the top.
  function placeMapCard() {
    if (!mapCard || mapCard.hidden || !mapCanvas) return;
    var chosen = null;
    bigNodes.forEach(function (n) { if (n.p.id === state.selected) chosen = n; });
    var height = mapCanvas.getBoundingClientRect().height;
    mapCard.classList.toggle("is-top", !!chosen && height > 0 && chosen.y > height * 0.5);
  }

  function selectOnMap(id) {
    state.selected = id;
    renderMapCard();
    refreshBigMap();
  }

  /* Tooltip shared by both maps */
  function showTip(node) {
    var p = findPub(node.getAttribute("data-pub"));
    if (!p || !tip) return;
    tip.textContent = "";
    tip.appendChild(el("div", "tip__title", p.title));
    var meta = el("div", "tip__meta");
    var key = el("span", "tip__key");
    key.style.setProperty("--c", "var(--" + p.topic + ")");
    meta.appendChild(key);
    meta.appendChild(el("span", null, p.tag + ", " + p.venue + ", " + p.year));
    tip.appendChild(meta);

    var box = node.querySelector(".node__dot").getBoundingClientRect();
    var width = tip.offsetWidth;
    var height = tip.offsetHeight;
    var view = root.clientWidth;
    var left = box.left + box.width / 2 - width / 2;
    left = Math.max(10, Math.min(left, view - width - 10));
    var top = box.top - height - 10;
    if (top < 8) top = box.bottom + 10;
    tip.style.left = Math.round(left + window.scrollX) + "px";
    tip.style.top = Math.round(top + window.scrollY) + "px";
    tip.classList.add("is-on");
  }
  function hideTip() { if (tip) tip.classList.remove("is-on"); }

  // Arrow keys move to the nearest dot in that direction.
  function neighbourInDirection(id, key) {
    var from = null;
    bigNodes.forEach(function (n) { if (n.p.id === id) from = n; });
    if (!from) return null;
    var best = null;
    var bestScore = Infinity;
    bigNodes.forEach(function (n) {
      if (n === from) return;
      var dx = n.x - from.x;
      var dy = n.y - from.y;
      var along = key === "ArrowRight" ? dx : key === "ArrowLeft" ? -dx : key === "ArrowDown" ? dy : -dy;
      var across = key === "ArrowRight" || key === "ArrowLeft" ? Math.abs(dy) : Math.abs(dx);
      if (along <= 2) return;
      var score = along + across * 2.2;
      if (score < bestScore) { bestScore = score; best = n; }
    });
    return best;
  }

  // The dot nearest to the pointer, within reach. Dots can sit close together,
  // so the nearest one wins rather than whichever happens to be drawn on top.
  function nodeNear(target, nodes, event, reach) {
    var box = target.getBoundingClientRect();
    var x = event.clientX - box.left;
    var y = event.clientY - box.top;
    var best = null;
    var bestDistance = reach;
    nodes.forEach(function (n) {
      var distance = Math.sqrt((n.x - x) * (n.x - x) + (n.y - y) * (n.y - y));
      if (distance < bestDistance) { bestDistance = distance; best = n; }
    });
    return best ? target.querySelector('.node[data-pub="' + best.p.id + '"]') : null;
  }

  function bindMaps() {
    [
      { target: bigMap, nodes: function () { return bigNodes; }, reach: 18, resting: function () { return state.selected; } },
      { target: miniMap, nodes: function () { return miniNodes; }, reach: 12, resting: function () { return null; } }
    ].forEach(function (map) {
      if (!map.target) return;
      var hovered = null;
      map.target.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        var node = nodeNear(map.target, map.nodes(), event, map.reach);
        var id = node ? node.getAttribute("data-pub") : null;
        if (id === hovered) return;
        hovered = id;
        map.target.style.cursor = node ? "pointer" : "";
        if (node) {
          spotlight(map.target, id);
          showTip(node);
        } else {
          spotlight(map.target, map.resting());
          hideTip();
        }
      });
      map.target.addEventListener("pointerleave", function () {
        if (hovered === null) return;
        hovered = null;
        map.target.style.cursor = "";
        spotlight(map.target, map.resting());
        hideTip();
      });
    });

    if (miniMap) {
      miniMap.addEventListener("click", function (event) {
        var node = nodeNear(miniMap, miniNodes, event, 16);
        if (!node) return;
        hideTip();
        openMap(node.getAttribute("data-pub"));
      });
    }

    if (bigMap) {
      bigMap.addEventListener("click", function (event) {
        var node = nodeNear(bigMap, bigNodes, event, 24);
        if (!node) return;
        hideTip(); // the card below now carries the details
        selectOnMap(node.getAttribute("data-pub"));
      });
      bigMap.addEventListener("focusin", function (event) {
        var node = event.target.closest(".node");
        if (!node || !node.matches(":focus-visible")) return;
        spotlight(bigMap, node.getAttribute("data-pub"));
        showTip(node);
      });
      bigMap.addEventListener("focusout", function () {
        spotlight(bigMap, state.selected);
        hideTip();
      });
      bigMap.addEventListener("keydown", function (event) {
        var node = event.target.closest(".node");
        if (!node) return;
        var id = node.getAttribute("data-pub");
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectOnMap(id);
          return;
        }
        if (event.key.indexOf("Arrow") !== 0) return;
        var next = neighbourInDirection(id, event.key);
        if (!next) return;
        event.preventDefault();
        var nextNode = bigMap.querySelector('.node[data-pub="' + next.p.id + '"]');
        node.setAttribute("tabindex", "-1");
        nextNode.setAttribute("tabindex", "0");
        nextNode.focus();
      });
    }

    if (window.ResizeObserver) {
      var pending = false;
      var observer = new ResizeObserver(function () {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(function () {
          pending = false;
          drawBigMap(false);
          drawMiniMap();
        });
      });
      if (mapCanvas) observer.observe(mapCanvas);
      if (miniBox) observer.observe(miniBox);
    }
  }

  /* ---------- List or map ---------- */
  function setMode(mode, animate) {
    if (mode === "map" && !hasMap) mode = "list";
    var changed = state.mode !== mode;
    state.mode = mode;
    if (changed && mode === "map" && state.year !== "all") {
      // The map opens with every year lit; the list remembers where it was.
      state.listYear = state.year;
      state.year = "all";
    } else if (changed && mode === "list") {
      if (state.year === "all" && state.listYear) state.year = state.listYear;
      state.listYear = null;
    }
    if (listPane) listPane.hidden = mode !== "list";
    if (mapPane) mapPane.hidden = mode !== "map";
    hideTip();
    renderPublications(changed || animate);
  }

  function renderPublications(animateMap) {
    updateTools();
    updateYears();
    if (state.mode === "map") {
      renderMapCard();
      if (bigNodes.length && bigMap.childNodes.length && !animateMap) refreshBigMap();
      else window.requestAnimationFrame(function () { drawBigMap(true); });
    } else {
      renderList();
    }
  }

  function setAddress(hash) {
    if (window.location.hash === hash) return;
    try { window.history.replaceState(null, "", hash); } catch (error) { /* file:// pages may refuse */ }
  }

  function openMap(id) {
    state.selected = id || null;
    if (window.location.hash === "#map") {
      showView("publications", true);
      setMode("map", true);
    } else {
      window.location.hash = "#map";
    }
  }

  /* ---------- Scroll hint: fade the bottom edge while there is more below ---------- */
  var hintTargets = [];
  function updateHints() {
    hintTargets.forEach(function (node) {
      node.classList.toggle("has-more", node.scrollHeight - node.scrollTop - node.clientHeight > 6);
      // A view that scrolls inside the stage must be reachable by keyboard so arrow keys can scroll it.
      if (node.classList.contains("view")) {
        if (node.scrollHeight - node.clientHeight > 1) node.setAttribute("tabindex", "0");
        else node.removeAttribute("tabindex");
      }
    });
  }

  /* ---------- Tabs ---------- */
  function movePill() {
    if (!tabs) return;
    var link = tabs.querySelector('a[aria-current="page"]');
    if (!link) return;
    tabs.style.setProperty("--x", link.offsetLeft + "px");
    tabs.style.setProperty("--w", link.offsetWidth + "px");
    tabs.classList.add("has-pill");
    // On narrow screens the tab row scrolls sideways: keep the current tab in sight.
    var left = link.offsetLeft - 12;
    var right = link.offsetLeft + link.offsetWidth + 12;
    if (left < tabs.scrollLeft) tabs.scrollLeft = left;
    else if (right > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = right - tabs.clientWidth;
  }

  function showView(name, jumpToStage) {
    state.view = name;
    VIEWS.forEach(function (id) {
      var node = byId(id);
      if (!node) return;
      node.classList.toggle("is-active", id === name);
      if (id === name) node.scrollTop = 0;
    });
    all("a[data-view]", tabs).forEach(function (link) {
      if (link.dataset.view === name) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    movePill();

    var current = tabs && tabs.querySelector('a[aria-current="page"]');
    document.title = name === "about" || !current ? SITE_TITLE : current.textContent.trim() + " | Hae Sun Jung";

    // Where the page itself scrolls (phones, small windows), bring the top of the stage back into view.
    if (jumpToStage && stage) {
      var top = stage.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) window.scrollTo(0, top + window.scrollY - 8);
    }
    hideTip();
    updateHints();
  }

  function route(initial) {
    var hash = "";
    try { hash = decodeURIComponent(window.location.hash.replace(/^#/, "")); } catch (error) { hash = ""; }

    var view = "about";
    var mode = state.mode;
    var paper = null;
    if (VIEWS.indexOf(hash) !== -1) {
      view = hash;
    } else if (hash === "map" && hasMap) {
      view = "publications";
      mode = "map";
    } else if (/^pub-[jc]\d+$/.test(hash) && findPub(hash)) {
      // A link to one paper opens its year in the list and highlights it.
      view = "publications";
      mode = "list";
      paper = findPub(hash);
      state.listYear = null;
      state.year = String(paper.year);
      state.topic = "all";
    } else if (/^y\d{4}$/.test(hash) && years.indexOf(Number(hash.slice(1))) !== -1) {
      view = "publications";
      mode = "list";
      state.listYear = null;
      state.year = hash.slice(1);
    }

    showView(view, !initial || hash !== "");
    if (view === "publications") {
      if (mode === "list" && state.mode === "list") {
        if (paper) state.year = String(paper.year);
        renderPublications(false);
      } else {
        setMode(mode, true);
      }
    }
    if (paper) flash(paper.id);
  }

  /* ---------- Colour theme ---------- */
  var themeButton = byId("theme-toggle");
  function applyTheme(theme, remember) {
    root.setAttribute("data-theme", theme);
    if (remember) {
      try { window.localStorage.setItem("theme", theme); } catch (error) { /* private mode: keep it for this visit only */ }
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[theme]);
    if (themeButton) themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  function bindTheme() {
    if (!themeButton) return;
    themeButton.hidden = false;
    applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      // Cross-fade between themes where the browser can; otherwise switch at once.
      if (document.startViewTransition && !reducedMotion()) {
        document.startViewTransition(function () { applyTheme(next, true); });
      } else {
        applyTheme(next, true);
      }
    });
    // Follow the system setting until the visitor picks a theme here.
    if (window.matchMedia) {
      var query = window.matchMedia("(prefers-color-scheme: dark)");
      var follow = function (event) {
        var saved = null;
        try { saved = window.localStorage.getItem("theme"); } catch (error) { saved = null; }
        if (saved !== "light" && saved !== "dark") applyTheme(event.matches ? "dark" : "light", false);
      };
      if (query.addEventListener) query.addEventListener("change", follow);
    }
  }

  /* ---------- Events ---------- */
  function bind() {
    document.addEventListener("click", function (event) {
      var year = event.target.closest(".year[data-year]");
      if (year) {
        state.year = year.dataset.year;
        state.listYear = null;
        renderPublications(false);
        return;
      }

      var chip = event.target.closest(".chip[data-topic]");
      if (chip) {
        state.topic = chip.dataset.topic;
        renderPublications(false);
        return;
      }

      var modeButton = event.target.closest(".seg__btn[data-mode]");
      if (modeButton) {
        setMode(modeButton.dataset.mode, true);
        setAddress(state.mode === "map" ? "#map" : "#publications");
        return;
      }

      // Topic links on the profile card: open Publications with every year of that topic.
      var topic = event.target.closest(".topic[data-topic]");
      if (topic) {
        state.topic = topic.dataset.topic;
        state.year = "all";
        state.listYear = null;
        if (window.location.hash === "#publications") {
          event.preventDefault();
          showView("publications", true);
          renderPublications(false);
        }
        return;
      }

      if (event.target.closest(".card__maplink")) {
        event.preventDefault();
        openMap(null);
        return;
      }

      if (event.target.closest("#map-card-close")) {
        selectOnMap(null);
        return;
      }
      var similar = event.target.closest(".minitag[data-pub]");
      if (similar) {
        selectOnMap(similar.dataset.pub);
        return;
      }
      if (event.target.closest("#map-card-list")) {
        var paper = findPub(state.selected);
        if (!paper) return;
        state.topic = "all";
        state.listYear = null;
        state.mode = "list";
        state.year = String(paper.year);
        if (listPane) listPane.hidden = false;
        if (mapPane) mapPane.hidden = true;
        renderPublications(false);
        setAddress("#publications");
        flash(paper.id);
        return;
      }

      if (event.target.closest("#pub-clear")) {
        state.topic = "all";
        renderPublications(false);
      }
    });

    // Arrow keys move between the year buttons.
    if (yearsBox) {
      yearsBox.addEventListener("keydown", function (event) {
        var current = event.target.closest(".year");
        if (!current) return;
        var buttons = all(".year", yearsBox);
        var index = buttons.indexOf(current);
        var next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") next = buttons[index + 1];
        else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = buttons[index - 1];
        else if (event.key === "Home") next = buttons[0];
        else if (event.key === "End") next = buttons[buttons.length - 1];
        if (!next) return;
        event.preventDefault();
        next.focus();
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      hideTip();
      if (state.mode === "map" && state.selected) selectOnMap(null);
    });
    window.addEventListener("scroll", hideTip, { passive: true });
    window.addEventListener("hashchange", function () { route(false); });
    window.addEventListener("resize", function () {
      movePill();
      updateHints();
      if (!window.ResizeObserver) { drawBigMap(false); drawMiniMap(); }
    });

    // Printing shows the whole publication list, then the screen returns to what was open.
    var saved = null;
    window.addEventListener("beforeprint", function () {
      if (saved) return;
      saved = { year: state.year, topic: state.topic, mode: state.mode, listYear: state.listYear };
      state.year = "all";
      state.topic = "all";
      state.mode = "list";
      if (listPane) listPane.hidden = false;
      if (mapPane) mapPane.hidden = true;
      renderPublications(false);
    });
    window.addEventListener("afterprint", function () {
      if (!saved) return;
      state.year = saved.year;
      state.topic = saved.topic;
      state.mode = saved.mode;
      state.listYear = saved.listYear;
      saved = null;
      if (listPane) listPane.hidden = state.mode !== "list";
      if (mapPane) mapPane.hidden = state.mode !== "map";
      renderPublications(false);
    });
  }

  /* ---------- Start ---------- */
  if (pubs.length) {
    renderYears();
    TOPIC_ORDER.forEach(function (topic) {
      var slot = document.querySelector('[data-count="' + topic + '"]');
      if (slot) slot.textContent = pubs.filter(function (p) { return p.topic === topic; }).length;
    });
    ["pubcell", "topic-chips", "card-topics"].forEach(function (id) {
      var node = byId(id);
      if (node) node.hidden = false;
    });
  }
  if (hasMap) {
    ["mode-switch", "mini-map"].forEach(function (id) {
      var node = byId(id);
      if (node) node.hidden = false;
    });
    var method = byId("map-method");
    if (method) {
      var missing = pubs.length - placed.length;
      method.textContent = (mapData.method ? "Method: " + mapData.method + "." : "") +
        (missing > 0 ? " " + plural(missing, "newer paper") + (missing === 1 ? " is" : " are") + " not on the map yet." : "");
    }
  }

  hintTargets = all(".view").concat(scroller ? [scroller] : []);
  hintTargets.forEach(function (node) {
    node.classList.add("is-scrollable");
    node.addEventListener("scroll", updateHints, { passive: true });
  });

  bindTheme();
  bindMaps();
  bind();
  renderPublications(false);
  route(true);
  drawMiniMap();

  // Let the first position of the tab marker land without sliding, then animate later moves.
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { if (tabs) tabs.classList.add("is-ready"); });
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { movePill(); updateHints(); drawMiniMap(); });
  }
})();
