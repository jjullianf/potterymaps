// Konfiguration der Stadt- und Regionsseiten (siehe docs/restructure-plan.md).
// Jedes Atelier erscheint als volle Karte auf genau einer Seite: seiner Stadtseite,
// wenn der Ort genug Ateliers hat, sonst der Regionsseite (CH) bzw. Bundesland-Seite (DE).

// Mindestzahl Ateliers pro Ort fuer eine eigene Stadtseite.
const CITY_THRESHOLD = { CH: 2, DE: 3 };

// Orte, die zu einer anderen Stadt gezaehlt werden (Schlüssel = Ortsname im Datensatz).
const CITY_ALIAS = {
  CH: { Ostermundigen: "Bern" },
  DE: {},
};

// Deutsche Stadtstaaten: Die Stadtseite deckt das ganze Bundesland ab.
const CITY_STATES = { BE: "Berlin", HH: "Hamburg", HB: "Bremen" };

// Regionen. "codes" sind die Kantons- bzw. Bundesland-Kuerzel aus studios.json (Feld "region").
// BS gehoert zur Nordwestschweiz, seine Ateliers stehen aber immer auf der Basel-Seite.
const REGIONS = {
  CH: [
    { slug: "kanton-zuerich", name: "Kanton Zürich", inName: "im Kanton Zürich", nameEn: "the canton of Zurich", codes: ["ZH"] },
    { slug: "bern-mittelland", name: "Bern & Mittelland", inName: "in Bern und im Mittelland", nameEn: "Bern and the Mittelland", codes: ["BE", "SO"] },
    { slug: "nordwestschweiz", name: "Nordwestschweiz", inName: "in der Nordwestschweiz", nameEn: "northwestern Switzerland", codes: ["AG", "BL", "BS"] },
    { slug: "zentralschweiz", name: "Zentralschweiz", inName: "in der Zentralschweiz", nameEn: "central Switzerland", codes: ["LU", "ZG", "SZ", "UR", "OW", "NW", "TI"] },
    { slug: "ostschweiz", name: "Ostschweiz", inName: "in der Ostschweiz", nameEn: "eastern Switzerland", codes: ["SG", "TG", "AR", "AI", "SH", "GL", "GR"] },
    { slug: "westschweiz", name: "Westschweiz", inName: "in der Westschweiz", nameEn: "western Switzerland", codes: ["GE", "VD", "NE", "FR", "VS", "JU"] },
  ],
  DE: [
    { slug: "baden-wuerttemberg", name: "Baden-Württemberg", inName: "in Baden-Württemberg", nameEn: "Baden-Württemberg", codes: ["BW"] },
    { slug: "bayern", name: "Bayern", inName: "in Bayern", nameEn: "Bavaria", codes: ["BY"] },
    { slug: "brandenburg", name: "Brandenburg", inName: "in Brandenburg", nameEn: "Brandenburg", codes: ["BB"] },
    { slug: "hessen", name: "Hessen", inName: "in Hessen", nameEn: "Hesse", codes: ["HE"] },
    { slug: "mecklenburg-vorpommern", name: "Mecklenburg-Vorpommern", inName: "in Mecklenburg-Vorpommern", nameEn: "Mecklenburg-Vorpommern", codes: ["MV"] },
    { slug: "niedersachsen", name: "Niedersachsen", inName: "in Niedersachsen", nameEn: "Lower Saxony", codes: ["NI"] },
    { slug: "nordrhein-westfalen", name: "Nordrhein-Westfalen", inName: "in Nordrhein-Westfalen", nameEn: "North Rhine-Westphalia", codes: ["NW"] },
    { slug: "rheinland-pfalz-saarland", name: "Rheinland-Pfalz & Saarland", inName: "in Rheinland-Pfalz und im Saarland", nameEn: "Rhineland-Palatinate and Saarland", codes: ["RP", "SL"] },
    { slug: "sachsen", name: "Sachsen", inName: "in Sachsen", nameEn: "Saxony", codes: ["SN"] },
    { slug: "sachsen-anhalt", name: "Sachsen-Anhalt", inName: "in Sachsen-Anhalt", nameEn: "Saxony-Anhalt", codes: ["ST"] },
    { slug: "schleswig-holstein", name: "Schleswig-Holstein", inName: "in Schleswig-Holstein", nameEn: "Schleswig-Holstein", codes: ["SH"] },
    { slug: "thueringen", name: "Thüringen", inName: "in Thüringen", nameEn: "Thuringia", codes: ["TH"] },
  ],
};

// URL-Segmente der Regionsseiten pro Land.
const REGION_SEGMENT = { CH: "regionen", DE: "bundeslaender" };

// Vorschau-Praefix: solange die alten Seiten noch bestehen, liegen die neuen Seiten
// unter /__neu/ (noindex). Beim Umschalten auf "" wird die neue Struktur live.
const PREVIEW_PREFIX = "";

module.exports = { CITY_THRESHOLD, CITY_ALIAS, CITY_STATES, REGIONS, REGION_SEGMENT, PREVIEW_PREFIX };
