# Podklady pro opakovaný nezávislý audit (Codex) – 2.0.0-beta.3

Zadání auditu: `DEVELOPMENT_BRIEF.md` §8. Verdikt **PASS / PASS S VÝHRADAMI / FAIL** s důkazy. Auditor nevydává stabilní verzi a nemění `main`.
Předchozí audit: [CODEX_AUDIT_BETA1.md](CODEX_AUDIT_BETA1.md) (beta.1, commit `6a72d60`, FAIL). Odpověď na nálezy: [BETA2_REPORT.md](BETA2_REPORT.md). Audit beta.2: [CODEX_AUDIT_BETA2.md](CODEX_AUDIT_BETA2.md) (FAIL) → odpověď [BETA3_REPORT.md](BETA3_REPORT.md).

## Předmět auditu
| Položka | Kde |
|---|---|
| Kandidát beta.3 | commit `4ef88911877b3859e8c105d2909d373e11db6826` (kód + testy); dokumentace v následujících commitech větve `v2-cinema-premium` (předchozí beta.2: `e721518`) |
| Neměnná beta URL | `https://raw.githubusercontent.com/Formix23/Formix_badges/4ef88911877b3859e8c105d2909d373e11db6826/badges-beta.json` |
| Baseline | commit `5390b67`, `baseline/badges-5390b67.json` (byte-identický s `main/badges.json`, SHA-256 `3b9c2463…876d`) |
| Pravidla | `src/language-rules.mjs`, `src/filters.mjs` → `tools/build.mjs` → `badges-beta.json` |
| Harness | `tests/harness/nuvio-harness.js` (Nashorn + `java.util.regex`) |
| Testy | `tests/cases/*.json` – nově `06-codex-audit.json` (vaše C01–C52, očekávání beze změny, `auditRecorded` = vámi zapsané výsledky beta.1/v1) a `07-beta2-edge.json` (74 nových) |
| ICU | `tools/icu-check.mjs`, `tools/icu/IcuCheck.ps1` |
| Diff od auditované verze | `git diff 6a72d60 e721518 --stat` |

## Doporučený postup
1. **Regrese main:** `git diff 5390b67 origin/main` prázdný; SHA-256 raw `main/badges.json` = `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d`.
2. **Grafika beze změny:** `git diff 6a72d60 e721518 --stat -- Badges design` prázdný; `imageURL` míří na `a14e378`.
3. **Reprodukovatelnost:** `npm ci` → `node tools/build.mjs --check` → `node tools/codex-cases-src.mjs` a `node tools/gen-cases.mjs` (soubory případů se nezmění).
4. **Správnost:** `npm test` (dev) a `node tools/run-tests.mjs --nuvio 1.1.1`. Očekávaný výsledek: 1148/1151, 0 FAIL, limity S012, C23, C33.
5. **Vaše případy samostatně:** `jjs -J-Dfile.encoding=UTF-8 tests/harness/nuvio-harness.js -- --config badges-beta.json --baseline baseline/badges-5390b67.json --no-perf --cases tests/cases/06-codex-audit.json` (`--cases` nyní přijímá soubor). Lze přidat vlastní soubor další volbou `--cases`.
6. **Výkon (oddělený dlouhý běh):** `npm run test:perf` – brány beze změny (adversarial ≤ 0,25× v1 a ≤ 500 ms lokálně, typický ≤ 2× v1, škálování ≤ 3,0× na zdvojnásobení).
7. **ICU:** `npm run test:icu` (Windows 10 1903+) – stejné vzory a kandidáti přes `uregex_*` ze systémové `icu.dll`, porovnání s JVM.
8. **Odkazy:** neměnná beta URL a 23 `imageURL` → HTTP 200; obsah shodný s `badges-beta.json` / `Badges/v2/`.

## Kde prosím o kritický pohled
- **Změna politiky E078** (+ G0496/0499/0502/0526/0529/0532): plný název jazyka ve volném textu s mezerami se nespojuje s kanály (řeší konflikt s E088). Zdokumentováno v `BETA2_REPORT.md` §4; původní očekávání v `beta1Expect`.
- **C33** ponecháno jako produktové rozhodnutí (vaše C34 vyžaduje opačné chování ve stejné situaci). Pokud preferujete C33 před C34, je nutné rozhodnutí o sloučení skupin cz-audio/en-audio.
- **C23, S012** – zdůvodnění „neřešitelné bez upstreamu“ prosím ověřit (jsou-li řešitelné, jde o chybu, ne limit).
- **Výkonové předtesty** (`firstChars`, `stopGuard`, předtest `LANG_ANY`) – tvrdím ekvivalenci množiny shod (každá zarážka/větev začíná znakem z třídy; pro ICU (?i) přidány ſ a K). Atomická skupina v T1 – tvrdím, že nemění výsledek (položka seznamu vždy končí oddělovačem). Ověřeno celou sadou, video paritou a ICU, nikoli formálním důkazem.
- **ICU kontrola** – přehrávač (dvoufázový) se v ICU neověřuje; varianty s ICU normalizací běží v JVM. ICU 72.1 z Windows ≠ ICU konkrétního Androidu.
- Velikost `badges-beta.json` 586 kB (beta.1 146 kB).

## Šablona verdiktu
```
Verdikt: PASS | PASS S VÝHRADAMI | FAIL
Commit: <sha>
Ověřeno: (seznam kroků 1–8 s výsledkem)
Nálezy: (ID, závažnost, vstup, očekávání, skutečnost, důkaz)
```
