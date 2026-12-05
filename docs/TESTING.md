# Testy – jak je spustit a co ověřují

## Rychlý start
Požadavky: Node.js ≥ 18 a Java s JavaScriptovým enginem Nashorn (JDK 8–14 obsahuje `jjs`; pro JDK 15+ viz níže).

```powershell
npm ci
```
```powershell
node tools/run-tests.mjs
```
```powershell
node tools/run-tests.mjs --nuvio 1.1.1 --no-perf
```
```powershell
node tools/summarize.mjs
```

`run-tests.mjs` postupně:
1. `tools/build.mjs --check` – `badges-beta.json` musí přesně odpovídat generátoru (pravidla v `src/`), 23 filtrů, názvy/skupiny shodné s v1, unikátní URL, existující obrázky, žádný EN TIT, žádné zakázané regex konstrukce;
2. přegeneruje `tests/cases/90-generated.json` a ověří, že se nezměnil (deterministický generátor);
3. spustí `tests/harness/nuvio-harness.js` v JVM – **veškeré párování dělá skutečný `java.util.regex.Pattern`** (Pattern.compile bez příznaků + Matcher.find, jako Nuvio);
4. uloží úplný strojově čitelný report do `tests/results/latest-jdk{N}-nuvio-{verze}.json`; exit code ≠ 0 při jakékoli chybě.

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
| `--no-perf` | bez výkonnostních testů |
| `--adv-limit-ms N` | absolutní limit pro nepřátelské vstupy (výchozí 500) |
| `--cases <soubor/adresář>` | jiná sada případů |

## Co harness emuluje (věrnost)
Přepis z `StreamBadgeRules.kt` / `PlaybackMatchText.kt` / `PlayerBadges.kt` (SHA v `docs/RESEARCH.md`):
- parser importu (`filters[]`, `groups[]`, pole `pattern`, `imageURL`, `groupId`, `enabled`), tiché vyřazení nekompilovatelného vzoru;
- `extractLiteralHint` + rychlé předfiltrování (`containsIgnoreCase`);
- výběr kandidátů ze Stream modelu ve správném pořadí, normalizace `\s+` → mezera (Java `\s` = ASCII), odstranění prázdných a duplicit, **spojený kandidát**;
- `matchedBadges`/`matchedBadgesPooled`, deduplikace podle `imageURL`, pořadí podle filtrů;
- přehrávač: `playbackMatchText` (rozlišení, kodeky, HDR, kanály 1.0/2.0/5.1/7.1, jazyk `kód + jméno v locale`) a druhá fáze s přeskočením pokrytých `groupId`.

Neemulováno: Android ICU regex (pravidla používají jen konstrukce společné JDK a ICU), skutečné vykreslení v UI, síť/cache.

## Varianty jednoho případu
Textový případ se vyhodnotí v několika podobách, výsledek musí sedět ve **všech**:
- `description` (text jako popis streamu), `title`, `lines` (každý řádek jako samostatné pole → spojený kandidát), `raw` (bez normalizace, kontrola robustnosti);
- u video případů `filename` místo `title`;
- u případů přehrávače `player` (fáze 1 + 2).
Celkem 1025 případů → 3021 vyhodnocených variant.

## Sady
| Soubor | Obsah | Počet |
|---|---|---|
| `01-required.json` | povinné příklady z briefu §5 (R01–R28) | 28 |
| `02-edge-language.json` | ruční hraniční a nepřátelské jazykové případy (unicode, vlajky, mezery, oddělovače, negace, forced, části slov, falešné velikosti, verze, epizody, multi-track) | 104 |
| `03-streams.json` | celé Stream objekty – kandidáti, spojený kandidát, bingeGroup, konflikty polí | 20 |
| `04-player.json` | text přehrávače v různých locale | 16 |
| `05-video.json` | video regrese + záměrné změny V1/V2 | 40 |
| `90-generated.json` | kombinatorika (`tools/gen-cases.mjs`): jazyk × kanály × kodek × oddělovač × kontext + negativní | 817 |

Všechna data jsou **syntetická / anonymizovaná** podle tvaru výstupů běžných doplňků; skutečná metadata od uživatele zatím nejsou k dispozici (viz STATUS). Případy, které filtr v Nuvio principiálně nevyřeší, mají `"status": "known-limitation"` s ideálním (ne skutečným) očekáváním – jejich neshoda je ve reportu vidět, ale nezpůsobí FAIL.

## Brány
- 23/23 filtrů se zkompiluje; 0 FAIL u povinných a běžných případů;
- **video parita**: u každé varianty musí v2 vrátit stejné video štítky jako v1, kromě případů označených `videoChange` (V1-brrip, V2-cam-ts);
- výkon (na jeden stream, všech 23 filtrů): nepřátelské vstupy 20–33 kB průměrně **≤ 0,25× času v1** (nezávislé na stroji) a nejhůře ≤ 500 ms (závisí na stroji; volba `--adv-limit-ms`, CI používá 2000 ms kvůli pomalejším sdíleným runnerům – na JDK 11 runneru trval nejhorší vstup 547 ms, v1 tam trvá sekundy); typický stream ≤ 2× v1.

Aktuální čísla: `tests/results/SUMMARY.md`.
