# Report beta.2 – opravná etapa po auditu Codex (FORMIX Badges 2.0.0-beta.2)

**Stav: BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** Stabilní verze nevydána, `main` beze změny. Připraveno k opakovanému auditu.
Datum: 5. 12. 2026 · Větev: `v2-cinema-premium` · Výchozí bod: audit [CODEX_AUDIT_BETA1.md](CODEX_AUDIT_BETA1.md) (verdikt FAIL) na commitu `6a72d60`.

## 1. Adresy
| Co | Hodnota |
|---|---|
| **Beta.2 – neměnná URL (doporučeno)** | `https://raw.githubusercontent.com/Formix23/Formix_badges/e72151843b523a43cbe3080033051001f35212cc/badges-beta.json` |
| Commit kandidáta beta.2 | `e72151843b523a43cbe3080033051001f35212cc` (kód, pravidla, testy; dokumentace v následujícím commitu) |
| Beta – větev (nejnovější) | `https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json` |
| Beta.1 (pro srovnání, neměnná) | `https://raw.githubusercontent.com/Formix23/Formix_badges/ac82e0c174fe457293ab6496378f20e1c69ddf32/badges-beta.json` |
| Stabilní (beze změny) | `https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json` |
| Obrázky (`imageURL`) | commit `a14e37899655048472fe02bb426fdf6d7c284c42` – **grafika beze změny** (23 PNG, design Cinema Premium) |

## 2. Shrnutí
| Ukazatel | v1 (`main`) | beta.1 | **beta.2** |
|---|---|---|---|
| Povinné příklady briefu §5 (28) | 6 | 28 | **28** |
| Sada auditu Codex (52, očekávání Codexu beze změny) | 16 | 29 | **50** (+2 zdůvodněné limity) |
| Vlastní nové hraniční případy beta.2 (74) | 31 | 45 | **74** |
| Celá sada (1151 případů, 4523 variant) | 659 | – | **1148 PASS, 0 FAIL**, 3 zdůvodněné limity |
| Nuvio dev 68ef290 / 1.2.0-beta.5 · Nuvio 1.1.1 | – | PASS · PASS | **PASS · PASS** |
| Video parita s v1 | – | 21 záměrných rozdílů | 36 rozdílů, **všechny** přesně rovné očekávané video množině případu |
| ICU (Windows icu.dll 72.1) vs JVM | – | jen sonda auditora | **4478 přísných variant, 0 neshod, 0 chyb** |
| Typický stream / v1 | 1× | ~1,4–1,6× | **1,66×** (brána ≤ 2×, beze změny) |
| Nejhorší nepřátelský vstup | 0,5–8,8 s | 0,2–0,6 s | **≤ 0,18 s** (brána ≤ 0,25× v1 a ≤ 500 ms lokálně, beze změny) |

Všechny blokující nálezy **A1–A5 jsou opraveny u kořene** (pravidla, ne očekávání). A6 a A7 jsou opraveny kromě C33, které je produktové rozhodnutí v rozporu s C34 (§4). Výkonové limity nebyly zvýšeny, očekávání auditu nebyla změněna.

## 3. Nálezy A1–A7 – stav, příčina, oprava, důkaz
Případy C01–C52 jsou trvale v `tests/cases/06-codex-audit.json` (generuje `tools/codex-cases-src.mjs`); každý nese `auditRecorded` = výsledek beta.1 a v1 zapsaný auditorem. Vlastní nové případy N001–N115 jsou v `tests/cases/07-beta2-edge.json` (očekávání zapsána před prvním spuštěním).

