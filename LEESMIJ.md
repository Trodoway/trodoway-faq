# trodoway-faq

FAQ-data en -widget van www.trodoway.be (GitHub Pages). Werkwijze en livegang: zie ook `website/faq/LEESMIJ.md` in de OneDrive-map.

## Bron en gebouwde data

| Map/bestand | Wat |
|---|---|
| `bron/faq-<taal>.json` | **Hier wijzig je de FAQ.** Getallen die elders beheerd worden staan er als placeholder in, bv. `{stroom_kwh}`. |
| `instellingen.json` | De waarden voor de placeholders. `stroom_kwh` = tarief per extra kWh (boven 3 kWh per nacht). |
| `data/faq-<taal>.json` | **Gebouwd, niet met de hand wijzigen.** Dit lezen de FAQ-widget, de chat-Worker en de site-build. |
| `tools/bouw-faq.mjs` | Bouwt `data/` uit `bron/` en controleert het stroomtarief. |
| `tools/test-faq.mjs` | Tests (`node tools/test-faq.mjs`). |
| `.githooks/pre-commit` | Weigert een commit als `data/` niet klopt. Eenmalig per clone: `git config core.hooksPath .githooks`. |

Een FAQ-update: `bron/faq-<taal>.json` aanpassen, dan `node tools/bouw-faq.mjs`, dan `bron/` + `data/` samen committen en pushen (na akkoord van Daniël of Sabine).

## Stroomtarief: één bron

Het tarief per extra kWh staat **alleen** in het boekingssysteem: `energie_tarief_kwh` (standaard in `website/boeking/worker/src/regels.js`, aanpasbaar bij Instellingen in beheer). De FAQ is de enige publieke plek die het bedrag noemt; widget en gastmails verwijzen naar de FAQ (`/faq#stroom`).

Opmaak per taal (automatisch): NL `€ 0,60`, FR/DE `0,60 €`, EN `€0.60`.

Tarief wijzigen:
1. In het boekingssysteem aanpassen (regels.js `STANDAARD.energie_tarief_kwh`, of later via Instellingen in beheer).
2. `instellingen.json` → `stroom_kwh` op hetzelfde getal zetten.
3. `node tools/bouw-faq.mjs` → `data/` wordt opnieuw gemaakt in de 4 talen. Committen en pushen na akkoord.

**De bouw weigert** als `stroom_kwh` verschilt van `energie_tarief_kwh` in regels.js, als regels.js niet gevonden wordt (zet dan `TDW_REGELS=<pad naar regels.js>`), of als er een onbekende placeholder in `bron/` staat. `--check` controleert alleen (voor de hook).

Beperking nu: de controle kijkt naar de **standaardwaarde** in regels.js. Verandert iemand het tarief alleen in de Instellingen van beheer (database), dan ziet deze controle dat niet. Daarom de volgende stap hieronder.

## Later: tarief rechtstreeks uit de boekings-API (nog niet gebouwd)

Zodra het boekingssysteem (Worker `tdw-boeking`) live staat:
1. De Worker krijgt een publiek, alleen-lezen eindpunt, bv. `GET /publiek/instellingen` → `{"energie_tarief_kwh":"0.6"}` (alleen publieke instellingen, met CORS voor www.trodoway.be en caching van ± 1 uur). De waarde komt uit de tabel `instellingen`, met regels.js als terugval.
2. `faq-kern.js` haalt dat bij het laden op en vult `{stroom_kwh}` in de browser in (zelfde opmaak per taal). `data/` bevat dan de placeholder; als het eindpunt niet antwoordt, valt de widget terug op de waarde uit `instellingen.json`.
3. Ook de site-build (`trodoway-website`, `src/lib/render.mjs`) en de chat-Worker (`website/faq/worker`) vullen de placeholder dan zelf in (bij het bouwen resp. bij het ophalen van faq-nl.json), anders zien Google en de assistent `{stroom_kwh}`.
4. Daarna vervallen `instellingen.json` en de vergelijking met regels.js.
Tot dan is `bron/` + bouwen de veiligste weg: geen enkele afnemer hoeft te veranderen.
