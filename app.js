// LEO Investment Finder — static front end.
// Data comes from data/companies.js (window.LEO_DATA), generated from
// data/companies.json. No build step, no dependencies: open index.html
// or serve the folder with any static host (e.g. GitHub Pages).

(function () {
  "use strict";

  var data = window.LEO_DATA || { companies: [], generatedAt: "", count: 0 };
  var companies = data.companies || [];

  var FIT_ORDER = { High: 0, Medium: 1, Low: 2 };
  var WATCH_KEY = "leo-finder-watchlist";

  function loadWatchlist() {
    try { return new Set(JSON.parse(localStorage.getItem(WATCH_KEY) || "[]")); }
    catch (e) { return new Set(); }
  }
  var watchlist = loadWatchlist();

  function saveWatchlist() {
    try { localStorage.setItem(WATCH_KEY, JSON.stringify(Array.from(watchlist))); }
    catch (e) { /* private mode etc. — watchlist just won't persist */ }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ---------- header stats ----------
  var generating = companies.filter(function (c) { return c.revenueStatus === "Generating"; }).length;
  var highFit = companies.filter(function (c) { return c.debtFit === "High"; }).length;
  var countries = new Set(companies.map(function (c) { return c.country; })).size;

  document.getElementById("stats").innerHTML = [
    [companies.length, "companies tracked"],
    [generating, "revenue-generating"],
    [highFit, "high $10K fit"],
    [countries, "countries / regions"]
  ].map(function (s) {
    return '<div class="stat"><span class="num">' + s[0] + '</span>' +
           '<span class="label">' + s[1] + "</span></div>";
  }).join("");

  document.getElementById("generated-at").textContent = data.generatedAt || "—";
  document.getElementById("footer-count").textContent = companies.length;

  // ---------- filter options ----------
  function fillSelect(id, values, allLabel) {
    var sel = document.getElementById(id);
    sel.innerHTML = '<option value="">' + allLabel + "</option>" +
      values.map(function (v) {
        return '<option value="' + esc(v) + '">' + esc(v) + "</option>";
      }).join("");
  }
  function unique(key) {
    return Array.from(new Set(companies.map(function (c) { return c[key]; }).filter(Boolean))).sort();
  }
  fillSelect("filter-country", unique("country"), "All countries");
  fillSelect("filter-impact", unique("impactArea"), "All impact areas");

  // ---------- card rendering ----------
  function badges(c) {
    var out = [];
    out.push('<span class="badge fit-' + esc((c.debtFit || "").toLowerCase()) + '">' +
             esc(c.debtFit) + " $10K fit</span>");
    if (c.revenueStatus === "Generating") {
      out.push('<span class="badge">Revenue-generating</span>');
    } else {
      out.push('<span class="badge unvetted">Unvetted lead — revenue unknown</span>');
    }
    if (c.impactArea) out.push('<span class="badge">' + esc(c.impactArea) + "</span>");
    if (c.stage) out.push('<span class="badge">' + esc(c.stage) + "</span>");
    return out.join("");
  }

  function briefSection(title, body) {
    if (!body) return "";
    return "<h4>" + title + "</h4><p>" + esc(body) + "</p>";
  }

  function brief(c) {
    var sources = (c.sources || []).map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
             esc(s.title) + "</a></li>";
    }).join("");
    return (
      briefSection("Investment thesis", c.thesis) +
      briefSection("Impact", c.impactDescription) +
      briefSection("Revenue", c.revenueText) +
      briefSection("What $10,000 could fund", c.fundingNeed) +
      briefSection("Size", c.sizeText) +
      briefSection("LATAM presence", c.latamPresence) +
      briefSection("Risks & diligence", c.risks) +
      (sources ? "<h4>Sources</h4><ul>" + sources + "</ul>" : "")
    );
  }

  function card(c) {
    var watched = watchlist.has(c.id);
    var links = "";
    if (c.websiteUrl) {
      links += '<a class="btn primary" href="' + esc(c.websiteUrl) +
               '" target="_blank" rel="noopener">Website</a>';
    }
    if (c.linkedinUrl) {
      links += '<a class="btn" href="' + esc(c.linkedinUrl) +
               '" target="_blank" rel="noopener">LinkedIn</a>';
    }
    return (
      '<article class="card" data-id="' + c.id + '">' +
        '<div class="card-head">' +
          "<h3>" + esc(c.name) + "</h3>" +
          '<button class="star' + (watched ? " on" : "") + '" data-star="' + c.id + '" ' +
            'title="' + (watched ? "Remove from watchlist" : "Add to watchlist") + '" ' +
            'aria-label="Toggle watchlist for ' + esc(c.name) + '">' +
            (watched ? "★" : "☆") + "</button>" +
        "</div>" +
        '<p class="meta">' + esc(c.country) +
          (c.sector ? " · " + esc(c.sector) : "") + "</p>" +
        '<div class="badges">' + badges(c) + "</div>" +
        '<p class="desc">' + esc(c.description) + "</p>" +
        (c.debtFitReason
          ? '<p class="fit-reason"><strong>Why this fit:</strong> ' + esc(c.debtFitReason) + "</p>"
          : "") +
        '<div class="card-actions">' + links +
          '<button class="btn" data-brief="' + c.id + '">Full brief</button>' +
        "</div>" +
        '<div class="brief" id="brief-' + c.id + '">' + brief(c) + "</div>" +
      "</article>"
    );
  }

  // ---------- filtering / sorting ----------
  var els = {
    search: document.getElementById("search"),
    country: document.getElementById("filter-country"),
    impact: document.getElementById("filter-impact"),
    fit: document.getElementById("filter-fit"),
    revenue: document.getElementById("filter-revenue"),
    sort: document.getElementById("sort"),
    watchOnly: document.getElementById("watch-only"),
    grid: document.getElementById("grid"),
    count: document.getElementById("result-count"),
    empty: document.getElementById("empty")
  };

  function matches(c, q) {
    if (!q) return true;
    var hay = [c.name, c.country, c.sector, c.impactArea, c.description, c.thesis]
      .join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function render() {
    var q = els.search.value.trim();
    var list = companies.filter(function (c) {
      return matches(c, q) &&
        (!els.country.value || c.country === els.country.value) &&
        (!els.impact.value || c.impactArea === els.impact.value) &&
        (!els.fit.value || c.debtFit === els.fit.value) &&
        (!els.revenue.value || c.revenueStatus === els.revenue.value) &&
        (!els.watchOnly.checked || watchlist.has(c.id));
    });

    if (els.sort.value === "newest") {
      list.sort(function (a, b) { return b.discoveredAt.localeCompare(a.discoveredAt); });
    } else if (els.sort.value === "name") {
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else {
      list.sort(function (a, b) {
        var d = (FIT_ORDER[a.debtFit] ?? 3) - (FIT_ORDER[b.debtFit] ?? 3);
        if (d !== 0) return d;
        var r = (a.revenueStatus === "Generating" ? 0 : 1) -
                (b.revenueStatus === "Generating" ? 0 : 1);
        if (r !== 0) return r;
        return b.discoveredAt.localeCompare(a.discoveredAt);
      });
    }

    els.grid.innerHTML = list.map(card).join("");
    els.empty.hidden = list.length !== 0;
    els.count.textContent = "Showing " + list.length + " of " + companies.length + " companies" +
      (els.watchOnly.checked ? " on your watchlist" : "") + ".";
  }

  ["search", "country", "impact", "fit", "revenue", "sort", "watchOnly"].forEach(function (k) {
    els[k].addEventListener("input", render);
    els[k].addEventListener("change", render);
  });

  els.grid.addEventListener("click", function (e) {
    var star = e.target.closest("[data-star]");
    if (star) {
      var id = Number(star.getAttribute("data-star"));
      if (watchlist.has(id)) watchlist.delete(id); else watchlist.add(id);
      saveWatchlist();
      render();
      return;
    }
    var btn = e.target.closest("[data-brief]");
    if (btn) {
      var panel = document.getElementById("brief-" + btn.getAttribute("data-brief"));
      var open = panel.classList.toggle("open");
      btn.textContent = open ? "Hide brief" : "Full brief";
    }
  });

  render();
})();