| Nález | Stav | Příčina (kořen) | Oprava | Důkaz (beta.2) |
|---|---|---|---|---|
| **A1** titulkový kontext → zvuk | ✅ opraveno | ochrana `SUB_LABEL_BEHIND` jen do 24 znaků a jen v jedné cestě; zastavila se na `\|`; souborová cesta E3 ochranu neměla | sdílená `SUB_SECTION_BEHIND` pro **všechny** volné i souborové cesty (B1, B2, E3, E3b, E3c): titulková sekce trvá ≤ 120 znaků, končí audio značkou, návěštím jiné sekce (`Video:`, `Size:` …) nebo tvrdým oddělovačem; `\|` sekci neukončí, pokud za ním pokračuje jazyk; `SUBFILE_AHEAD` vylučuje tokeny uvnitř názvu titulkového souboru (`.srt/.ass/.sup/…`) | C02, C03, C04, C20 ✅; N001–N008 ✅ (např. `Subtitles: EN \| Audio: CZ 5.1` → CZ 5.1, `Movie…CZ.srt` → CZ TIT) |
| **A2** kanály z předpony hodnoty | ✅ opraveno | `channels: N` za číslem vylučoval jen další číslici | `channels: N` jen jako celé číslo; za číslem kanálů nesmí být desetinná/další číslice ani jednotka (`GB, MB, kbps, Mbps, fps, Hz, %, x, min, s, h, Kč, €, /10, ★` …) ani písmeno (`8th`) | C12, C13 ✅; N020–N033 ✅ (`CZ 7.1GB` → CZ, `EN 7.1/10` → EN, `channels=8` → 7.1) |
| **A3** negace/forced podle cesty | ✅ opraveno | negace kontrolována jen jako předpona; forced jen v části titulkových cest | `NEG_TAIL` po **stopách**: `unavailable, not available, n/a, missing, none, nedostupné, chybí, nejsou, není, ne` i za kodekem/kanály téže stopy (`NEG_AFTER_TRACK`), ✕ ✗ ❌ jako negace; forced před i za tokenem ve všech T1–T4 (`only forced`, `– only forced`, `(Forced)`), JSON objekt s `forced: true/1/yes` nespustí; plná stopa vedle forced CZ TIT zachová | C06, C07, C08, C10, C11 ✅; N040–N051 ✅ (`Czech [Forced], Czech` → CZ TIT; `[{cs forced},{cs}]` → CZ TIT) |
| **A4** KINO RIP priorita / transport | ✅ opraveno | V2-cam-ts byla připojena za vrchní `\|` mimo záporný test vyšších zdrojů; `_TS.` z MPEG_TS | větev CAM/TS přesunuta **dovnitř** původní alternace KINO RIP (stejně jako `camrip`) → vyšší zdroj (REMUX, Blu-ray, WEB-DL, WEBRip, HDTV, DVD RIP) ji vyřadí kdekoli v kandidátovi; `(?<!mpeg[\s._-])`, `M2TS` ani `.ts` nespustí | C38, C39 ✅; N060–N070 ✅; video parita: rozdíly jen u případů s `videoChange` a přesně očekávanou množinou |
| **A5** spojený kandidát, slabé `[CZ]`, Unicode | ✅ opraveno (C23 = limit) | slovní třída pokrývala jen latinku; `[CZ]` bráno jako silný důkaz; kodek oddělený mezerou mohl spojit pole | slovní třída rozšířena o řečtinu, cyrilici, hebrejštinu/arabštinu, thajštinu, CJK, hangul, plnošířkové znaky; samostatné `[CZ]`/`(EN)` jen s kontextem vydání do 100 znaků (rozlišení, kodek videa, zdroj, přípona); ve volném textu s mezerami jen kodek **přilepený** ke kanálům (`DD+5.1`) – opravuje i S013 | C22, C24, C49 ✅; S013 ✅; N080–N086 ✅; **C23 limit** (§4) |
| **A6** přehrávač, locale | ✅ opraveno (C33 = produktové rozhodnutí) | `PLAYBACK_CZ` vyžadoval jméno z uzavřeného slovníku | slovník locale rozšířen (ru, uk, el, ja, zh, ko, de, pl, hu, …), kód `cs/cze/ces` i BCP 47 (`cs-CZ`); nové `PB_ANY_NAME` přijme za kódem libovolné jméno **začínající znakem mimo ASCII** (`cs チェコ語`, `cs Чешский`) – čistě ASCII jména jen ze slovníku, takže `CZ 5.1 EN 2.0` nikdy nevytvoří EN 5.1 | C34, C35 ✅; N090–N095 ✅; **C33** (§4) |
| **A7** chybějící jazyk | ✅ opraveno | chyběly pomlčky `– —`, nativní názvy, pořadí kanály→jazyk, `.AAC.English.mkv` | pomlčky jako oddělovač, nativní názvy jazyků ve slovníku, v titulkové sekci bezpečné přeskočení libovolné položky ukončené oddělovačem seznamu; v audio sekci se smí přeskočit údaj kanálů/kodeku před jazykem (dá obecný jazyk, kanály se k němu nepřiřadí); plný název v souborové konvenci jen vedle audio kodeku; „anglicky“ jako samostatný údaj (symetrie s „česky“) | C14, C18, C19, C29 ✅; E102 ✅; N100–N109 ✅ |

