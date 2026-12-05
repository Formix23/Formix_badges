# Závěrečný report – FORMIX Badges 2.0 Cinema Premium (2.0.0-beta.1)

> **Historický dokument beta.1.** Aktuální stav: [BETA2_REPORT.md](BETA2_REPORT.md) (2.0.0-beta.2, opravy po auditu Codex). Limity uvedené níže v §5 jsou v beta.2 zčásti opraveny (E088, E102, S013).

**Stav: BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** Připraveno k nezávislému auditu (Codex). Stabilní verze nevydána.
Datum: 5. 12. 2026 · Větev: `v2-cinema-premium`

## 1. Adresy
| Co | URL / hodnota |
|---|---|
| **Beta – neměnná (doporučeno pro test)** | `https://raw.githubusercontent.com/Formix23/Formix_badges/ac82e0c174fe457293ab6496378f20e1c69ddf32/badges-beta.json` |
| Beta – větev (nejnovější) | `https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json` |
| Stabilní (beze změny) | `https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json` |
| Commit s obrázky (imageURL) | `a14e37899655048472fe02bb426fdf6d7c284c42` |
| Commit beta JSON | `ac82e0c174fe457293ab6496378f20e1c69ddf32` |
| Náhled | `design/preview/contact-sheet-dark.png`, `contact-sheet-light.png`, `small-scale-dark.png`, `small-scale-light.png` |
| Repozitář | https://github.com/Formix23/Formix_badges/tree/v2-cinema-premium |

Návod pro uživatele: [BETA_NAVOD.md](BETA_NAVOD.md).

![Kontaktní arch – tmavé pozadí](../design/preview/contact-sheet-dark.png)

![Malá velikost 16–40 px – tmavé a světlé pozadí](../design/preview/small-scale-dark.png)
![](../design/preview/small-scale-light.png)

