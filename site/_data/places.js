// Stadt- und Regionsseiten (Schweiz: Regionen, Deutschland: Bundeslaender), siehe
// docs/restructure-plan.md. Jedes Atelier steht als volle Karte auf genau einer Seite;
// die Zuordnung kommt aus _11ty/placeAssignment.js (ueber studio.placePath).
const site = require("./site.js");
const studiosFn = require("./studios.js");
const targetCities = require("./targetCities.js");
const placeIntros = require("./placeIntros.js");
const cityLeads = require("./cityLeads.js");
const { byIso } = require("../_11ty/countries.js");
const cfg = require("../_11ty/placeConfig.js");
const compareStudiosForListing = require("../_11ty/sortStudios.js");
const { buildCityInsights } = require("../_11ty/cityInsights.js");
const CITY_CENTERS = { DE: require("./cityCentersDe.js") };

const avg = (list, key) => list.reduce((sum, s) => sum + s[key], 0) / list.length;

function centerOf(iso, name, direct) {
  const hub = targetCities.find((c) => c.name === name);
  if (iso === "CH" && hub && hub.lat != null && hub.lng != null) return { lat: hub.lat, lng: hub.lng };
  const known = (CITY_CENTERS[iso] || {})[name];
  if (known) return { lat: known.lat, lng: known.lng };
  const withCoords = direct.filter((s) => s.lat && s.lng);
  if (withCoords.length) return { lat: avg(withCoords, "lat"), lng: avg(withCoords, "lng") };
  return { lat: null, lng: null };
}

