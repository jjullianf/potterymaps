// Atelier-Listen fuer die deutschen Ratgeber, nach Stadt gruppiert (groesste zuerst).
function groupByCity(rows) {
  const cities = {};
  for (const r of rows) (cities[r.city] = cities[r.city] || []).push(r);
  return Object.keys(cities)
    .sort((a, b) => cities[b].length - cities[a].length || a.localeCompare(b, "de"))
    .map((name) => ({ name, studios: cities[name] }));
}

// Nur Saetze aus "special_events", die zum Thema passen und eine konkrete Zahl nennen.
function eventCities(studios, pattern) {
  const rows = [];
  for (const s of studios) {
    const text = String(s.special_events || "")
      .replace(/\b(ca|inkl|zzgl|bzw|ggf|max|min|evtl|Mo|Di|Mi|Do|Fr|Sa|So)\./g, "$1§")
      .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/)
      .map((t) => t.replace(/§/g, "."))
      .filter((t) => pattern.test(t) && /\d/.test(t))
      .join(" ");
    if (text) rows.push({ city: s.city, name: s.name, href: s.pagePath, text });
  }
  return groupByCity(rows);
}

function walkinCities(studios) {
  const isWalkin = (s) => (Array.isArray(s.tags) ? s.tags.map((t) => t.name || t) : String(s.tags || "").split(/,\s*/)).includes("walk-in");
  return groupByCity(
    studios.filter(isWalkin).map((s) => ({ city: s.city, name: s.name, href: s.pagePath, text: s.opening_hours || "" }))
  );
}

module.exports = { eventCities, walkinCities };