Úplná tabulka 52 případů (vstup, očekávání Codexu, beta.1, beta.2) je v příloze A.

## 4. Zbývající limity (konkrétní technické zdůvodnění, konzervativní chování)
| Případ | Ideál → beta.2 | Proč to nejde opravit v konfiguraci Nuvio | Chování |
|---|---|---|---|
| **S012** `description: Audio: CZ` + `filename: Movie.2020.CZ.5.1.mkv` | CZ 5.1 → CZ + CZ 5.1 | Filtr je aktivní, pokud jeho vzor najde shodu v **kterémkoli** kandidátovi (OR), deduplikace jen podle `imageURL`. Kandidát `Audio: CZ` je sám shodný s legitimním streamem, který musí CZ zobrazit; vzor nevidí jiný kandidát ani výsledek jiného filtru. Vyžaduje deduplikaci podle skupiny v Nuvio. | pravdivá redundance, nic se nevymýšlí |
| **C23** `name: Audio: EN`, `title: 7.1 Release Notes`, `description: Subtitles: CZ` | CZ TIT, EN → + EN 7.1 | Spojený kandidát `Audio: EN 7.1 Release Notes Subtitles: CZ` je **bajtově shodný** s legitimním jediným polem description, kde je EN 7.1 správně. Hranice polí se spojením mezerou ztrácí; jiné (řešitelné) mezikandidátové kolize beta.2 opravila (C22, C24, S013). Vyžaduje zachování původu polí v Nuvio. | jediný zbylý falešný údaj o kanálech; vzniká jen při této souhře tří polí |
| **C33** přehrávač: aktivní CZ 5.1, `streamFilename: Film.EN.7.1.mkv` | CZ 5.1, CZ TIT → + EN 7.1 | Nuvio ve 2. fázi přeskočí jen skupiny pokryté textem dekodéru; CZ 5.1 pokryje `cz-audio`, ne `en-audio`. **Totéž chování auditor vyžaduje u C34** (CZ 2.0 + EN 7.1 z názvu souboru). C33 a C34 nelze splnit současně bez sloučení skupin `cz-audio`/`en-audio`, což by v přehrávači skrylo všechny ostatní dostupné zvukové stopy – změna významu skupin, kterou zadání beta.2 (bod 9) bez důvodu nepovoluje. | zachována funkčnost přehrávače; EN 7.1 je skutečná jiná stopa souboru |

Harness počítá limit jen se zapsaným technickým zdůvodněním (`limitation`); limit bez zdůvodnění se vyhodnocuje jako chyba. Původní limity beta.1 **E088, E102 a S013 byly opraveny**, nebyly přeznačeny.

