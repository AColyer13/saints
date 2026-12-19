#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const WIKI = path.join(ROOT, "research", "wiki");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const KINDS = [
  { dir: "sources", kind: "source", label: "Source" },
  { dir: "concepts", kind: "concept", label: "Concept" },
  { dir: "entities", kind: "entity", label: "Person or institution" },
  { dir: "syntheses", kind: "synthesis", label: "Synthesis" },
];

const FEATURED = [
  "augustine-of-hippo",
  "thomas-aquinas",
  "francis-of-assisi",
  "teresa-of-avila",
  "therese-of-lisieux",
  "joan-of-arc",
];

const SAINT_SOURCES = new Set([
  "augustinus-chronology-table",
  "confessiones",
  "de-civitate-dei",
  "retractationes",
  "summa-theologiae",
  "canticle-translator-introduction",
  "canticum-fratris-solis",
  "regula-bullata",
  "solet-annuere",
  "vita-prima",
  "libro-de-la-vida",
  "manuscript-a",
  "manuscript-b",
  "manuscript-c",
  "quicherat-proces-vol-1",
  "quicherat-proces-vol-3",
]);

const SAINT_SYNTHESES = new Set([
  "writings-of-the-six",
  "dated-struggles",
  "joan-of-arc-trials",
]);

const LAW_SOURCES = new Set([
  "divinus-perfectionis-magister",
  "normae-servandae",
  "codex-iuris-canonici-1983",
  "sanctorum-mater",
  "maiorem-hac-dilectionem",
  "codex-iuris-canonici-1917",
  "decreta-servanda-1642",
  "caelestis-hierusalem-cives",
  "providentissima-mater",
  "congregation-procedural-note-2001",
  "litterae-decretales-john-xxiii",
  "francis-address-2024-11-14",
  "catechism-of-the-catholic-church",
]);

const LAW_SYNTHESES = new Set([
  "current-canonization-law",
  "how-the-law-changed",
  "who-a-saint-is",
]);

const LAW_ENTITIES = new Set([
  "benedict-xv",
  "cagiano-de-azevedo",
  "congregation-for-the-causes-of-saints",
  "honorius-iii",
  "john-paul-ii",
  "john-xxiii",
  "petrus-gasparri",
  "pope-francis",
  "urban-viii",
]);

const FORBIDDEN_NAMES = [
  "findings-log.md",
  "program.md",
  "findings.tsv",
  "research-brief.md",
  "research-log.md",
  "results.tsv",
  "AGENTS.md",
  "CLAUDE.md",
  "prepare.py",
  "train.py",
  "log.md",
];

const ALLOWED_FILES = new Set([
  ".nojekyll",
  "index.html",
  "404.html",
  "favicon.svg",
  "css/site.css",
  "js/app.js",
  "data/catalog.json",
  "data/search.json",
]);

