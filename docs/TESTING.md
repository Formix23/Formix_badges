# Testy – jak je spustit a co ověřují

## Rychlý start
Požadavky: Node.js ≥ 18 a Java s JavaScriptovým enginem Nashorn (JDK 8–14 obsahuje `jjs`; pro JDK 15+ viz níže).

```powershell
npm ci
```
```powershell
npm test
```
```powershell
npm run test:111
```
```powershell
npm run test:perf
```
```powershell
npm run test:icu
```

- `npm test` = **rychlé testy správnosti** (Nuvio dev, bez výkonu, ~10 s); `npm run test:111` totéž pro Nuvio 1.1.1.
- `npm run test:perf` = **samostatný dlouhý výkonový běh** (`--perf-only`: jen výkonová a škálovací sada v2 i v1, bez případů správnosti; ~1,5 min).
- `npm run test:icu` = ICU kontrola (jen Windows 10 1903+, viz níže).
```powershell
node tools/summarize.mjs
```

`run-tests.mjs` postupně:
1. `tools/build.mjs --check` – `badges-beta.json` musí přesně odpovídat generátoru (pravidla v `src/`), 23 filtrů, názvy/skupiny shodné s v1, unikátní URL, existující obrázky, žádný EN TIT, žádné zakázané regex konstrukce;
2. přegeneruje `tests/cases/90-generated.json` a ověří, že se nezměnil (deterministický generátor);
3. spustí `tests/harness/nuvio-harness.js` v JVM – **veškeré párování dělá skutečný `java.util.regex.Pattern`** (Pattern.compile bez příznaků + Matcher.find, jako Nuvio);
4. uloží úplný strojově čitelný report do `tests/results/latest-jdk{N}-nuvio-{verze}[-perf].json`; exit code ≠ 0 při jakékoli chybě.

### JDK 15+ (bez `jjs`)
Stáhnout `org.openjdk.nashorn:nashorn-core:15.4` a jeho závislosti `org.ow2.asm:asm, asm-commons, asm-tree, asm-util, asm-analysis` 7.3.1 z Maven Central a předat classpath:
```powershell
$env:NASHORN_CP = "C:\nashorn\nashorn-core-15.4.jar;C:\nashorn\asm-7.3.1.jar;C:\nashorn\asm-commons-7.3.1.jar;C:\nashorn\asm-tree-7.3.1.jar;C:\nashorn\asm-util-7.3.1.jar;C:\nashorn\asm-analysis-7.3.1.jar"; node tools/run-tests.mjs
```
Stejně to dělá CI (`.github/workflows/tests.yml`).

### Volby harnessu
| Volba | Význam |
|---|---|
| `--nuvio dev` (výchozí) | pipeline NuvioTV dev 68ef290 / 1.2.0-beta.5 (včetně kandidáta `behaviorHints.bingeGroup`) |
| `--nuvio 1.1.1` | stabilní 1.1.1 (bez bingeGroup); případy s `expectByNuvio` mají vlastní očekávání |
| `--no-perf` | bez výkonnostních testů (výchozí v `run-tests.mjs`) |
| `--perf-only` | jen výkon a škálování (v `run-tests.mjs` volba `--perf`) |
| `--adv-limit-ms N` | absolutní limit pro nepřátelské vstupy (výchozí 500) |
| `--cases <soubor/adresář>` | jiná sada případů; přijímá soubor i adresář, lze opakovat |
| `--dump-icu <soubor>` | vypíše kandidáty každé varianty + výsledek JVM pro `tools/icu-check.mjs` |

## Co harness emuluje (věrnost)
Přepis z `StreamBadgeRules.kt` / `PlaybackMatchText.kt` / `PlayerBadges.kt` (SHA v `docs/RESEARCH.md`):
- parser importu (`filters[]`, `groups[]`, pole `pattern`, `imageURL`, `groupId`, `enabled`), tiché vyřazení nekompilovatelného vzoru;
- `trim` jako Kotlin (`Character.isWhitespace || isSpaceChar`), normalizace `s+` ve dvou režimech: JVM (ASCII `s`) a ICU (`[	
p{Z}]`, jak normalizuje Android);
- `extractLiteralHint` + rychlé předfiltrování (`containsIgnoreCase`);
- výběr kandidátů ze Stream modelu ve správném pořadí, normalizace `\s+` → mezera (Java `\s` = ASCII), odstranění prázdných a duplicit, **spojený kandidát**;
- `matchedBadges`/`matchedBadgesPooled`, deduplikace podle `imageURL`, pořadí podle filtrů;
- přehrávač: `playbackMatchText` (rozlišení, kodeky, HDR, kanály 1.0/2.0/5.1/7.1, jazyk `kód + jméno v locale`) a druhá fáze s přeskočením pokrytých `groupId`.

Neemulováno: sdílený pool/vlákna a typovaný import Nuvio, skutečné vykreslení v UI, síť/cache. ICU regex ověřuje samostatný nástroj (níže).

