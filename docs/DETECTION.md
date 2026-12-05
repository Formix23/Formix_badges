# Detekce jazyků a videa – návrh, politiky a limity

Zdroj pravidel: `src/language-rules.mjs` (jazyky), `src/filters.mjs` (seznam filtrů + úpravy video pravidel). `badges-beta.json` je **generovaný** (`node tools/build.mjs`), ručně se neupravuje.

## 1. Model vstupu (jak to vidí Nuvio)
Nuvio každý kandidát (filename, name, title, description, parsed…, addonName) zbaví vícenásobných bílých znaků → **jeden řádek**. Testuje každý kandidát zvlášť a navíc **spojený kandidát** všech polí. Filtr nemůže vidět výsledek jiného filtru. Proto pravidla:
- pracují s **lokálními sekcemi** ohraničenými značkami, ne s řádky;
- mají **směr jazyk → kanály** (kanály patří nejbližšímu jazyku vlevo);
- jsou záměrně konzervativní: při nejasnosti štítek nezobrazit.

## 2. Sekce a značky
| Prvek | Hodnoty |
|---|---|
| Audio značka | `audio`, `zvuk`, `dabing`, `dab`, `dub/dubbing/dubbed`, `language(s)`, `jazyk(y)`, `audiostopa`, volitelně `#1`, `:`; emoji 🎧 🔊 🔉 🔈 🗣 🎙 🌐 🌎 🌍 🌏 |
| Titulková značka | `subtitles`, `subs`, `sub`, `titulky/titulků`, `tit`, `srt`, `pgs`, `ass`, `sup`, `vobsub`; emoji 💬 🗨 🗯 📝 |
| Konec audio sekce | titulková značka, `cc`, další audio značka, `|` `•` `·` (pokud za nimi nepokračuje jazyk), emoji jiných sekcí (📦 💾 🎞 📺 ⚙ 🔍 👤 …), max. 100 znaků |
| Cesta k jazyku v sekci | hned za značkou, za oddělovačem položek (`, / + & ; | • · ( ) [ ] : = " ' -`) nebo za jiným jazykovým tokenem. **Nesmí přeskočit libovolná slova** (brání úniku přes spojený kandidát: „Audio: EN 5.1 CZ Addon“). |

`🌐/🌎` (seznam jazyků formátovače) se – stejně jako ve v1 – považuje za audio jazyky.

## 3. Jazykové tokeny
- **CZ v audio kontextu:** `CZ, CZE, CES, cs, cs-CZ, Czech, čeština/cestina (a pády), český/česká/české/česky, 🇨🇿`
- **CZ ve volném textu** (jen s přímo navazujícími kanály): `CZ, CZE, CES, Cz` – **rozlišuje velikost písmen** (malé „.cz“ bývá doména: `webshare.cz 5.1` → nic), a `🇨🇿`.
- **EN v audio kontextu:** `EN, en-US, en-GB, ENG, English, angličtina, anglický, 🇬🇧, 🇺🇸`
- **EN ve volném textu:** jen `EN, ENG, Eng, 🇬🇧, 🇺🇸` (franc./špan. „en 5.1“ → nic).
- Hranice slov: explicitní třída – latinka vč. diakritiky, řečtina, cyrilice, hebrejština/arabština, thajština, CJK, kana, hangul, plnošířkové znaky (beta.2, A5): `Czechoslovakia`, `Encanto`, `中文EN 5.1`, `РусскийEN` → nic. U tokenů před kanály stačí hranice písmen (`CZ5.1`, `EN7.1` fungují).
- **Plný název ve volném textu** (`English 5.1`, `Film Czech 2.0`) se s kanály nespojuje (beta.2, politika E088) – jen v audio sekci nebo ve strojové konvenci (`Movie.English.5.1`, `Movie.Czech.5.1`). Cena: doplněk, který píše jen `Czech 5.1` bez dalšího kontextu, dostane nejvýše obecné CZ/nic (X07).
- `MULTI`, `DUAL AUDIO`, `Multi Subs` samy **nejsou** důkaz jazyka. `SK` se nikdy nemapuje na CZ.

