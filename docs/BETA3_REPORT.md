# Report beta.3 – dokončení po auditu Codex beta.2 (FORMIX Badges 2.0.0-beta.3)

> **BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** `main` a produkční URL beze změny. Grafika (23 štítků) beze změny.
> Rozsah podle zadání: opravit nejdůležitější chyby auditu [CODEX_AUDIT_BETA2.md](CODEX_AUDIT_BETA2.md) (verdikt FAIL) bez přepracování architektury. Exotické a nepravděpodobné vstupy jsou vědomě odložené.

## 1. Verze a URL
| | |
|---|---|
| **Beta.3 – neměnná URL (doporučeno)** | `https://raw.githubusercontent.com/Formix23/Formix_badges/4ef88911877b3859e8c105d2909d373e11db6826/badges-beta.json` |
| Commit kandidáta beta.3 | `4ef88911877b3859e8c105d2909d373e11db6826` (pravidla, `badges-beta.json`, testy, harness). Dokumentace je v následujícím commitu. |
| Beta – nejnovější stav větve | `https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json` |
| Stabilní (beze změny) | `https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json` |

Obrázky jsou dál připnuté na `a14e378`, beze změny proti beta.2. Balíček má 23 filtrů a 6 skupin, bez EN TIT.

## 2. Nálezy auditu beta.2 → beta.3
| Nález | Stav | Oprava | Případy (nyní PASS) |
|---|---|---|---|
| **B2-01** `SRT:`/`PGS:`/`CC:` neblokují zvuk | ✅ opraveno | Návěští formátu titulků ukončí audio úsek a otevře titulkovou sekci. `CC:` je i návěští seznamu titulků. | D13, D14, D15, D16 |
| **B2-02** zvukové fráze a cesty přehrávače v poznámkách titulků | ✅ opraveno | Titulkovou sekci ukončí jen audio **návěští** (`Audio:`, `Audio #2:`, 🎧), ne slovo „audio“ v poznámce. Audio značka, fráze dabingu a text přehrávače se uvnitř titulkové sekce nepočítají. | D01, D02, D22, D23, D24 |
| **B2-03** kanály z `5.1movie`, `channels: 6 / 10`, `5.1-GB` | ✅ opraveno | Za kanály nesmí navazovat písmeno, kromě `ch`, kodeku videa a Atmos. Jednotka se pozná i přes `-`/`_`. Zápis `N / M` za `channels:` je hodnocení. | D47, D48, D49 |
| **B2-04** `5.1ch unavailable`, JSON přes pole, forced/available | ✅ opraveno | Negace se hledá i za `ch`. Přibyly `absent` a `není`. T4 platí jen uvnitř pole `subtitles`. Forced se pozná i z `"type": "forced"` a `"available": false`. | D29, D38, D40, D41 |
| **B2-05** `[CZ] 1080p` samo → CZ; „anglicky“ v titulcích | ✅ opraveno | Samotné rozlišení už není kontext vydání. Příslovce se uvnitř seznamu titulků nepočítá jako zvuk. | X04, D17, D50 |
| **B2-06** dlouhé seznamy; `CZ 5.1 subtitles` | ✅ opraveno | Seznam má až 24 položek a sekce až 200 znaků. Poznámka v závorce může mít až 40 znaků. Položka smí obsahovat kanály. Kanály, za kterými stojí slovo titulků, nejsou zvuk. | D07, D08, X05 |
| **B2-07** ICU `\s` vč. VT/NEL | ✅ opraveno v harnessu | Normalizace `*-icu` používá přesnou třídu ICU `[\t\n\x0B\f\r\x85\p{Z}]`. ICU kontrola řadí VT a NEL mezi znaky, ve kterých se JVM a ICU liší. | D52, D54 (ICU varianty) |
| **B2-08** atomická skupina | ✅ zdokumentováno | Je to záměrný kontrakt (DETECTION §4c). Token uvnitř poznámky jiné položky CZ TIT nevytvoří. | X06 |
| §3 DETECTION (plné názvy ve volném textu) | ✅ opraveno | Seznam tokenů je sjednocený s politikou E088 a cena je popsaná. | – |

Sada auditu (D01–D71, X01–X10) je převzatá **doslova**, se vstupy i očekáváními auditora. Je v [tests/cases/08-codex-beta2.json](../tests/cases/08-codex-beta2.json) a generuje ji `tools/codex-beta2-cases.mjs`.
- beta.2: **39/81**
- beta.3: **72/81**, bez regrese u případů, které beta.2 splňovala

Opraveno je 33 případů, včetně D04, D11, D28, D37, D51, D55, D57, D61, D67, D68 a D70.

