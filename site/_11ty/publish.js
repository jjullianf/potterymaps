// Gestaffelte Veroeffentlichung: Ein Atelier mit Feld "publish_from" (YYYY-MM-DD) erscheint
// erst ab diesem Datum bzw. dieser Uhrzeit auf der Website. Ohne Feld ist es sofort sichtbar. Weil die Seite
// statisch gebaut wird, braucht es dafuer die regelmaessigen Builds (siehe .github/workflows/deploy.yml).
const fs = require("fs");
const path = require("path");

const STUDIOS_JSON_PATH =
  process.env.POTTERYMAPS_STUDIOS_JSON || path.join(__dirname, "..", "..", "editor-server", "data", "studios.json");

// "publish_from" ist ein Datum (JJJJ-MM-TT, gilt ab 00:00 UTC) oder ein Zeitpunkt mit Zeitzone
// (z. B. 2026-12-20T10:10+01:00). Zum Testen: POTTERYMAPS_NOW=2026-12-20T12:00:00Z.
const now = () => (process.env.POTTERYMAPS_NOW ? new Date(process.env.POTTERYMAPS_NOW) : new Date());
const today = () => now().toISOString().slice(0, 10);
const isPublished = (s) => {
  if (!s.publish_from) return true;
  const t = new Date(String(s.publish_from));
  return Number.isNaN(t.getTime()) ? true : t <= now();
};

// Anzahl sichtbarer Ateliers pro Land (ISO), z. B. fuer das automatische Einschalten eines Landes.
function publishedCount(iso) {
  const raw = JSON.parse(fs.readFileSync(STUDIOS_JSON_PATH, "utf-8"));
  return (raw.studios || []).filter((s) => String(s.country || "CH").toUpperCase() === iso && isPublished(s)).length;
}

module.exports = { isPublished, publishedCount, today };