## 4. Pravidla
### CZ 2.0 / 5.1 / 7.1, EN 2.0 / 5.1 / 7.1
Shoda, pokud platí kterákoli z cest:
- **A – audio sekce:** `Audio: EN 5.1, CZ 2.0`, `🎧 🇨🇿 5.1`, `Audio #1: Czech, AC-3, 6 channels`, `Audio: Czech (Dolby Digital 5.1)`.
- **B – přímé spojení ve volném textu:** `CZ 5.1`, `Movie.CZ.5.1.EN.2.0`, `CZ DD+ 5.1`, `CZ5.1-EN5.1`. Neplatí bezprostředně po titulkové značce (`Subtitles: CZ 5.1` → jen CZ TIT).
- **P – text přehrávače:** `5.1 cs Čeština`, `7.1 cze Czech`, `2.0 cs Tschechisch` (kód + jméno v locale).

Mezi jazykem a kanály smí být jen oddělovače, závorky a známé kodeky (DD, DD+, DDP, AC3, E-AC-3, DTS(-HD MA/X), TrueHD, Atmos, AAC, FLAC, PCM, Opus …). Čárka jen před kodekem nebo slovním počtem kanálů (`Czech, AC-3, 6 channels` ano; `Audio: CZ, 5.1` → CZ bez kanálů).

**Kanály:** `2.0/2,0/2_0/2-0`, `2ch`, `2 channels`, `channels: 2`, `stereo`; `5.1`, `6ch`, `channels: 6`; `7.1`, `8ch`, `channels: 8`; české `6 kanálů`.
**Nikdy kanály:** `5.1.2`, `7.1.4` (objektové zvuky), `5.10`, `15.1`, `25.1.2024`, `5.1 GB/GiB/MB/TB`, `kbps/Mbps`, `fps`, `Hz`, `2.0x`, epizody `S01E02`, verze `v2.0.1`, kanály před jazykem (`Ep. 5.1 CZ`). Výjimka: za kanály smí následovat rozlišení (`CZ.5.1.1080p`). Kanály se nikdy nedopočítávají z velikosti, kodeku ani cizí stopy.

### Obecný CZ / EN
Zobrazí se, je-li jazyk audio doložen a **v témže kandidátovi** není žádná zobrazitelná kombinace téhož jazyka s kanály. Důkazy:
- E1 audio sekce (`Audio: CZ`, `🎧 🇨🇿 🇬🇧`, `Languages: Czech, English`), pokud za jazykem nenásleduje titulkové slovo;
- E2 fráze: `CZ dabing`, `CZ/SK dabing`, `český dabing`, `CZ audio`, `CZ verze`, `Czech dub`, `English dub`, `anglický dabing`, `česky` (ne „česky titulky“); `Audio:` s dvojtečkou je návěští, ne fráze;
- E3 konvence názvu souboru: token **velkými písmeny** ohraničený `. _ [ ( )` – `Movie.2020.CZ.1080p`, `.CZE.`, `.EN.`, `.ENG.` (ne `.cz.`, ne `.CZ.titulky`);
- E4 přehrávač: `cs Čeština`, `en English`.

Lookahead vylučuje pouze **tentýž jazyk s kanály** – nikdy neodstraní CZ audio kvůli CZ titulkům.

### CZ TIT
- T1 titulková sekce se seznamem jazyků: `Subtitles: EN, CZ`, `💬 🇨🇿`, `SUB CZ`, `Titulky: české`, `Subtitles: English (SDH), Czech`, `PGS Czech`, `SRT CZ`;
- T2 jazyk + titulkové slovo: `CZ titulky`, `Czech subtitles`, `CZ+EN titulky`, `české titulky`, `Movie.cs.srt`, `Film.2020.CZ.SK.titulky`;
- T3 srostlé: `CZtit`, `CZTIT`, `CZSUB(S)`, `cz-tit`, `cz_tit`, `[CZ-SUB]`;
- T4 strukturovaná data: `"subtitles":[{"lang":"cs"}]`.

**Negace:** `No CZ subtitles`, `without Czech subs`, `bez CZ titulků`, `CZ subtitles unavailable / not available`, `CZ titulky nejsou`, `No subtitles CZ`, `Subtitles: none` → nic.
**Forced – konzervativní politika:** `CZ forced`, `CZ (forced)`, `forced CZ`, `CZ forced titulky` **nespustí** CZ TIT (forced titulky pokrývají jen cizojazyčné pasáže, ne celý film). Pokud je vedle forced uvedena i plná CZ stopa (`CZ forced, CZ`), CZ TIT se zobrazí.
**EN TIT neexistuje.** Anglické titulkové údaje slouží jen k určení hranic a nikdy nespustí EN audio.