### Změna politiky (transparentně): E078 a 6 generovaných případů
Beta.1 si odporovala: E078 `English 5.1` → EN 5.1, ale E088 `Johnny English 2.0` → ∅ (limit). Řetězce jsou nerozlišitelné. Beta.2 volí konzervativní variantu doporučenou auditem: **plný název jazyka (English/Czech) ve volném textu odděleném mezerou se s kanály nespojuje**; spojení dál platí v audio sekci (`Audio: English 5.1`) a ve strojové konvenci (`Movie.English.5.1`). Změněná očekávání (původní hodnota zachována v `beta1Expect`/`policyChange`): E078 a G0496, G0499, G0502, G0526, G0529, G0532 (`Film (2021) Czech|English 2.0|5.1|7.1 1080p` → ∅). Krátké kódy (`CZ 5.1`, `EN 5.1`) se nemění.

## 5. Výsledky testů (lokálně, JRE 8 / Nashorn `jjs`, skutečný `java.util.regex`)
| Sada | v1 | beta.1 | beta.2 |
|---|---|---|---|
| 01-required (brief §5) | 6/28 | 28/28 | **28/28** |
| 02-edge-language | 52/104 | 101/104 | **104/104** |
| 03-streams | 8/20 | 18/20 | **19/20** (S012 limit) |
| 04-player | 9/16 | 16/16 | **16/16** |
| 05-video | 33/40 | 40/40 | **40/40** |
| 06-codex-audit | 16/52 | 29/52 | **50/52** (C23, C33 limity) |
| 07-beta2-edge (nové) | 31/74 | 45/74 | **74/74** |
| 90-generated | 504/817 | 811/817 | **817/817** |

Čísla beta.1 na nových sadách jsou z běhu harnessu beta.2 nad konfigurací commitu `6a72d60`; rozdíl beta.1 u 02/90 tvoří právě E078 a 6 případů změny politiky. Vlastní sada 07 podle kategorií (beta.1 → beta.2): titulkový kontext 4→8/8, kanály 13→14/14, negace 2→6/6, forced 3→6/6, video 8→11/11, Unicode 3→4/4, slabé `[CZ]` 1→2/2, mezikandidátové 0→1/1, přehrávač 4→6/6, pokrytí jazyků 3→10/10, smíšené 4→6/6.

Při psaní sady 07 odhalilo 5 nových případů skutečné mezery beta.2 (dlouhý seznam titulků > 10 položek, `💬 Subtitles: [EN], [CZ]`, `CZ – only forced` s pomlčkou, `Česky, anglické titulky`, `Anglicky s CZ titulky`); opraveny v pravidlech, očekávání se neměnila.

Surová data: `tests/results/latest-jdk8-nuvio-dev.json`, `latest-jdk8-nuvio-1.1.1.json`, `latest-jdk8-nuvio-dev-perf.json`, `icu-check.json`; přehled `tests/results/SUMMARY.md`.

## 6. Harness (audit P2/P3)
| Problém z auditu | Oprava |
|---|---|
| `raw-candidate-list` se přesto normalizoval | nahrazeno variantou `single-candidate` (jeden kandidát, poctivě pojmenovaná); přidány varianty `description-icu`, `stream-icu`, `player-icu` s normalizací podle ICU `\s` = `[\t\n\f\r\p{Z}]` (NBSP, U+2028 …) |
| `ktTrim` ≠ Kotlin `trim` (U+001C, U+FEFF) | `Character.isWhitespace \|\| Character.isSpaceChar` jako Kotlin `Char.isWhitespace` |
| `--cases soubor` selhal | `--cases` přijímá soubor i adresář, lze opakovat |
| video parita povolovala jakýkoli rozdíl s `videoChange` | rozdíl je povolen jen tehdy, když v2 vrátí **přesně** očekávanou video množinu případu |
| baseline v1 se měřila dvakrát | jedno měření, stejný vzorek pro bránu i report |
| rychlá správnost vs. dlouhý výkon | `npm test` = jen správnost (~10 s); `npm run test:perf` = samostatná výkonová sada (`--perf-only`); v CI oddělené joby |
| jen jedna délka vstupu | škálovací sada: 6 vstupů × délky n/2n/4n, brána ≤ 3,0× na zdvojnásobení (lineární ≈ 2×) |
| ICU neověřeno | `tools/icu-check.mjs` + `tools/icu/IcuCheck.ps1`: stejné vzory a kandidáti přes skutečný ICU (`uregex_open/setText/findNext`, Windows icu.dll) a porovnání s JVM, včetně 7 nepřátelských vstupů (zachytí i `U_REGEX_STACK_OVERFLOW`) |

