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
- **CZ ve volném textu** (jen s přímo navazujícími kanály): `CZ, CZE, CES, Cz, Czech` – **rozlišuje velikost písmen** (malé „.cz“ bývá doména: `webshare.cz 5.1` → nic), a `🇨🇿`.
- **EN v audio kontextu:** `EN, en-US, en-GB, ENG, English, angličtina, anglický, 🇬🇧, 🇺🇸`
- **EN ve volném textu:** jen `EN, ENG, Eng, English, ENGLISH, 🇬🇧, 🇺🇸` (franc./špan. „en 5.1“ → nic).
- Hranice slov: explicitní třída `[A-Za-z0-9\x{C0}-\x{24F}]` (Czechoslovakia, Encanto, Tenet, Benz → nic). U tokenů před kanály stačí hranice písmen (`CZ5.1`, `EN7.1` fungují).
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
| V2-cam-ts | `CAM, HDTS, TS, TC, HDTC, TELESYNC, TELECINE` jen velkými písmeny a ohraničené `. _ ( [` mezerou → KINO RIP | `.ts` přípona, `MPEG-TS`, film „Cam“ nespustí varování; priorita (vyšší zdroj vyřadí KINO RIP) zachována |
| V3-perf-anchor | větev hellspy/prehrajto (víceřádkové názvy) ve 4K/1080p/720p ukotvena na `\A` | kvadratický backtracking: 20 kB vstup = sekundy (i ve v1). U 1080p/720p přesně ekvivalentní, u 4K ekvivalentní pro všechny vstupy bez `\n` – Nuvio `\n` nikdy nepředá |

Zachované záměrné výjimky v1: samostatný kandidát jen `4K`/`2160p`/`UHD`/`1080p`/`720p`/`SD` badge nespustí (typicky `parsed.resolution` nebo název addonu); kandidát začínající `SC 1080/720` nespustí 4K; HDR/HDR10/HDR10+/HLG = jeden HDR, Dolby Vision samostatně; SDR jen bez HDR/DV; priorita zdrojů REMUX > Blu-ray > WEB-DL > WEBRip > HDTV > DVD RIP > KINO RIP. Harness ověřuje **video paritu** s v1 u všech 3021 variant testů: rozdíly jsou jen u případů s deklarovanou změnou V1/V2.

## 7. Přenositelnost a výkon
- Žádné `\b`, `\w`, `\p{}`, `(?u)`, `(?U)`, `(?x)`; jen `(?i)`/`(?s)` a vnořené `(?-i:)`. České znaky v obou velikostech explicitně. Lookbehind vždy s omezenou délkou. Build to kontroluje (`FORBIDDEN` v `tools/build.mjs`).
- Levné „first-char“ stráže (`(?=au|zv|…)`, `(?=c[zse]|č|🇨)`) před každou drahou větví; prefixový strom slov pro seznam jazyků; omezené kvantifikátory `{m,n}` všude, kde se opakuje složitější výraz.
- Výsledky měření: `tests/results/SUMMARY.md` (typický stream ~1,5× v1; všechny nepřátelské vstupy řádově rychlejší než v1).

## 8. Známé limity (neřešitelné nebo vědomé kompromisy)
1. **Spojený kandidát** ztrácí hranice polí: `name: "Formix CZ"` + `parsed.audio: DD+` + `parsed.channels: 5.1` → umělé „CZ DD+ 5.1“ (S013). Bez změny Nuvio neřešitelné.
2. **Filtry se nevidí navzájem:** `description: Audio: CZ` + `filename: Movie.CZ.5.1` → CZ **i** CZ 5.1 (S012). Obě informace jsou pravdivé.
3. **Název filmu jako jazyk:** `Johnny English 2.0` → EN 2.0 (E088). Volné spojení jazyk→kanály je kompromis kvůli českým konvencím názvů.
4. **Nativní názvy jazyků** mimo slovník (`Français, Español, Magyar…`) přeruší seznam titulků → CZ na jeho konci se nenajde (E102, bezpečná chyba = nezobrazí).
5. CZ/EN **pouze ve volném textu bez kanálů a bez kontextu** (`Film CZ 1080p`) se nezobrazí (stejně jako ve v1); zobrazí se jen s tečkovou konvencí (`Film.CZ.1080p`) nebo frází (`CZ dabing`).
6. Typografická písma (𝗖𝗭), plnošířkové znaky a jiná písma než latinka nejsou podporovány.
7. Android/ICU a skutečné zařízení nejsou ověřeny automaticky – stav **BETA / NEOVĚŘENO NA ZAŘÍZENÍ**.
8. Lowercase `cz/en` + kanály mimo audio sekci (`webshare.cz 5.1`, `en 5.1`) záměrně nic nedají.