## 4b. Změny beta.2 (odpověď na audit A1–A7)
- **Titulková sekce** (A1) chrání všechny volné i souborové cesty: od titulkového slova/emoji nejvýše 120 znaků, končí audio značkou, návěštím jiné sekce (`Video:`, `Size:`, `Source:`, `Codec:` …) nebo tvrdým oddělovačem (`|` jen pokud za ním nepokračuje jazyk). `Subtitles: Czech | EN 5.1` → jen CZ TIT; `Subtitles: EN | Audio: CZ 5.1` → CZ 5.1. Token uvnitř názvu titulkového souboru (`Movie.[EN].srt`) není zvuk.
- **Kanály** (A2): `channels: N` jen jako celé číslo; za číslem kanálů nesmí následovat jednotka (`GB`, `MB`, `kbps`, `Mbps`, `fps`, `Hz`, `%`, `x`, `min`, `h`, `Kč`, `€`, `/10`, `★` …) ani písmeno (`8th`). Kodek ve volném textu s mezerami jen přilepený ke kanálům (`CZ DD+5.1`); oddělený mezerou jen ve strojové konvenci (`CZ.DD+.5.1`) – brání spojení polí (S013).
- **Negace po stopách** (A3): za tokenem téže stopy i za jejím kodekem/kanály `unavailable`, `not available`, `n/a`, `missing`, `none`, `nedostupné`, `chybí`, `nejsou`, `není`, `ne`; před tokenem `no`, `bez`, `without`, `missing`, `žádné`, ✕ ✗ ❌. Ostatní stopy zůstávají (`Audio: CZ n/a, EN 5.1` → EN 5.1).
- **Forced** (A3) před i za tokenem ve všech titulkových cestách (`CZ (only forced)`, `CZ – only forced`, `forced CZ`, `CZTIT forced only`), v JSON objekt s `"forced": true/1/yes`. Plná stopa uvedená vedle forced CZ TIT zachová.
- **Slabé `[CZ]`/`(EN)`** (A5): samostatný token v závorce je důkaz jen s kontextem vydání do 100 znaků (rozlišení, kodek videa, zdroj, `.mkv/.mp4/.avi`); `Audio: [CZ]` a `[CZ AAC 2ch]` platí vždy.
- **Pořadí kanály → jazyk** (A7): `Audio: 5.1 Czech, 2.0 English` → CZ, EN (obecně; kanály se k jazyku za nimi nepřiřazují).
- **Přehrávač** (A6): kód `cs/cze/ces` (i `cs-CZ`) + jméno ze slovníku locale nebo jméno začínající znakem mimo ASCII (`cs チェコ語`, `cs Чешский`); čistě ASCII jméno jen ze slovníku, takže `CZ 5.1 EN 2.0` nevytvoří EN 5.1.
- **Seznam titulků** (A7): nativní názvy jazyků ve slovníku; libovolná položka ukončená oddělovačem seznamu se bezpečně přeskočí (`Subtitles: Deutsch; Svenska; Suomi; Čeština`), nejvýše 16 položek.
- **Příslovce**: `Česky,` s čárkou je samostatný údaj o zvuku (`Česky, anglické titulky` → CZ); `česky titulky` zůstává CZ TIT. `anglicky` samostatně → EN (ne `anglicky titulky`).

