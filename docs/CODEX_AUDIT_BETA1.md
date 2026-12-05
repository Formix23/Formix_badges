# Nezávislý audit FORMIX Badges 2.0 – Cinema Premium Edition, beta.1

**Verdikt: FAIL.** Beta splnila 28 povinných textových příkladů a oproti v1 zlepšuje běžné přiřazování jazyků. Přesto v jednoznačném titulkovém kontextu zobrazí anglický zvuk, z hodnoty `channels: 6.0 GB` vytvoří českou stopu 5.1 a u potvrzeného WEB-DL nově přidá KINO RIP. Tyto závady blokují akceptaci podle §8 zadání. Stav přejímky na zařízení je **BETA / NEOVĚŘENO NA ZAŘÍZENÍ**.

| Rozsah | Ověřená hodnota |
|---|---|
| Datum | 5. 12. 2026, Europe/Prague |
| Auditovaná revize | `5980f1b4bea173e2fb7a7e753f51fc91fe802557`, větev `v2-cinema-premium` |
| Stabilní základ | `5390b67befc576276fccd78bc8d7c01eb1a6eea8` |
| Referenční implementace | NuvioTV `1.1.1` a dev `68ef2905ce55449e23babecb5d5dc6c6368e9d8e`, na úrovni matcheru shodný s `1.2.0-beta.5` |
| Nezávislé prostředí | Windows x64, Oracle HotSpot 8u513, Temurin 17.0.21.1 + Nashorn 15.4 a doplňkově desktopové ICU 72.1 |

