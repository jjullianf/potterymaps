const path = require("path");
const pluralize = require("./_11ty/pluralize.js");
const eleventyImg = require("@11ty/eleventy-img");
const Image = eleventyImg.default; // v7 exportiert die Hauptfunktion als "default", nicht als Modul-Root
const { generateHTML } = eleventyImg;
const CleanCSS = require("clean-css");
const { minify: minifyHtml } = require("html-minifier-terser");

// Erzeugt komprimierte WebP + optimierte Originalformat-Varianten aus den
// grossen Quellbildern (Logo, Hero, Stadt-Header-Fotos) statt die unkomprimierten
// Originale 1:1 auszuliefern. Ergebnisse landen unter /images/optimized/ und
// werden von eleventy-img gecacht (kein erneutes Verarbeiten bei jedem Build).
async function optimizedImage(src, alt, { widths = [640], formats = ["webp", "jpeg"], sizes = "100vw", loading = "lazy", fetchpriority, class: className } = {}) {
  const metadata = await Image(src, {
    widths,
    formats,
    outputDir: "./_site/images/optimized/",
    urlPath: "/images/optimized/",
  });
  const imgAttributes = {
    alt,
    sizes,
    loading,
    decoding: "async",
  };
  if (fetchpriority) imgAttributes.fetchpriority = fetchpriority;
  if (className) imgAttributes.class = className;
  return generateHTML(metadata, imgAttributes);
}

// Ausgelagert nach _11ty/studioImage.js, damit _data/studios.js dieselbe
// Funktion direkt in JS aufrufen kann (siehe Kommentar dort - noetig, weil
// async Shortcodes innerhalb von Nunjucks-Macros keinen Output liefern).
const studioImage = require("./_11ty/studioImage.js");
const compareStudiosForListing = require("./_11ty/sortStudios.js");
const { fillCountryText } = require("./_11ty/countries.js");

// Rendert die komplette Bilder-Galerie einer Studio-Seite als leichtgewichten,
// abhaengigkeitsfreien Swipe-Slider (ein Bild sichtbar, Touch-Swipe, Pfeile,
// Dots) - siehe /js/gallery.js fuer die Interaktions-Logik. Ohne Bild wird der
// bestehende Marken-Platzhalter gezeigt, bei genau einem Bild ohne Pfeile/Dots.
async function studioGallery(urls, alt) {
  const list = (urls || []).map((u) => String(u).trim()).filter(Boolean);
  const placeholderHtml = `<div class="studio-hero-img studio-image-placeholder"><img class="studio-image-placeholder-icon" src="/apple-touch-icon.png" alt="" loading="lazy"></div>`;
  if (!list.length) return placeholderHtml;

  const slides = [];
  for (const url of list) {
    try {
      const metadata = await Image(url, {
        widths: [500, 852],
        formats: ["webp", "jpeg"],
        outputDir: "./_site/images/optimized/",
        urlPath: "/images/optimized/",
      });
      const html = generateHTML(metadata, {
        alt: alt || "",
        // Bild ist auf der Studio-Detailseite jetzt klein (rechts neben den
        // Hauptinfos, 260px) statt hoch aufgeloest ueber die volle Breite -
        // Hauptgewicht fuer Fotos liegt auf Karte/Listing-Karten.
        sizes: "(min-width: 640px) 260px, 100vw",
        loading: slides.length === 0 ? "eager" : "lazy",
        fetchpriority: slides.length === 0 ? "high" : undefined,
        decoding: "async",
      });
      slides.push(`<div class="studio-gallery-slide">${html}</div>`);
    } catch (err) {
      console.warn(`[studioGallery] Bild "${url}" konnte nicht verarbeitet werden, wird uebersprungen: ${err.message}`);
    }
  }
  if (!slides.length) return placeholderHtml;
  if (slides.length === 1) {
    return `<div class="studio-gallery" data-studio-gallery><div class="studio-gallery-viewport"><div class="studio-gallery-track">${slides[0]}</div></div></div>`;
  }

  const dots = slides.map((_, i) => `<button type="button" class="studio-gallery-dot${i === 0 ? " is-active" : ""}" data-index="${i}" aria-label="Bild ${i + 1} von ${slides.length}"></button>`).join("");
  return `
    <div class="studio-gallery" data-studio-gallery>
      <div class="studio-gallery-viewport">
        <div class="studio-gallery-track">${slides.join("")}</div>
        <button type="button" class="studio-gallery-arrow studio-gallery-prev" aria-label="Vorheriges Bild">&lsaquo;</button>
        <button type="button" class="studio-gallery-arrow studio-gallery-next" aria-label="Nächstes Bild">&rsaquo;</button>
      </div>
      <div class="studio-gallery-dots">${dots}</div>
    </div>`;
}