## 4c. Změny beta.3 (odpověď na audit beta.2)
- **Titulková sekce** začíná i návěštím formátu `SRT:`, `PGS:`, `SUP:`, `VobSub:`, `CC:` (B2-01) a trvá nejvýše 200 znaků. Ukončí ji jen audio **návěští** (`Audio:`, `Zvuk:`, `Audio #2:`, 🎧), návěští jiné sekce nebo tvrdý oddělovač – holé slovo „audio“ v poznámce (`Subtitles: EN (English audio commentary), CZ`) ne (B2-02).
- Audio značka, fráze dabingu a text přehrávače se uvnitř titulkové sekce za zvuk nepovažují, pokud nejde o audio návěští nebo výslovné slovo dabingu.
- **Kanály** (B2-03): za `5.1` nesmí navazovat písmeno (`5.1movie`) kromě `ch`, kodeku videa a `Atmos`; jednotka i přes pomlčku/podtržítko (`5.1-GB`); `channels: 6 / 10` je hodnocení.
- **Negace** (B2-04) i za `ch` (`5.1ch unavailable`), nově `absent`, `není` a pomlčka před negací; JSON titulků (T4) jen uvnitř pole `subtitles`, forced i přes `"type": "forced"` a `"available": false`.
- **Slabé `[CZ]`** (B2-05): rozlišení samo (`[CZ] 1080p`) už není kontext vydání; platí kodek videa, zdroj, přípona.
- **Seznam titulků** (B2-06): až 24 položek, poznámka v závorce do 40 znaků a kanály u položky (`CZ 5.1` v seznamu); `CZ 5.1 subtitles` je titulková položka, ne zvuk.
- **Atomická skupina** v seznamu titulků (B2-08) je **záměrný kontrakt**: přijatá položka se nevrací, takže token uvnitř poznámky jiné položky (`EN (German, CZ)`) CZ TIT nevytvoří. Nejde o čistě výkonovou úpravu.
- Vědomě neřešeno (vzácné/protichůdné zápisy, upstream): D20, D21, D35, D39, D56, D58, X03 – viz [BETA3_REPORT.md](BETA3_REPORT.md) §3.

## 5. Politika více stop
- Každá deklarovaná stopa se vyhodnotí samostatně: `Audio: CZ 5.1 / CZ 2.0` → **CZ 5.1 + CZ 2.0**; `EN 7.1, EN 5.1, EN 2.0` → všechny tři.
- Obecný CZ se při současném `CZ s kanály` v témže kandidátovi nezobrazí (`Audio: CZ / CZ 5.1` → jen CZ 5.1).
- Globální počet kanálů se nikdy nepřiřazuje všem jazykům (`🎧 TrueHD 7.1 | DTS 5.1 🗣 🇬🇧 🇨🇿` → obecné CZ + EN).
- Konfliktní pole (`title: Audio: CZ 5.1`, `description: Audio: CZ 7.1`) → obě deklarované hodnoty.
- Nejednoznačné `Audio: CZ EN 5.1` → CZ (bez kanálů) + EN 5.1 (kanály patří nejbližšímu jazyku vlevo).
- Druhá stopa bez kanálů oddělená jen bílým znakem za údajem kanálů (`Audio: CZ 5.1⏎EN`) → po normalizaci nerozlišitelné od úniku do dalšího pole → konzervativně jen CZ 5.1.

## 6. Video pravidla
Převzata z v1 **beze změny**, kromě tří úprav (`VIDEO_CHANGES` v `src/filters.mjs`, build selže, pokud úprava nenajde výskyt):
| ID | Změna | Důvod |
|---|---|---|
| V1-brrip | `BRRip` → Blu-ray Disc (a do vylučovacích seznamů nižších zdrojů) | v1 BRRip vůbec nepoznala |
| V2-cam-ts | `CAM, HDTS, TS, TC, HDTC, TELESYNC, TELECINE` jen velkými písmeny a ohraničené `. _ ( [` mezerou → KINO RIP; beta.2 (A4): větev je **uvnitř** alternace KINO RIP | vyšší zdroj (REMUX, Blu-ray, WEB-DL, WEBRip, HDTV, DVD RIP) ji vyřadí kdekoli v kandidátovi; `.ts`, `MPEG-TS`, `MPEG_TS`, `M2TS`, film „Cam“ nespustí varování |
| V3-perf-anchor | větev hellspy/prehrajto (víceřádkové názvy) ve 4K/1080p/720p ukotvena na `\A` | kvadratický backtracking: 20 kB vstup = sekundy (i ve v1). U 1080p/720p přesně ekvivalentní, u 4K ekvivalentní pro všechny vstupy bez `\n` – Nuvio `\n` nikdy nepředá |

