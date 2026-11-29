# potterymaps restructure: from ~850 thin pages to ~55 strong pages

Status: **draft for review** (Julian), to be implemented with Claude Code.
Companion file: `docs/restructure-redirects.csv`, the complete old → new URL map (1,050 rows), generated from the current build and `editor-server/data/studios.json`.

---

## 1. Why

Search impressions dropped. The most likely cause is too many generated pages with little unique content (Google's "scaled content" and "doorway page" rules).

What the site publishes today (current build, indexable pages only):

| Page type | Count | Notes |
|---|---|---|
| `/de/studio/…` | 351 | median description is **197 characters**; added Oct 19–23 |
| `/de/staedte/…` | 199 | **145 of these have only one studio** |
| `/ch/studios-nahe/…` | 144 | "Ateliers in der Nähe von [Ort]" pages: classic doorway pattern |
| `/ch/studio/…` | 68 | median description 443 characters, better but repetitive |
| `/ch/staedte/…` | 42 | 33 of these have only one studio |
| blog + static | ~25 | keep |

About 550 of these pages went live in about 4 days (Germany launch, Oct 19–23). **Before building, check in Search Console whether the drop started after that** (Performance → last 3 months, look at the date the curve breaks). If it does, that is strong confirmation for this plan.

Not a cause, but keep it off: the browser-language redirect on the homepage (Oct 27, already reverted). Google crawls without a language header, so automatic language redirects can confuse indexing.

---

## 2. Target structure

**Rule:** every studio appears as a full card on **exactly one** page. That page is its city page if the city has enough studios. Otherwise it is its region page.

- Switzerland: city page if the city has **≥ 2** studios (Ostermundigen counts as Bern). Otherwise the studio goes on its region page.
- Germany: city page if the city has **≥ 3** studios. Otherwise the studio goes on its Bundesland page.
- City URLs **stay the same** (`/ch/staedte/zuerich/`), so pages that already have history and backlinks keep it.
- New region URLs: `/ch/regionen/<slug>/` and `/de/bundeslaender/<slug>/`.

### Switzerland (14 pages)

| Page | Studios | Covers |
|---|---|---|
| /ch/staedte/zuerich/ | 12 | |
| /ch/staedte/bern/ | 5 | incl. Ostermundigen |
| /ch/staedte/basel/ | 4 | |
| /ch/staedte/luzern/ | 4 | |
| /ch/staedte/winterthur/ | 4 | |
| /ch/staedte/fribourg/ | 2 | |
| /ch/staedte/geneve/ | 2 | |
| /ch/staedte/st-gallen/ | 2 | |
| /ch/regionen/kanton-zuerich/ | 5 | ZH outside Zürich/Winterthur |
| /ch/regionen/bern-mittelland/ | 8 | BE, SO |
| /ch/regionen/nordwestschweiz/ | 6 | AG, BL (BS = Basel page) |
| /ch/regionen/zentralschweiz/ | 5 | LU, ZG, SZ, UR, OW, NW |
| /ch/regionen/ostschweiz/ | 6 | SG, TG, AR, AI, SH, GL, GR |
| /ch/regionen/westschweiz/ | 3 | GE, VD, NE, FR, VS, JU |

Region pages also show short teaser cards linking to the city pages in that region (e.g. Ostschweiz → St. Gallen). Those studios are **not** repeated as full cards there.

### Germany (38 pages)

24 city pages (≥ 3 studios): Berlin 20, Hamburg 17, München 13, Köln 10, Düsseldorf 8, Frankfurt am Main 7, Bremen 6 (incl. rest of state Bremen), Essen 6, Dresden, Hannover, Leipzig, Stuttgart (5 each), Erfurt, Karlsruhe, Ravensburg, Ulm (4 each), Aachen, Bonn, Dortmund, Mainz, Münster, Nürnberg, Oberhausen, Oldenburg (3 each).

14 Bundesland pages: Nordrhein-Westfalen 39, Baden-Württemberg 36, Niedersachsen 34, Bayern 32, Hessen 17, Schleswig-Holstein 13, Brandenburg 8, Rheinland-Pfalz & Saarland 8, Mecklenburg-Vorpommern 5, Sachsen 5, Sachsen-Anhalt 4, Thüringen 3. Berlin, Hamburg and Bremen have no Bundesland page; their city page covers the whole state.

**Total after restructure: ~52 city/region pages + ~25 blog/static pages.**

---

## 3. City/region page content

Each page needs content of its own, not only a list of studios:

1. **Intro text** of 100–200 words, written by Julian (or drafted, then edited), specific to the city or region. Reuse `targetCities.js` INTROS / `cityLeads.js` where they exist.
2. **Quick facts box** generated from the data: number of studios, price range ("ab CHF 25 – 45"), how many allow walk-in, typical pick-up time.
3. **Map** with all studios on the page (existing Leaflet consent gate).
4. **Studio cards**, one per studio, each with `id="<studio-slug>"` so redirects can jump to it:
   - name, address, opening hours
   - price (`price_from` / `studio_fee` / `price_mug` / `price_plate`, via the existing `priceFrom()` logic)
   - pick-up time (`pickup_time`)
   - walk-in vs. reservation (`tags`: `walk-in` / `reservation-only` / `reservation-empfohlen`)
   - suitable for (`kids-friendly`, `birthday-parties`, `hen-party`, `corporate-events` as small badges)
   - short description (`description`, shortened if long, with "mehr" toggle)
   - 1 image if available (existing gallery logic, first image only)
   - website button (`.studio-website-link` with `data-studio-slug` / `data-studio-name`, so Umami/GA click tracking keeps working)
   - Featured studios first (existing `sortStudios.js`)
5. **FAQ for the city/region**, aggregated (e.g. "Wo kann man in Zürich ohne Reservation Keramik bemalen?"). Not one FAQ per studio.
6. **JSON-LD:** `ItemList` of `LocalBusiness` entries, each `url` = `<page>#<slug>`. Plus breadcrumb.

---

## 4. What gets removed

- `site/ch/studio.njk` (all `/ch/studio/…` and `/de/studio/…` pages)
- `site/ch/studios-nahe.njk`, `site/_data/nearbyTowns.js`, `site/_data/allTowns.js` (townCoords.js stays only if the redirect generator needs it)
- city pages below the threshold (handled in `site/_data/cities.js`)
- the per-studio FAQ generation in `studios.js` (`generateAutoFAQ` / `custom_faq`), unless reused for city-level FAQ

`editor-server` and `studios.json` stay unchanged. Only the rendering changes.

---

## 5. Redirects

- Every old URL gets an instant redirect page using the existing pattern (`redirect-old-urls.njk`: `noindex`, `canonical`, `meta refresh 0`). GitHub Pages can't do server 301s; this is the accepted substitute.
- Targets:
  - studio → `<new page>#<studio-slug>`
  - merged city → its new city or region page
  - studios-nahe and empty hub cities → page of the nearest studio (see CSV)
  - The `canonical` tag uses the page URL **without** `#fragment`.
- **Generate the redirects from the data** (new `_data/restructureRedirects.js` or extend `oldChUrls.js`), not from the CSV. Use the CSV as the test oracle.
- **No chains:** the old root URLs (`/studio/x/`, `/staedte/x/`, `/studios-nahe/x/`, `/staedte/geneva/`, `/staedte/lucerne/`) must point straight to the final target, not to `/ch/studio/x/`. Update `oldChUrls.js`, `redirect-geneva.njk` and `redirect-lucerne.njk` accordingly.
- Mappings to double-check (nearest-studio logic):
  - `/ch/staedte/lugano/` → Zentralschweiz (no studios in Tessin)
  - `/ch/staedte/schaffhausen/` → Kanton Zürich (nearest studio is Bülach; Ostschweiz is the alternative)

---

## 6. Internal links to update

All links to `/…/studio/<slug>/` must point to `<page>#<slug>`. Best done centrally by changing `pagePath` in `_data/studios.js` (around line 414) and using it everywhere. Known places:

- `_data/studios.js` (`pagePath`)
- `_data/cities.js` (around line 112)
- `_11ty/cityInsights.js` (around line 111)
- `ch/city.njk` (lines 56–57)
- `ch/index.njk` (line 139)
- `ch/blog/city-guide.njk`, `kindergeburtstag-keramik-bemalen.njk`, `junggesellenabschied-polterabend-keramik-bemalen.njk`, `keramik-bemalen-ohne-reservation.njk` (hardcoded `/ch/studio/{{ s.slug }}/`)
- map popups (`js/map-popup.js`, `ch/karte.njk`) and `js/track.js`
- `sitemap-country.njk`, `ch/ch.11tydata.js`, `_data/countryData.js` (studios-nahe references)
- `llms.txt`

Check: `grep -rn "/studio/\|studios-nahe" site --include=*.njk --include=*.js --include=*.txt | grep -v node_modules | grep -v _site` should return only redirect code.

---

## 7. Sitemap and indexing

- The sitemap lists only: homepages, city pages, region/Bundesland pages, blog, static pages. No redirect pages.
- **Recommendation for Germany:** a DE city or Bundesland page is indexable only once it has a written intro (flag e.g. `hasIntro`). Otherwise it renders but gets `noindex`. Most DE studio data is very short, so a page that is only a list stays out of Google until it has real text. Switzerland can be indexed right away.

---

## 8. Launch checklist

1. Build locally; verify the acceptance tests (section 9).
2. Deploy.
3. Search Console:
   - Submit the new sitemap.
   - Request indexing for the main city pages (Zürich, Bern, Basel, Luzern, Winterthur, Berlin, Hamburg, München…).
   - **Do not** use the "Removals" tool (it only hides URLs temporarily and doesn't help recovery).
4. Add an annotation for the launch date in GA4/Umami.
5. Wait: recovery takes weeks to months and is not guaranteed. Don't make further large structural changes in that time; improve intro texts instead.
6. Hold off on the AdSense application until impressions recover.

---

## 9. Acceptance tests (for Claude Code)

- Build succeeds; count of indexable pages ≈ 75–80 (no `/studio/` and no `/studios-nahe/` content pages).
- Every `old_path` in `docs/restructure-redirects.csv` exists in the build as a redirect page whose `meta refresh` target equals `new_path`.
- No redirect target is itself a redirect page (no chains).
- Every studio slug appears as exactly one `id="<slug>"` in the build.
- The grep in section 6 is clean.
- The sitemap contains no redirect pages and no `noindex` pages.
- Studio website clicks still fire the Umami `studio_link_click` event.

---

## 10. Open decisions (Julian)

- [ ] Thresholds OK? (CH ≥ 2, DE ≥ 3 studios for a city page)
- [ ] Region names/groupings OK? (esp. "Bern & Mittelland", "Westschweiz" incl. Fribourg canton)
- [ ] Germany: index only pages with a written intro (recommended), or all?
- [ ] Featured listings: later as a highlighted card at the top of the city page (no separate studio page)?
- [ ] Lugano and Schaffhausen redirect targets (section 5)
