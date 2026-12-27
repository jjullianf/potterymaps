// Suche fuer Startseite und "Alle Staedte": Orte zuerst, passende Ateliers getrennt darunter.
(function () {
  // Englische Alternativnamen, die interne Schreibweise bleibt "Genève"/"Luzern".
  var ALIASES = { geneva: "geneve", lucerne: "luzern" };

  function norm(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  // Treffer am Wortanfang zuerst, sonst bleibt die Reihenfolge erhalten
  function rank(list, q, text) {
    var start = [], rest = [];
    list.forEach(function (item) {
      var t = text(item);
      var i = t.indexOf(q);
      if (i === -1) return;
      (i === 0 || /[\s\-\/(]/.test(t.charAt(i - 1)) ? start : rest).push(item);
    });
    return start.concat(rest);
  }

  window.potterymapsSearch = function (query, places, studios) {
    var q = norm(query);
    if (!q) return { places: [], studios: [] };
    Object.keys(ALIASES).forEach(function (alias) {
      if (q.length > 2 && alias.indexOf(q) === 0) q = ALIASES[alias];
    });
    var byName = rank(studios, q, function (s) { return norm(s.name); });
    var byCity = rank(studios, q, function (s) { return norm(s.city); }).filter(function (s) {
      return byName.indexOf(s) === -1;
    });
    return {
      places: rank(places, q, function (p) { return norm(p.name); }),
      studios: byName.concat(byCity),
    };
  };
})();
