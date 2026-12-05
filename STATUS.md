# STATUS – FORMIX Badges 2.0 Cinema Premium

**Stav: 2.0.0-beta.3 – BETA / NEOVĚŘENO NA ZAŘÍZENÍ** (6. 12. 2026) · dokončení po auditu Codex beta.2 (FAIL) – praktická beta k používání v Nuvio

| Oblast | Stav |
|---|---|
| `main` / produkční URL | beze změny, byte-identické s 5390b67 (SHA-256 `3b9c2463…876d`) |
| Beta balíček `badges-beta.json` | 2.0.0-beta.3, 23 filtrů, 6 skupin, bez EN TIT; neměnná URL `https://raw.githubusercontent.com/Formix23/Formix_badges/4ef88911877b3859e8c105d2909d373e11db6826/badges-beta.json` |
| Audit beta.2 (B2-01…B2-05, P1) | **opraveny** (záměna dabing/titulky, kanály, falešné CZ TIT) – [docs/BETA3_REPORT.md](docs/BETA3_REPORT.md) |
| Sada auditu beta.2 (D01–D71, X01–X10) | **72/81** (beta.2 39/81); 9 zdůvodněných limitů (7 odložených/upstream + 2 rozdíly emulace JVM) |
| Nálezy auditu A1–A5 (blokující) | **opraveny u kořene** |
| Nálezy A6, A7 | opraveny; C33 = zdůvodněné produktové rozhodnutí (v rozporu s C34) |
| Sada auditu Codex | **50/52** (beta.1 29/52); C23 a C33 zdůvodněné limity |
| Celá sada | 1232 případů / 4827 variant: **1220 PASS, 0 FAIL**, 12 zdokumentovaných limitů |
| Video pravidla | v1 + 3 zdokumentované změny (V2-cam-ts přepracována, A4); parita přísně ověřena |
| Grafika | beze změny (23 PNG, 0,78 MiB); čeká na uživatelskou přejímku |
| Testy JDK 8 lokálně (skutečný `java.util.regex`) | PASS (dev i 1.1.1), výkon PASS (limity beze změny) |
| ICU (Windows icu.dll 72.1) | PASS – 0 neshod s JVM, 0 chyb kompilace/běhu |
| Testy JDK 11 / 17 (CI) | beta.3: běh #6 (`914737e`) **všech 5 jobů PASS** ([detail](docs/BETA3_REPORT.md#5-publikace-a-ci)); beta.2: běh #5 (`6dfc074`): **všech 5 jobů PASS** – správnost JDK 11/17 dev i 1.1.1 (1148/1151, 0 FAIL), výkon JDK 11 (nejhůře 269 ms), ICU na Windows (0 neshod); [detail](docs/BETA2_REPORT.md#10-publikace-a-ci) |
| Ověření na zařízení (Nuvio, Android ICU) | **NEPROVEDENO** – povinná samostatná přejímka |
| Opakovaný audit Codex | čeká ([docs/AUDIT.md](docs/AUDIT.md)) |
| Stabilní vydání | **NEPROVEDENO** – postup v `docs/RELEASE.md`, vyžaduje explicitní schválení |

## Blokery a neověřené body
1. **JDK 11/17 lokálně:** stažení JDK bylo v pracovním prostředí zamítnuto; lokální testy běží na JRE 8 (Nashorn `jjs`), JDK 11/17 pokrývá CI.
2. **Android:** ICU kontrola běží na ICU 72.1 (Windows), ne na konkrétním Androidu/TV; vykreslení, cache a latence na TV neověřeny.
3. **Reálná metadata:** od uživatele zatím nejsou skutečné problematické stream popisy; testy jsou syntetické.
4. **Upstream limity:** S012 a C23 vyžadují změnu Nuvio (deduplikace podle skupiny, původ polí ve spojeném kandidátovi).
5. Licence projektu / oprávnění k Elite assetům a připnutí v1 obrázků pro rollback (audit P3) – rozhodnutí vlastníka, mimo opravnou etapu.
6. Nelze slíbit 100% přesnost: pravidla vidí jen text, který doplněk dodá.

## Další kroky
1. Uživatel začne používat betu.3 v Nuvio (`docs/BETA_NAVOD.md`); drobné nedostatky podle skutečných streamů.
2. Případný další audit Codex (`docs/AUDIT.md`).
3. Po schválení vydání podle `docs/RELEASE.md` (neprovádět bez výslovného souhlasu).
