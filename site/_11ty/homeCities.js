// Staedte fuer die Startseite: nach Anzahl Ateliers sortiert. Pro Land kann
// country.homeCities einzelne Staedte ausblenden und andere nach vorne holen.
module.exports = function homeCities(places, country) {
  const cities = (places || []).filter((p) => p.kind === "city").sort((a, b) => b.count - a.count);
  const cfg = (country || {}).homeCities;
  // "country" wird von Eleventy zusammengefuehrt, darum zusaetzlich auf das Land pruefen
  if (!cfg || country.code !== "ch") return cities;
  const added = cfg.add.map((name) => cities.find((c) => c.name === name)).filter(Boolean);
  const rest = cities.filter((c) => !cfg.hide.includes(c.name) && !cfg.add.includes(c.name));
  return [...rest.slice(0, 5), ...added, ...rest.slice(5)];
};
