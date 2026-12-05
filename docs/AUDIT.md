# Podklady pro nezávislý audit (Codex)

Zadání auditu: `DEVELOPMENT_BRIEF.md` §8. Verdikt **PASS / PASS S VÝHRADAMI / FAIL** s důkazy. Auditor nevydává stabilní verzi a nemění `main`.

## Co je předmětem auditu
| Položka | Kde |
|---|---|
| Testovací větev | `v2-cinema-premium` (přesný commit viz `docs/REPORT.md`) |
| Baseline | commit `5390b67`, `baseline/badges-5390b67.json` (byte-identický s `main/badges.json`, SHA-256 `3b9c2463…876d`) |
| Beta konfigurace (generovaná) | `badges-beta.json` ← `tools/build.mjs` ← `src/language-rules.mjs`, `src/filters.mjs` |
| Harness | `tests/harness/nuvio-harness.js` (Nashorn + `java.util.regex`) |
| Testy | `tests/cases/*.json`, výsledky `tests/results/*.json`, `SUMMARY.md` |
| Grafika | `design/badge-system.mjs`, `design/svg/`, `Badges/v2/`, `design/preview/` |

## Doporučený postup
1. **Regrese main:** `git diff 5390b67 origin/main` musí být prázdný; SHA-256 raw `main/badges.json` = `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d`.
2. **Diff proti baseline:** `git diff 5390b67 <beta-commit> --stat` – žádné smazání v `Badges/elite/`, `Badges/custom/`, žádná změna `badges.json`.
3. **Reprodukovatelnost:** `npm ci` → `node tools/build.mjs --check` (beta JSON = výstup generátoru) → `node tools/render-badges.mjs` a `git status` (PNG musí vyjít byte-identické; SHA v `design/preview/manifest.json`).
4. **Testy:** `node tools/run-tests.mjs` a `node tools/run-tests.mjs --nuvio 1.1.1 --no-perf` (JDK 11/17 viz `docs/TESTING.md`); porovnat se zapsanými výsledky.
5. **Věrnost harnessu:** porovnat `badgeMatchCandidates`, `matchedBadges(Pooled)`, `extractLiteralHint`, `playbackMatchText`, `matchedPlayerBadges` se zdrojem NuvioTV na SHA uvedených v `docs/RESEARCH.md`.
6. **Vlastní nepřátelské případy:** přidat soubor do `tests/cases/` (formát viz existující; `"scope": "lang"` porovnává jen jazykové štítky, `"video"` jen video) nebo spustit harness s `--cases <soubor>`.
7. **Odkazy:** raw URL beta JSON a 23 `imageURL` → HTTP 200 `image/png`, obsah shodný s `Badges/v2/` v uvedeném commitu.
8. **Design / velikost / licence:** `design/preview/*.png`, `manifest.json`, `LICENSES.md`, `design/fonts/OFL.txt`.

## Místa, kde čekám nejvíc kritiky (vědomé kompromisy)
- Volné spojení jazyk→kanály (cesta B) – kvůli konvencím názvů (`Film.CZ.5.1`) je přípustné i mimo audio sekci → `Johnny English 2.0` (E088).
- Druhá stopa bez kanálů jen za mezerou po kanálech (`Audio: CZ 5.1 EN`) se nepočítá (nerozlišitelné od úniku do dalšího pole) – konzervativní falešně negativní.
- Lowercase `cz/en` mimo audio kontext záměrně ignorováno (domény, francouzské „en“).
- Video změna V3 (ukotvení `\A`) – formálně mění chování jen pro vstupy obsahující `\n`, které Nuvio nikdy nepředá; harness to ověřuje paritou na všech variantách včetně `raw`.
- Lokálně ověřeno jen na JDK 8 (stažení JDK 17 bylo v pracovním prostředí zablokováno); JDK 11/17 pokrývá CI. Android ICU neověřeno vůbec – jen omezení na společné konstrukce.
- CI: selhání běhů #1–#3 byla jen výkonová (absolutní ms na sdíleném runneru); brána změněna na poměr ≤ 0,25× v1 + absolutní 2000 ms v CI – prosím posoudit, zda je to přijatelné (`docs/REPORT.md` §7).
- Výkon: typický stream ~1,6× v1, dlouhý realistický popis 10 kB ~2,7× v1 (stále ~33 ms); všechny nepřátelské vstupy 25–300× rychlejší než v1.

## Šablona verdiktu
```
Verdikt: PASS | PASS S VÝHRADAMI | FAIL
Commit: <sha>
Ověřeno: (seznam kroků 1–8 s výsledkem)
Nálezy: (ID, závažnost, vstup, očekávání, skutečnost, důkaz)
```