function fail(message) {
  console.error("build error: " + message);
  process.exitCode = 1;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function rmrf(dir) {
  if (!fs.existsSync(dir)) return;
  fs.rmSync(dir, { recursive: true, force: true });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "section";
}

function stripMarkdown(text) {
  return String(text)
    .replace(/\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/<([^>]+)>/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function excerptFrom(text, limit) {
  const clean = stripMarkdown(text);
  if (clean.length <= limit) return clean;
  return clean.slice(0, limit).replace(/\s+\S*$/, "") + "…";
}

function routeFor(entry) {
  if (FEATURED.indexOf(entry.slug) !== -1) return "#/saints/" + entry.slug;
  if (entry.kind === "entity") return "#/people/" + entry.slug;
  if (entry.kind === "concept") return "#/concepts/" + entry.slug;
  if (entry.kind === "source") return "#/sources/" + entry.slug;
  return "#/syntheses/" + entry.slug;
}

function collectWikiLinks(text) {
  const links = [];
  const re = /\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]/g;
  let match;
  while ((match = re.exec(text))) links.push(match[1].trim());
  return links;
}

function parseMetaList(lines, start) {
  const meta = {};
  let i = start;
  while (i < lines.length && lines[i].trim() === "") i += 1;
  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(/^- ([a-z0-9_]+):\s*(.*)$/i);
    if (!match) break;
    meta[match[1]] = match[2].replace(/^`|`$/g, "").trim();
    i += 1;
  }
  return { meta, next: i };
}

function renderInline(text, pagesBySlug) {
  const codes = [];
  const links = [];
  function stash(html) {
    links.push(html);
    return "\u0000LINK" + (links.length - 1) + "\u0000";
  }

  let out = String(text).replace(/`([^`]+)`/g, function (_, code) {
    codes.push(code);
    return "\u0000CODE" + (codes.length - 1) + "\u0000";
  });
  out = escapeHtml(out);
  out = out.replace(/&lt;(https?:\/\/[^&\s]+)&gt;/g, function (_, url) {
    return stash(
      '<a href="' +
        url +
        '" rel="noopener noreferrer">' +
        escapeHtml(url) +
        "</a>"
    );
  });
  out = out.replace(/\[\[([^\]|#]+)(?:\|([^\]]+))?\]\]/g, function (_, slug, label) {
    const page = pagesBySlug[slug.trim()];
    const textLabel = label ? label.trim() : page ? page.title : slug.trim();
    if (!page) return escapeHtml(textLabel);
    return stash('<a href="' + routeFor(page) + '">' + escapeHtml(textLabel) + "</a>");
  });
  out = out.replace(/(^|[\s(])((https?:\/\/)[^\s<]+)/g, function (_, pre, url) {
    const clean = url.replace(/[),.;]+$/, "");
    const trail = url.slice(clean.length);
    return (
      pre +
      stash(
        '<a href="' +
          clean +
          '" rel="noopener noreferrer">' +
          clean +
          "</a>"
      ) +
      trail
    );
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/\u0000LINK(\d+)\u0000/g, function (_, index) {
    return links[Number(index)];
  });
  out = out.replace(/\u0000CODE(\d+)\u0000/g, function (_, index) {
    return "<code>" + escapeHtml(codes[Number(index)]) + "</code>";
  });
  return out;
}

function uniqueId(base, used) {
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = base + "-" + n;
    n += 1;
  }
  used.add(id);
  return id;
}

function renderBlocks(lines, pagesBySlug, usedIds, options) {
  const html = [];
  const headings = [];
  let i = 0;
  const collapseChecks = Boolean(options && options.collapseChecks);

  function flushParagraph(buf) {
    if (!buf.length) return;
    html.push("<p>" + renderInline(buf.join(" "), pagesBySlug) + "</p>");
    buf.length = 0;
  }

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = uniqueId(slugify(text), usedIds);
      headings.push({ id: id, text: text, level: level });
      if (level === 2 && /^URL check/i.test(text)) {
        const section = [];
        i += 1;
        while (i < lines.length && !/^#{1,2}\s+/.test(lines[i])) {
          section.push(lines[i]);
          i += 1;
        }
        const inner = renderBlocks(section, pagesBySlug, usedIds, options).html;
        html.push(
          '<details class="url-check" id="' +
            id +
            '"' +
            (collapseChecks ? "" : " open") +
            "><summary>" +
            renderInline(text, pagesBySlug) +
            "</summary>" +
            inner +
            "</details>"
        );
        continue;
      }
      html.push(
        "<h" +
          level +
          ' id="' +
          id +
          '">' +
          renderInline(text, pagesBySlug) +
          "</h" +
          level +
          ">"
      );
      i += 1;
      continue;
    }

    if (/^###\s+c\d+-\d+\s*$/.test(line) || /^###\s+/.test(line)) {
      // handled above as heading; keep for safety
    }

    if (line.startsWith(">")) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      html.push("<blockquote><p>" + renderInline(quote.join(" "), pagesBySlug) + "</p></blockquote>");
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i += 1;
      }
      html.push(
        "<ul>" +
          items
            .map(function (item) {
              return "<li>" + renderInline(item, pagesBySlug) + "</li>";
            })
            .join("") +
          "</ul>"
      );
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !lines[i].startsWith(">") &&
      !/^[-*]\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    flushParagraph(para);
  }

  return { html: html.join("\n"), headings: headings };
}

function renderClaim(id, lines, pagesBySlug, usedIds) {
  const parsed = parseMetaList(lines, 0);
  const meta = parsed.meta;
  const rest = lines.slice(parsed.next);
  const body = renderBlocks(rest, pagesBySlug, usedIds, { collapseChecks: false });
  const rows = Object.keys(meta)
    .map(function (key) {
      return (
        "<dt>" +
        escapeHtml(key.replace(/_/g, " ")) +
        "</dt><dd>" +
        renderInline(meta[key], pagesBySlug) +
        "</dd>"
      );
    })
    .join("");
  const status = meta.wiki_status || meta.legacy_status || "";
  return (
    '<article class="claim-card" id="' +
    uniqueId(id, usedIds) +
    '">' +
    "<header><span class=\"claim-id\">" +
    escapeHtml(id) +
    "</span>" +
    (status
      ? '<span class="status status-' +
        escapeHtml(String(status).toLowerCase().replace(/[^a-z]+/g, "-")) +
        '">' +
        escapeHtml(status) +
        "</span>"
      : "") +
    "</header>" +
    (rows ? '<dl class="claim-meta">' + rows + "</dl>" : "") +
    body.html +
    "</article>"
  );
}

function renderPageBody(lines, pagesBySlug, collapseChecks) {
  const usedIds = new Set();
  const html = [];
  const headings = [];
  let i = 0;

  while (i < lines.length) {
    const claim = lines[i].match(/^###\s+(c\d+-\d+)\s*$/);
    if (claim) {
      const id = claim[1];
      const block = [];
      i += 1;
      while (i < lines.length && !/^#{1,3}\s+/.test(lines[i])) {
        block.push(lines[i]);
        i += 1;
      }
      headings.push({ id: id, text: id, level: 3 });
      html.push(renderClaim(id, block, pagesBySlug, usedIds));
      continue;
    }

    const chunk = [];
    while (i < lines.length && !/^###\s+c\d+-\d+\s*$/.test(lines[i])) {
      chunk.push(lines[i]);
      i += 1;
    }
    const rendered = renderBlocks(chunk, pagesBySlug, usedIds, {
      collapseChecks: collapseChecks,
    });
    html.push(rendered.html);
    rendered.headings.forEach(function (heading) {
      headings.push(heading);
    });
  }

  return { html: html.join("\n"), headings: headings };
}

function sectionLinks(markdown, heading) {
  const re = new RegExp("^## " + heading + "\\s*$", "m");
  const match = re.exec(markdown);
  if (!match) return [];
  const start = match.index + match[0].length;
  const rest = markdown.slice(start);
  const next = rest.search(/^## /m);
  const body = next === -1 ? rest : rest.slice(0, next);
  return collectWikiLinks(body);
}

function filtersFor(page) {
  const filters = [];
  if (page.kind === "concept") filters.push("concepts");
  if (page.kind === "source") filters.push("sources");
  if (
    FEATURED.indexOf(page.slug) !== -1 ||
    SAINT_SOURCES.has(page.slug) ||
    SAINT_SYNTHESES.has(page.slug) ||
    page.slug === "jules-quicherat" ||
    page.slug === "thomas-of-celano"
  ) {
    filters.push("saints");
  }
  if (
    page.kind === "concept" ||
    LAW_SOURCES.has(page.slug) ||
    LAW_SYNTHESES.has(page.slug) ||
    LAW_ENTITIES.has(page.slug)
  ) {
    filters.push("law");
  }
  return filters;
}

function parseWikiPage(file, kindInfo) {
  const markdown = read(file);
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  if (!lines[0] || !lines[0].startsWith("# ")) {
    throw new Error(file + " is missing a title heading");
  }
  const title = lines[0].slice(2).trim();
  const parsed = parseMetaList(lines, 1);
  const slug = parsed.meta.slug || path.basename(file, ".md");
  const bodyLines = lines.slice(parsed.next);
  const intro = [];
  for (let i = 0; i < bodyLines.length; i += 1) {
    if (bodyLines[i].startsWith("## ")) break;
    if (bodyLines[i].trim()) intro.push(bodyLines[i].trim());
  }
  return {
    file: file,
    markdown: markdown,
    title: title,
    slug: slug,
    kind: parsed.meta.kind || kindInfo.kind,
    kindLabel:
      FEATURED.indexOf(slug) !== -1 ? "Featured saint" : kindInfo.label,
    wikiStatus: parsed.meta.wiki_status || "",
    rawFile: parsed.meta.raw_file || "",
    bodyLines: bodyLines,
    excerpt: excerptFrom(intro.join(" ") || title, 220),
    sourcePages: sectionLinks(markdown, "Source pages"),
    related: sectionLinks(markdown, "Related"),
    wikiLinks: collectWikiLinks(markdown),
    searchText: stripMarkdown(markdown),
  };
}

function listMarkdown(dir) {
  return fs
    .readdirSync(dir)
    .filter(function (name) {
      return name.endsWith(".md");
    })
    .sort();
}

function copySiteShell() {
  write(path.join(OUT, ".nojekyll"), "");
  ["index.html", "404.html", "favicon.svg"].forEach(function (name) {
    write(path.join(OUT, name), read(path.join(SITE_SRC, name)));
  });
  write(path.join(OUT, "css", "site.css"), read(path.join(SITE_SRC, "css", "site.css")));
  write(path.join(OUT, "js", "app.js"), read(path.join(SITE_SRC, "js", "app.js")));
}

function walkFiles(dir, prefix) {
  const out = [];
  fs.readdirSync(dir).forEach(function (name) {
    const full = path.join(dir, name);
    const rel = prefix ? prefix + "/" + name : name;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push.apply(out, walkFiles(full, rel));
    else out.push(rel);
  });
  return out;
}

function validate(pages, pagesBySlug, catalog) {
  const errors = [];

  if (!pages.length) errors.push("no wiki pages were parsed");

  pages.forEach(function (page) {
    if (!page.title) errors.push(page.slug + " has an empty title");
    if (!page.slug) errors.push("a parsed page is missing a slug");
    if (!page.html || !page.html.trim()) errors.push(page.slug + " rendered empty HTML");
    if (!page.searchText) errors.push(page.slug + " has empty search text");
    if (page.html.indexOf("[[") !== -1) {
      errors.push(page.slug + " still contains raw wiki-link markup");
    }
    page.wikiLinks.forEach(function (slug) {
      if (!pagesBySlug[slug]) {
        errors.push(page.slug + " links to missing page [[" + slug + "]]");
      }
    });
    const hrefs = page.html.match(/href="#\/[^"]+"/g) || [];
    hrefs.forEach(function (href) {
      const route = href.slice(7, -1);
      const parts = route.split("/").filter(Boolean);
      const slug = parts[1] || "";
      if (!slug || !pagesBySlug[slug]) {
        errors.push(page.slug + " rendered a broken internal link " + href);
      }
    });
  });

  const indexPath = path.join(WIKI, "index.md");
  if (fs.existsSync(indexPath)) {
    collectWikiLinks(read(indexPath)).forEach(function (slug) {
      if (!pagesBySlug[slug]) {
        errors.push("wiki index links to missing page [[" + slug + "]]");
      }
    });
  }

  FEATURED.forEach(function (slug) {
    if (!pagesBySlug[slug]) errors.push("featured saint missing: " + slug);
  });

  if (!catalog.entries.length) errors.push("catalog is empty");

  if (!fs.existsSync(OUT)) errors.push("_site was not written");
  else {
    const files = walkFiles(OUT, "");
    files.forEach(function (rel) {
      const allowedPage = /^data\/pages\/[a-z0-9-]+\.json$/.test(rel);
      if (!ALLOWED_FILES.has(rel) && !allowedPage) {
        errors.push("unexpected file in _site: " + rel);
      }
      FORBIDDEN_NAMES.forEach(function (name) {
        if (rel === name || rel.endsWith("/" + name)) {
          errors.push("forbidden file leaked into _site: " + rel);
        }
      });
      if (rel.indexOf("lab/") !== -1 || rel.indexOf("research/") !== -1) {
        errors.push("research path leaked into _site: " + rel);
      }
    });

    [".nojekyll", "index.html", "css/site.css", "js/app.js", "data/catalog.json"].forEach(
      function (rel) {
        if (!fs.existsSync(path.join(OUT, rel))) {
          errors.push("missing required output " + rel);
        }
      }
    );

    const indexHtml = read(path.join(OUT, "index.html"));
    if (indexHtml.indexOf('href="./') === -1 || indexHtml.indexOf('src="./') === -1) {
      errors.push("index.html must use relative ./ paths");
    }
    if (/href="\//.test(indexHtml) || /src="\//.test(indexHtml)) {
      errors.push("index.html contains a root-absolute path");
    }
  }

  return errors;
}

function build() {
  process.exitCode = 0;
  const pages = [];
  KINDS.forEach(function (kindInfo) {
    const dir = path.join(WIKI, kindInfo.dir);
    if (!fs.existsSync(dir)) {
      throw new Error("missing wiki directory " + dir);
    }
    listMarkdown(dir).forEach(function (name) {
      pages.push(parseWikiPage(path.join(dir, name), kindInfo));
    });
  });

  const pagesBySlug = {};
  pages.forEach(function (page) {
    if (pagesBySlug[page.slug]) {
      throw new Error("duplicate slug " + page.slug);
    }
    pagesBySlug[page.slug] = page;
  });

  pages.forEach(function (page) {
    if (page.kind === "entity" && page.sourcePages.length) {
      const titles = page.sourcePages
        .map(function (slug) {
          return pagesBySlug[slug] ? pagesBySlug[slug].title : "";
        })
        .filter(Boolean);
      if (titles.length) {
        page.excerpt = excerptFrom("Linked sources: " + titles.join(", ") + ".", 220);
      }
    }
    const collapseChecks = page.bodyLines.length > 220;
    const bodyLines = [];
    let skippingRelated = false;
    page.bodyLines.forEach(function (line) {
      if (/^## Related\s*$/.test(line)) {
        skippingRelated = true;
        return;
      }
      if (skippingRelated && /^## /.test(line)) skippingRelated = false;
      if (!skippingRelated) bodyLines.push(line);
    });
    const rendered = renderPageBody(bodyLines, pagesBySlug, collapseChecks);
    page.html = rendered.html;
    page.headings = rendered.headings.filter(function (heading) {
      return heading.level <= 2;
    });
    page.filters = filtersFor(page);
  });

  rmrf(OUT);
  fs.mkdirSync(OUT, { recursive: true });
  copySiteShell();

  const catalog = {
    generatedFrom: "research/wiki",
    featured: FEATURED,
    entries: pages
      .map(function (page) {
        return {
          slug: page.slug,
          kind: page.kind,
          kindLabel: page.kindLabel,
          title: page.title,
          excerpt: page.excerpt,
          wikiStatus: page.wikiStatus,
          rawFile: page.rawFile,
          filters: page.filters,
          sourcePages: page.sourcePages,
          related: page.related,
          href: routeFor(page),
        };
      })
      .sort(function (a, b) {
        return a.title.localeCompare(b.title);
      }),
  };

  const search = pages.map(function (page) {
    return {
      slug: page.slug,
      kind: page.kind,
      kindLabel: page.kindLabel,
      title: page.title,
      excerpt: page.excerpt,
      filters: page.filters,
      text: page.searchText,
    };
  });

  write(path.join(OUT, "data", "catalog.json"), JSON.stringify(catalog));
  write(path.join(OUT, "data", "search.json"), JSON.stringify(search));
  pages.forEach(function (page) {
    write(
      path.join(OUT, "data", "pages", page.kind + "-" + page.slug + ".json"),
      JSON.stringify({
        slug: page.slug,
        kind: page.kind,
        title: page.title,
        wikiStatus: page.wikiStatus,
        rawFile: page.rawFile,
        html: page.html,
        headings: page.headings,
        related: page.related,
        sourcePages: page.sourcePages,
      })
    );
  });

  const errors = validate(pages, pagesBySlug, catalog);
  if (errors.length) {
    errors.forEach(fail);
    console.error("Build failed with " + errors.length + " error(s).");
    process.exit(1);
  }

  console.log(
    "Built " +
      pages.length +
      " wiki pages into _site/ (" +
      walkFiles(OUT, "").length +
      " files)."
  );
}

try {
  build();
} catch (err) {
  fail(err && err.stack ? err.stack : String(err));
  process.exit(1);
}