Audit vychází z celého stromu, diffu vůči v1, zadání, dokumentace, zdroje upstreamu, nových syntetických vstupů a přímého ověření publikovaných dat. Štítek CZ na vstupu dokládá deklarovanou českou zvukovou stopu. Z těchto metadat nelze určit, zda jde o dabing nebo český originál. [Zadání](../DEVELOPMENT_BRIEF.md) · [Auditovaný commit](https://github.com/Formix23/Formix_badges/commit/5980f1b4bea173e2fb7a7e753f51fc91fe802557) · [Diff vůči v1](https://github.com/Formix23/Formix_badges/compare/5390b67befc576276fccd78bc8d7c01eb1a6eea8...5980f1b4bea173e2fb7a7e753f51fc91fe802557)

## Detekce češtiny, angličtiny a titulků

Stávající sada na JDK 8 v obou režimech a na JDK 17 v režimu dev znovu vyšla **1021 shod z 1025**, včetně **28/28** povinných příkladů. Čtyři zbývající případy jsou výjimky zaznamenané níže. v1 dosáhla 619/1025 v režimu dev, 621/1025 v režimu 1.1.1 a v obou režimech 6/28 v povinné části. Přínos v2 je vidět u řádků s jasnými sekcemi Audio/Subtitles, samostatnými stopami a vlajkami. Například `Audio: EN 5.1, CZ 2.0` už nepřidá CZ 5.1 a `Audio: CZ 5.1 / Subtitles: EN` už neprávem nepřidá CZ TIT. Z tohoto korpusu je 817 případů z jednoho kombinatorického generátoru. [Zadání §5](../DEVELOPMENT_BRIEF.md#5-povinné-regresní-příklady-očekávané-jazykové-štítky) · [Existující případy](../tests/cases) · [Generátor](../tools/gen-cases.mjs)

Vlastní sada měla 52 případů a 142 variant. Očekávání níže jsem zvolil před spuštěním podle zadání a významu syntetických metadat. Výsledky JDK 8 a 17 byly v obou režimech stejné. Beta dosáhla **29/52**, v1 **16/52**. Osm případů splnily obě verze, 21 zlepšila beta, osm se proti v1 zhoršilo a 15 zůstalo chybných v obou. Sada je záměrně zaměřená na hraniční vstupy a její podíly nelze převést na přesnost u reálných streamů. Testy rozlišují falešnou přítomnost stopy, chybějící stopu a chybně přidělený kanál.

### Prioritní nálezy a doporučené opravy

**P1** blokuje akceptaci. **P2** označuje významný problém s pokrytím, chováním nebo přejímkou. **P3** označuje menší problém dokumentace či vydání.

| Nález | Priorita | Důkaz a příčina | Doporučená oprava |
|---|---|---|---|
| A1 · Titulkový kontext může vyrobit zvuk | **P1** | C02 `Subtitles: Czech \| EN 5.1` → `CZ TIT, EN 5.1`. C03 → `EN 5.1` ze vzdálenější položky výslovného titulkového seznamu. `SUB_LABEL_BEHIND` v cestě B se zastaví na `\|` a dosáhne nejvýše 24 znaků. C04 `Subtitles: EN, [CZ].` zobrazí CZ audio místo CZ TIT. C20 `Subtitles: Movie.[EN].srt` nově zobrazí EN, protože cesta pro název souboru postrádá titulkovou stráž. | Sdílet mezi volnými i souborovými cestami rozpoznání titulkové sekce a přípon titulků. Podporovat seznamy s hranatými závorkami a více oddělovači. Pro delší či nejasnou sekci preferovat slabší tvrzení, které nezavádí uživatele. |
| A2 · Počet kanálů se bere z předpony hodnoty | **P1** | C12 `Audio: CZ channels: 6.0 GB / EN 2.0` → `CZ 5.1, EN 2.0`. C13 `Audio: EN channels: 8th; CZ 5.1` → `EN 7.1, CZ 5.1`. Větev `channels: N` v `chanCount` za číslem vylučuje jen další číslici. | Vyžadovat úplný token s platnou koncovou hranicí a použít stejné vyloučení jednotek, přípon a dalších číselných složek i pro tvar `channels: N`. |
| A3 · Negace a forced se vyhodnocují rozdílně podle cesty | **P1** | C10 `Audio: Czech unavailable / English 2.0` přidá CZ, C11 `Audio: CZ 5.1 unavailable; EN 2.0` přidá CZ 5.1. C06 `Subtitles: CZ (only forced)`, C07 `CZTIT forced only` i C08 `{"subtitles":[{"lang":"cs","forced":true}]}` zobrazí CZ TIT. Klíčové větve audio kontrolují předponu negace, zatímco kontrola přípony u titulků T1/T2/T3/T4 pokrývá různé množiny tvarů. | Ošetřit negaci a kvalifikátory na úrovni téže stopy. Z objektové reprezentace uznávat CZ TIT jen při důkazu plné stopy. Přidat testy s forced i plnou stopou vedle sebe, aby oprava neztratila plné titulky. |
| A4 · Priorita zdroje a transportní kontejner | **P1** | C38 `Movie.MPEG_TS.720p` dostane KINO RIP, C39 `Movie.1080p.WEB-DL.CAM.mkv` dostane současně WEB-DL a KINO RIP. v1 u obou vrací správnou množinu. V2-cam-ts připojuje větev za vrchní `\|` mimo kotevní záporný test vyšších zdrojů. Přidaná větev přijímá `_TS.` v MPEG_TS. | Podřídit obě větve stejné prioritě, ošetřit MPEG-TS, MPEG_TS, koncovou příponu i interakci více kandidátů. Přidat konfliktní případy CAM/TS s WEB-DL, Blu-ray a REMUX. |
| A5 · Umělé sousedství polí a slabá evidence názvu | **P1** | C23 spojuje `name: Audio: EN` a `title: 7.1 Release Notes` → další EN 7.1. C22 přidá CZ z `addonName: [CZ]`. C24 odvodí EN z názvu `[EN]` u japonského zvuku s anglickými titulky. C49 `Audio: 中文EN 5.1` vyrobí EN 5.1, protože množina slovních znaků v `LB/RB` pokrývá latinku jen v určeném rozsahu. | Brát osamocený `[CZ]`/`[EN]` jako slabý signál, vyžadovat další souborový kontext a zlepšit hranice pro Unicode s ověřením obou regex implementací. Složenému kandidátovi chybí původ polí, takže úplné odstranění mezikandidátových kolizí vyžaduje strukturovaná metadata nebo změnu upstream matcheru. |
| A6 · Přehrávač, lokalizace a aktivní stopa | **P2** | C35 přidá CZ 5.1 z filename, ač dekodér dává 2.0 a `cs チェコ語`. `PLAYBACK_CZ` vyžaduje jméno z uzavřeného slovníku. C33 při aktivní CZ 5.1 navíc zobrazí EN 7.1 z filename, protože Nuvio přeskočí jen pokrytou skupinu CZ. C34 má stejný souborový fallback a počítá s ním podle dnešního kontraktu. | Přednostně zachovat důkaz z dekodéru u dalších locale a tvarů BCP 47. Pro hodnoty z ostatních stop rozhodnout, zda jsou v přehrávači žádoucí. S dnešními dvěma oddělenými skupinami je chování C33 vestavěným důsledkem fallbacku a potřebuje produktovou volbu nebo změnu upstreamu. |
| A7 · Chybějící jazyk v doložené sekci | **P2** | C14 `Audio: Czech — AC-3 — 6 channels` vrací CZ; v1 vrací CZ 5.1. C18 ztratí češtinu za běžnými nativními názvy jazyků. C29 ztratí CZ i EN, když jsou kanály zapsané před jazykem. C19 nepozná `.AAC.English.mkv` jako obecný EN, což je slabší konvence filename. | Doplnit kontrolované oddělovače a inkluzivnější konečný slovník titulkových jazyků. U pořadí číslo → jazyk zkusit zachovat alespoň obecný jazyk v jasně členěné audio sekci. C19 podmínit další evidencí, například kodekem v souborovém formátu. |

Zdroje pravidel k nálezům A1–A3 a A5–A7 jsou lokalizované v [sekcích, negaci a kanálech](../src/language-rules.mjs#L124), [výrazech zvuku](../src/language-rules.mjs#L255) a [výrazech titulků](../src/language-rules.mjs#L296). Větev KINO RIP přidává [V2-cam-ts](../src/filters.mjs#L22).

### Čtyři evidované výjimky

| Případ | Ideál → pozorování v obou verzích pipeline | Možné řešení |
|---|---|---|
| E088 `Johnny English 2.0` | ∅ → EN 2.0 | Zúžit volné spojení plného názvu jazyka s číslem na explicitní audio či strojový souborový kontext. Stejný text může být název i údaj o zvuku, proto samotný řetězec neposkytuje univerzální rozlišení. |
| E102 dlouhý seznam `English, Deutsch, Français, Español, Italiano, Polski, Magyar, Čeština` | CZ TIT → ∅ | Doplnit konkrétní nativní názvy nebo bezpečně přeskakovat ohraničené položky v jednoznačné titulkové sekci. Tato falešná absence je opravitelná. |
| S012 `description: Audio: CZ` a `filename: Movie.2020.CZ.5.1.mkv` | CZ 5.1 → CZ i CZ 5.1 | Deduplikace podle skupiny nebo potlačení obecného štítku až po vyhodnocení všech kandidátů v Nuvio. Plošné omezení obecného CZ by připravilo uživatele o platné případy bez kanálů. |
| S013 `name: Formix CZ`, `parsed.audio: DD+` a `parsed.channels: 5.1` | ∅ → CZ 5.1 | Omezit volné spojení jazyka s kodekem/číslem mimo doloženou stopu. Úplná ochrana vyžaduje zachování hranic polí nebo informace o stopě, protože spojený text je totožný s přípustným údajem. |

S012 je vizuální redundance. S013 a E088 uživateli tvrdí neprokázaný zvuk. Tyto výsledky jsou vidět jako neshody, avšak příznak `known-limitation` jim vypíná vliv na výstupní kód harnessu. [Ruční jazykové testy](../tests/cases/02-edge-language.json#L91) · [Streamové testy](../tests/cases/03-streams.json#L37) · [Vyhodnocení výjimek](../tests/harness/nuvio-harness.js#L398)

## Video a regrese proti v1

Původní sada reprodukuje 21 očekávaných rozdílů na 3021 porovnáních. Ve vlastních 142 variantách je devět rozdílů. Tři varianty C40 jsou schválená změna BRRip → Blu-ray Disc, u které jsem očekávání odvodil z briefu a `VIDEO_CHANGES`. Šest variant C38 a C39 je nová regrese priority a TS. Harness správně zachytil všech devět a u C40 technicky ohlásil `PARITY FAIL`, protože auditem vytvořená sada nepřidala `videoChange`. C36 a C37 potvrdily, že samostatné `TS` a samotná koncová `.TS` bez dalšího kandidáta výstrahu nevytvoří. C41 potvrdil souběh Dolby Vision, HDR a WEB-DL. Ukotvení víceřádkové větve V3 nemění její výsledek pro kandidáty bez LF. Skutečné vstupy z návratu na starý formát Hellspy/Přehrajto v tomto auditu k dispozici nebyly. [Video pravidla](../src/filters.mjs) · [Test parity](../tests/harness/nuvio-harness.js#L285)

## Kompatibilita se skutečným NuvioTV

GitHub API potvrdilo stabilní vydání 1.1.1 a předvydání 1.2.0-beta.5. `StreamBadgeRules.kt` má v dev a beta.5 stejný blob `512f3fe8a7146b3372573c92e8852b2767abbc5e`. Proti 1.1.1 se liší konstantou 1024 a kandidátem `behaviorHints.bingeGroup`. Harness odpovídá normálnímu pořadí a skládání kandidátů, `Pattern.compile` bez příznaků, `Matcher.find`, literálovému předfiltru i deduplikaci podle obrázku. Seznam používá pooled variantu a slučuje její výstup s existujícími štítky streamu. Přehrávač vezme zvolený zvuk, vytvoří text z dekodéru, přidá kód i místní jméno jazyka a samostatně vyhodnotí filename a název pro dosud nepokryté skupiny. Upstream podporuje až tři uložené importy, jeden aktivní a jednu volbu zdroje pro přehrávač. [Vydání NuvioTV](https://github.com/NuvioMedia/NuvioTV/releases) · [Import a matcher](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt) · [PR #4762](https://github.com/NuvioMedia/NuvioTV/pull/4762) · [Seznam streamů](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgePresentation.kt) · [Přehrávač](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/ui/screens/player/PlayerBadges.kt#L19) · [Text dekodéru](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/ui/screens/player/PlaybackMatchText.kt) · [Lokalizace jazyka](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/ui/util/LanguageUtils.kt#L248)

### Věrnost harnessu

- **P2 · Normalizace a Unicode.** `raw-candidate-list` vede do `matchedBadges`, kde se stále normalizuje `\s+`. Testy s touto variantou tedy neověřují předání doslova surového textu. Dále se `ktTrim` v Nashornu liší od Kotlin `trim`. V ověřovací sondě dává `U+001C + 4K + U+001C` v harnessu 4K a při ekvivalentu Kotlin trim ∅. Po obalení pomocí U+FEFF se výsledek obrátí. Přímý dotaz ve Windows ICU 72.1 potvrdil, že `\s` zahrnuje NBSP a U+2028. JVM vzor bez Unicode příznaku se chová odlišně. Tvrzení o ASCII normalizaci z `RESEARCH.md` proto platí pro testovací JVM a bez přejímky je nelze zobecnit na běh aplikace. [Harness](../tests/harness/nuvio-harness.js#L43) · [Varianty vstupů](../tests/harness/nuvio-harness.js#L255) · [Upstream normalizace](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt#L405)
- **P2 · Rozsah emulace.** Pooled větev ověřuje množinu názvů, ale používá stejnou simulaci jako běžná větev a nemodeluje sdílený pool, vlákna ani sloučení s již přítomnými štítky. Parsování přijímá konverze JS a předpokládá jeden aktivní import, zatímco upstream deserializuje typovaný payload, který v Nuvio projde ještě správou importů. Tvar publikovaného balíčku odpovídá upstream datovým třídám. Testy přehrávače dodávají místní jméno jako fixture a vynechávají zjišťování vybrané stopy. Doporučuji integrační fixture vázanou na připnutý upstream a test skutečného importu. [Harness parser](../tests/harness/nuvio-harness.js#L47) · [Upstream parser](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt#L142)
- **P3 · Reprodukční návody.** `--cases <soubor>` z `AUDIT.md` a `TESTING.md` selže na `Files.list`, protože volba podporuje adresář. Doplnit skutečnou podporu souboru nebo upravit návody. U video parity se za povolený bere jakýkoli rozdíl případu s `videoChange`. Povolenou změnu je vhodné vázat na konkrétní dvojici očekávaných množin, případně na deklarované filtry. [Spuštění harnessu](../tests/harness/nuvio-harness.js#L335) · [Video parita](../tests/harness/nuvio-harness.js#L285)

Přímá sonda `uregex_open` + `uregex_find` ve Windows ICU 72.1 zkompilovala 23/23 vzorů. U 28 povinných a 45 vlastních případů se samostatným textem se výsledky shodly s první textovou variantou na JVM. Šlo o jeden kandidát po normalizaci, bez aplikace, importního UI a přehrávače. Android/ICU na konkrétní verzi TV, televizní vykreslení a cache, mobilní Nuvio a skutečná uživatelská metadata zůstávají neověřené.

## GitHub Actions

Přečetl jsem autentizované textové logy **všech 12 jobů** na čtyřech požadovaných bězích. Ve všech 12 log obsahuje 23 zkompilovaných filtrů, 1021 shod z 1025, čtyři evidované výjimky a nula dalších selhání správnosti. Čtyři červené joby v prvních třech bězích mají explicitně jedinou chybu brány, maximum nad 500 ms pro 4000× řetězec `audio `. JDK 17 pro 1.1.1 běží bez výkonové brány. Běh #3 označuje i úspěšný řádek `FAIL 0` jako error anotaci kvůli příliš širokému `grep`. Od běhu #4 se tato chybná anotace neobjevuje.

| Běh a commit | JDK 11 dev | JDK 17 dev | JDK 17 / 1.1.1 |
|---|---|---|---|
| [#1](https://github.com/Formix23/Formix_badges/actions/runs/47560804605) · `a14e378` | [FAIL · 586,216 ms](https://github.com/Formix23/Formix_badges/actions/runs/47560804605/job/145801382603) | [PASS · 463,105 ms](https://github.com/Formix23/Formix_badges/actions/runs/47560804605/job/145801382738) | [PASS](https://github.com/Formix23/Formix_badges/actions/runs/47560804605/job/145801382763) |
| [#2](https://github.com/Formix23/Formix_badges/actions/runs/47561199260) · `ac82e0c` | [FAIL · 546,069 ms](https://github.com/Formix23/Formix_badges/actions/runs/47561199260/job/145802637295) | [FAIL · 597,457 ms](https://github.com/Formix23/Formix_badges/actions/runs/47561199260/job/145802637488) | [PASS](https://github.com/Formix23/Formix_badges/actions/runs/47561199260/job/145802637546) |
| [#3](https://github.com/Formix23/Formix_badges/actions/runs/47563326818) · `9530886` | [FAIL · 546,562 ms](https://github.com/Formix23/Formix_badges/actions/runs/47563326818/job/145809359124) | [PASS · 332,519 ms](https://github.com/Formix23/Formix_badges/actions/runs/47563326818/job/145809358811) | [PASS](https://github.com/Formix23/Formix_badges/actions/runs/47563326818/job/145809359191) |
| [#4](https://github.com/Formix23/Formix_badges/actions/runs/47567231635) · `c006c5d` | [PASS · 534,944 ms](https://github.com/Formix23/Formix_badges/actions/runs/47567231635/job/145821646521) | [PASS · 563,223 ms](https://github.com/Formix23/Formix_badges/actions/runs/47567231635/job/145821646794) | [PASS](https://github.com/Formix23/Formix_badges/actions/runs/47567231635/job/145821646759) |

U všech čtyř běhů jsou k dispozici i artefakty reportů dle úspěšných kroků uploadu. Pro tento výsledek byly primárním důkazem úplné logy jobů. Čísla jsou maxima pro stejný nepříznivý vstup, ne délka jobu. #4 skončil úspěchem ve všech úlohách a oproti auditovanému commitu mění diff pouze `STATUS.md`, `docs/AUDIT.md` a `docs/REPORT.md`. První běh používal starší reference obrázků, takže jeho testy nedokládají aktuální CDN adresy. Běhy jsem nespouštěl znovu. [Workflow](../.github/workflows/tests.yml) · [Diff po posledním CI](https://github.com/Formix23/Formix_badges/compare/c006c5d...5980f1b)

## Výkon a backtracking

Vlastní škálovací sonda použila stejných 23 filtrů a pooled emulaci, zahřála JVM a měřila více velikostí. Tabulka uvádí medián pěti měření v2 a medián tří měření v1 na Oracle 8u513. Nejde o měření na Android TV.

| Délka řetězce `audio ` | v2 (ms) | v1 (ms) |
|---:|---:|---:|
| 3 000 | 28,01 | 115,51 |
| 6 000 | 56,61 | 455,17 |
| 12 000 | 105,47 | 1 781,41 |
| 24 000 | 206,75 | — |

Zdvojnásobení velikosti v tomto testu zhruba čtyřnásobí čas v1 a zdvojnásobí čas v2. To odpovídá odstranění opakovaného průchodu kvadratické větve rozlišení pomocí `\A`. Podobný přibližně lineární růst v2 vykázal opakovaný seznam titulků (5 125 až 41 000 znaků, 13,63 až 110,33 ms) a vstup `WEB__________ ` (3 500 až 28 000 znaků, 6,89 až 53,79 ms). Tyto sondy nevylučují drahé kombinace větví. GitHub logy dál ukazují, že na negativních kandidátech dominují generické jazykové filtry, které před vlastní shodou vyhledávají varianty s kanály po celém kandidátovi. [Video ukotvení](../src/filters.mjs#L29) · [Generický audio filtr](../src/language-rules.mjs#L289)

V běhu #4 stojí typický stream v průměru 2,608 vs 1,857 ms na JDK 11 a 2,638 vs 1,741 ms na JDK 17, tedy 1,40× a 1,52× v1. Dlouhý popis stojí 81,948 vs 51,526 ms a 88,097 vs 41,893 ms. Tento případ nemá bránu. Když upstream postupně vyhodnotí víc streamů a jejich spojené kandidáty, tyto časy se sčítají.

**P2 · Změna brány.** Poměr ≤ 0,25× v1 je dobře odůvodněná pojistka proti návratu kvadratické v1. Čtyřnásobné zvýšení absolutního maxima CI na 2000 ms umožnilo projít i dvěma měřením, která by dál nevyhověla 500 ms. Sdílený běh #3–#4 ukazuje rozdíly mezi stroji, ale ze staré pomalé v1 ani z CI nelze odvodit tolerovanou prodlevu TV. Změnu schvaluji pouze pro hluk sdíleného CI, samostatná akceptace výkonu vyžaduje měření typického i delšího seznamu na cílovém zařízení, s p95 a maximem. Runner navíc benchmark v1 spouští dvakrát, nejprve pro bránu a znovu pro report, takže zobrazená baseline není totožný vzorek a vyhodnocení se zbytečně prodlužuje. Doporučuji uložit první měření do reportu, rozdělit rychlou správnost a řízenou delší výkonovou sadu a používat několik délek. [Změna limitu](https://github.com/Formix23/Formix_badges/commit/c006c5d) · [Benchmark a brány](../tests/harness/nuvio-harness.js#L383)

## Grafika a čitelnost všech 23 štítků

Prohlédl jsem tmavý a světlý kontaktní arch i všechny řádky 16/20/32/40 px. Tmavá kapsle, dvojitý rám, místní odlesk a stříbrná typografie odpovídají popisu v zadání. PNG mají 120 px na výšku, šířku 279–536 px, poměr 2,325–4,467, typ RGBA a zcela průhledné rohy. Celkem **820 320 B** (801,1 KiB) oproti **19 912 556 B** u v1, pokles o 95,9 %. Je to v preferovaném pásmu při binárním čtení 0,8 MiB a o 20 320 B nad 0,8 MB v desítkové soustavě. Brief stanoví orientační cíl.

| Prohlédnuté štítky | Výsledek při zmenšení |
|---|---|
| CZ, CZ 2.0, CZ 5.1, CZ 7.1, EN, EN 2.0, EN 5.1, EN 7.1 | Vlajky a text se rozlišují. Při 16 px jsou desetinná tečka a vlny reproduktoru nejslabší. Rozdíl 5.1/7.1 je na vizuální přejímce z běžné vzdálenosti důležitý. |
| CZ TIT | Písmena a růžová bublina ho odlišují od CZ i bez vlajky. Dva vnitřní řádky bubliny jsou při 16 px jemné. |
| 4K Ultra HD, 1080p Full HD, 720p HD, 480p SD | Zlaté 4K je snadno rozeznatelné. Zbývající tři mají čitelné hlavní číslo a jednotnou ikonu monitoru. Delší názvy zůstávají v konfiguraci a přístupném popisu obrázku. |
| Dolby Vision, HDR, SDR | HDR a SDR se při malé velikosti odlišují textem i barevností. DOLBY VISION má nejmenší písmo v sadě a při 16 px je nejslabším textovým štítkem. |
| REMUX, Blu-ray Disc, WEB-DL, WEBRip, HDTV, DVD RIP, KINO RIP | Názvy se při 20/32/40 px dobře rozlišují. Při 16 px ztrácejí detaily ikony disku a globu, text zůstává hlavním rozlišovačem. KINO RIP má červený akcent a trojúhelník. |

**P2 · Přejímka grafiky.** Technické parametry exportu a vizuální soulad s písemným briefem vyhovují. Test skutečné čitelnosti na cílové TV má zkontrolovat především DOLBY VISION, CZ/EN 5.1 vs 7.1 a viditelnost štítků na konci delší řady. Nuvio používá obraz v 16 dp uvnitř čipu 20 dp, šířku 34–92 dp a `ContentScale.Fit`. Řádka 20 px v exportovaném náhledu zvětšuje celý PNG na výšku čipu, zatímco v Nuvio je uvnitř tohoto čipu obraz nižší. Náhledy mají různá skutečná měřítka a nenahrazují řízení layoutu, ořez dlouhé řady ani zkoušku z gauče. Původní návrhový obrázek z dřívějšího chatu jsem neměl k dispozici. [Tmavý arch](../design/preview/contact-sheet-dark.png) · [Světlý arch](../design/preview/contact-sheet-light.png) · [Malý tmavý náhled](../design/preview/small-scale-dark.png) · [Malý světlý náhled](../design/preview/small-scale-light.png) · [Rozměry a SHA](../design/preview/manifest.json) · [Vykreslení v Nuvio](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/ui/components/StreamBadgeChips.kt#L218)

## Reprodukovatelnost, licence a závislosti

Čistý export z archivovaného commitu, Windows x64, Node 26.14.0, npm 11.21.3 a `npm ci` z lockfile, reprodukoval **53/53 souborů po bajtech**. Jde o 23 PNG, 23 SVG, čtyři náhledy, manifest, beta JSON a soubor s generovanými testy. K běhu stačí jeden vývojový npm balík `@resvg/resvg-js@2.6.2` a jeho zamčený nativní balík pro danou platformu. Upstream verze má MPL-2.0. Na Windows audit npm hlásil 0 nálezů ve svém registru. CI použilo Node 20 a regeneraci JSON a testů, export grafiky se v CI nespouští. Shodu renderu napříč OS jsem takto neověřil. [Build](../tools/build.mjs) · [Renderer](../tools/render-badges.mjs) · [Lockfile](../package-lock.json) · [resvg-js](https://github.com/thx/resvg-js)

Všechny tři TTF i `OFL.txt` mají stejný obsah jako připnutý zdroj Google Fonts. Beta odkazuje pouze do vlastního `Badges/v2/`. Dokumentace zachovává kredit původní grafiky Elite a její soubory zůstávají ve v1. GitHub API vrací pro Elite `license: null` a pro licenční endpointy Elite i FORMIX HTTP 404. **P3 · Před pozdější redistribucí** potvrdit oprávnění k původním Elite assetům a zveřejnit zvolenou licenci pro vlastní kód a grafiku, pokud má být další užití dovoleno. `SEE LICENSE IN LICENSES.md` odkazuje na evidenci původu, která vlastní licenci projektu neuděluje. Nashorn (GPLv2 s Classpath Exception) a ASM (BSD-3-Clause v POM) slouží jen testům a v repozitáři nejsou jejich binárky. Pro důslednější reprodukci CI lze připnout kontrolní součty JAR a commit SHA GitHub Actions. [Evidence licencí](../LICENSES.md) · [Barlow Semi Condensed](https://github.com/google/fonts/tree/a04e6ec99c9a/ofl/barlowsemicondensed) · [Elite-Badges](https://github.com/leonevz/Elite-Badges) · [Nashorn](https://github.com/openjdk/nashorn) · [ASM POM](https://repo.maven.apache.org/maven2/org/ow2/asm/asm/7.3.1/asm-7.3.1.pom)

## URL, zachování stabilní verze a zákaz EN TIT

- **Stabilní.** Vzdálený `main` ukazoval přímo na `5390b67befc576276fccd78bc8d7c01eb1a6eea8`. Publikovaný JSON na main i na tomto SHA má **20 472 B** a SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d`, stejný jako baseline. Git blob `626f8e8ccc014ac4067e17f5442c884230259391` je i v auditované větvi. Holý Windows checkout měl u `badges.json` CRLF kvůli `core.autocrlf` a změně atributů mezi revizemi. Posouzení bajtové stability proto vychází z CDN, Git blobu a baseline, nikoli z otisku tohoto lokálního souboru. Diff v1 → beta má prázdný výsledek pro `badges.json`, `Badges/elite/` a `Badges/custom/`. [Produkční JSON](https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json) · [Stabilní JSON na SHA](https://raw.githubusercontent.com/Formix23/Formix_badges/5390b67befc576276fccd78bc8d7c01eb1a6eea8/badges.json)
- **Beta.** JSON na větvi, doporučeném SHA `ac82e0c` a auditovaném SHA má shodný SHA-256 `f46ce4d06e563d6dbe1395a4680284dcf5d13dbdc1fcb86eb0a44d9221ecf465`. Všech pět URL konfigurací odpovědělo HTTP 200 `text/plain; charset=utf-8` s validním JSON. Všech **46 URL obrázků** (23 v2 a 23 v1) odpovědělo HTTP 200 `image/png` a obsah měl stejný SHA-256 jako příslušný soubor v pracovním stromu. Auditem ověřené beta assety míří na neměnný `a14e37899655048472fe02bb426fdf6d7c284c42`. Všech 24 unikátních úplných HTTP(S) adres uvedených v původní Markdown dokumentaci včetně čtyř běhů CI odpovědělo 200. Stejně odpovědělo 13 adres npm tarballů z lockfile a šest přesných Maven adres testovacích JAR z workflow. [Větvová beta URL](https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json) · [Neměnná beta URL](https://raw.githubusercontent.com/Formix23/Formix_badges/ac82e0c174fe457293ab6496378f20e1c69ddf32/badges-beta.json)
- **Bez EN TIT.** Obě konfigurace mají 23 aktivních filtrů, šest skupin, unikátní ID a právě jeden titulkový filtr `CZ TIT`. Beta nemá žádný obrázek ani ID anglického titulkového štítku. Anglické titulkové tokeny ve vzorech plní kontextovou úlohu, jejíž nedostatky popisuje A1.
- **P3 · Rollback.** Odkaz na starý JSON je neměnný, ale jeho `imageURL` míří do větve `main`. Okamžitá dostupnost všech původních obrázků je nyní ověřená. Pro trvalou zálohu je vhodné v pozdějším kroku připnout i odkazy na v1 assety. [Postup rollbacku](RELEASE.md)

## Pořadí oprav a akceptace

1. Opravit A1–A5 a zařadit jednoznačné nové reprodukce do rychlé regresní sady. Předem stanovit politiku na nejednoznačných souborových a spojených kandidátech.
2. Vyjasnit chování pro aktivní stopu v přehrávači, pokrytí jazykových názvů a přesnost harnessu podle A6–A7. Publikované tvrzení o přesnosti přizpůsobit důkazům z testů.
3. Po opravách znovu ověřit vlastní i původní regresní sadu a import, video priority, správnost štítků, čitelnost a latenci na cílové verzi NuvioTV. Akceptaci stabilního vydání podmínit touto přejímkou a souhlasem vlastníka projektu. V tomto auditu vzniká jen tento report v pracovní větvi.

## Reprodukce vlastních případů

Každý řádek přílohy lze uložit jako objekt do JSON pole v samostatném adresáři. Pro běžný řádek použijte klíče `id`, `scope`, `text` a `expect`. C36–C41 mají `scope: "video"`, ostatní `"lang"`. U vyznačených objektových případů použijte místo `text` klíč `stream` nebo `player`. Symbol ↵ označuje LF. Prázdná očekávaná množina je `[]`. Baseline v tabulce odpovídá první variantě, kterou zapisuje harness do reportu. Očekávání setřiďuje harness.

```powershell
jjs -J-Dfile.encoding=UTF-8 tests/harness/nuvio-harness.js -- --config badges-beta.json --baseline baseline/badges-5390b67.json --no-perf --cases cesta/k/adresari --out audit-dev.json
```

Pro stabilní pipeline doplňte `--nuvio 1.1.1`. Na JDK 17 lze skript zavolat přes `org.openjdk.nashorn.tools.Shell` podle [návodu k Nashornu](TESTING.md#jdk-15-bez-jjs). Běh vlastních případů končí kódem 1. Řádek C40 představuje záměrný rozdíl V1-brrip, jak je popsáno v sekci o videu.

### Vstupy a výsledky (všechny případy)

| ID | Vstup | Očekáváno | v2 beta | v1 |
|---|---|---|---|---|
| C01 | `Subtitles: EN, CZ 5.1` | CZ TIT | CZ TIT | CZ 5.1, CZ TIT |
| C02 | `Subtitles: Czech \| EN 5.1` | CZ TIT | **CZ TIT, EN 5.1** | CZ TIT, EN 5.1 |
| C03 | `Subtitles: English, French, German, Spanish, EN 5.1` | ∅ | **EN 5.1** | EN 5.1 |
| C04 | `Subtitles: EN, [CZ].` | CZ TIT | **CZ** | CZ TIT |
| C05 | `No subtitles: EN, CZ` | ∅ | ∅ | CZ TIT |
| C06 | `Subtitles: CZ (only forced)` | ∅ | **CZ TIT** | CZ TIT |
| C07 | `CZTIT forced only` | ∅ | **CZ TIT** | ∅ |
| C08 | `{"subtitles":[{"lang":"cs","forced":true}]}` | ∅ | **CZ TIT** | CZ TIT |
| C09 | `No Czech audio` | ∅ | ∅ | CZ |
| C10 | `Audio: Czech unavailable / English 2.0` | EN 2.0 | **CZ, EN 2.0** | EN 2.0 |
| C11 | `Audio: CZ 5.1 unavailable; EN 2.0` | EN 2.0 | **CZ 5.1, EN 2.0** | CZ 5.1, EN 2.0 |
| C12 | `Audio: CZ channels: 6.0 GB / EN 2.0` | CZ, EN 2.0 | **CZ 5.1, EN 2.0** | CZ 5.1, EN 2.0 |
| C13 | `Audio: EN channels: 8th; CZ 5.1` | CZ 5.1, EN | **CZ 5.1, EN 7.1** | CZ 5.1 |
| C14 | `Audio: Czech — AC-3 — 6 channels` | CZ 5.1 | **CZ** | CZ 5.1 |
| C15 | `Audio: čeština 5.1 / English 2.0` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 | EN 2.0 |
| C16 | `Audio: [CZ AAC 2ch], [en-GB E-AC-3 6 channels]` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 | CZ 2.0, EN 2.0, EN 5.1 |
| C17 | `Audio: Main (Japanese) / Commentary (English 2.0)` | EN 2.0 | EN 2.0 | EN 2.0 |
| C18 | `Subtitles: English; Français; Español; Magyar; Czech` | CZ TIT | **∅** | ∅ |
| C19 | `Movie.1080p.WEB-DL.AAC.English.mkv` | EN | **∅** | ∅ |
| C20 | `Subtitles: Movie.[EN].srt` | ∅ | **EN** | ∅ |
| C21 | `Audio: EN (5.1), CZ (2.0); Subtitles: Czech (SDH)` | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ 5.1, CZ TIT, EN 5.1 |
| C22 | stream `{"title":"Urban Legend","description":"Audio: EN 5.1","addonName":"[CZ]"}` | EN 5.1 | **CZ, EN 5.1** | CZ 5.1, EN 5.1 |
| C23 | stream `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | **CZ TIT, EN, EN 7.1** | CZ TIT, EN, EN 7.1 |
| C24 | stream `{"name":"[EN]","title":"Japanese audio","description":"🇬🇧 subtitles"}` | ∅ | **EN** | EN |
| C25 | `Audio: CZ \| Video: H264 \| Subtitles: EN` | CZ | CZ | CZ, CZ TIT, EN |
| C26 | `Video: Audio 2.0 / Czech subtitles` | CZ TIT | CZ TIT | CZ TIT |
| C27 | `Audio: ✕ EN / CZ 5.1` | CZ 5.1 | CZ 5.1 | CZ 5.1 |
| C28 | `Audio: CZ + 5.1 GiB / ENG 2.0` | CZ, EN 2.0 | CZ, EN 2.0 | CZ 5.1, EN 2.0 |
| C29 | `Audio: 7.1 English / 2.0 Czech` | CZ, EN | **∅** | CZ 2.0, EN 2.0, EN 7.1 |
| C30 | `Audio: FR 5.1 / CZ stereo / en-US 7.1.4` | CZ 2.0, EN | CZ 2.0, EN | CZ 2.0, EN 7.1 |
| C31 | `Audio: de-DE 5.1, en-US 2.0 \| Subs: en-GB, cs-CZ` | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 | CZ TIT, EN 2.0, EN 5.1 |
| C32 | `Audio: none; Subtitles: Czech (Vynucené)` | ∅ | ∅ | CZ, CZ TIT |
| C33 | player `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename":"Film.EN.7.1.mkv","streamName":"Subtitles: CZ"}` | CZ 5.1, CZ TIT | **CZ 5.1, CZ TIT, EN 7.1** | CZ TIT, EN 7.1 |
| C34 | player `{"info":{"audioCodec":"E-AC-3","audioChannels":2},"languages":["cs","Čeština"],"streamFilename":"Film.CZ.5.1.EN.7.1.mkv"}` | CZ 2.0, EN 7.1 | CZ 2.0, EN 7.1 | CZ 5.1, EN 5.1, EN 7.1 |
| C35 | player `{"info":{"audioCodec":"AAC","audioChannels":2},"languages":["cs","チェコ語"],"streamFilename":"Film.CZ.5.1.mkv"}` | CZ 2.0 | **CZ 5.1** | CZ 5.1 |
| C36 | `TS` | ∅ | ∅ | ∅ |
| C37 | `Show.S01E02.TS` | ∅ | ∅ | ∅ |
| C38 | `Movie.MPEG_TS.720p` | 720p HD | **720p HD, KINO RIP** | 720p HD |
| C39 | `Movie.1080p.WEB-DL.CAM.mkv` | 1080p Full HD, WEB-DL | **1080p Full HD, KINO RIP, WEB-DL** | 1080p Full HD, WEB-DL |
| C40 | `Movie.1080p.BRRip.WEBRip.mkv` | 1080p Full HD, Blu-ray Disc | 1080p Full HD, Blu-ray Disc | 1080p Full HD, WEBRip |
| C41 | `Movie.1080p.HDR10+.HLG.DV.WEB-DL` | 1080p Full HD, Dolby Vision, HDR, WEB-DL | 1080p Full HD, Dolby Vision, HDR, WEB-DL | 1080p Full HD, Dolby Vision, HDR, WEB-DL |
| C42 | `Subtitles: EN \| DE \| CZ; Audio: 🇬🇧 5.1 / 🇨🇿 2.0` | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 |
| C43 | `🎧 🇬🇧 5.1 \| 🇨🇿 2.0 💬 🇬🇧` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 | CZ 2.0, CZ 5.1, EN 2.0, EN 5.1 |
| C44 | `CZ audio: none` | ∅ | ∅ | CZ |
| C45 | `Subtitles: forced only Czech` | ∅ | ∅ | CZ TIT |
| C46 | stream `{"description":"Audio: CZ 5.1\nEnglish subtitles","behaviorHints":{"filename":"Movie.1080p.mkv"}}` | CZ 5.1 | CZ 5.1 | CZ 5.1, CZ TIT, EN 5.1 |
| C47 | `Audio: EN 2.0 / CZ titulky unavailable` | EN 2.0 | EN 2.0 | CZ TIT, EN 2.0 |
| C48 | `Audio: CZ (mono) / EN (stereo); Subtitles: none` | CZ, EN 2.0 | CZ, EN 2.0 | CZ TIT, EN 2.0 |
| C49 | `Audio: 中文EN 5.1` | ∅ | **EN 5.1** | ∅ |
| C50 | `Audio: DE 5.1; Subs: EN-GB, CS-CZ` | CZ TIT | CZ TIT | CZ TIT |
| C51 | `Audio: EN stereo / CZ 6 kanálů` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 | EN 2.0 |
| C52 | `Subtitles: CZ 5.1 \| Audio: EN 7.1` | CZ TIT, EN 7.1 | CZ TIT, EN 7.1 | CZ 5.1, CZ TIT, EN 5.1, EN 7.1 |
