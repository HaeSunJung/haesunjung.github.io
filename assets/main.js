/* Hae Sun Jung homepage: tabs, counts, publication list and paper map.
   Data files: data/publications.js (the list) and data/paper-map.js (map positions, written by tools/build_map.py). */
(function () {
  "use strict";

  var ME = "Jung, H. S.";                 // shown in bold in author lists
  var MAP_W = 1000, MAP_H = 520;          // the map is laid out in a 1000 x 520 box
  var TOPICS = [
    { id: "crypto", label: "Crypto & finance", icon: '<path d="M9 5v4"/><rect width="4" height="6" x="7" y="9" rx="1"/><path d="M9 15v2"/><path d="M17 3v2"/><rect width="4" height="8" x="15" y="5" rx="1"/><path d="M17 13v3"/><path d="M3 3v16a2 2 0 0 0 2 2h16"/>' },
    { id: "esg", label: "ESG", icon: '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/>' },
    { id: "society", label: "AI & society", icon: '<path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/>' }
  ];
  var TOPIC = {};
  TOPICS.forEach(function (t) { TOPIC[t.id] = t; });
  var ARROW = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';

  function $(id) { return document.getElementById(id); }
  function all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
  function esc(text) {
    return String(text == null ? "" : text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- counts taken from the page itself (profile card numbers, list badges) ---------- */
  all("[data-count]").forEach(function (el) {
    var n = document.querySelectorAll(el.getAttribute("data-count")).length;
    if (n) el.textContent = n;
  });

  /* ---------- tabs ----------
     The address shows #about, #publications and so on, while the sections themselves are called
     panel-about, panel-publications …, so that opening such an address does not make the browser jump down the page. */
  var tabs = all('[role="tab"]');
  var onShow = {};                         // extra work when a tab opens
  function nameOf(tab) { return tab.getAttribute("aria-controls").replace("panel-", ""); }
  function showTab(id, focus) {
    tabs.forEach(function (tab) {
      var panel = $(tab.getAttribute("aria-controls"));
      var on = nameOf(tab) === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      panel.classList.toggle("is-active", on);
      panel.hidden = !on;
      if (on && focus) tab.focus();
    });
    if (onShow[id]) onShow[id]();
  }
  function tabIds() { return tabs.map(nameOf); }
  function go(id, focus) {
    showTab(id, focus);
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { go(nameOf(tab)); });
    tab.addEventListener("keydown", function (event) {
      var next = event.key === "ArrowRight" ? i + 1 : event.key === "ArrowLeft" ? i - 1 :
        event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      go(tabIds()[(next + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- publications ---------- */
  var PUBS = (window.PUBLICATIONS || []).slice();
  var MAP = window.PAPER_MAP || {};
  var hasMap = false;
  var state = { topic: "all", year: null, view: "list", sel: null };
  var setView = function () {};

  function route() {
    var hash = location.hash.replace("#", "");
    if (hash === "map" && hasMap) { setView("map"); showTab("publications"); return; }
    showTab(tabIds().indexOf(hash) > -1 ? hash : "about");
  }
  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);

  if (!PUBS.length) { route(); return; }

  function key(title) { return String(title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""); }
  function icon(topic, size) {
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"' + (size ? ' style="width:' + size + "px;height:" + size + 'px"' : "") + ">" + TOPIC[topic].icon + "</svg>";
  }

  /* numbering: the list is newest first, so the first journal article gets the highest J number */
  var journals = PUBS.filter(function (p) { return p.type !== "conference"; }).length;
  var nJ = journals, nC = PUBS.length - journals;
  PUBS.forEach(function (p) {
    if (!TOPIC[p.topic]) p.topic = "society";
    p.conference = p.type === "conference";
    p.id = p.conference ? "C" + nC-- : "J" + nJ--;
    p.key = key(p.title);
  });
  var byId = {}, byKey = {};
  PUBS.forEach(function (p) { byId[p.id] = p; byKey[p.key] = p; });
  if ($("stat-pubs")) $("stat-pubs").textContent = PUBS.length;
  if ($("stat-journals")) $("stat-journals").textContent = journals;

  /* "SCIE, JCR 2024 IF=6.9, Q1 (Top 5%) in …" becomes the badge "Q1 · Top 5%"; without a quartile the first index name is shown */
  function rank(note) {
    if (!note) return null;
    var q = note.match(/\bQ([1-4])\b/), top = note.match(/Top\s+([\d.]+\s?%)/i);
    if (q) return { label: "Q" + q[1] + (top ? " · Top " + top[1] : ""), tier: q[1] === "1" ? "q1" : q[1] === "2" ? "q2" : "q3" };
    return { label: note.split(",")[0].trim().split(" ")[0], tier: "" };
  }
  function authors(text) { return esc(text).split(esc(ME)).join("<strong>" + esc(ME) + "</strong>"); }
  function paper(p) {
    var r = rank(p.note);
    return '<li class="pub t-' + p.topic + '">' +
      '<div class="pub__mark"><span class="badge' + (p.conference ? " badge--hollow" : "") + '">' + icon(p.topic) + '</span><span class="pub__id">' + p.id + "</span></div>" +
      '<div class="pub__body"><p class="pub__title">' + esc(p.title) + "</p>" +
      '<p class="pub__authors">' + authors(p.authors) + "</p>" +
      '<p class="pub__venue"><i>' + esc(p.venue) + "</i>" + (p.details ? ", " + esc(p.details) : "") + "</p>" +
      (p.note ? '<p class="pub__note">' + esc(p.note) + "</p>" : "") + "</div>" +
      '<div class="pub__side">' + (r ? '<span class="pill' + (r.tier ? " pill--" + r.tier : "") + '">' + esc(r.label) + "</span>" : "") +
      (p.doi ? '<a class="doi" href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener" aria-label="DOI of ' + esc(p.id) + ', opens in a new tab">DOI' + ARROW + "</a>" : "") +
      "</div></li>";
  }

  var years = [];
  PUBS.forEach(function (p) { if (years.indexOf(p.year) < 0) years.push(p.year); });
  years.sort(function (a, b) { return b - a; });
  state.year = years[0];
  state.sel = PUBS[0].id;
  function match(p) { return state.topic === "all" || p.topic === state.topic; }
  function count(topic) { return PUBS.filter(function (p) { return p.topic === topic; }).length; }

  var elChips = $("topic-chips"), elYears = $("year-list"), elList = $("pub-list"), elEmpty = $("pub-empty"),
      elMap = $("paper-map"), elSel = $("map-selected");

  function renderChips() {
    var html = '<button type="button" class="chip" data-topic="all" aria-pressed="' + (state.topic === "all") + '">All topics <span class="chip__n">' + PUBS.length + "</span></button>";
    TOPICS.forEach(function (t) {
      html += '<button type="button" class="chip t-' + t.id + '" data-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id) + '">' +
        icon(t.id, 16) + esc(t.label) + ' <span class="chip__n">' + count(t.id) + "</span></button>";
    });
    elChips.innerHTML = html;
  }
  function renderYears() {
    var html = "";
    years.forEach(function (y) {
      var list = PUBS.filter(function (p) { return p.year === y && match(p); });
      html += '<button type="button" class="year" data-year="' + y + '" aria-pressed="' + (state.year === y) + '">' +
        '<span class="year__top"><span class="year__y">' + y + '</span><span class="year__n">' + list.length + "</span></span>" +
        '<span class="squares" aria-hidden="true">' + list.map(function (p) {
          return '<i class="sq t-' + p.topic + (p.conference ? " sq--hollow" : "") + '"></i>';
        }).join("") + "</span></button>";
    });
    html += '<button type="button" class="year" data-year="all" aria-pressed="' + (state.year === "all") + '">' +
      '<span class="year__top"><span class="year__y">All years</span><span class="year__n">' + PUBS.filter(match).length + "</span></span></button>";
    elYears.innerHTML = html;
  }
  function renderList() {
    var list = PUBS.filter(function (p) { return match(p) && (state.year === "all" || p.year === state.year); });
    $("list-title").textContent = state.year === "all" ? "All years" : state.year;
    $("list-count").textContent = list.length + (list.length === 1 ? " publication" : " publications");
    elList.innerHTML = list.map(paper).join("");
    elList.hidden = list.length === 0;
    elEmpty.hidden = list.length > 0;
    elList.scrollTop = 0;
    fitList();
  }
  /* the list is a tab stop only while it scrolls inside its box, so the keyboard can scroll it */
  function fitList() {
    if (elList.scrollHeight > elList.clientHeight + 1) elList.tabIndex = 0;
    else elList.removeAttribute("tabindex");
  }
  onShow.publications = fitList;
  window.addEventListener("resize", fitList);

  /* ---------- paper map ----------
     Positions and links come from data/paper-map.js. A paper that is not in that file yet
     gets a free spot without links until tools/build_map.py is run again. */
  var points = MAP.points || {}, placed = [];
  PUBS.forEach(function (p) {
    var at = points[p.key];
    if (at) { p.x = at[0] * MAP_W; p.y = at[1] * MAP_H; placed.push(p); }
  });
  hasMap = placed.length > 0;
  PUBS.forEach(function (p) {
    if (p.x != null) return;
    for (var k = 0; k < 2000 && p.x == null; k++) {             // spiral outwards from the centre until a gap is found
      var angle = k * 2.39996, radius = Math.sqrt(k / 2000);
      var x = MAP_W / 2 + Math.cos(angle) * radius * (MAP_W / 2 - 40), y = MAP_H / 2 + Math.sin(angle) * radius * (MAP_H / 2 - 30);
      if (placed.every(function (o) { return Math.hypot(o.x - x, o.y - y) > 34; })) { p.x = x; p.y = y; }
    }
    if (p.x == null) { p.x = MAP_W / 2; p.y = MAP_H / 2; }
    placed.push(p);
  });
  var links = (MAP.links || []).map(function (l) { return { a: byKey[l[0]], b: byKey[l[1]], w: Number(l[2]) || 0 }; })
    .filter(function (l) { return l.a && l.b; });
  PUBS.forEach(function (p) { p.near = []; });
  links.forEach(function (l) { l.a.near.push({ p: l.b, w: l.w }); l.b.near.push({ p: l.a, w: l.w }); });
  PUBS.forEach(function (p) { p.near.sort(function (m, n) { return n.w - m.w; }); });

  var dots = {}, lines = [];
  function buildMap() {
    var svg = '<svg class="map__links" viewBox="0 0 ' + MAP_W + " " + MAP_H + '" preserveAspectRatio="none" aria-hidden="true">' +
      links.map(function (l) {
        return '<line class="link" x1="' + l.a.x.toFixed(1) + '" y1="' + l.a.y.toFixed(1) + '" x2="' + l.b.x.toFixed(1) + '" y2="' + l.b.y.toFixed(1) +
          '" stroke-width="' + (1 + Math.min(l.w, 0.5) * 3).toFixed(2) + '"/>';
      }).join("") + "</svg>";
    elMap.innerHTML = svg + PUBS.map(function (p) {
      var name = p.id + " · " + p.title;
      return '<button type="button" class="dot t-' + p.topic + (p.conference ? " dot--hollow" : "") + '" data-id="' + p.id + '" aria-label="' + esc(name) +
        '" title="' + esc(name) + '" style="left:' + (p.x / MAP_W * 100).toFixed(2) + "%;top:" + (p.y / MAP_H * 100).toFixed(2) + '%"><span></span></button>';
    }).join("");
    all(".dot", elMap).forEach(function (el) { dots[el.getAttribute("data-id")] = el; });
    lines = all(".link", elMap).map(function (el, i) { return { el: el, link: links[i] }; });
    $("map-legend").innerHTML = TOPICS.map(function (t) {
      return '<span class="t-' + t.id + '"><i></i>' + esc(t.label) + " " + count(t.id) + "</span>";
    }).join("") + '<span class="maplegend__note">Lines link papers with similar titles</span>' +
      '<span class="maplegend__hint">Swipe sideways to see the whole map</span>';
  }
  function updateMap() {
    var sel = byId[state.sel] || PUBS[0];
    var parent = lines.length ? lines[0].el.parentNode : null;
    lines.forEach(function (item) {
      var on = item.link.a === sel || item.link.b === sel;
      item.el.setAttribute("class", "link" + (on ? " link--on" : "") + (match(item.link.a) || match(item.link.b) ? "" : " link--dim"));
      if (on) parent.appendChild(item.el);                       // drawn last, so it sits on top of the other lines
    });
    PUBS.forEach(function (p) {
      var el = dots[p.id];
      el.classList.toggle("dot--dim", !match(p));
      el.setAttribute("aria-pressed", p === sel ? "true" : "false");
      el.tabIndex = p === sel ? 0 : -1;                          // one tab stop; the arrow keys move between papers
    });
    var near = sel.near.slice(0, 4);
    elSel.innerHTML = '<ul class="publist">' + paper(sel) + "</ul>" + (near.length ? '<p class="mapsel__near"><span>Linked to</span>' +
      near.map(function (n) {
        return '<button type="button" class="near t-' + n.p.topic + '" data-id="' + n.p.id + '" title="' + esc(n.p.title) + '"><i></i>' + n.p.id + "</button>";
      }).join("") + "</p>" : "");
  }
  function select(id, focus) {
    if (!byId[id]) return;
    state.sel = id;
    updateMap();
    var scroller = elMap.parentNode;                              // on a phone the map scrolls sideways
    if (scroller.scrollWidth > scroller.clientWidth + 1) {
      var x = dots[id].offsetLeft;
      if (x < scroller.scrollLeft + 24 || x > scroller.scrollLeft + scroller.clientWidth - 24) scroller.scrollLeft = x - scroller.clientWidth / 2;
    }
    if (focus) dots[id].focus({ preventScroll: true });
  }
  /* the closest paper in the direction of an arrow key */
  function neighbour(from, dx, dy) {
    var best = null, score = Infinity;
    PUBS.forEach(function (p) {
      if (p === from) return;
      var vx = p.x - from.x, vy = p.y - from.y;
      var along = vx * dx + vy * dy, across = Math.abs(vx * dy - vy * dx);
      if (along <= 0 || across > along * 2) return;
      var s = along + across * 1.5;
      if (s < score) { score = s; best = p; }
    });
    return best;
  }

  setView = function (view) {
    state.view = view === "map" && hasMap ? "map" : "list";
    var list = state.view === "list";
    $("list-view").hidden = !list;
    $("map-view").hidden = list;
    $("view-list").setAttribute("aria-pressed", list ? "true" : "false");
    $("view-map").setAttribute("aria-pressed", list ? "false" : "true");
    if (list) fitList();
  };

  elChips.addEventListener("click", function (event) {
    var chip = event.target.closest(".chip");
    if (!chip) return;
    state.topic = chip.getAttribute("data-topic");
    renderChips(); renderYears(); renderList();
    if (hasMap) updateMap();
    var again = elChips.querySelector('[data-topic="' + state.topic + '"]');
    if (again) again.focus();
  });
  elYears.addEventListener("click", function (event) {
    var button = event.target.closest(".year");
    if (!button) return;
    var y = button.getAttribute("data-year");
    state.year = y === "all" ? "all" : Number(y);
    renderYears(); renderList();
    var again = elYears.querySelector('[data-year="' + y + '"]');
    if (again) again.focus();
  });
  elMap.addEventListener("click", function (event) {
    var dot = event.target.closest(".dot");
    if (dot) select(dot.getAttribute("data-id"), true);
  });
  elMap.addEventListener("keydown", function (event) {
    var step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[event.key];
    if (!step) return;
    event.preventDefault();
    var next = neighbour(byId[state.sel] || PUBS[0], step[0], step[1]);
    if (next) select(next.id, true);
  });
  elSel.addEventListener("click", function (event) {
    var button = event.target.closest(".near");
    if (button) select(button.getAttribute("data-id"));
  });
  $("view-list").addEventListener("click", function () { setView("list"); });
  $("view-map").addEventListener("click", function () { setView("map"); });

  /* printing shows the whole list, then puts the screen back as it was */
  var before = null;
  window.addEventListener("beforeprint", function () {
    if (before) return;
    before = { year: state.year, view: state.view };
    state.year = "all"; renderYears(); renderList(); setView("list");
  });
  window.addEventListener("afterprint", function () {
    if (!before) return;
    state.year = before.year; renderYears(); renderList(); setView(before.view);
    before = null;
  });

  renderChips(); renderYears(); renderList();
  if (hasMap) { buildMap(); updateMap(); $("view-switch").hidden = false; }
  setView("list");
  route();
})();
