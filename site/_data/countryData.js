// Ateliers, Stadt-/Regionsseiten und Event-Zahlen pro aktiviertem Land, z.B.
// countryData.ch.studios - Grundlage der laenderweisen Seiten (siehe
// ch/ch.11tydata.js und sitemap-country.njk).
const { enabledCountries } = require("../_11ty/countries.js");
const studiosFn = require("./studios.js");
const placesFn = require("./places.js");

module.exports = async function () {
  const out = {};
  for (const c of enabledCountries()) {
    out[c.code] = {
      studios: await studiosFn.forCountry(c.iso),
      places: await placesFn.forCountry(c.iso),
    };
  }
  return out;
};