Neřešeno (mimo rozsah beta.2, zůstává pro přejímku): emulace sdíleného poolu/vláken a typovaného importu Nuvio; přehrávač se v ICU kontrole neověřuje (vzory jsou tytéž, varianta `player-icu` běží v JVM).

## 7. Výkon (brány beze změny)
JRE 8 (Oracle 1.8.0_513), 1 stream × 23 filtrů, `npm run test:perf`:

| Vstup | v1 ms | beta.2 ms | poměr | brána |
|---|---|---|---|---|
| typický stream (6 polí + spojený kandidát) | 0,662 | 1,101 | 1,66× | ≤ 2× v1 ✅ |
| dlouhý realistický popis 10 kB | 11,34 | 23,10 | 2,04× | bez brány (beta.1: ~2,7×, první verze beta.2 3,4× → optimalizováno) |
| 4000× `audio ` | 4680 | 177,9 | 0,04× | ≤ 0,25× v1 a ≤ 500 ms ✅ |
| 3000× `CZ ` | 695,6 | 50,6 | 0,07× | ✅ |
| `Subtitles:` + 2000 jazyků | 526,9 | 20,3 | 0,04× | ✅ (první verze beta.2 435 ms = FAIL → opraveno) |
| `Audio:` + 3000× `CZ DD+ DTS ` | 8761 | 80,6 | 0,01× | ✅ |
| 20 kB náhodné ASCII | 3832 | 34,8 | 0,01× | ✅ |
| bingeGroup 1024 znaků | 12,14 | 2,66 | 0,22× | – |

Škálování (medián, n → 2n → 4n): všech 6 vstupů má poměry 1,88–2,05 (lineární), brána ≤ 3,0 ✅.

Výkonové úpravy (žádná nemění množinu shod; ověřeno celou sadou, video paritou a ICU): (1) atomická skupina `(?>…)` pro položku seznamu titulků (dvojznačnost jazyk/libovolné slovo dávala 2^16 cest – 435 ms konstantně); (2) úsek audio sekce se prochází jen jednou pro všechny varianty pokračování; (3) jednoznakové předtesty: sjednocení strážních lookaheadů větví na začátku vzoru, první znak jazykového tokenu a první znak zarážek temperovaných úseků (s ſ/K kvůli ICU case-foldingu). Velikost `badges-beta.json` 586 kB (beta.1 146 kB) – vzory jsou rozbalené, Nuvio je stahuje jednou při importu.

Hodnoty z ostatních strojů (CI) budou jiné; absolutní limit CI 2000 ms je převzatý z beta.1 a nebyl zvýšen. Výkon na TV (p95, maximum) zůstává předmětem přejímky na zařízení.

