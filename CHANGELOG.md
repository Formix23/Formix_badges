# Changelog

## 2.0.0-beta.1 – Cinema Premium Edition (5. 12. 2026, větev `v2-cinema-premium`)
**BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** `main` a produkční URL beze změny.

### Detekce jazyků (přepsáno)
- CZ/EN audio jen z audio kontextu: sekce `Audio:`/🎧/🌐/`dabing`, přímé spojení jazyk→kanály, tečková konvence názvu (`.CZ.`), text přehrávače (`cs Čeština`).
- Kanály patří nejbližšímu jazyku; každá stopa se vyhodnotí zvlášť (`CZ 5.1 / CZ 2.0` → oba štítky).
- Obecný CZ/EN jen bez téhož jazyka s kanály v témže poli.
- Opraveno (v1): CZ z titulků (`EN audio / CZ titulky`), CZ TIT z anglických titulků, `5.1.2`/`7.1.4` jako 5.1/7.1, velikosti `5.1 GB`, části slov (`Czechoslovakia`, `Encanto`), domény `.cz`, emoji vlajky v titulkové sekci, únik přes spojený kandidát, negace a forced titulky.
- CZ TIT: titulkové sekce, `CZ titulky`, `CZtit`, `.cs.srt`, JSON `{"lang":"cs"}`; negace a forced (konzervativně) nespouští. **EN TIT nepřidán.**
- Pravidla generována z čitelných definic (`src/`), jen konstrukce společné Java i Android ICU; rychlé předstráže, žádný katastrofický backtracking.

### Video
- Převzato z v1 beze změny kromě: BRRip → Blu-ray Disc; CAM/TS/TC/TELESYNC/TELECINE (velkými písmeny, ohraničené) → KINO RIP; ukotvení hellspy/prehrajto větve 4K/1080p/720p (výkon: 20 kB vstup z 1–17 s na desítky ms).

### Grafika
- 23 nových štítků Cinema Premium (černé skleněné kapsle, chromový/fialový rám, vlajky + reproduktor, titulková bublina, zlaté 4K, duhové HDR), vlastní SVG design systém, PNG 120 px, 0,78 MiB (v1 19,9 MB). Font Barlow Semi Condensed (OFL).

### Testy a nástroje
- Harness emulující NuvioTV (dev 68ef290 / 1.2.0-beta.5 / 1.1.1) nad skutečným `java.util.regex`; 1025 případů / 3021 variant, video parita s v1, výkonnostní brány, CI (JDK 11 a 17).
- Dokumentace: `docs/` (RESEARCH, DETECTION, DESIGN, TESTING, BETA_NAVOD, RELEASE, AUDIT, REPORT), `STATUS.md`, `LICENSES.md`.

## 1.x – Nuvio Elite CZ (`main`, commit 5390b67)
Původní stabilní verze; beze změny.
