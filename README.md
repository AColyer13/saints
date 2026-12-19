# Saints

A static reference on canonization law and six featured saints: Augustine of Hippo, Thomas Aquinas, Francis of Assisi, Teresa of Ávila, Thérèse of Lisieux, and Joan of Arc.

The site is vanilla HTML, CSS, and JavaScript. `scripts/build.js` reads `research/wiki/` with Node’s built-in `fs` and `path` modules, writes an allowlisted `_site/` directory, and checks that parsed pages are non-empty, internal links resolve, and research logs or lab files never enter the published output.

## Build locally

```bash
node scripts/build.js
```

Serve `_site/` with any static file server, then open the local URL. Hash routes such as `#/saints/augustine-of-hippo` work the same way they do on GitHub Pages.

## Live site

[https://acolyer13.github.io/saints/](https://acolyer13.github.io/saints/)
