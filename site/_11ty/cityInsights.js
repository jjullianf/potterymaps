// Datengetriebene SEO-/Mehrwert-Bausteine fuer Stadtseiten (derzeit nur Deutschland,
// siehe country.richCityPages): Kennzahlen, Vergleichstabelle, FAQ und Metatexte.
// Alle Aussagen werden aus den Atelier-Daten abgeleitet, nichts wird frei erfunden.
const pluralize = require("./pluralize.js");

// Waehrung wie auf den Atelier-Seiten: CHF vorangestellt, Euro nachgestellt mit Komma.
let CURRENCY = "EUR";
const eur = (n) =>
  CURRENCY === "EUR"
    ? `${String(Number.isInteger(n) ? n : n.toFixed(2)).replace(".", ",")} €`
    : `CHF ${Number.isInteger(n) ? n : n.toFixed(2)}`;
// Kurzname fuer Fliesstext: viele Atelier-Namen enthalten SEO-Anhaengsel ("... | Keramik bemalen")
const shortName = (name) => String(name).split(/\s+[|–-]\s+/)[0].trim();
// Auf Regionsseiten steht der Ort dabei, weil die Ateliers aus verschiedenen Orten stammen.
let WITH_CITY = false;
const lbl = (s) => shortName(s.name) + (WITH_CITY && s.city ? ` in ${s.city}` : "");
const names = (list, max = 6) => {
  const n = list.slice(0, max).map(lbl);
  const more = list.length - n.length;
  const txt = n.length > 1 ? `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]}` : n[0] || "";
  return more > 0 ? `${txt} sowie ${more} weitere` : txt;
};
const has = (s, tag) => (s.tagsArray || []).includes(tag);
const opensSunday = (s) => /(?:^|[\s,–])So\s+\d/.test(s.opening_hours || "");
const firstSentence = (t) => String(t || "").split(" · ")[0].replace(/\s+$/, "");

function bookingLabel(s) {
  if (has(s, "reservation-only")) return "Nur mit Reservierung";
  if (has(s, "walk-in") && has(s, "reservation-empfohlen")) return "Walk-in, Reservierung empfohlen";
  if (has(s, "walk-in")) return "Walk-in möglich";
  if (has(s, "reservation-empfohlen")) return "Reservierung empfohlen";
  return "";
}

