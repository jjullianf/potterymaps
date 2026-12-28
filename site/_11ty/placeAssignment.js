// Ordnet jedes Atelier genau einer Seite zu: Stadtseite (genug Ateliers am Ort) oder
// Regionsseite. Reine Funktion auf den Rohdaten aus studios.json, damit sowohl
// _data/studios.js als auch _data/places.js dieselbe Zuordnung nutzen.
const citySlug = require("../_data/citySlug.js");
const cfg = require("./placeConfig.js");

function regionFor(iso, code) {
  return cfg.REGIONS[iso].find((r) => r.codes.includes(String(code || "").toUpperCase()));
}

// Name der Stadt, zu der ein Atelier gezaehlt wird (Alias und Stadtstaaten beruecksichtigt).
function cityKeyFor(iso, s) {
  const states = cfg.CITY_STATES_BY_ISO[iso] || {};
  if (states[s.region] && !cfg.CITY_STATE_EXCEPTIONS.includes(s.city)) return states[s.region];
  const alias = cfg.CITY_ALIAS[iso] || {};
  return alias[s.city] || s.city;
}

// rawStudios: alle Ateliers EINES Landes. Liefert Map slug -> { kind, slug, name, path }.
function assignPlaces(iso, rawStudios, countryPath) {
  const counts = {};
  rawStudios.forEach((s) => {
    const k = cityKeyFor(iso, s);
    counts[k] = (counts[k] || 0) + 1;
  });

  const segment = cfg.REGION_SEGMENT[iso];
  const out = new Map();
  rawStudios.forEach((s) => {
    const key = cityKeyFor(iso, s);
    const min = ((cfg.CITY_MIN[iso] || {})[key]) || cfg.CITY_THRESHOLD[iso];
    if (counts[key] >= min) {
      const slug = citySlug(key);
      out.set(s.slug, { kind: "city", slug, name: key, path: `${countryPath}/staedte/${slug}/` });
      return;
    }
    const region = regionFor(iso, s.region);
    if (!region) throw new Error(`Keine Region fuer Atelier ${s.slug} (${iso}, region="${s.region}")`);
    out.set(s.slug, { kind: "region", slug: region.slug, name: region.name, path: `${countryPath}/${segment}/${region.slug}/` });
  });
  return out;
}

module.exports = { assignPlaces, regionFor, cityKeyFor };
