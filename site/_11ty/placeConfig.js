// Konfiguration der Stadt- und Regionsseiten (siehe docs/restructure-plan.md).
// Jedes Atelier erscheint als volle Karte auf genau einer Seite: seiner Stadtseite,
// wenn der Ort genug Ateliers hat, sonst der Regionsseite (CH) bzw. Bundesland-Seite (DE).

// Mindestzahl Ateliers pro Ort fuer eine eigene Stadtseite.
const CITY_THRESHOLD = { CH: 2, DE: 3, AT: 3 };

// Stadtseiten, die schon mit weniger Ateliers entstehen (Schluessel = Stadtname im Datensatz).
const CITY_MIN = {
  CH: { Zug: 1, Solothurn: 1 }, DE: { Bremerhaven: 1 }, AT: { Salzburg: 1, Innsbruck: 2 } };

// Orte, die zu einer anderen Stadt gezaehlt werden (Schlüssel = Ortsname im Datensatz).
const CITY_ALIAS = {
  CH: { Ostermundigen: "Bern" },
  DE: {},
  AT: { Elsbethen: "Salzburg", Anif: "Salzburg" },
};

// Deutsche Stadtstaaten: Die Stadtseite deckt das ganze Bundesland ab.
const CITY_STATES = { BE: "Berlin", HH: "Hamburg", HB: "Bremen" };
// Stadtstaaten pro Land (Oesterreich: Wien ist zugleich Bundesland).
const CITY_STATES_BY_ISO = { DE: CITY_STATES, AT: { W: "Wien" } };
// Orte in einem Stadtstaat-Bundesland, die eine eigene Stadt sind (Bremerhaven liegt im Land Bremen).
const CITY_STATE_EXCEPTIONS = ["Bremerhaven"];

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
  AT: [
    { slug: "wien", name: "Wien", inName: "in Wien", nameEn: "Vienna", codes: ["W"] },
    { slug: "niederoesterreich", name: "Niederösterreich", inName: "in Niederösterreich", nameEn: "Lower Austria", codes: ["NO"] },
    { slug: "oberoesterreich", name: "Oberösterreich", inName: "in Oberösterreich", nameEn: "Upper Austria", codes: ["OO"] },
    { slug: "salzburg", name: "Salzburg", inName: "im Bundesland Salzburg", nameEn: "Salzburg", codes: ["S"] },
    { slug: "tirol", name: "Tirol", inName: "in Tirol", nameEn: "Tyrol", codes: ["T"] },
    { slug: "vorarlberg", name: "Vorarlberg", inName: "in Vorarlberg", nameEn: "Vorarlberg", codes: ["V"] },
    { slug: "steiermark", name: "Steiermark", inName: "in der Steiermark", nameEn: "Styria", codes: ["ST"] },
    { slug: "kaernten", name: "Kärnten", inName: "in Kärnten", nameEn: "Carinthia", codes: ["K"] },
    { slug: "burgenland", name: "Burgenland", inName: "im Burgenland", nameEn: "Burgenland", codes: ["B"] },
  ],
};

// Laender, in denen jede Regionsseite ALLE Ateliers der Region zeigt - auch die, die schon eine
// Stadtseite haben (dort nur als kompakte Zeile mit Link zur Stadt). Die Regionsseite entsteht
// dann auch, wenn alle Ateliers der Region in Staedten stehen.
const REGION_SHOWS_ALL = { AT: true };

// URL-Segmente der Regionsseiten pro Land.
const REGION_SEGMENT = { CH: "regionen", DE: "bundeslaender", AT: "bundeslaender" };

// Vorschau-Praefix: solange die alten Seiten noch bestehen, liegen die neuen Seiten
// unter /__neu/ (noindex). Beim Umschalten auf "" wird die neue Struktur live.
const PREVIEW_PREFIX = "";

module.exports = { CITY_THRESHOLD, CITY_MIN, CITY_ALIAS, CITY_STATES, CITY_STATES_BY_ISO, CITY_STATE_EXCEPTIONS, REGIONS, REGION_SEGMENT, REGION_SHOWS_ALL, PREVIEW_PREFIX };
