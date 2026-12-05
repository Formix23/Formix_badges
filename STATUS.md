# STATUS – FORMIX Badges 2.0 Cinema Premium

**Stav: 2.0.0-beta.2 – BETA / NEOVĚŘENO NA ZAŘÍZENÍ** (5. 12. 2026) · opravná etapa po auditu Codex (beta.1 = FAIL)

| Oblast | Stav |
|---|---|
| `main` / produkční URL | beze změny, byte-identické s 5390b67 (SHA-256 `3b9c2463…876d`) |
| Beta balíček `badges-beta.json` | 2.0.0-beta.2, 23 filtrů, 6 skupin, bez EN TIT; neměnná URL v [docs/BETA2_REPORT.md](docs/BETA2_REPORT.md) §1 |
| Nálezy auditu A1–A5 (blokující) | **opraveny u kořene** |
| Nálezy A6, A7 | opraveny; C33 = zdůvodněné produktové rozhodnutí (v rozporu s C34) |
| Sada auditu Codex | **50/52** (beta.1 29/52); C23 a C33 zdůvodněné limity |
| Celá sada | 1151 případů / 4523 variant: **1148 PASS, 0 FAIL**, 3 limity (S012, C23, C33) |
| Video pravidla | v1 + 3 zdokumentované změny (V2-cam-ts přepracována, A4); parita přísně ověřena |
| Grafika | beze změny (23 PNG, 0,78 MiB); čeká na uživatelskou přejímku |
| Testy JDK 8 lokálně (skutečný `java.util.regex`) | PASS (dev i 1.1.1), výkon PASS (limity beze změny) |
| ICU (Windows icu.dll 72.1) | PASS – 0 neshod s JVM, 0 chyb kompilace/běhu |
| Testy JDK 11 / 17 (CI) | běh #5 (`6dfc074`): **všech 5 jobů PASS** – správnost JDK 11/17 dev i 1.1.1 (1148/1151, 0 FAIL), výkon JDK 11 (nejhůře 269 ms), ICU na Windows (0 neshod); [detail](docs/BETA2_REPORT.md#10-publikace-a-ci) |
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
1. Opakovaný audit Codex (`docs/AUDIT.md`).
2. Uživatel vyzkouší betu.2 (`docs/BETA_NAVOD.md`) a pošle případné chybné texty streamů.
3. Po schválení vydání podle `docs/RELEASE.md` (neprovádět bez výslovného souhlasu).