Zachované záměrné výjimky v1: samostatný kandidát jen `4K`/`2160p`/`UHD`/`1080p`/`720p`/`SD` badge nespustí (typicky `parsed.resolution` nebo název addonu); kandidát začínající `SC 1080/720` nespustí 4K; HDR/HDR10/HDR10+/HLG = jeden HDR, Dolby Vision samostatně; SDR jen bez HDR/DV; priorita zdrojů REMUX > Blu-ray > WEB-DL > WEBRip > HDTV > DVD RIP > KINO RIP. Harness ověřuje **video paritu** s v1 u všech 4523 variant testů: rozdíl je povolen jen u případu s deklarovanou změnou V1/V2 a jen tehdy, když v2 vrátí přesně očekávanou video množinu.

## 7. Přenositelnost a výkon
- Žádné `\b`, `\w`, `\p{}`, `(?u)`, `(?U)`, `(?x)`; jen `(?i)`/`(?s)` a vnořené `(?-i:)`. České znaky v obou velikostech explicitně. Lookbehind vždy s omezenou délkou. Build to kontroluje (`FORBIDDEN` v `tools/build.mjs`).
- Levné „first-char“ stráže (`(?=au|zv|…)`, `(?=c[zse]|č|🇨)`) před každou drahou větví; prefixový strom slov pro seznam jazyků; omezené kvantifikátory `{m,n}` všude, kde se opakuje složitější výraz.
- beta.2: jednoznakový předfiltr na začátku každého jazykového vzoru (sjednocení stráží větví), předtest prvního znaku jazykového tokenu a zarážek temperovaných úseků `(?!(?=[první znaky])ZARÁŽKA).` (vč. ſ a K kvůli ICU case-foldingu), jeden průchod audio úsekem pro všechny varianty pokračování, **atomická skupina** `(?>…)` pro položku seznamu titulků (podporují JDK i ICU). Žádná úprava nemění množinu shod.
- ICU ověřeno nástrojem `tools/icu-check.mjs` (Windows icu.dll 72.1): 0 chyb kompilace/běhu, 0 neshod s JVM.
- Výsledky měření: `tests/results/SUMMARY.md` a `docs/BETA2_REPORT.md` §7 (typický stream 1,66× v1, dlouhý popis 2,04× v1, nepřátelské vstupy ≤ 0,07× v1, lineární škálování).

## 8. Známé limity (neřešitelné nebo vědomé kompromisy)
1. **Filtry se nevidí navzájem** (S012): `description: Audio: CZ` + `filename: Movie.CZ.5.1` → CZ **i** CZ 5.1. Nuvio aktivuje filtr při shodě v kterémkoli kandidátovi a deduplikuje jen podle `imageURL`. Obě informace jsou pravdivé.
2. **Spojený kandidát bajtově shodný s legitimním textem** (C23): `name: Audio: EN` + `title: 7.1 Release Notes` → `Audio: EN 7.1 …` → EN 7.1. Bez původu polí v Nuvio nerozlišitelné. Řešitelné kolize (kodek mezi poli S013, `[CZ]` z názvu doplňku C22, C24) beta.2 odstranila.
3. **Přehrávač – jiná stopa souboru** (C33): aktivní CZ 5.1 pokryje jen skupinu cz-audio, EN 7.1 z názvu souboru se ve 2. fázi zobrazí (stejně jako vyžaduje C34). Změna by vyžadovala sloučení skupin.
4. **Plný název ve volném textu s mezerami** (politika E088): `Film Czech 5.1 1080p` → nic (dříve CZ 5.1); `Johnny English 2.0` → nic. Krátké kódy (`CZ 5.1`) a strojová konvence (`Film.Czech.5.1`) fungují.
5. CZ/EN **pouze ve volném textu bez kanálů a bez kontextu** (`Film CZ 1080p`) se nezobrazí (stejně jako ve v1); zobrazí se s tečkovou konvencí (`Film.CZ.1080p`) nebo frází (`CZ dabing`).
6. Typografická písma (𝗖𝗭) a plnošířkové `ＣＺ` se nerozpoznají (bezpečně: nic).
7. Android/ICU na zařízení a skutečné vykreslení nejsou ověřeny – stav **BETA / NEOVĚŘENO NA ZAŘÍZENÍ** (ICU 72.1 ověřeno na Windows).
8. Lowercase `cz/en` + kanály mimo audio sekci (`webshare.cz 5.1`, `en 5.1`) záměrně nic nedají.
9. ASCII `cesky, anglicky titulky` je nejednoznačné (příslovce i přídavné jméno bez diakritiky) → ponecháno jako seznam titulků.