## Varianty jednoho případu
Textový případ se vyhodnotí v několika podobách, výsledek musí sedět ve **všech**:
- `description` (text jako popis streamu), `description-icu` (totéž s ICU normalizací), `title`, `lines` (každý řádek jako samostatné pole → spojený kandidát), `single-candidate` (celý text jako jediný kandidát);
- u stream případů `stream` a `stream-icu`;
- u video případů `filename` místo `title`;
- u případů přehrávače `player` a `player-icu` (fáze 1 + 2).
Celkem 1151 případů → 4523 vyhodnocených variant.

## Sady
| Soubor | Obsah | Počet |
|---|---|---|
| `01-required.json` | povinné příklady z briefu §5 (R01–R28) | 28 |
| `02-edge-language.json` | ruční hraniční a nepřátelské jazykové případy (unicode, vlajky, mezery, oddělovače, negace, forced, části slov, falešné velikosti, verze, epizody, multi-track) | 104 |
| `03-streams.json` | celé Stream objekty – kandidáti, spojený kandidát, bingeGroup, konflikty polí | 20 |
| `04-player.json` | text přehrávače v různých locale | 16 |
| `05-video.json` | video regrese + záměrné změny V1/V2 | 40 |
| `06-codex-audit.json` | případy C01–C52 z auditu Codex beta.1, očekávání auditora beze změny, `auditRecorded` = jím zapsané výsledky beta.1/v1 (generuje `tools/codex-cases-src.mjs`) | 52 |
| `07-beta2-edge.json` | vlastní nové hraniční případy beta.2 (titulkový kontext, jednotky, negace/forced po stopách, MPEG-TS, Unicode, slabé `[CZ]`, locale přehrávače, pokrytí jazyků) | 74 |
| `08-codex-beta2.json` | případy D01–D71 a X01–X10 z auditu Codex beta.2, vstupy a očekávání doslova z auditu, `auditRecorded` = jím zapsané výsledky beta.2/beta.1 (generuje `tools/codex-beta2-cases.mjs`; 9 odložených s povinným zdůvodněním) | 81 |
| `90-generated.json` | kombinatorika (`tools/gen-cases.mjs`): jazyk × kanály × kodek × oddělovač × kontext + negativní | 817 |

Všechna data jsou **syntetická / anonymizovaná** podle tvaru výstupů běžných doplňků; skutečná metadata od uživatele zatím nejsou k dispozici (viz STATUS). Případy, které filtr v Nuvio principiálně nevyřeší, mají `"status": "known-limitation"` s ideálním (ne skutečným) očekáváním **a povinným technickým zdůvodněním `limitation`** – jejich neshoda je v reportu vidět, ale nezpůsobí FAIL. Limit bez zdůvodnění se vyhodnotí jako běžný případ (FAIL). Změna očekávání kvůli politice nese `policyChange` a původní hodnotu `beta1Expect`.

## Brány
- 23/23 filtrů se zkompiluje; 0 FAIL u povinných a běžných případů;
- **video parita**: u každé varianty musí v2 vrátit stejné video štítky jako v1; výjimkou je jen případ označený `videoChange`, a to pouze pokud v2 vrátí přesně očekávanou video množinu;
- výkon (na jeden stream, všech 23 filtrů): nepřátelské vstupy 20–33 kB průměrně **≤ 0,25× času v1** (nezávislé na stroji) a nejhůře ≤ 500 ms (závisí na stroji; volba `--adv-limit-ms`, CI používá 2000 ms kvůli pomalejším sdíleným runnerům – na JDK 11 runneru trval nejhorší vstup 547 ms, v1 tam trvá sekundy); typický stream ≤ 2× v1; **škálování**: 6 vstupů v délkách n/2n/4n, každý poměr zdvojnásobení ≤ 3,0 (lineární ≈ 2, kvadratický ≈ 4). Limity se v beta.2 ani beta.3 neměnily. Parita videa dovoluje rozdíl i u doloženého limitu (`known-limitation` + `limitation` + `videoChange`, např. X03 – shoda podle jiného kandidáta).

## ICU kontrola (`npm run test:icu`)
Android provádí `java.util.regex` nad ICU. `tools/icu-check.mjs` vezme výpis harnessu (`--dump-icu`: kandidáti každé varianty po normalizaci + výsledek JVM), pustí **stejné vzory** přes skutečný ICU regex engine (Windows `icu.dll`, C API `uregex_open/uregex_setText/uregex_findNext`, `tools/icu/IcuCheck.ps1`, bez příznaků jako `Pattern.compile`) a porovná množiny štítků. Přísně se porovnávají varianty s ICU normalizací a varianty bez znaků, ve kterých se liší JVM a ICU `s` (od beta.3 harness normalizuje `*-icu` varianty přesnou třídou ICU `[\t\n\x0B\f\r\x85\p{Z}]`, tj. vč. VT a NEL – B2-07); přidáno 7 nepřátelských vstupů (zachytí `U_REGEX_STACK_OVERFLOW`). Výsledek `tests/results/icu-check.json`. Omezení: ICU 72.1 z Windows, ne konkrétní Android; dvoufázový přehrávač se v ICU nespouští. Požadavek: Windows 10 1903+ (v CI job `windows-latest`).

Aktuální čísla: `tests/results/SUMMARY.md`.
