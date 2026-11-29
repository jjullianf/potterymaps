const restructureRedirects = require("./restructureRedirects.js");

// Statische Seiten, die es vor dem Laenderumzug bereits an der Wurzel gab und
// die jetzt unter /ch/ liegen - "geneva"/"lucerne" sind hier bewusst nicht
// dabei, die haben schon eigene, dauerhafte Synonym-Redirects (siehe
// redirect-geneva.njk/redirect-lucerne.njk). "grosse-anfrage" ist ebenfalls
// bewusst nicht dabei: das Formular ist laenderuebergreifend nutzbar und liegt
// deshalb weiterhin an der Wurzel, nicht unter /ch/.
const STATIC_PAGES = [
  "/alle-staedte/",
  "/karte/",
  "/kontakt/",
  "/ueber-uns/",
  "/impressum/",
  "/datenschutz/",
  "/studio-eintragen/",
  "/studio-eintragen/danke/",
  "/blog/weihnachts-teamevent-ideen/",
];

const EVENT_REDIRECTS = [
  ["/events/", "/ch/"],
  ["/ch/events/", "/ch/"],
  ["/grosse-anfrage/", "/ch/"],
  ["/grosse-anfrage/danke/", "/ch/"],
  ["/de/events/", "/de/"],
  ["/de/event-anfrage/", "/de/"],
  ["/de/event-anfrage/danke/", "/de/"],
];

// Liefert alle Weiterleitungen (Grundlage fuer redirect-old-urls.njk): die statischen Seiten
// von vor dem /ch/-Umzug plus alle URLs der alten Atelier-/Orts-Struktur (siehe
// restructureRedirects.js). Alle Ziele sind Endziele, also keine Weiterleitungsketten.
module.exports = async function () {
  const entries = STATIC_PAGES.map((p) => ({ oldPath: p, newPath: `/ch${p}`, canonicalPath: `/ch${p}` }));
  // Gestrichene Event-Seiten (Events-Uebersicht und Anfrageformular): zurueck auf die Startseite.
  EVENT_REDIRECTS.forEach(([oldPath, newPath]) => entries.push({ oldPath, newPath, canonicalPath: newPath }));
  return entries.concat(await restructureRedirects());
};