function buildCityInsights(city, otherCities) {
  const list = city.direct || [];
  CURRENCY = (list[0] && list[0].currency) || "EUR";
  WITH_CITY = city.kind === "region";
  const n = list.length;
  if (!n) return null;
  const name = city.name;
  const inName = city.inName || `in ${name}`;
  const nameEn = city.nameEn || name;
  const atelierWord = (k) => pluralize(k, "Atelier", "Ateliers");

  const priced = list
    .map((s) => ({ s, p: Number(s.price_from) }))
    .filter((x) => x.s.price_from !== "" && !Number.isNaN(x.p) && x.p > 0)
    .sort((a, b) => a.p - b.p);
  const walkin = list.filter((s) => has(s, "walk-in"));
  const only = list.filter((s) => has(s, "reservation-only"));
  const empf = list.filter((s) => has(s, "reservation-empfohlen"));
  const kids = list.filter((s) => has(s, "kids-friendly"));
  const birthday = list.filter((s) => has(s, "birthday-parties"));
  const hen = list.filter((s) => has(s, "hen-party"));
  const corp = list.filter((s) => has(s, "corporate-events"));
  const cafes = list.filter((s) => /café|cafe/i.test(s.description || ""));
  const sunday = list.filter(opensSunday);
  const noFee = list.filter((s) => /keine (separate )?(studio|tisch|malplatz|mal)gebühr/i.test(s.studio_fee || ""));
  const minSpend = list.filter((s) => /mindest/i.test(`${s.studio_fee || ""} ${s.price_note || ""}`));

  // Preisstatistik (aus price_from) und Beispielpreise (price_mug / price_plate)
  const median = (a) => {
    const s = [...a].sort((x, y) => x - y);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const lowNum = (v) => {
    const m = String(v || "").replace(",", ".").match(/\d+(?:\.\d+)?/);
    return m ? Number(m[0]) : null;
  };
  const roundHalf = (x) => (Number.isInteger(x) ? x : Math.round(x * 10) / 10);
  const pvals = priced.map((x) => x.p);
  const pMin = pvals.length ? Math.min(...pvals) : null;
  const pMax = pvals.length ? Math.max(...pvals) : null;
  const pMed = pvals.length ? roundHalf(median(pvals)) : null;
  const mugVals = list.map((s) => lowNum(s.price_mug)).filter((x) => x > 0);
  const plateVals = list.map((s) => lowNum(s.price_plate)).filter((x) => x > 0);
  const stand = new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" });

  let priceAnswer = "";
  if (priced.length) {
    priceAnswer =
      n === 1
        ? `Keramik bemalen kostet bei ${lbl(priced[0].s)} ${inName} ab ${eur(pMin)}.`
        : `Keramik bemalen ${inName} kostet je nach Atelier ab ${eur(pMin)}.`;
    if (priced.length >= 5) priceAnswer += ` Die Einstiegspreise der ${priced.length} ${atelierWord(priced.length)} mit Preisangabe liegen zwischen ${eur(pMin)} und ${eur(pMax)}, der mittlere Wert (Median) liegt bei ${eur(pMed)}.`;
    else if (priced.length >= 3) priceAnswer += ` Die Einstiegspreise der ${priced.length} ${atelierWord(priced.length)} mit Preisangabe liegen zwischen ${eur(pMin)} und ${eur(pMax)}.`;
    else if (priced.length === 2) priceAnswer += ` Die Einstiegspreise liegen bei ${eur(pMin)} und ${eur(pMax)}.`;
    const ex = [];
    if (mugVals.length >= 2) ex.push(`Eine Tasse kostet ${eur(Math.min(...mugVals))} bis ${eur(Math.max(...mugVals))}`);
    if (plateVals.length >= 2) ex.push(`ein Teller ${eur(Math.min(...plateVals))} bis ${eur(Math.max(...plateVals))}`);
    if (ex.length) priceAnswer += ` ${ex.join(", ")} (je nach Atelier und Modell).`;
    priceAnswer += ` Was im Preis enthalten ist (Farben, Glasur, Brand), steht ${n === 1 ? "auf der Atelier-Seite" : "bei den einzelnen Ateliers"}. Stand: ${stand}.`;
  }

  // Englische Suchbegriffe (Pottery Painting) fuer internationale Suchen
  const priceEn = priced.length ? `, with prices starting at ${eur(pMin)}` : "";
  const englishBlock = `Pottery painting (also called ceramic painting) means you choose an unpainted ceramic piece such as a mug or plate, paint it yourself, and the studio glazes and fires it for you. potterymaps lists ${n} pottery painting ${n === 1 ? "studio" : "studios"} in ${nameEn}${priceEn}. Many studios ask you to book ahead, so check the individual pages for opening hours, prices and booking.`;

  // Kennzahlen als Aufzaehlung "Auf einen Blick"
  const facts = [];
  facts.push(`${n} ${atelierWord(n)} ${inName}`);
  if (priced.length) facts.push(`Preise ab ${eur(priced[0].p)} (${lbl(priced[0].s)})`);
  if (priced.length >= 3) facts.push(priced.length >= 5 ? `Einstiegspreise zwischen ${eur(pMin)} und ${eur(pMax)}, Median ${eur(pMed)}` : `Einstiegspreise zwischen ${eur(pMin)} und ${eur(pMax)}`);
  if (noFee.length) facts.push(`${noFee.length} von ${n} ohne separate Studiogebühr`);
  if (walkin.length) facts.push(`${walkin.length} mit Walk-in ohne Termin`);
  if (only.length) facts.push(`${only.length} nur mit Reservierung`);
  if (birthday.length) facts.push(`${birthday.length} für Kindergeburtstage`);
  if (hen.length) facts.push(`${hen.length} für Junggesellinnenabschiede`);
  if (corp.length) facts.push(`${corp.length} für Firmenevents`);
  if (sunday.length) facts.push(`${sunday.length} sonntags geöffnet`);

  // Kacheln fuer "Auf einen Blick": Preise zuerst und hervorgehoben.
  const tiles = [];
  if (priced.length) tiles.push({ k: "Preise ab", v: eur(pMin), s: n > 1 ? lbl(priced[0].s) : "", hi: true });
  if (priced.length >= 3 && pMin !== pMax) tiles.push({ k: "Einstiegspreise", v: `${eur(pMin)} bis ${eur(pMax)}`, s: `${priced.length} Ateliers mit Preisangabe`, hi: true });
  if (noFee.length) tiles.push({ k: "Ohne Ateliergebühr", v: `${noFee.length} von ${n}`, s: "", hi: false });
  tiles.push({ k: "Ateliers", v: String(n), s: inName, hi: false });
  if (walkin.length) tiles.push({ k: "Ohne Termin", v: `${walkin.length} von ${n}`, s: "Walk-in möglich", hi: false });
  if (only.length) tiles.push({ k: "Nur mit Reservierung", v: `${only.length} von ${n}`, s: "", hi: false });
  if (birthday.length) tiles.push({ k: "Kindergeburtstage", v: `${birthday.length} von ${n}`, s: "", hi: false });
  if (hen.length) tiles.push({ k: "Junggesellinnenabschiede", v: `${hen.length} von ${n}`, s: "", hi: false, minor: true });
  if (corp.length) tiles.push({ k: "Firmenevents", v: `${corp.length} von ${n}`, s: "", hi: false, minor: true });
  if (sunday.length) tiles.push({ k: "Sonntags geöffnet", v: `${sunday.length} von ${n}`, s: "", hi: false, minor: true });

  // Vergleichstabelle
  const table = list.map((s) => ({
    name: shortName(s.name),
    city: s.city,
    url: `#${s.slug}`,
    price: s.price_from !== "" && !Number.isNaN(Number(s.price_from)) ? `ab ${eur(Number(s.price_from))}` : "",
    example: [lowNum(s.price_mug) ? `Tasse ab ${eur(lowNum(s.price_mug))}` : "", lowNum(s.price_plate) ? `Teller ab ${eur(lowNum(s.price_plate))}` : ""].filter(Boolean).join(", "),
    booking: bookingLabel(s),
    kids: has(s, "kids-friendly") || has(s, "birthday-parties") ? "ja" : "",
    groups: [has(s, "hen-party") ? "JGA" : "", has(s, "corporate-events") ? "Firmenevent" : ""].filter(Boolean).join(", "),
  }));

  // FAQ (reiner Text, auch fuer FAQPage-JSON-LD)
  const faqs = [];
  // Erste Frage: die direkte Suchanfrage, beantwortet mit den Namen der Ateliers
  faqs.push({
    q: `Wo kann ich ${inName} Keramik bemalen?`,
    a: n === 1
      ? `${inName.charAt(0).toUpperCase()}${inName.slice(1)} kannst du bei ${lbl(list[0])} Keramik bemalen. Adresse, Öffnungszeiten und Buchung stehen auf dieser Seite.`
      : `Zum Keramik bemalen ${inName} gibt es ${names(list, 12)}. Adressen, Öffnungszeiten, Preise und Buchung stehen auf dieser Seite.`,
  });
  if (priced.length) {
    let a = `${priceAnswer} Am günstigsten startet ${lbl(priced[0].s)}.`;
    if (n === 1) {
      if (noFee.length) a += " Das Atelier berechnet keine separate Studiogebühr, bezahlt wird nur das gewählte Keramikstück.";
      if (minSpend.length) a += " Es gilt ein Mindestumsatz pro Person.";
    } else {
      if (noFee.length) a += ` ${noFee.length} von ${n} ${atelierWord(n)} ${noFee.length === 1 ? "berechnet" : "berechnen"} keine separate Studiogebühr, bezahlt wird nur das gewählte Keramikstück.`;
      if (minSpend.length) a += ` ${minSpend.length === 1 ? "Ein Atelier verlangt" : `${minSpend.length} Ateliers verlangen`} einen Mindestumsatz pro Person.`;
    }
    faqs.push({ q: `Was kostet Keramik bemalen ${inName}?`, a });
  }
  if (walkin.length || only.length || empf.length) {
    const parts = [];
    const walkOnly = walkin.filter((s) => !has(s, "reservation-empfohlen"));
    const both = walkin.filter((s) => has(s, "reservation-empfohlen"));
    const empfOnly = empf.filter((s) => !has(s, "walk-in"));
    if (walkOnly.length) parts.push(`Ohne Termin vorbeikommen ist laut Angabe der Ateliers möglich bei ${names(walkOnly, 4)}.`);
    if (both.length) parts.push(`Walk-in ist möglich, eine Reservierung wird aber empfohlen bei ${names(both, 4)}.`);
    if (empfOnly.length) parts.push(`Eine Reservierung wird empfohlen bei ${names(empfOnly, 4)}.`);
    if (only.length) parts.push(`Nur mit Reservierung geht es bei ${names(only, 4)}.`);
    faqs.push({ q: `Muss ich ${inName} für Keramik bemalen reservieren?`, a: parts.join(" ") });
  }
  if (birthday.length) {
    faqs.push({
      q: `Wo kann ich ${inName} einen Kindergeburtstag mit Keramik bemalen feiern?`,
      a: `Kindergeburtstage mit Keramik bemalen bieten ${inName} ${names(birthday, 6)} an. Altersgrenzen, Preise pro Kind und Gruppengrössen stehen auf den jeweiligen Atelier-Seiten.`,
    });
  }
  if (hen.length || corp.length) {
    const p = [];
    if (hen.length) p.push(`Für Junggesellinnenabschiede nennen ${names(hen, 5)} ein Angebot.`);
    if (corp.length) p.push(`Firmenevents und Teamevents bieten ${names(corp, 5)} an.`);
    faqs.push({ q: `Wo kann ich ${inName} Keramik bemalen mit einer Gruppe, zum JGA oder als Teamevent?`, a: p.join(" ") });
  }
  const withPickup = list.filter((s) => s.pickup_time);
  if (withPickup.length) {
    const ex = withPickup.slice(0, 3).map((s) => `${lbl(s)}: ${firstSentence(s.pickup_time)}`).join("; ");
    faqs.push({
      q: `Wie lange dauert es, bis die bemalte Keramik ${inName} fertig ist?`,
      a: `Nach dem Bemalen glasiert und brennt das Atelier dein Stück. Die Wartezeit unterscheidet sich je nach Atelier, zum Beispiel ${ex}. Die genaue Abholzeit steht auf der jeweiligen Atelier-Seite.`,
    });
  }
  if (sunday.length) {
    faqs.push({ q: `Wo kann ich ${inName} am Sonntag Keramik bemalen?`, a: `Sonntags geöffnet sind laut Öffnungszeiten ${names(sunday, 6)}. Prüfe vor dem Besuch die aktuellen Zeiten auf der Atelier-Seite oder beim Atelier.` });
  }

  // Metatexte
  const pp = priced.length ? ` ab ${eur(pMin)}` : "";
  let title = `Keramik bemalen / Pottery Painting ${inName}: ${n} ${atelierWord(n)}${pp}`;
  if (title.length < 58) title += " | potterymaps";
  const bits = [n === 1 ? "1 Atelier" : `${n} ${atelierWord(n)} im Vergleich`];
  if (priced.length) bits.push(`ab ${eur(priced[0].p)}`);
  if (walkin.length) bits.push("Walk-in");
  if (birthday.length) bits.push("Kindergeburtstag");
  let description = `Keramik bemalen (Pottery Painting) ${inName}: ${bits.join(", ")} – mit Preisen, Öffnungszeiten, Karte und Tipps für Gruppen und Events.`;
  if (description.length > 158) description = `Keramik bemalen (Pottery Painting) ${inName}: ${n === 1 ? "Atelier" : `${n} ${atelierWord(n)} im Vergleich`} – Preise, Öffnungszeiten, Karte, Tipps für Gruppen.`;

  // Dynamischer Absatz zur Intro
  let summary = `potterymaps listet aktuell ${n} ${atelierWord(n)} zum Keramik bemalen ${inName}`;
  if (priced.length) summary += n === 1 ? `, Preise ab ${eur(priced[0].p)}` : `, die Preise beginnen bei ${eur(priced[0].p)}`;
  summary += ".";
  if (n === 1) summary += walkin.length ? " Du kannst dort ohne Termin vorbeikommen." : only.length ? " Das Atelier arbeitet nur mit Reservierung." : "";
  else if (walkin.length && only.length) summary += ` Bei ${walkin.length} ${pluralize(walkin.length, "Atelier", "Ateliers")} kannst du ohne Termin vorbeikommen, ${only.length} ${pluralize(only.length, "arbeitet", "arbeiten")} nur mit Reservierung.`;
  else if (only.length === n) summary += " Alle Ateliers arbeiten nur mit Reservierung, buche also vorab.";
  else if (walkin.length) summary += ` Bei ${walkin.length} ${pluralize(walkin.length, "Atelier", "Ateliers")} kannst du ohne Termin vorbeikommen.`;

  return {
    facts,
    tiles,
    table,
    faqs,
    title,
    description,
    summary,
    priceAnswer,
    englishBlock,
    jsonLdFaq: faqs.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            ...faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            { "@type": "Question", name: `Where can I go pottery painting in ${nameEn}?`, acceptedAnswer: { "@type": "Answer", text: englishBlock } },
          ],
        }
      : null,
    otherCities: (otherCities || []).filter((o) => o.slug !== city.slug).slice(0, 12),
  };
}

module.exports = { buildCityInsights };
