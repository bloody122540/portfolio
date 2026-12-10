const fs = require("fs"),
  { chromium } = require("playwright"),
  { pathToFileURL } = require("url");
process.chdir(__dirname + "/..");
async function build() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    await p.route("**/*", (r) =>
      ["image", "font"].includes(r.request().resourceType()) ||
      r.request().url().startsWith("http")
        ? r.abort()
        : r.continue(),
    );
    await p.goto(pathToFileURL(process.cwd() + "/index.html").href);
    await p.waitForSelector(".hero");
    const entries = await p.evaluate(() => {
      const routes = [
        ...Object.keys(sectionInfo),
        ...categories.map((_, i) => "catalog/" + i),
        ...brands.map((b) => "brand/" + encodeURIComponent(b)),
        ...products.map((p) => "product/" + p.id),
        ...rooms.map((_, i) => "room/" + i),
      ];
      const files = Object.fromEntries(
        routes.map((k) => [
          k,
          k === "home"
            ? "index.html"
            : "pages/" +
              metadata(...k.split("/").map(decodeURIComponent))[0] +
              ".html",
        ]),
      );
      return routes.map((k) => {
        history.replaceState(null, "", "#" + k);
        render();
        const node = main.cloneNode(true);
        node
          .querySelectorAll(
            ".belt>div[aria-hidden=true],.offer[aria-hidden=true]",
          )
          .forEach((n) => n.remove());
        node.querySelectorAll('[style*="opacity"]').forEach((n) => {
          n.style.removeProperty("opacity");
          n.style.removeProperty("visibility");
          n.style.removeProperty("transform");
        });
        node.querySelectorAll('a[href^="#"]').forEach((a) => {
          let key = a.getAttribute("href").slice(1);
          if (files[key]) a.setAttribute("href", files[key]);
        });
        return {
          k,
          file: files[k],
          html: node.outerHTML,
          h: node.querySelector("h1")?.textContent.trim(),
          title: document.title,
          desc: document.querySelector("meta[name=description]").outerHTML,
          description: document.querySelector("meta[name=description]").content,
          tags: Array.from(
            document.querySelectorAll('#structured,meta[property^="og:"]'),
            (n) => n.outerHTML,
          ).join("\n"),
          terms: metadata(...k.split("/").map(decodeURIComponent))[3],
        };
      });
    });
    const template = fs.readFileSync("seo/template.html", "utf8"),
      rows = [["Раздел", "Запрос", "Страница", "H1", "Title", "Description"]],
      seen = new Set(),
      files = new Set();
    let links = "";
    for (const e of entries) {
      if (files.has(e.file) || !e.h)
        throw Error(e.k + " " + e.file + " " + e.h);
      files.add(e.file);
      const html = template
        .replace(
          "<head>",
          e.k === "home" ? "<head>" : '<head><base href="../index.html">',
        )
        .replace("<body>", '<body data-route="' + e.k + '">')
        .replace(/<title>.*?<\/title>/, "<title>" + e.title + "</title>")
        .replace(/<meta name="description"[^>]*>/, () => e.desc + e.tags)
        .replace("<main></main>", () => e.html)
        .replace(
          '<footer class="wrap"></footer>',
          '<footer class="wrap"><a href="sitemap.html">Карта сайта</a></footer>',
        );
      fs.writeFileSync(e.file, html);
      const group =
        {
          brand: "Фабрики",
          product: "Товары",
          room: "Интерьеры",
          catalog: "Каталог",
        }[e.k.split("/")[0]] || "Магазин";
      if (e.k !== "about") {
        if (!links.endsWith("<!--" + group + "-->"))
          links += "<h2>" + group + "</h2>";
        links +=
          '<p><a href="' + e.file + '">' + e.h + "</a></p><!--" + group + "-->";
      }
      for (const q of e.terms)
        if (!seen.has(q.toLowerCase())) {
          seen.add(q.toLowerCase());
          rows.push([group, q, e.file, e.h, e.title, e.description]);
        }
    }
    fs.writeFileSync(
      "sitemap.html",
      '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Карта сайта | Поколение плитки</title><style>body{max-width:760px;margin:auto;padding:5vw;font:18px/1.5 system-ui;color:#002838}a{color:#005662;text-underline-offset:4px}</style><main><a href="index.html">Поколение плитки</a><h1>Карта сайта</h1>' +
        links +
        "</main></html>",
    );
    fs.writeFileSync(
      "seo/Семантическое ядро.csv",
      "\ufeff" +
        rows
          .map((row) =>
            row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(";"),
          )
          .join("\r\n"),
    );
    console.log(files.size, seen.size);
  } finally {
    await browser.close();
  }
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