## 2. Ověření po nahrání (provedeno 5. 12. 2026)
- `origin/main` = `5390b67` (strom shodný), raw `main/badges.json` SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d` ✅ (byte-identické).
- Beta JSON na neměnné i větvové URL byte-shodný s lokálním `badges-beta.json`, validní JSON, 23 filtrů, žádný EN TIT ✅.
- Všech **23 `imageURL` → HTTP 200 `image/png`**, obsah byte-shodný s `Badges/v2/` ✅.
- Push jen do `v2-cinema-premium`, bez force-push, bez merge, bez přepisu historie ✅.

## 3. Výsledky testů (skutečný `java.util.regex`, JDK 8, emulace NuvioTV)
| | v2 beta | v1 (main) |
|---|---|---|
| Povinné příklady briefu §5 | **28 / 28** | 6 / 28 |
| Celá sada (1025 případů, 3021 variant) | **1021 PASS, 0 FAIL**, 4 zdokumentované limity | 619 / 1025 |
| Pipeline Nuvio dev 68ef290 / 1.2.0-beta.5 | PASS | – |
| Pipeline Nuvio 1.1.1 (stabilní) | PASS | – |
| Video parita s v1 | 3021 variant, 21 rozdílů – všechny záměrné (BRRip, CAM/TS) | – |
| Kompilace filtrů | 23 / 23 | 23 / 23 |

Výkon (1 stream × 23 filtrů, JDK 8):
| Vstup | v2 | v1 |
|---|---|---|
| typický stream | 1,04 ms | 0,60 ms |
| dlouhý realistický popis 10 kB | 33 ms | 12 ms |
| nepřátelské vstupy 20–33 kB (5 druhů) | 31–222 ms | 0,65–10,9 s |
| bingeGroup 1024 znaků | 4,3 ms | 13,0 ms |

Podrobně: [tests/results/SUMMARY.md](../tests/results/SUMMARY.md), surová data `tests/results/*.json`.

CI (`.github/workflows/tests.yml`, JDK 11 `jjs` + JDK 17 se samostatným Nashorn 15.4): viz sekce 7.

## 4. Co bylo uděláno
- **Detekce** přepsána z čitelných definic (`src/`) → generovaný `badges-beta.json`: audio kontext, směr jazyk→kanály, samostatné stopy, negace, konzervativní forced, ochrana proti částem slov, doménám, velikostem, objektovým kanálům, úniku přes spojený kandidát. Popis: [DETECTION.md](DETECTION.md).
- **Video** pravidla v1 zachována, 3 zdokumentované úpravy (BRRip, CAM/TS, výkonové ukotvení).
- **Grafika** Cinema Premium: 23 PNG, 0,78 MiB (v1 19,9 MB), vlastní SVG systém, OFL font, kontrola průhlednosti a rozměrů. [DESIGN.md](DESIGN.md).
- **Testy**: věrná emulace NuvioTV v JVM, 1025 případů, výkonnostní brány, CI. [TESTING.md](TESTING.md).
- **Dokumentace**: RESEARCH (připnuté SHA Nuvio), DETECTION, DESIGN, TESTING, BETA_NAVOD, RELEASE (vydání + rollback, neprovedeno), AUDIT, STATUS, CHANGELOG, LICENSES, README.
- Jednoduchý lokální tester pro uživatele **nebyl** vytvořen – zvýšil by složitost (vyžaduje Javu); roli plní harness + CI.

## 5. Známé limity (pravdivě, bez ohýbání testů)
1. Spojený kandidát Nuvio může z různých polí složit „CZ DD+ 5.1“ (S013).
2. Filtry se nevidí navzájem → `Audio: CZ` + `Movie.CZ.5.1` dá CZ i CZ 5.1 (S012).
3. `Johnny English 2.0` → EN 2.0 (E088) – cena za podporu názvů `Film.CZ.5.1`.
4. Neznámé nativní názvy jazyků přeruší seznam titulků (E102) – bezpečná chyba (nezobrazí).
5. `Film CZ 1080p` bez kontextu → nic (jako v1); `cz/en` malými mimo audio kontext → nic.
6. 100% přesnost nelze slíbit: rozhoduje text, který doplněk dodá.

## 6. Blokery / neověřeno
- **Zařízení:** chování v NuvioTV na Android TV (ICU regex, vykreslení, cache) neověřeno → BETA/NEOVĚŘENO NA ZAŘÍZENÍ.
- **JDK 17 lokálně:** stažení JDK bylo v pracovním prostředí zamítnuto; lokálně JRE 8, JDK 11/17 v CI.
- Reálná problematická metadata a verze Nuvio uživatele zatím chybí.
- Uživatelská přejímka grafiky.

## 7. CI
Workflow `.github/workflows/tests.yml` (push do větve): JDK 11 (`jjs`, Nuvio dev + výkon), JDK 17 + Nashorn 15.4 (Nuvio dev + výkon), JDK 17 (Nuvio 1.1.1). Výsledky běhů: https://github.com/Formix23/Formix_badges/actions/workflows/tests.yml – průběžný stav doplněn níže.

Logy jobů jsou bez přihlášení nedostupné; výsledky níže pocházejí z veřejných stránek běhů a anotací (od běhu #3 workflow vypisuje souhrn a výkon do anotací).

| Běh | Commit | JDK 11 / dev (+výkon) | JDK 17 / dev (+výkon) | JDK 17 / 1.1.1 | Poznámka |
|---|---|---|---|---|---|
| [#1](https://github.com/Formix23/Formix_badges/actions/runs/47560804605) | a14e378 | ❌ exit 1 | ✅ | ✅ | příčina bez logů nezjistitelná; jen job s výkonem |
| [#2](https://github.com/Formix23/Formix_badges/actions/runs/47561199260) | ac82e0c | ❌ exit 1 | ❌ exit 1 | ✅ | souběžně s #1 (sdílené runnery); stejný kód testů jako #1 |
| [#3](https://github.com/Formix23/Formix_badges/actions/runs/47563326818) | 9530886 | ❌ **jen výkon**: správnost 1021/1025, 0 FAIL; `PERF FAIL adversarial 4000× "audio ": nejhorší 546,6 ms > 500 ms` | ✅ 1021/1025, 0 FAIL, výkon OK | ✅ | první běh s anotacemi |
| [#4](https://github.com/Formix23/Formix_badges/actions/runs/47567231635) | c006c5d | v době zápisu probíhá | probíhá | probíhá | nová výkonová brána (viz níže) |

**Závěr CI:** na JDK 11 i JDK 17 (skutečný `java.util.regex`, samostatný Nashorn 15.4 na JDK 17) prošly **všechny testy správnosti**; dvě pipeline Nuvio (dev, 1.1.1) PASS. Selhání se týkala výhradně **absolutního časového limitu** na pomalejších sdílených runnerech (joby bez výkonových testů prošly ve všech bězích). Z #1 a #2 nejsou veřejné detaily – že šlo o totéž, je odvozené (stejné testy, #3 to potvrdil u JDK 11), ne prokázané. Na pokyn uživatele se další běhy kvůli kolísání výkonu runnerů už nespouštějí; výsledek #4 je nutné zkontrolovat na odkazu výše.

**Změna výkonového limitu (commit c006c5d) – transparentně:**
- původně: nepřátelský vstup nejhůře ≤ 500 ms **a** průměr ne pomalejší než v1;
- nyní: průměr **≤ 0,25× času v1** (přísnější a nezávislé na stroji; v2 skutečně 0,01–0,07×) **a** nejhůře ≤ 500 ms lokálně / **2000 ms v CI** (volba `--adv-limit-ms`);
- brána typického streamu (≤ 2× v1) beze změny; žádná brána správnosti nebyla změněna.
- Naměřeno v CI #3 (JDK 17): typický stream 1,61 ms vs. v1 1,08 ms; nejhorší nepřátelský vstup 331 ms (v1 sekundy).

## 8. Další kroky
1. Audit Codex podle [AUDIT.md](AUDIT.md).
2. Test uživatelem v Nuvio ([BETA_NAVOD.md](BETA_NAVOD.md)).
3. Po explicitním schválení vydání podle [RELEASE.md](RELEASE.md).