## 3. Vědomě neřešeno (9 zdůvodněných limitů)
| Případ | Ideál → beta.3 | Proč |
|---|---|---|
| D20 `Subtitles: EN 5.1 / CZ dabing 2.0` | CZ 2.0 → ∅ | Vzácný a protichůdný zápis (dabing uvnitř seznamu titulků). ∅ je bezpečný výsledek, nic si nevymýšlí. |
| D21 `Subtitles: EN audio commentary transcript, Czech` | CZ TIT → ∅ | Poznámka bez závorek. Konzervativně bez CZ TIT. |
| D35 `No subtitles: EN, CZ subtitles` | ∅ → CZ TIT | Protichůdný zápis. Pravidlo bere poslední výslovné „CZ subtitles“. |
| D39 JSON `metadata.language: cs` | ∅ → CZ | Obecný klíč `language` v jiném objektu. Falešný CZ TIT je opravený, obecné CZ zůstává. |
| D52, D54 (U+0085, U+2003) | CZ TIT, EN 2.0 → EN 2.0 jen na JVM | Rozdíl emulace: Java `\s` tyto znaky nenormalizuje. Android (ICU) je normalizuje a ICU varianty dávají správně CZ TIT. |
| D56, D58 | – | Limit spojeného kandidáta v Nuvio (stejný jako C23). Bajty jsou shodné s platným jedním polem. |
| X03 `CAM` ve filename + `WEB-DL` v description | ∅ KINO RIP → KINO RIP | Nuvio skládá výsledky kandidátů pomocí OR. Jedno pravidlo nemůže odebrat shodu, kterou našlo v jiném kandidátovi. |

Ze starších sad zůstávají S012, C23 a C33, se zdůvodněním v [BETA2_REPORT.md](BETA2_REPORT.md) §4. Celkem je to 12 zdokumentovaných limitů.

## 4. Výsledky (lokálně, JRE 8 `java.util.regex`, Windows ICU 72.1)
| Kontrola | Výsledek |
|---|---|
| Celá sada (dev i 1.1.1) | **1220 / 1232 PASS, 0 FAIL**, 12 limitů; 4827 variant |
| Baseline v1 na stejné sadě | 675 / 1232 (informativní) |
| Video parita v2↔v1 | 38 rozdílů, všechny záměrné/doložené, **0 neočekávaných** |
| ICU (Windows icu.dll 72.1) | **PASS**: 4788 variant, 4773 přísných, 0 neshod, 0 chyb kompilace/běhu (6 informativních = D52/D54 na JVM) |
| `build --check`, determinismus generátorů | OK |

**Výkon** (na stream, 23 filtrů; limity se **neměnily**):

| Vstup | v1 ms | beta.3 ms | poměr | brána |
|---|---|---|---|---|
| typický stream | 0,66 | 1,20 | 1,83× | ≤ 2× ✅ |
| dlouhý popis 10 kB | 10,6 | 52,1 | 4,9× | bez brány (beta.2: 23 ms) |
| 4000× „audio “ | 4641 | 353 | 0,08× | ≤ 0,25× a ≤ 500 ms ✅ |
| 3000× „CZ DD+ DTS “ | 9159 | 92 | 0,01× | ✅ |
| `Subtitles:` + 2000 jazyků | 520 | 32 | 0,06× | ✅ |
| 20 kB náhodné ASCII | 3892 | 43 | 0,01× | ✅ |
| škálování (6 vstupů) | – | poměry 1,79–2,10 | lineární | ≤ 3,0 ✅ |

Nové kontroly titulkové sekce zpočátku zpomalily kanálové filtry: „audio “ trvalo 1125 ms a brána selhala. Nápravou je levná stráž prvního znaku v lookbehindu, limity se nezvyšovaly. Dlouhý popis 10 kB je dražší než v beta.2. V praxi mají popisy streamů obvykle méně než 2 kB a 10 kB je stále přibližně 50 ms na celý stream.

## 5. Publikace a CI
Push do `v2-cinema-premium` (bez force), `main` beze změny (`5390b67`, SHA-256 `3b9c2463…876d`). Neměnná i větvová URL vrací soubor byte-shodný s lokálním `badges-beta.json`; všech 23 obrázků 200 `image/png`.

**CI běh #6** (`914737e`, run 47581347222): **všech 5 jobů PASS** – správnost JDK 11 dev, JDK 17 dev i 1.1.1; ICU na Windows vs JVM; výkon JDK 11 (nejhorší nepřátelský vstup 899 ms při CI limitu 2000 ms, typický stream 2,9 ms; sdílený runner je cca 2,5× pomalejší než lokální stroj, poměry k v1 a škálování 1,97–2,03 shodné s lokálním během).

## 6. Neověřeno
Na zařízení (Nuvio, Android TV) zatím neověřeno, přejímku dělá uživatel. Testy jsou syntetické. Další drobné nedostatky se budou řešit podle skutečných streamů.
