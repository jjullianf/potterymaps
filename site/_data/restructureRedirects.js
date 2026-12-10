// Weiterleitungen fuer alle URLs der alten Struktur (eigene Atelierseiten, Orts- und
// "Ateliers in der Naehe"-Seiten), siehe docs/restructure-plan.md Abschnitt 5.
// Alle Ziele sind Endziele (keine Ketten): Stadt-/Regionsseiten bzw. <Seite>#<atelier-slug>.
const studiosFn = require("./studios.js");
const placesFn = require("./places.js");
const targetCities = require("./targetCities.js");
const townCoords = require("./townCoords.js");
const citySlug = require("./citySlug.js");
const { haversineKm } = require("./geo.js");
const { enabledCountries } = require("../_11ty/countries.js");
const CITY_CENTERS = { DE: require("./cityCentersDe.js") };

// Von Hand festgelegte Ziele (Entscheid: nach dem Plan, nicht nach "naechstes Atelier").
const OVERRIDES = {
  "/ch/staedte/lugano/": "/ch/regionen/zentralschweiz/",
  "/ch/staedte/schaffhausen/": "/ch/regionen/ostschweiz/",
};

// Synonyme, die schon vor der Umstrukturierung an der Wurzel weiterleiteten.
const SYNONYMS = {
  "/staedte/geneva/": "/ch/staedte/geneve/",
  "/staedte/lucerne/": "/ch/staedte/luzern/",
};

// Schweizer Ortsseiten gab es frueher auch an der Wurzel (vor dem /ch/-Umzug).
const LEGACY_ROOT_COUNTRY = "CH";

module.exports = async function () {
  const entries = new Map(); // oldPath -> newPath
  const add = (oldPath, newPath) => {
    if (oldPath === newPath) return;
    entries.set(oldPath, newPath);
  };

  for (const c of enabledCountries()) {
    if (c.legacyUrls === false) continue;
    const studios = await studiosFn.forCountry(c.iso);
    const places = await placesFn.forCountry(c.iso);
    const cityPlaceSlugs = new Set(places.filter((p) => p.kind === "city").map((p) => p.slug));
    const hubs = c.iso === "CH" ? targetCities : [];
    const roots = c.iso === LEGACY_ROOT_COUNTRY ? ["", c.path] : [c.path];

    // 1) Atelierseiten -> Karte auf der neuen Seite
    studios.forEach((s) => {
      roots.forEach((r) => add(`${r}/studio/${s.slug}/`, s.pagePath));
    });

    // 2) Alte Ortsseiten: jeder Ort mit Atelier plus die garantierten Hauptstaedte
    const byName = {};
    studios.forEach((s) => (byName[s.city] = byName[s.city] || []).push(s));
    const names = new Set([...hubs.map((h) => h.name), ...Object.keys(byName)]);
    const oldCities = [...names].map((name) => {
      const hub = hubs.find((h) => h.name === name);
      const list = byName[name] || [];
      let lat = hub ? hub.lat : null;
      let lng = hub ? hub.lng : null;
      const known = (CITY_CENTERS[c.iso] || {})[name];
      if ((lat == null || lng == null) && known) ({ lat, lng } = known);
      const withCoords = list.filter((s) => s.lat && s.lng);
      if ((lat == null || lng == null) && withCoords.length) {
        lat = withCoords.reduce((a, s) => a + s.lat, 0) / withCoords.length;
        lng = withCoords.reduce((a, s) => a + s.lng, 0) / withCoords.length;
      }
      return { name, slug: hub ? hub.slug : citySlug(name), lat, lng, studios: list };
    });
    const linkable = oldCities.filter((o) => o.studios.length && o.lat != null && o.lng != null);
    const nearestPlacePath = (lat, lng) => {
      let best = null;
      let bestD = Infinity;
      linkable.forEach((o) => {
        const d = haversineKm(lat, lng, o.lat, o.lng);
        if (d < bestD) { bestD = d; best = o; }
      });
      return best ? best.studios[0].placePath : null;
    };

    // Ortsseiten ohne Atelier zeigen auf die Seite des naechsten Ateliers.
    const nearestStudioPath = (lat, lng) => {
      let best = null;
      let bestD = Infinity;
      studios.forEach((s) => {
        if (!s.lat || !s.lng) return;
        const d = haversineKm(lat, lng, s.lat, s.lng);
        if (d < bestD) { bestD = d; best = s; }
      });
      return best ? best.placePath : null;
    };

    oldCities.forEach((o) => {
      const oldPath = `${c.path}/staedte/${o.slug}/`;
      let target;
      if (cityPlaceSlugs.has(o.slug)) {
        target = oldPath; // bleibt bestehen
      } else if (OVERRIDES[oldPath]) {
        target = OVERRIDES[oldPath];
      } else if (o.studios.length) {
        target = o.studios[0].placePath;
      } else if (o.lat != null) {
        target = nearestPlacePath(o.lat, o.lng);
      }
      if (!target) return;
      roots.forEach((r) => {
        add(`${r}/staedte/${o.slug}/`, target);
      });
    });

    // 3) "Ateliers in der Naehe von ..."-Seiten (nur Schweiz)
    if (c.iso === "CH") {
      const existing = new Set(oldCities.map((o) => o.slug));
      const seen = new Set();
      townCoords.forEach((t) => {
        const slug = citySlug(t.name);
        if (existing.has(slug) || seen.has(slug)) return;
        seen.add(slug);
        const target = nearestStudioPath(t.lat, t.lng);
        if (!target) return;
        roots.forEach((r) => add(`${r}/studios-nahe/${slug}/`, target));
      });
    }
  }

  Object.entries(SYNONYMS).forEach(([o, n]) => entries.set(o, n));

  return [...entries.entries()].map(([oldPath, newPath]) => ({
    oldPath,
    newPath,
    canonicalPath: newPath.split("#")[0],
  }));
};
