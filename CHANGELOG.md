# Changelog

## 2.0.0-beta.3 – dokončení po auditu Codex beta.2 (6. 12. 2026, větev `v2-cinema-premium`)
**BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** `main` a produkční URL beze změny; grafika (23 štítků) beze změny. Podrobně: [docs/BETA3_REPORT.md](docs/BETA3_REPORT.md).

- B2-01/B2-02: `SRT:`/`PGS:`/`SUP:`/`VobSub:`/`CC:` otevírají titulkovou sekci; tu ukončí jen audio návěští, ne „audio“ v poznámce; fráze dabingu a text přehrávače v titulkové sekci nejsou zvuk.
- B2-03: kanály ne z `5.1movie`, `channels: 6 / 10`, `5.1-GB`.
- B2-04: negace za `ch` (`5.1ch unavailable`), `absent`, `není`; JSON titulků jen uvnitř pole `subtitles`; forced i přes `type: forced` / `available: false`.
- B2-05: `[CZ] 1080p` samo nedává CZ; příslovce v seznamu titulků.
- B2-06: seznam titulků až 24 položek / 200 znaků, kanály u položky, `CZ 5.1 subtitles` = titulky.
- B2-07: harness normalizuje ICU varianty vč. VT/NEL; B2-08: atomická skupina zdokumentována jako kontrakt.
- Testy: `08-codex-beta2.json` (81 případů auditu doslova, 72 PASS, 9 zdůvodněných limitů); celkem 1232 případů, 0 FAIL. Výkonové limity beze změny (typický stream 1,83× v1).

## 2.0.0-beta.2 – opravná etapa po auditu Codex (5. 12. 2026, větev `v2-cinema-premium`)
**BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** `main` a produkční URL beze změny; grafika (23 štítků) beze změny. Podrobně: [docs/BETA2_REPORT.md](docs/BETA2_REPORT.md).

### Detekce (nálezy auditu A1–A7)
- A1: titulková sekce chrání všechny volné i souborové cesty (≤ 120 znaků, konec u audio značky / jiného návěští / tvrdého oddělovače); tokeny uvnitř názvu titulkového souboru se za zvuk nepovažují.
- A2: `channels: N` jen jako celé číslo; jednotky a hodnocení za čísly (`GB`, `Mbps`, `/10`, `8th` …) nejsou kanály.
- A3: negace po stopách (`CZ unavailable`, `CZ 5.1 n/a`, `❌ CZ`), forced před i za tokenem ve všech titulkových cestách i v JSON; plná stopa vedle forced zůstává.
- A4: CAM/TS uvnitř alternace KINO RIP (vyšší zdroj ji vyřadí); `MPEG-TS`, `MPEG_TS`, `M2TS`, `.ts` nespustí.
- A5: hranice slov pro cyrilici, řečtinu, CJK, hangul, plnošířkové znaky; samostatné `[CZ]` jen s kontextem vydání; kodek ve volném textu jen přilepený ke kanálům (opravuje i S013).
- A6: locale přehrávače (ru, uk, el, ja, zh, ko …), BCP 47; A7: pomlčky, nativní názvy jazyků, kanály před jazykem, `.AAC.English.mkv`, „anglicky“.
- Opraveny dřívější limity E088, E102, S013. Změna politiky: plný název jazyka ve volném textu s mezerami se nespojuje s kanály (E078 + 6 generovaných případů, zdokumentováno).
- Zbývající limity se zdůvodněním: S012, C23 (upstream Nuvio), C33 (produktové rozhodnutí, v rozporu s C34).

### Výkon (limity beze změny)
- Atomická skupina v seznamu titulků, jeden průchod audio úsekem, jednoznakové předtesty. Typický stream 1,66× v1, dlouhý popis 2,04× v1, nepřátelské vstupy ≤ 0,07× v1, škálování lineární.

### Testy a nástroje
- `06-codex-audit.json` (52 případů auditu, s výsledky beta.1/v1), `07-beta2-edge.json` (74 vlastních nových případů); celkem 1151 případů / 4523 variant.
- Harness: ICU normalizace, Kotlin `trim`, `single-candidate`, `--cases` soubor, přísná video parita, jedno měření v1, škálovací sada, `--perf-only`.
- `npm test` (rychlá správnost), `npm run test:perf` (výkon), `npm run test:icu` (ICU přes Windows icu.dll); CI: 3 joby správnosti + 1 výkonový + 1 ICU.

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