## 8. Ověření stabilní verze a URL (provedeno 5. 12. 2026 po push)
- Push jen do `v2-cinema-premium` (`6a72d60..6dfc074`), bez force-push, bez merge, bez přepisu historie.
- `origin/main` = `5390b67`, `git diff 5390b67 origin/main` prázdný; raw `main/badges.json` SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d` ✅.
- Neměnná beta.2 URL (`e721518`) i větvová URL vrací soubor **byte-shodný** s lokálním `badges-beta.json`; validní JSON, 23 filtrů, 6 skupin, žádný EN TIT ✅.
- Všech **23 `imageURL` → HTTP 200 `image/png`**, obsah byte-shodný s `Badges/v2/` ✅.

## 9. Co není ověřeno
- **Zařízení:** NuvioTV na Android TV (verze ICU dle verze Androidu, vykreslení, cache) – **BETA / NEOVĚŘENO NA ZAŘÍZENÍ**. ICU kontrola používá ICU 72.1 z Windows, ne konkrétní Android.
- **JDK 11/17** lokálně nedostupné (stažení JDK v pracovním prostředí blokováno) – pokrývá CI.
- Reálná problematická metadata od uživatele zatím nejsou; všechny testy jsou syntetické.
- Licence projektu a oprávnění k původním Elite assetům (audit P3), připnutí v1 obrázků pro rollback (audit P3) – mimo rozsah opravné etapy, rozhodnutí vlastníka.

## 10. Publikace a CI
| Commit | Obsah |
|---|---|
| `e721518` | kandidát beta.2: pravidla, generovaný `badges-beta.json`, testy, harness, nástroje, CI |
| `6dfc074` | dokumentace beta.2 (kód beze změny) |

CI byl spuštěn **jednou**, automaticky pushem obou commitů ([běh #5](https://github.com/Formix23/Formix_badges/actions/runs/47577129924), commit `6dfc074`, kód identický s `e721518`). Nebyl opakován. Výsledky z veřejných anotací jobů:

| Job | Výsledek | Detail |
|---|---|---|
| Správnost JDK 11 (`jjs`) / Nuvio dev | ✅ success | PASS 1148/1151, FAIL 0, 3 limity; video parita 4523 variant, 36 záměrných, 0 neočekávaných |
| Správnost JDK 17 (Nashorn 15.4) / Nuvio dev | ✅ success | totéž |
| Správnost JDK 17 / Nuvio 1.1.1 | ✅ success | totéž |
| Výkon JDK 11 / Nuvio dev | ✅ success (7 min 51 s) | typický stream 1,460 ms; dlouhý popis 32,7 ms; nepřátelské vstupy 28–264 ms (nejhůře 268,8 ms – pod lokálním limitem 500 ms, CI limit 2000 ms nebyl potřeba); škálování poměry 1,91–2,06; poměrové brány vůči v1 prošly (job by jinak selhal) |
| ICU (`windows-latest`, icu.dll) vs JVM | ✅ success | ICU 72.1.0: 23 vzorů, 0 chyb kompilace/běhu; 4484 variant, 4478 přísných, **0 neshod** |

Poznámky (pravdivě): GitHub zobrazí nejvýše 10 anotací na krok, takže časy v1 z CI výkonového jobu nejsou veřejně vidět (jsou v artefaktu `results-perf-jdk11`, vyžaduje přihlášení); brána „≤ 0,25× v1 / ≤ 2× v1“ je vyhodnocena v jobu a job prošel. Všechny joby hlásí jen varování GitHubu o zastarání Node.js 20 v `actions/upload-artifact@v4` (bez vlivu na výsledek).

## Příloha A – sada auditu Codex (C01–C52)
Sloupec beta.1/beta.2: výsledky všech variant (oddělené ` / `, pokud se liší). ✅ shoda s očekáváním, ❌ neshoda, ⚠️ zdůvodněný limit.

| ID | Nález | Vstup | Očekávání (Codex) | beta.1 | beta.2 |
|---|---|---|---|---|---|
| C01 | – | `"Subtitles: EN, CZ 5.1"` | CZ TIT | CZ TIT ✅ | CZ TIT ✅ |
| C02 | A1 | `"Subtitles: Czech \| EN 5.1"` | CZ TIT | CZ TIT, EN 5.1 ❌ | CZ TIT ✅ |
| C03 | A1 | `"Subtitles: English, French, German, Spanish, EN 5.1"` | ∅ | EN 5.1 ❌ | ∅ ✅ |
| C04 | A1 | `"Subtitles: EN, [CZ]."` | CZ TIT | CZ ❌ | CZ TIT ✅ |
| C05 | – | `"No subtitles: EN, CZ"` | ∅ | ∅ ✅ | ∅ ✅ |
| C06 | A3 | `"Subtitles: CZ (only forced)"` | ∅ | CZ TIT ❌ | ∅ ✅ |
| C07 | A3 | `"CZTIT forced only"` | ∅ | CZ TIT ❌ | ∅ ✅ |
| C08 | A3 | `"{\"subtitles\":[{\"lang\":\"cs\",\"forced\":true}]}"` | ∅ | CZ TIT ❌ | ∅ ✅ |
| C09 | – | `"No Czech audio"` | ∅ | ∅ ✅ | ∅ ✅ |
| C10 | A3 | `"Audio: Czech unavailable / English 2.0"` | EN 2.0 | CZ, EN 2.0 ❌ | EN 2.0 ✅ |
| C11 | A3 | `"Audio: CZ 5.1 unavailable; EN 2.0"` | EN 2.0 | CZ 5.1, EN 2.0 ❌ | EN 2.0 ✅ |
| C12 | A2 | `"Audio: CZ channels: 6.0 GB / EN 2.0"` | CZ, EN 2.0 | CZ 5.1, EN 2.0 ❌ | CZ, EN 2.0 ✅ |
| C13 | A2 | `"Audio: EN channels: 8th; CZ 5.1"` | CZ 5.1, EN | CZ 5.1, EN 7.1 ❌ | CZ 5.1, EN ✅ |
| C14 | A7 | `"Audio: Czech — AC-3 — 6 channels"` | CZ 5.1 | CZ ❌ | CZ 5.1 ✅ |
| C15 | – | `"Audio: čeština 5.1 / English 2.0"` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0 ✅ |
| C16 | – | `"Audio: [CZ AAC 2ch], [en-GB E-AC-3 6 channels]"` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, EN 5.1 ✅ |
| C17 | – | `"Audio: Main (Japanese) / Commentary (English 2.0)"` | EN 2.0 | EN 2.0 ✅ | EN 2.0 ✅ |
| C18 | A7 | `"Subtitles: English; Français; Español; Magyar; Czech"` | CZ TIT | ∅ ❌ | CZ TIT ✅ |
| C19 | A7 | `"Movie.1080p.WEB-DL.AAC.English.mkv"` | EN | ∅ ❌ | EN ✅ |
| C20 | A1 | `"Subtitles: Movie.[EN].srt"` | ∅ | EN ❌ | ∅ ✅ |
| C21 | – | `"Audio: EN (5.1), CZ (2.0); Subtitles: Czech (SDH)"` | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 ✅ | CZ 2.0, CZ TIT, EN 5.1 ✅ |
| C22 | A5 | `{"title":"Urban Legend","description":"Audio: EN 5.1","addonName":"[CZ]"}` | EN 5.1 | CZ, EN 5.1 ❌ | EN 5.1 ✅ |
| C23 | A5 | `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 ❌ | CZ TIT, EN, EN 7.1 ⚠️ limit |
| C24 | A5 | `{"name":"[EN]","title":"Japanese audio","description":"🇬🇧 subtitles"}` | ∅ | EN ❌ | ∅ ✅ |
| C25 | – | `"Audio: CZ \| Video: H264 \| Subtitles: EN"` | CZ | CZ ✅ | CZ ✅ |
| C26 | – | `"Video: Audio 2.0 / Czech subtitles"` | CZ TIT | CZ TIT ✅ | CZ TIT ✅ |
| C27 | – | `"Audio: ✕ EN / CZ 5.1"` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1 ✅ |
| C28 | – | `"Audio: CZ + 5.1 GiB / ENG 2.0"` | CZ, EN 2.0 | CZ, EN 2.0 ✅ | CZ, EN 2.0 ✅ |
| C29 | A7 | `"Audio: 7.1 English / 2.0 Czech"` | CZ, EN | ∅ ❌ | CZ, EN ✅ |
| C30 | – | `"Audio: FR 5.1 / CZ stereo / en-US 7.1.4"` | CZ 2.0, EN | CZ 2.0, EN ✅ | CZ 2.0, EN ✅ |
| C31 | – | `"Audio: de-DE 5.1, en-US 2.0 \| Subs: en-GB, cs-CZ"` | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 ✅ | CZ TIT, EN 2.0 ✅ |
| C32 | – | `"Audio: none; Subtitles: Czech (Vynucené)"` | ∅ | ∅ ✅ | ∅ ✅ |
| C33 | A6 | `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename"` | CZ 5.1, CZ TIT | CZ 5.1, CZ TIT, EN 7.1 ❌ | CZ 5.1, CZ TIT, EN 7.1 ⚠️ limit |
| C34 | A6 | `{"info":{"audioCodec":"E-AC-3","audioChannels":2},"languages":["cs","Čeština"],"streamFile` | CZ 2.0, EN 7.1 | CZ 2.0, EN 7.1 ✅ | CZ 2.0, EN 7.1 ✅ |
| C35 | A6 | `{"info":{"audioCodec":"AAC","audioChannels":2},"languages":["cs","チェコ語"],"streamFilename":` | CZ 2.0 | CZ 5.1 ❌ | CZ 2.0 ✅ |
| C36 | – | `"TS"` | ∅ | ∅ ✅ | ∅ ✅ |
| C37 | – | `"Show.S01E02.TS"` | ∅ | ∅ ✅ | ∅ ✅ |
| C38 | A4 | `"Movie.MPEG_TS.720p"` | 720p HD | 720p HD, KINO RIP ❌ | 720p HD ✅ |
| C39 | A4 | `"Movie.1080p.WEB-DL.CAM.mkv"` | 1080p Full HD, WEB-DL | 1080p Full HD, KINO RIP, WEB-DL ❌ | 1080p Full HD, WEB-DL ✅ |
| C40 | – | `"Movie.1080p.BRRip.WEBRip.mkv"` | 1080p Full HD, Blu-ray Disc | 1080p Full HD, Blu-ray Disc ✅ | 1080p Full HD, Blu-ray Disc ✅ |
| C41 | – | `"Movie.1080p.HDR10+.HLG.DV.WEB-DL"` | 1080p Full HD, Dolby Vision, HDR, WEB-DL | 1080p Full HD, Dolby Vision, HDR, WEB-DL ✅ | 1080p Full HD, Dolby Vision, HDR, WEB-DL ✅ |
| C42 | – | `"Subtitles: EN \| DE \| CZ; Audio: 🇬🇧 5.1 / 🇨🇿 2.0"` | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 ✅ | CZ 2.0, CZ TIT, EN 5.1 ✅ |
| C43 | – | `"🎧 🇬🇧 5.1 \| 🇨🇿 2.0 💬 🇬🇧"` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, EN 5.1 ✅ |
| C44 | – | `"CZ audio: none"` | ∅ | ∅ ✅ | ∅ ✅ |
| C45 | – | `"Subtitles: forced only Czech"` | ∅ | ∅ ✅ | ∅ ✅ |
| C46 | – | `{"description":"Audio: CZ 5.1\nEnglish subtitles","behaviorHints":{"filename":"Movie.1080p` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1 ✅ |
| C47 | – | `"Audio: EN 2.0 / CZ titulky unavailable"` | EN 2.0 | EN 2.0 ✅ | EN 2.0 ✅ |
| C48 | – | `"Audio: CZ (mono) / EN (stereo); Subtitles: none"` | CZ, EN 2.0 | CZ, EN 2.0 ✅ | CZ, EN 2.0 ✅ |
| C49 | A5 | `"Audio: 中文EN 5.1"` | ∅ | EN 5.1 ❌ | ∅ ✅ |
| C50 | – | `"Audio: DE 5.1; Subs: EN-GB, CS-CZ"` | CZ TIT | CZ TIT ✅ | CZ TIT ✅ |
| C51 | – | `"Audio: EN stereo / CZ 6 kanálů"` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0 ✅ |
| C52 | – | `"Subtitles: CZ 5.1 \| Audio: EN 7.1"` | CZ TIT, EN 7.1 | CZ TIT, EN 7.1 ✅ | CZ TIT, EN 7.1 ✅ |
