// Gilt fuer alle Seiten in diesem Ordner - der Ordnername "ch" ist historisch, die
// Templates werden pro aktiviertem Land erzeugt (siehe "country"). Hier werden
// die laenderabhaengigen Datensaetze auf das Land der jeweiligen Seite gelegt, so
// dass die Templates weiter einfach "studios" und "places" verwenden koennen.
const scoped = (key) => (data) => data.countryData[data.country.code][key];

module.exports = {
  eleventyComputed: {
    studios: scoped("studios"),
    places: scoped("places"),
    // Anzahl verschiedener Orte mit mindestens einem Atelier (z. B. fuer "Ueber uns")
    cityCount: (data) => new Set(data.countryData[data.country.code].studios.map((s) => s.city)).size,
  },
};
