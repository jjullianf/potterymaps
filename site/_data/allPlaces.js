// Flache Liste aller Stadt- und Regionsseiten ueber alle aktivierten Laender
// (Pagination-Quelle fuer ch/place.njk).
const countryData = require("./countryData.js");

module.exports = async function () {
  const data = await countryData();
  return Object.values(data).flatMap((d) => d.places);
};