module.exports = function (eleventyConfig) {
  // Als Global-Data registriert (Factory-Funktion, die die eigentliche Funktion
  // zurueckgibt) statt als Datei unter _data/ - dort wuerde Eleventy die Funktion
  // selbst als Value-Factory aufrufen und durch ihren Rueckgabewert ersetzen.
  // So bleibt "pluralize" sowohl in Templates ({{ pluralize(...) }}) als auch in
  // eleventyComputed-Funktionen (data.pluralize(...)) die aufrufbare Funktion.
  eleventyConfig.addGlobalData("pluralize", () => pluralize);
  eleventyConfig.addGlobalData("compareStudiosForListing", () => compareStudiosForListing);
  eleventyConfig.addGlobalData("fillCountryText", () => fillCountryText);
  eleventyConfig.addGlobalData("guideLists", () => require("./_11ty/guideLists.js"));

  // Alle Artikel unter ch/blog/ (Tag "blog" kommt aus ch/blog/blog.11tydata.js),
  // neueste zuerst; bei gleichem Datum entscheidet das Feld blogOrder (kleiner =
  // weiter oben), damit die Reihenfolge nicht vom Dateinamen abhaengt.
  const newestFirst = (a, b) => {
    const dateDiff = String(b.data.datePublished).localeCompare(String(a.data.datePublished));
    if (dateDiff !== 0) return dateDiff;
    return (a.data.blogOrder || 0) - (b.data.blogOrder || 0);
  };
  eleventyConfig.addCollection("blogPosts", (api) => api.getFilteredByTag("blog").sort(newestFirst));
  // Deutsche Artikel unter de/blog/
  eleventyConfig.addCollection("blogPostsDe", (api) => api.getFilteredByTag("blogDe").sort(newestFirst));

  eleventyConfig.addNunjucksAsyncShortcode("optimizedImage", optimizedImage);
  eleventyConfig.addNunjucksAsyncShortcode("studioImage", studioImage);
  eleventyConfig.addNunjucksAsyncShortcode("studioGallery", studioGallery);

  // CSS im Build minifizieren statt das unveraenderte Quell-CSS per Passthrough
  // 1:1 auszuliefern.
  eleventyConfig.addTransform("cssmin", function (content, outputPath) {
    if (outputPath && outputPath.endsWith(".css")) {
      return new CleanCSS({}).minify(content).styles;
    }
    return content;
  });

  // Deutsche Rechtschreibung (ß) fuer die /de/-Seiten: Die Seitentexte sind in
  // Schweizer Schreibweise geschrieben (ss statt ß). Ersetzt wird nur in
  // sichtbarem Text, JSON-LD und Text-Attributen (content/alt/title/aria-label/
  // placeholder), nie in URLs (href/src/action) oder Ortsnamen und Adressen.
  const NOT_WORD_OR_URL = "(?![\\wäöüÄÖÜ/-])";
  const DE_SPELLING = [
    [/([Gg])rösste/g, "$1rößte"],
    [/([Gg])rösser/g, "$1rößer"],
    [/([Gg])rösse/g, "$1röße"],
    [new RegExp("\\b([Gg])ross(e[nmrs]?)?" + NOT_WORD_OR_URL, "g"), (m, g, end) => g + "roß" + (end || "")],
    [/\b([Aa])usser/g, "$1ußer"],
    [/gemäss/g, "gemäß"],
    [/Gemäss/g, "Gemäß"],
    [/([Ss])chliess/g, "$1chließ"],
    [/([Hh])eisst/g, "$1eißt"],
    [new RegExp("\\b([Ww])eiss" + NOT_WORD_OR_URL, "g"), "$1eiß"],
    [new RegExp("\\b([Ss])pass" + NOT_WORD_OR_URL, "g"), "$1paß"],
    [/\bReservation\b/g, "Reservierung"],
  ];
  const toGerman = (s) => DE_SPELLING.reduce((acc, [re, rep]) => acc.replace(re, rep), s);
  eleventyConfig.addTransform("de-spelling", function (content, outputPath) {
    if (!outputPath || !outputPath.endsWith(".html") || !this.page || !String(this.page.url).startsWith("/de/")) {
      return content;
    }
    return content
      .replace(/>([^<]+)</g, (m, text) => ">" + toGerman(text) + "<")
      .replace(/\b(content|alt|title|aria-label|placeholder)="([^"]*)"/g, (m, attr, val) => `${attr}="${toGerman(val)}"`);
  });

  // HTML-Output minifizieren (Whitespace/Kommentare entfernen) - kleinere
  // Antworten ohne sichtbaren Unterschied.
  eleventyConfig.addTransform("htmlmin", function (content, outputPath) {
    if (outputPath && outputPath.endsWith(".html")) {
      return minifyHtml(content, {
        collapseWhitespace: true,
        removeComments: true,
        collapseBooleanAttributes: true,
        minifyCSS: true,
        minifyJS: true,
      });
    }
    return content;
  });

  // css/style.css wird NICHT mehr per Passthrough kopiert (das wuerde den
  // cssmin-Transform unten umgehen, da Passthrough-Dateien nie durch die
  // Transform-Pipeline laufen) - stattdessen rendert style-output.njk den Inhalt
  // ueber _data/rawCss.js und wird dabei automatisch minifiziert.
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("js");
  // Leaflet + MarkerCluster selbst gehostet statt per CDN (cdnjs) geladen -
  // Dateien kommen aus node_modules (npm-Pakete als Quelle der Wahrheit fuer die
  // Version), landen aber im Build unter /js/vendor/leaflet/ wie normale eigene
  // Assets.
  eleventyConfig.addPassthroughCopy({
    "node_modules/leaflet/dist/leaflet.js": "js/vendor/leaflet/leaflet.js",
    "node_modules/leaflet/dist/leaflet.css": "js/vendor/leaflet/leaflet.css",
    "node_modules/leaflet.markercluster/dist/leaflet.markercluster.js": "js/vendor/leaflet/leaflet.markercluster.js",
    "node_modules/leaflet.markercluster/dist/MarkerCluster.css": "js/vendor/leaflet/MarkerCluster.css",
    "node_modules/leaflet.markercluster/dist/MarkerCluster.Default.css": "js/vendor/leaflet/MarkerCluster.Default.css",
  });
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("llms.txt");
  eleventyConfig.addPassthroughCopy("favicon.ico");
  eleventyConfig.addPassthroughCopy("favicon-16x16.png");
  eleventyConfig.addPassthroughCopy("favicon-32x32.png");
  eleventyConfig.addPassthroughCopy("favicon-48x48.png");
  eleventyConfig.addPassthroughCopy("apple-touch-icon.png");
  eleventyConfig.addPassthroughCopy("android-chrome-192x192.png");
  eleventyConfig.addPassthroughCopy("android-chrome-512x512.png");
  eleventyConfig.addPassthroughCopy("site.webmanifest");
  // Badge-Grafik fuer Partner-Websites, die "gelistet auf potterymaps"
  // verlinken - muss unter der festen URL /badge.png erreichbar sein.
  eleventyConfig.addPassthroughCopy("badge.png");
  // Fuer GitHub Pages: haelt die Custom-Domain-Zuordnung ueber jeden Deploy hinweg
  // aufrecht (beim Actions-basierten Deploy wird sonst nichts automatisch gesetzt).
  eleventyConfig.addPassthroughCopy("CNAME");
  // Fuer GitHub Pages: haelt die Custom-Domain-Zuordnung ueber jeden Deploy hinweg
  // aufrecht (beim Actions-basierten Deploy wird sonst nichts automatisch gesetzt).
  eleventyConfig.addPassthroughCopy("CNAME");

  // studios.json liegt ausserhalb von site/ (Single Source of Truth im Editor-Server)
  // und wird von Eleventys Standard-Watcher sonst nicht erfasst.
  eleventyConfig.addWatchTarget(
    path.join(__dirname, "..", "editor-server", "data", "studios.json")
  );

  // Haengt UTM-Parameter an ausgehende Studio-Website-Links an, damit in Google
  // Analytics erkennbar ist, dass der Traffic von potterymaps kam - funktioniert
  // per URL-Objekt auch dann korrekt, wenn die Website-URL bereits eine eigene
  // Query-String hat.
  // Macht http(s)-URLs in Freitext-Feldern (Öffnungszeiten, Preis-Notiz, FAQ ...)
  // klickbar. Text wird zuerst HTML-escaped, daher nur mit "| safe" verwenden.
  eleventyConfig.addFilter("linkify", function (text) {
    const escaped = String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    return escaped.replace(/https?:\/\/[^\s<]*[^\s<.,;:!?)]/g, (url) => {
      const label = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      return `<a href="${url}" rel="nofollow noopener" target="_blank">${label}</a>`;
    });
  });

  // Kurztext am letzten ganzen Satz kuerzen; gibt es keinen passenden, an der Wortgrenze.
  eleventyConfig.addFilter("kurz", function (text, max) {
    const t = String(text || "");
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    let end = 0;
    for (const m of cut.matchAll(/[a-zäöüß)»"][.!?](?=\s+[A-ZÄÖÜ])/g)) end = m.index + 2;
    return end >= 80 ? cut.slice(0, end) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
  });

  eleventyConfig.addFilter("withUtm", function (url) {
    if (!url) return url;
    try {
      const parsed = new URL(url);
      parsed.searchParams.set("utm_source", "potterymaps");
      parsed.searchParams.set("utm_medium", "referral");
      parsed.searchParams.set("utm_campaign", "studio_listing");
      return parsed.toString();
    } catch (e) {
      return url;
    }
  });

  eleventyConfig.addFilter("slugify", function (str) {
    return String(str || "")
      .toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .replace(/é|è|ê/g, "e").replace(/à|â/g, "a").replace(/ç/g, "c")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  });

  return {
    dir: {
      input: ".",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
};
