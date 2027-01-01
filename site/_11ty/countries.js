// Laender-Konfiguration fuer potterymaps. Templates bekommen das aktive Land
// als Variable "country" (siehe _data/country.js; fuer den /de/-Teil spaeter
// per Pagination-Alias), Daten-Module nutzen COUNTRIES direkt.
const COUNTRIES = {
  ch: {
    code: "ch",
    iso: "CH",
    path: "/ch",
    name: "Schweiz",
    nameIn: "in der Schweiz",
    nameInAll: "in der ganzen Schweiz",
    mapOf: "einer Karte der Schweiz",
    regionsPhrase: "Regionen der Schweiz",
    // Textbausteine fuer die Startseiten-FAQ (Preise/Beispielstaedte)
    faqPriceLead: " und liegen meist zwischen CHF 15 und 50,",
    faqExampleCities: ", u. a. in Zürich, Basel, Bern, Genf, Luzern und vielen weiteren Städten",
    currency: "CHF",
    // Startseite: diese Staedte rueckt homeCities.js an Platz 6 und 7, statt der ausgeblendeten
    homeCities: { add: ["Zug", "Solothurn"], hide: ["Genève", "Fribourg"] },
    mapView: { lat: 46.9, lng: 8.2, zoom: 8 },
    richCityPages: true,
    lang: "de-CH",
    hreflang: "de-CH",
    hasBlog: true,
    seoHome: true,
    enabled: true,
  },
  de: {
    code: "de",
    iso: "DE",
    path: "/de",
    name: "Deutschland",
    nameIn: "in Deutschland",
    nameInAll: "in ganz Deutschland",
    mapOf: "einer Karte von Deutschland",
    regionsPhrase: "Orten in Deutschland",
    faqPriceLead: ",",
    faqExampleCities: "",
    currency: "EUR",
    mapView: { lat: 51.1, lng: 10.4, zoom: 6 },
    mapFit: true,
    richCityPages: true,
    lang: "de-DE",
    hreflang: "de-DE",
    hasBlog: true,
    seoHome: true,
    enabled: true,
  },
  at: {
    code: "at",
    iso: "AT",
    path: "/at",
    name: "Österreich",
    nameIn: "in Österreich",
    nameInAll: "in ganz Österreich",
    mapOf: "einer Karte von Österreich",
    regionsPhrase: "Orten in Österreich",
    faqPriceLead: ",",
    faqExampleCities: "",
    currency: "EUR",
    mapView: { lat: 47.6, lng: 13.4, zoom: 7 },
    mapFit: true,
    richCityPages: true,
    lang: "de-AT",
    hreflang: "de-AT",
    hasBlog: false,
    seoHome: true,
    legacyUrls: false, // keine alten URLs, daher keine Weiterleitungen
    // "auto": das Land geht erst online, wenn mindestens autoMin Ateliers veroeffentlicht sind
    // (siehe publish.js, Feld "publish_from"). Lokal testen mit POTTERYMAPS_COUNTRIES=ch,de,at.
    enabled: "auto",
    autoMin: 10,
  },
};

// Welche Laender tatsaechlich Seiten erzeugen: "enabled" oben, oder voruebergehend
// per Umgebungsvariable (z.B. POTTERYMAPS_COUNTRIES=ch,de npx eleventy), um
// einen Land-Teil lokal zu bauen, ohne ihn live zu schalten.
function enabledCountries() {
  const forced = String(process.env.POTTERYMAPS_COUNTRIES || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return Object.values(COUNTRIES).filter((c) => {
    if (forced.length) return forced.includes(c.code);
    if (c.enabled === "auto") return require("./publish.js").publishedCount(c.iso) >= (c.autoMin || 1);
    return c.enabled;
  });
}

const byIso = (iso) => Object.values(COUNTRIES).find((c) => c.iso === String(iso || "").toUpperCase());

// Fuellt Platzhalter wie {{NAME_IN}} in landesneutral geschriebenen Texten.
function fillCountryText(country, str) {
  return String(str)
    .replace("{{NAME_IN_ALL}}", country.nameInAll)
    .replace("{{NAME_IN}}", country.nameIn)
    .replace("{{EXAMPLE_CITIES}}", country.faqExampleCities)
    .replace("{{PRICE_LEAD}}", country.faqPriceLead);
}

module.exports = { COUNTRIES, byIso, enabledCountries, fillCountryText };