async function loadPlaces(iso) {
  const COUNTRY = byIso(iso);
  const studios = await studiosFn.forCountry(COUNTRY.iso);
  const regionDefs = cfg.REGIONS[COUNTRY.iso];

  // Ateliers nach Zielseite gruppieren
  const byPath = new Map();
  studios.forEach((s) => {
    if (!byPath.has(s.placePath)) byPath.set(s.placePath, []);
    byPath.get(s.placePath).push(s);
  });

  // Laender mit "Region zeigt alles" (Oesterreich): Regionsseite fuer jede Region mit Ateliers.
  // Ateliers, die auf einer Stadtseite stehen, erscheinen hier als kompakte Zeile (compact).
  if (cfg.REGION_SHOWS_ALL[COUNTRY.iso]) {
    const citySlugs = new Set(studios.filter((s) => s.placeKind === "city").map((s) => s.placeSlug));
    regionDefs.forEach((def) => {
      if (citySlugs.has(def.slug)) return; // z. B. Wien: die Stadtseite deckt das Bundesland ab
      const inRegion = studios.filter((s) => def.codes.includes(String(s.region || "").toUpperCase()));
      if (!inRegion.length) return;
      const path = `${COUNTRY.path}/${cfg.REGION_SEGMENT[COUNTRY.iso]}/${def.slug}/`;
      byPath.set(path, inRegion.map((s) => (s.placePath === path ? s : Object.assign({}, s, { compact: true }))));
      byPath.get(path).regionDef = def; // Kopfdaten der Regionsseite (siehe unten)
    });
  }

  const base = [];
  byPath.forEach((list, placePath) => {
    const first = list[0];
    const direct = list.slice().sort(compareStudiosForListing);
    const isCity = !list.regionDef && first.placeKind === "city";
    const def = isCity ? null : list.regionDef || regionDefs.find((r) => r.slug === first.placeSlug);
    const name = isCity ? first.placeName : def.name;
    const { lat, lng } = centerOf(COUNTRY.iso, name, direct);
    const intro = placeIntros[`${COUNTRY.code}/${isCity ? first.placeSlug : def.slug}`] || "";
    base.push({
      kind: isCity ? "city" : "region",
      slug: isCity ? first.placeSlug : def.slug,
      name,
      inName: isCity ? `in ${name}` : def.inName,
      nameEn: isCity ? name : def.nameEn,
      path: placePath,
      country: COUNTRY,
      countryCode: COUNTRY.code,
      direct,
      count: direct.length,
      mapStudios: direct.filter((s) => s.lat && s.lng),
      lat,
      lng,
      intro,
      hasIntro: intro.trim().length > 0,
      // Einstiegstext, solange (v.a. in Deutschland) noch kein eigener Text geschrieben ist.
      fallbackLead: cityLeads[name] || "",
      // Schweiz: sofort indexierbar. Deutschland: erst mit eigenem Einleitungstext.
      noindex: COUNTRY.iso !== "CH" && intro.trim().length === 0,
    });
  });

  const cities = base.filter((p) => p.kind === "city");
  const regionOfCity = (c) => {
    // Region einer Stadt: ueber das Kantons-/Bundesland-Kuerzel ihres ersten Ateliers
    const withRegion = c.direct.find((s) => s.region);
    const code = (withRegion && withRegion.region) || "";
    return regionDefs.find((r) => r.codes.includes(String(code).toUpperCase()));
  };

  return base
    .sort((a, b) => (a.kind === b.kind ? b.count - a.count || a.name.localeCompare(b.name, "de") : a.kind === "city" ? -1 : 1))
    .map((p) => {
      let teasers = [];
      let region = null;
      if (p.kind === "region") {
        const def = regionDefs.find((r) => r.slug === p.slug);
        teasers = cities
          .filter((c) => {
            const r = regionOfCity(c);
            return r && r.slug === def.slug;
          })
          .map((c) => ({ name: c.name, slug: c.slug, path: c.path, count: c.count }));
      } else {
        const r = regionOfCity(p);
        const regionPage = r && base.find((x) => x.kind === "region" && x.slug === r.slug);
        if (regionPage) region = { name: regionPage.name, inName: regionPage.inName, path: regionPage.path, count: regionPage.count };
      }

      const others = cities.map((c) => ({ name: c.name, slug: c.slug, count: c.count }));
      const insights = buildCityInsights(p, others);

      const pageUrl = `${site.url}${p.path}`;
      const jsonLdItemList = p.direct.length
        ? {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: p.direct.map((s, i) => {
              const price = Number(s.price_from);
              const url = s.compact ? `${site.url}${s.pagePath}` : `${pageUrl}#${s.slug}`;
              const item = {
                "@type": "LocalBusiness",
                name: s.name,
                url,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: String(s.address || "").split(",")[0],
                  postalCode: s.postcode || undefined,
                  addressLocality: s.city,
                  addressCountry: COUNTRY.iso,
                },
              };
              if (s.lat && s.lng) item.geo = { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng };
              if (s.price_from !== "" && !Number.isNaN(price) && price > 0)
                item.priceRange = `ab ${s.currency === "EUR" ? String(price).replace(".", ",") + " €" : "CHF " + price}`;
              return { "@type": "ListItem", position: i + 1, name: s.name, url, item };
            }),
          }
        : null;

      const crumbs = [
        { name: "Startseite", item: `${site.url}${COUNTRY.path}/` },
        { name: "Alle Städte", item: `${site.url}${COUNTRY.path}/alle-staedte/` },
      ];
      if (region) crumbs.push({ name: region.name, item: `${site.url}${region.path}` });
      crumbs.push({ name: p.name, item: pageUrl });
      const jsonLdBreadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => Object.assign({ "@type": "ListItem", position: i + 1 }, c)),
      };

      return Object.assign({}, p, {
        // Zielpfad inkl. Vorschau-Praefix (siehe placeConfig.PREVIEW_PREFIX)
        permalink: `${cfg.PREVIEW_PREFIX}${p.path}`,
        teasers,
        region,
        insights,
        jsonLdItemList,
        jsonLdBreadcrumb,
        noindexEffective: p.noindex || !!cfg.PREVIEW_PREFIX,
      });
    });
}

module.exports = async function () {
  return loadPlaces("CH");
};
module.exports.forCountry = loadPlaces;
