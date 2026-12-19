(function () {
  "use strict";

  var FEATURED = [
    "augustine-of-hippo",
    "thomas-aquinas",
    "francis-of-assisi",
    "teresa-of-avila",
    "therese-of-lisieux",
    "joan-of-arc",
  ];

  var LAW_SYNTHESES = [
    "current-canonization-law",
    "how-the-law-changed",
    "who-a-saint-is",
  ];

  var state = {
    catalog: null,
    searchIndex: null,
    pages: {},
    filter: "all",
    query: "",
  };

  var main = document.getElementById("main");
  var searchInput = document.getElementById("search-input");
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector(".nav-toggle");
  var searchForm = document.querySelector(".search-form");

  function $(html) {
    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    return wrap;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function routeFor(entry) {
    if (!entry) return "#/";
    if (FEATURED.indexOf(entry.slug) !== -1) return "#/saints/" + entry.slug;
    if (entry.kind === "entity") return "#/people/" + entry.slug;
    if (entry.kind === "concept") return "#/concepts/" + entry.slug;
    if (entry.kind === "source") return "#/sources/" + entry.slug;
    if (entry.kind === "synthesis") return "#/syntheses/" + entry.slug;
    return "#/";
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/") return { name: "home" };
    var qIndex = raw.indexOf("?");
    var path = qIndex === -1 ? raw : raw.slice(0, qIndex);
    var query = qIndex === -1 ? "" : raw.slice(qIndex + 1);
    var params = {};
    query.split("&").forEach(function (pair) {
      if (!pair) return;
      var parts = pair.split("=");
      params[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || "");
    });
    var parts = path.split("/").filter(Boolean);
    return {
      name: parts[0] || "home",
      slug: parts[1] || "",
      section: parts[2] || params.at || "",
      q: params.q || "",
      filter: params.filter || "",
    };
  }

  function setNav(route) {
    var links = nav.querySelectorAll("a");
    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var current = false;
      if (href === "#/" && route.name === "home") current = true;
      if (href === "#/saints" && (route.name === "saints" || route.name === "people")) current = true;
      if (href === "#/law" && route.name === "law") current = true;
      if (href === "#/concepts" && route.name === "concepts") current = true;
      if (href === "#/sources" && route.name === "sources") current = true;
      if (href === "#/syntheses" && route.name === "syntheses") current = true;
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function closeMobileNav() {
    nav.classList.remove("is-open");
    searchForm.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  function loadJson(path) {
    return fetch(path).then(function (res) {
      if (!res.ok) throw new Error("Could not load " + path);
      return res.json();
    });
  }

  function entryBySlug(slug) {
    return state.catalog.entries.find(function (entry) {
      return entry.slug === slug;
    });
  }

  function loadPage(slug) {
    if (state.pages[slug]) return Promise.resolve(state.pages[slug]);
    var entry = entryBySlug(slug);
    if (!entry) return Promise.reject(new Error("Unknown page"));
    return loadJson("./data/pages/" + entry.kind + "-" + entry.slug + ".json").then(function (page) {
      state.pages[slug] = page;
      return page;
    });
  }

  function statusClass(value) {
    var key = String(value || "").toLowerCase();
    if (key.indexOf("keep") !== -1) return "status-keep";
    if (key.indexOf("drop") !== -1) return "status-drop";
    if (key.indexOf("contest") !== -1) return "status-contested";
    return "status-legacy";
  }

  function card(entry, extra) {
    return (
      '<article class="card">' +
      '<p class="eyebrow">' +
      escapeHtml(entry.kindLabel) +
      "</p>" +
      "<h3><a class=\"title-link\" href=\"" +
      routeFor(entry) +
      '">' +
      escapeHtml(entry.title) +
      "</a></h3>" +
      "<p>" +
      escapeHtml(entry.excerpt) +
      "</p>" +
      (extra || "") +
      "</article>"
    );
  }

  function saintCard(entry) {
    return (
      '<article class="saint-card">' +
      '<p class="eyebrow">Featured saint</p>' +
      "<h3><a class=\"title-link\" href=\"" +
      routeFor(entry) +
      '">' +
      escapeHtml(entry.title) +
      "</a></h3>" +
      "<p>" +
      escapeHtml(entry.excerpt) +
      "</p>" +
      '<div class="chip-row">' +
      (entry.sourcePages || [])
        .slice(0, 3)
        .map(function (slug) {
          var linked = entryBySlug(slug);
          if (!linked) return "";
          return '<a class="chip" href="' + routeFor(linked) + '">' + escapeHtml(linked.title) + "</a>";
        })
        .join("") +
      "</div>" +
      "</article>"
    );
  }

  function renderHome() {
    var saints = FEATURED.map(entryBySlug).filter(Boolean);
    var syntheses = state.catalog.entries.filter(function (entry) {
      return entry.kind === "synthesis";
    });
    main.innerHTML =
      '<section class="hero">' +
      "<div>" +
      '<p class="kicker">Canonization law and the six</p>' +
      "<h1>Who a saint is, and how the Church names one</h1>" +
      '<p class="lede">This reference follows the research wiki: current and earlier canonization law, the Catechism on saints, and the writings, trials, and dated struggles of Augustine, Aquinas, Francis, Teresa of Ávila, Thérèse, and Joan of Arc. Entity pages keep the wiki’s own limit: no biography is added beyond the linked sources and claim rows.</p>' +
      "</div>" +
      '<aside class="hero-panel">' +
      "<h2>Read first</h2>" +
      "<ol>" +
      '<li><a href="#/syntheses/who-a-saint-is">Who a saint is, in the Catechism</a></li>' +
      '<li><a href="#/syntheses/current-canonization-law">Current canonization law</a></li>' +
      '<li><a href="#/syntheses/how-the-law-changed">How the law changed</a></li>' +
      '<li><a href="#/syntheses/writings-of-the-six">Writings of the six</a></li>' +
      '<li><a href="#/syntheses/joan-of-arc-trials">Joan of Arc’s trials</a></li>' +
      '<li><a href="#/syntheses/dated-struggles">Dated struggles</a></li>' +
      "</ol>" +
      "</aside>" +
      "</section>" +
      '<section class="section">' +
      '<div class="section-head"><h2>Featured saints</h2><a href="#/saints">All six</a></div>' +
      '<div class="card-grid">' +
      saints.map(saintCard).join("") +
      "</div>" +
      "</section>" +
      '<section class="section">' +
      '<div class="section-head"><h2>Cross-source answers</h2><a href="#/syntheses">All syntheses</a></div>' +
      '<div class="card-grid">' +
      syntheses.map(function (entry) { return card(entry); }).join("") +
      "</div>" +
      "</section>";
  }

  function matchesFilter(entry, filter) {
    if (!filter || filter === "all") return true;
    return (entry.filters || []).indexOf(filter) !== -1;
  }

  function renderIndex(title, kicker, entries, filterName) {
    var filter = state.filter || "all";
    var visible = entries.filter(function (entry) {
      return matchesFilter(entry, filter);
    });
    var filters = [
      ["all", "All"],
      ["saints", "Saints"],
      ["law", "Canonization law"],
      ["concepts", "Concepts"],
      ["sources", "Sources"],
    ];
    main.innerHTML =
      '<header class="page-head">' +
      '<p class="kicker">' +
      escapeHtml(kicker) +
      "</p>" +
      "<h1>" +
      escapeHtml(title) +
      "</h1>" +
      '<div class="filter-row" role="toolbar" aria-label="Filter entries">' +
      filters
        .map(function (pair) {
          return (
            '<button class="filter-btn" type="button" data-filter="' +
            pair[0] +
            '" aria-pressed="' +
            (filter === pair[0] ? "true" : "false") +
            '">' +
            pair[1] +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      "</header>" +
      (visible.length
        ? '<div class="card-grid">' + visible.map(function (entry) { return card(entry); }).join("") + "</div>"
        : '<p class="empty">No entries match this filter.</p>');

    main.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter");
        var hash = "#/" + filterName;
        if (state.filter !== "all") hash += "?filter=" + encodeURIComponent(state.filter);
        if (location.hash !== hash) location.hash = hash;
        else renderIndex(title, kicker, entries, filterName);
      });
    });
  }

  function relatedHtml(page) {
    if (!page.related || !page.related.length) return "";
    return (
      '<section class="related-block">' +
      "<h2>Related</h2>" +
      '<div class="related-row">' +
      page.related
        .map(function (slug) {
          var entry = entryBySlug(slug);
          if (!entry) return "";
          return '<a class="chip" href="' + routeFor(entry) + '">' + escapeHtml(entry.title) + "</a>";
        })
        .join("") +
      "</div>" +
      "</section>"
    );
  }

  function tocHtml(page) {
    if (!page.headings || page.headings.length < 3) return "";
    return (
      '<aside class="toc">' +
      "<h2>On this page</h2>" +
      "<ol>" +
      page.headings
        .map(function (heading) {
          return (
            "<li><button type=\"button\" data-scroll=\"" +
            escapeHtml(heading.id) +
            '">' +
            escapeHtml(heading.text) +
            "</button></li>"
          );
        })
        .join("") +
      "</ol>" +
      "</aside>"
    );
  }

  function renderReader(page, route) {
    var entry = entryBySlug(page.slug);
    document.title = page.title + " — Saints";
    main.innerHTML =
      '<article>' +
      '<header class="page-head">' +
      '<p class="kicker">' +
      escapeHtml(entry ? entry.kindLabel : page.kind) +
      "</p>" +
      "<h1>" +
      escapeHtml(page.title) +
      "</h1>" +
      '<div class="status-row">' +
      '<span class="status ' +
      statusClass(page.wikiStatus) +
      '">' +
      escapeHtml(page.wikiStatus || "unmarked") +
      "</span>" +
      (page.rawFile
        ? '<span class="pill">raw file: ' + escapeHtml(page.rawFile) + "</span>"
        : "") +
      "</div>" +
      "</header>" +
      '<div class="reader">' +
      '<div class="prose">' +
      page.html +
      relatedHtml(page) +
      "</div>" +
      tocHtml(page) +
      "</div>" +
      "</article>";

    main.querySelectorAll("[data-scroll]").forEach(function (button) {
      button.addEventListener("click", function () {
        var target = document.getElementById(button.getAttribute("data-scroll"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    if (route.section) {
      var section = document.getElementById(route.section);
      if (section) section.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
    }
  }

  function snippet(text, query) {
    var hay = text.toLowerCase();
    var needle = query.toLowerCase();
    var at = hay.indexOf(needle);
    if (at === -1) return text.slice(0, 180);
    var start = Math.max(0, at - 70);
    var end = Math.min(text.length, at + needle.length + 90);
    return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  }

  function renderSearch(route) {
    var query = (route.q || state.query || searchInput.value || "").trim();
    state.query = query;
    searchInput.value = query;
    var filter = route.filter || state.filter || "all";
    state.filter = filter;
    if (!state.searchIndex) {
      main.innerHTML = '<p class="loading">Preparing search…</p>';
      return loadJson("./data/search.json").then(function (index) {
        state.searchIndex = index;
        renderSearch(route);
      });
    }
    var results = [];
    if (query) {
      var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      state.searchIndex.forEach(function (item) {
        if (!matchesFilter(item, filter)) return;
        var hay = (item.title + " " + item.text).toLowerCase();
        var ok = terms.every(function (term) {
          return hay.indexOf(term) !== -1;
        });
        if (ok) results.push(item);
      });
    }
    var filters = [
      ["all", "All"],
      ["saints", "Saints"],
      ["law", "Canonization law"],
      ["concepts", "Concepts"],
      ["sources", "Sources"],
    ];
    main.innerHTML =
      '<header class="page-head">' +
      '<p class="kicker">Search</p>' +
      "<h1>" +
      (query ? "Results for “" + escapeHtml(query) + "”" : "Search the reference") +
      "</h1>" +
      '<div class="filter-row">' +
      filters
        .map(function (pair) {
          return (
            '<button class="filter-btn" type="button" data-filter="' +
            pair[0] +
            '" aria-pressed="' +
            (filter === pair[0] ? "true" : "false") +
            '">' +
            pair[1] +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      "</header>" +
      (!query
        ? '<p class="empty">Type a name, canon, locator, or phrase.</p>'
        : results.length
          ? '<p class="meta-line">' + results.length + " matching pages</p><div class=\"list-plain\">" +
            results
              .map(function (item) {
                var entry = entryBySlug(item.slug);
                return (
                  '<article class="result-card">' +
                  '<p class="eyebrow">' +
                  escapeHtml(item.kindLabel) +
                  "</p>" +
                  "<h3><a class=\"title-link\" href=\"" +
                  routeFor(entry) +
                  '">' +
                  escapeHtml(item.title) +
                  "</a></h3>" +
                  "<p>" +
                  escapeHtml(snippet(item.excerpt + " " + item.text, query)) +
                  "</p>" +
                  "</article>"
                );
              })
              .join("") +
            "</div>"
          : '<p class="empty">No pages match that search.</p>');

    main.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter");
        var hash = "#/search?q=" + encodeURIComponent(query);
        if (state.filter !== "all") hash += "&filter=" + encodeURIComponent(state.filter);
        location.hash = hash;
      });
    });
  }

  function renderNotFound() {
    document.title = "Not found — Saints";
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Missing page</p><h1>That entry is not in the wiki</h1></header>' +
      '<p><a href="#/">Return home</a></p>';
  }

  function renderRoute() {
    var route = parseHash();
    setNav(route);
    closeMobileNav();
    if (!state.catalog) return;

    if (route.filter) state.filter = route.filter;
    else if (route.name !== "search") state.filter = route.filter || "all";

    if (route.name === "home") {
      document.title = "Saints — Canonization and the six";
      renderHome();
      return;
    }
    if (route.name === "saints" && !route.slug) {
      document.title = "Featured saints — Saints";
      renderIndex(
        "Featured saints",
        "The six",
        FEATURED.map(entryBySlug).filter(Boolean),
        "saints"
      );
      return;
    }
    if (route.name === "people" && !route.slug) {
      document.title = "People and institutions — Saints";
      renderIndex(
        "People and institutions",
        "Entities",
        state.catalog.entries.filter(function (entry) {
          return entry.kind === "entity" && FEATURED.indexOf(entry.slug) === -1;
        }),
        "people"
      );
      return;
    }
    if (route.name === "law" && !route.slug) {
      document.title = "Canonization law — Saints";
      renderIndex(
        "Canonization law",
        "Law and doctrine",
        state.catalog.entries.filter(function (entry) {
          return (entry.filters || []).indexOf("law") !== -1;
        }),
        "law"
      );
      return;
    }
    if (route.name === "concepts" && !route.slug) {
      document.title = "Concepts — Saints";
      renderIndex(
        "Concepts",
        "Terms",
        state.catalog.entries.filter(function (entry) {
          return entry.kind === "concept";
        }),
        "concepts"
      );
      return;
    }
    if (route.name === "sources" && !route.slug) {
      document.title = "Sources — Saints";
      renderIndex(
        "Sources",
        "Documents and books",
        state.catalog.entries.filter(function (entry) {
          return entry.kind === "source";
        }),
        "sources"
      );
      return;
    }
    if (route.name === "syntheses" && !route.slug) {
      document.title = "Syntheses — Saints";
      renderIndex(
        "Syntheses",
        "Cross-source answers",
        state.catalog.entries.filter(function (entry) {
          return entry.kind === "synthesis";
        }),
        "syntheses"
      );
      return;
    }
    if (route.name === "search") {
      document.title = "Search — Saints";
      renderSearch(route);
      return;
    }

    var slug = route.slug;
    if (route.name === "law" && route.slug) slug = route.slug;
    if (!slug) {
      renderNotFound();
      return;
    }
    loadPage(slug)
      .then(function (page) {
        renderReader(page, route);
      })
      .catch(function () {
        renderNotFound();
      });
  }

  function boot() {
    loadJson("./data/catalog.json")
      .then(function (catalog) {
        state.catalog = catalog;
        renderRoute();
      })
      .catch(function (err) {
        main.innerHTML = '<p class="error">The reference could not be opened. ' + escapeHtml(err.message) + "</p>";
      });
  }

  navToggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    searchForm.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var q = searchInput.value.trim();
    location.hash = "#/search?q=" + encodeURIComponent(q);
  });

  searchInput.addEventListener("input", function () {
    var q = searchInput.value.trim();
    if (parseHash().name === "search") {
      location.hash = "#/search?q=" + encodeURIComponent(q);
    }
  });

  document.getElementById("skip-link").addEventListener("click", function (event) {
    event.preventDefault();
    main.focus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "/" && document.activeElement !== searchInput) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener("hashchange", renderRoute);
  boot();
})();
