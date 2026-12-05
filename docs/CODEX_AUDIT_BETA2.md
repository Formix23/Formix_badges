# Opakovaný nezávislý audit FORMIX Badges 2.0.0-beta.2

**Verdikt: FAIL pro předání k praktické uživatelské přejímce v Nuvio.** Beta.2 napravila většinu reprodukcí z beta.1, ale ve zřetelně označeném titulkovém poli stále dovede zobrazit falešný český nebo anglický zvuk. U jiného jednoznačného vstupu přečte hodnocení `6 / 10` jako konfiguraci 5.1 a ze samostatného pole mimo prázdný titulkový seznam vytvoří CZ TIT. Tyto chyby vznikají už v jednotlivých kandidátech a jsou opravitelné. Redundance S012, ztráta hranic v C23 a pravdivé další stopy v přehrávači verdikt samy neurčují.

| Rozsah | Ověřená revize |
|---|---|
| Kandidát beta.2 | `e72151843b523a43cbe3080033051001f35212cc` |
| Dokumentace | `e4f214ea11a1f1d56a28db0b5677d5c23de1966f` |
| Předchozí audit a referenční beta.1 | `6a72d6042203cb2159eec2e43aab07de662f02bc` |
| Stabilní produkce | `5390b67befc576276fccd78bc8d7c01eb1a6eea8` |
| Datum | 5. 12. 2026, Europe/Prague |

Prošel jsem změny od předchozího auditu. Mezi kandidátem a dokumentačním commitem jsou pouze změny dokumentace. Tento verdikt se týká předání kandidáta k praktické přejímce. Import, skutečné stopy, odezva a čitelnost na cílovém Android TV zůstávají neověřené. [Předchozí audit](CODEX_AUDIT_BETA1.md) · [Podklady vývojáře](BETA2_REPORT.md) · [Zadání přejímky](AUDIT.md) · [Diff oprav](https://github.com/Formix23/Formix_badges/compare/6a72d60...e721518) · [Dokumentační diff](https://github.com/Formix23/Formix_badges/compare/e721518...e4f214e)

## Původních 52 případů a nových 74 vývojářských testů

Porovnal jsem ID, všechna vstupní pole, rozsah i očekávané množiny C01–C52 s daty původního auditu. Obsah se shoduje po všech 52 případech. Na Oracle JRE 8u513 jsem zopakoval celých 1151 případů v obou režimech Nuvio. Obě konfigurace pravidel měly 23 zkompilovaných filtrů. Reprodukoval jsem také soubory generovaných případů `06-codex-audit.json` a `90-generated.json` po bajtech.

| Sada | Pipeline dev / 1.2.0-beta.5 | Pipeline 1.1.1 |
|---|---:|---:|
| Povinné příklady briefu | 28/28 | 28/28 |
| C01–C52 z beta.1 | 50/52 (C23, C33) | 50/52 (C23, C33) |
| Nové N testy vývojáře | 74/74 | 74/74 |
| Všechny případy kandidáta | 1148/1151, navíc S012 | 1148/1151, navíc S012 |
| Video parita ve stávající sadě | 4523 variant, 36 schválených rozdílů | 4523 variant, 36 schválených rozdílů |

Proti první betě se v původních nezávislých případech napravilo 21 neshod. C33 je nyní v souladu s produktovým rozhodnutím při skutečně existující další zvukové stopě. Ve stávajícím JSON jsem jeho původní očekávání ponechal jako referenci srovnání. Baseline v1 vyšla 659/1151 v dev a 661/1151 na 1.1.1. Počty shod se týkají syntetických vstupů a neposkytují odhad přesnosti pro skutečné doplňky. [C01–C52](../tests/cases/06-codex-audit.json) · [74 nových případů](../tests/cases/07-beta2-edge.json) · [Harness](../tests/harness/nuvio-harness.js)

## Stav původních nálezů

| Nález | Co beta.2 prokazatelně opravila | Co zbývá |
|---|---|---|
| **A1 – titulky vydávané za zvuk** | C02–C04 a C20. Známý seznam za `Subtitles` i přípony `.srt/.ass` fungují v původních reprodukcích. | **Otevřeno, P1.** Návěští SRT a PGS se uznají pro titulky, ale nevyloučí zvuk. Zvuková fráze v titulkové poznámce a záchyt řetězce tvarem pro přehrávač obtékají stejnou ochranu. |
| **A2 – kanály z předpony hodnoty** | C12 a C13, včetně původních `6.0 GB` a `8th`. | **Otevřeno, P1.** Číslo před odděleným hodnocením či dalšími písmeny stále může vytvořit 5.1. |
| **A3 – negace, forced a nepřítomné stopy** | C06–C08, C10–C11 a potvrzení forced/plná stopa vedle sebe; standardní zápisy, včetně forced boolean v témže objektu, se zlepšily. | **Otevřeno, P1.** Negace `5.1ch unavailable` se obejde shodou kratšího prefixu. Hledání JSON titulků přesáhne konec titulkového pole a uzná jazyk jiného objektu. |
| **A4 – KINO RIP a priorita zdroje** | C38, C39, N060–N070. V jediném kandidátovi je nová větev CAM/TS uvnitř společného záporného testu. | **Opraveno v rámci kandidáta.** Oddělené kandidáty mohou stále současně zobrazit KINO RIP i WEB-DL, viz X03. Jedno pravidlo nedokáže podle jiného kandidáta odebrat existující shodu. |
| **A5 – slabé kódy, složený text, Unicode** | C22, C24, C49 a S013. Opravena původní kolize samostatného `[CZ]` bez dalšího kontextu, přenos přes oddělený kodek i původní čínská hranice. | **Otevřeno, P1.** `[CZ] 1080p` jako jméno doplňku se samo uzná za CZ audio. Pouhé rozlišení v okně kolem kódu nestačí pro důkaz zvuku. |
| **A6 – jazyk přehrávače a locale** | C35 a N090–N095. Aktivní CZ 2.0 dekodér v japonském locale má přednost před CZ 5.1 z názvu. Dodatečný pravdivý EN u C33 je akceptovaný. | **Vedlejší riziko, P1 v A1.** Vzory s `PB_ANY_NAME` se používají i mimo přehrávač. D24 nově dostane EN 5.1 z poznámky v závorkách uvnitř seznamu titulků. |
| **A7 – pokrytí jazyků a formátů** | C14, C18, C19, C29, E102 a N100–N109. Doplněny pomlčky, nativní názvy i souborová konvence vedle kodeku. | **Částečně otevřeno.** Po 16 položkách může explicitní titulkový seznam ztratit poslední jazyk (D08). Nové samostatné `anglicky` zasahuje do explicitní sekce titulků (D17), kde beta.1 EN nevytvářela. |

Implementační důkazy jsou ve [značkách a hranicích sekcí](../src/language-rules.mjs#L140), [číselných výrazech](../src/language-rules.mjs#L169), [cestách zvuku](../src/language-rules.mjs#L362), [CZ TIT](../src/language-rules.mjs#L422) a [změnách priority zdroje](../src/filters.mjs).

## Nové nezávislé hraniční případy

Sada D01–D71 má **71 případů a 274 variant**, nejvíce kolem oddělení dabingu od titulků. Očekávání jsem zapsal před spuštěním. Na JRE 8u513 v režimech dev a 1.1.1 a na Temurin 17.0.21.1 v režimu dev vyšel stejný výsledek pro každý případ a variantu. Beta.2 má **32/71 shod**, beta.1 pod stejným harness **23/71**, v1 **10/71**. Proti beta.1 prošlo 10 nově, jeden dříve správný případ selhal (D17), 22 prošlo v obou a 38 selhalo v obou. Některé případy vymezují hraniční politiku (např. D35) nebo pouze rozdíl v normalizaci JVM (D52, D54). Níže uvádím doklady blokujících problémů, které na těchto interpretacích nezávisejí.

| Priorita a případ | Vstup | Očekáváno | Skutečnost | Doporučená oprava |
|---|---|---|---|---|
| **P1 B2-01 · D13 a D16** | `SRT: EN, CZ 5.1` a `Audio: EN 2.0 / SRT: CZ 5.1` | CZ TIT; ve druhém navíc EN 2.0 | V obou navíc **CZ 5.1** | Sdílet titulková návěští mezi T1, koncem audio sekce a ochranou všech volných cest. U jednoznačně titulkové položky může být číslo součást poznámky, takže nemá sloužit jako důkaz zvuku. Stejná závada je v D14 (PGS). |
| **P1 B2-02 · D02 a D24** | `Subtitles: EN (translated from CZ audio), DE` a `Subtitles: EN (5.1 en 日本語 commentary), CZ` | ∅; CZ TIT | **CZ**; **EN 5.1** a chybí CZ TIT | Oddělit závorkové poznámky v seznamu a uplatnit titulkovou ochranu i u audio frází E2 a přehrávačových cest P/E4, které Nuvio zkouší nad stejným textem seznamu. |
| **P1 B2-03 · D47 a D48** | `Audio: CZ 5.1movie, EN 2.0` a `Audio: EN channels: 6 / 10 \| CZ stereo` | CZ, EN 2.0; CZ 2.0, EN | **CZ 5.1**, EN 2.0; CZ 2.0, **EN 5.1** | Vyžadovat úplný číselný token, ošetřit mezerované hodnocení a povolovat jen ověřené přípony, například podporované rozlišení po oddělovači. |
| **P1 B2-04 · D29 a D38** | `Audio: CZ 5.1ch unavailable, English 2.0` a `{"subtitles":[],"video":{"id":"cs"}}` | EN 2.0; ∅ | **CZ 5.1**, EN 2.0; **CZ TIT** | Před kontrolou negace spotřebovat kompletní zápis kanálů. Strukturovanou titulkovou cestu ohraničit výhradně na objekty uvnitř hodnoty `subtitles`. D40/D41 navíc ověřují odlišné zápisy forced a nedostupnosti. |
| **P1 B2-05 · X04 a D17** | Samostatné `addonName: "[CZ] 1080p"` a `Titulky: anglicky (SDH); Zvuk: česky 5.1` | ∅; CZ 5.1 | **CZ**; CZ 5.1, **EN** | Žádat silnější souborový důkaz pro E3b nebo zrušit samostatnou shodu hranatého kódu s rozlišením. Omezit novou příslovečnou cestu EN na zvukový kontext, mimo titulkovou sekci. |
| **P2 B2-06 · D07, D08 a X05** | Dlouhý explicitní seznam, po němž následuje CZ, nebo `CZ 5.1 subtitles` | CZ TIT | D07 **CZ 5.1** navíc; D08 ∅; X05 **CZ 5.1** místo CZ TIT | Podmínit rozhodnutí důvěryhodnou místní hranicí sekce. Rozšíření limitů bez testu růstu by zvedlo náklady. Ošetřit také titulkové návěští *za* volným kódem a údaji v položce. |

D07 ilustruje přesah 120znakové ochrany A1, zatímco D08 překročí 16 předchozích položek T1. U D29 přímý `Matcher.find` končí na `Audio: CZ 5.1` a při D48 na `Audio: EN channels: 6`. U X04 je v dumpu právě jeden kandidát, `[CZ] 1080p`. Tyto projevy tedy nepotřebují spojeného kandidáta. Naproti tomu D56 vrátí CZ až díky spojení reálného anglického releasu a `addonName: [CZ]`. Přísnější pravidlo pro slabý kód sníží obě chyby. [Číselné hranice](../src/language-rules.mjs#L169) · [Cesta E3b](../src/language-rules.mjs#L396) · [Strukturované titulky T4](../src/language-rules.mjs#L435)

## Oprávněnost S012, C23 a C33

- **S012 · přijatelné a technicky prokázané.** Test X01 obsahuje jediný kandidát `Audio: CZ` a správně dá CZ. S012 obsahuje tentýž kandidát i filename `Movie.2020.CZ.5.1.mkv`, takže dá CZ i CZ 5.1. Upstream provádí logické OR přes kandidáty a deduplikuje podle URL obrázku. Pouhá konfigurace nemá informaci potřebnou k potlačení obecného CZ jen ve druhém případě. Oba štítky mohou být pravdivé. [S012](../tests/cases/03-streams.json#L37) · [NuvioTV matcher](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt#L316)
- **C23 · skutečný limit ztráty původu, s možností omezit četnost.** Dump C23 obsahuje tři původní kandidáty a čtvrtý `Audio: EN 7.1 Release Notes Subtitles: CZ`. X02 používá přesně tento čtvrtý řetězec jako celé jediné pole a dostane EN 7.1 + CZ TIT. Jednodušší dvojici tvoří D58 (tři pole, falešné EN 7.1) a D59 (jedno explicitní pole, platné EN 7.1). Vzoru přicházejí stejné bajty a upstream zachová každou úspěšnou shodu. Konkrétní kontext typu `Release Notes` lze konzervativně omezit za cenu části platných vstupů. Obecné rozlišení vyžaduje změnu původu nebo oddělovačů v Nuvio. Tento limit neomlouvá X04, kde slabá informace sama je jediný kandidát. [Skládání kandidátů](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt#L405)
- **C33 · přijato podle produktového rozhodnutí.** Dekodér potvrzuje CZ 5.1. Přehrávač vynechá fallback pro pokrytou skupinu `cz-audio`, ponechá `en-audio` a z filename `Film.EN.7.1.mkv` získá další deklarovanou stopu. C34 reprodukuje tentýž princip s aktivní CZ 2.0. Fixture ověřuje metadata a pravidlo, fyzickou přítomnost anglické stopy by potvrdilo až zařízení. Při pravdivé deklaraci tento výsledek vyhovuje zadání a nemá být v příští sadě uváděn jako produktové selhání. [Dvoustupňová shoda v NuvioTV](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt#L281) · [Sestavení textu přehrávače](https://github.com/NuvioMedia/NuvioTV/blob/68ef2905ce55449e23babecb5d5dc6c6368e9d8e/app/src/main/java/com/nuvio/tv/ui/screens/player/PlayerBadges.kt#L19)

## Změna politiky plných názvů jazyků

E078 a G0496/G0499/G0502/G0526/G0529/G0532 mění původní očekávání a evidují je v `beta1Expect`. Tato změna je odůvodněná. `Czech 5.1` bez dalšího údaje v X07 nic nevytváří, explicitní `Audio: Czech 5.1` v X08 a souborová konvence `Movie.Czech.5.1` v X09 stále dávají CZ 5.1. D65 a D66 poskytují kontrolu obou jazyků. `Johnny English 2.0` přestal vyvolávat falešnou shodu E088. Cena je ztráta některých skutečných stop u doplňků, které zapíšou pouze plné jméno s kanály a žádný kontext. Dokumentace má dokumentovat tuto cenu jednotně. V §3 `DETECTION.md` stále figuruje `Czech` a `English` v seznamu pro volný text těsně nad novým omezením. [Dokumentace tokenů](DETECTION.md#3-jazykové-tokeny) · [E078 a E088](../tests/cases/02-edge-language.json) · [Generátor](../tools/gen-cases.mjs)

## ICU, věrnost harnessu a optimalizace regexů

- **Reprodukce stávající kontroly.** Na Windows ICU 72.1.0 prošlo 23 vzorů, 4484 variant, 4478 přísných a nula chyb/neshod. Porovnal jsem znovu i nová data. Pro 281 položek dumpu (274 variant + sedm výkonových vstupů) zůstávají nula chyb kompilace nebo běhu, ale vyšla **jedna přísná a šest informativních neshod**. D52 `Subs<U+0085>: CZ` ztrácí na JVM CZ TIT. Windows ICU jej správně vrátí i v tzv. přísné variantě `description-icu`. D54 s U+2003 je informativní rozdíl, protože simulace ICU znak předem normalizuje. Nesoulad D52 je chyba emulace a důvod doplnit corpus, nikoli důkaz nesprávného štítku na Android TV. [ICU nástroj](../tools/icu-check.mjs)
- **P2 B2-07 · přesnost normalizace.** Použil jsem přímo `uregex_open` + `uregex_findNext` nad `\s`. Windows ICU 72.1.0 shoduje mj. U+000B (VT) i U+0085 (NEL), zatímco simulované `[\t\n\f\r\p{Z}]+` v harnessu obojí vynechá. D53 příznak přežil jinou cestou přes Java `\s`, takže se neobjevil jako výsledková neshoda. Skutečné blank znaky a přesné kandidáty je vhodné normalizovat stejným enginem, u kterého se následně ověřují vzory. Oddělit při reportování chování JVM, Windows ICU a Android. [Normalizace](../tests/harness/nuvio-harness.js#L43) · [ICU regex](https://unicode-org.github.io/icu/userguide/strings/regexp.html)
- **P2 B2-08 · změna výsledku atomické skupiny.** V samostatné auditní sondě jsem v paměti porovnal publikovaný vzor CZ TIT s kopií, ve které jsem změnil pouze atomické `(?>…)` na obyčejnou nezachytávající skupinu. V omezené kombinatorice 2400 krátkých vstupů se změnilo 30 výsledků. Například `Subtitles: EN (German, CZ), CZ (forced)` dává publikovaná verze ∅, kopie dává CZ TIT z poznámky. Pozorovaný výsledek beta.2 je zde žádoucí. Přesto tvrzení o ekvivalenci všech shod neplatí. Zachovat omezení backtrackingu a zapsat chování poznámek jako záměrný kontrakt. U sjednocení prvních znaků a sdílení skenu jsem nenašel izolovaný důkaz další regrese. [Atomická T1](../src/language-rules.mjs#L425) · [Předtesty](../src/language-rules.mjs#L324)
- **Věrnost zbývající pipeline.** Jednokandidátová varianta má nyní přesný název, `--cases` bere soubor, trim odpovídá Kotlin logice a video parita vyžaduje přesnou povolenou množinu. Stejný vzorek v1 slouží reportu i výkonové bráně. Emulace stále nepouští skutečný typovaný import, vlákna, sdílený pool, slučování předem dodaných štítků ani skutečnou volbu stopy. ICU dump přeskočí přehrávač, proto P/E4 vyžadují zvláštní přejímku. [Harness](../tests/harness/nuvio-harness.js) · [Přehled testování](TESTING.md)

## CI #5, výkon a velikost

Získal jsem úplné autentizované logy všech pěti jobů z [běhu #5](https://github.com/Formix23/Formix_badges/actions/runs/47577129924) na `6dfc074`. Konfigurace, vzory a testy jsou shodné s `e721518` a `e4f214e`. Další CI jsem nespouštěl.

| Úloha | Výsledek podle logu |
|---|---|
| [JDK 11 dev](https://github.com/Formix23/Formix_badges/actions/runs/47577129924/job/145852927536) | Success, 1148/1151, tři evidované limity |
| [JDK 17 dev](https://github.com/Formix23/Formix_badges/actions/runs/47577129924/job/145852927499) | Success, stejně |
| [JDK 17 / 1.1.1](https://github.com/Formix23/Formix_badges/actions/runs/47577129924/job/145852927197) | Success, stejně |
| [Windows ICU vs JVM](https://github.com/Formix23/Formix_badges/actions/runs/47577129924/job/145852927489) | Success, 4484/4478 variant, nula neshod |
| [Výkon JDK 11](https://github.com/Formix23/Formix_badges/actions/runs/47577129924/job/145852927694) | Success. Typický stream 1,460 ms vs 1,177 ms u v1 (1,24×). Dlouhý popis 32,736 vs 25,268 ms (1,30×). Maximum nepříznivého vzorku 268,770 ms, pod 500 i 2000 ms. Poměry škálování 1,24 až 2,06, pod bránou 3,0. |

Krátká nezávislá sonda na stejném JRE 8u513 a se stejnou emulací pooled dala mediány beta.1 → beta.2 **0,607 → 0,472 ms** u příkladu se třemi poli, **200,824 → 176,211 ms** u 24 000 znaků `audio ` a **30,289 → 21,957 ms** u dlouhého kombinovaného popisu. Vzorky jsem měřil pětkrát až 201krát po zahřátí podle délky. Výsledky potvrzují zlepšení těchto tvarů, nikoli časový rozpočet na konkrétní TV. Sdílený CI limit 2000 ms z beta.1 nebyl v běhu #5 potřeba. Dlouhý realistický kandidát nemá vlastní bránu a výkon TV má při pozdější přejímce dostat samostatný rozpočet pro celý seznam streamů. [Výkonová sada](../tests/harness/nuvio-harness.js#L323) · [Workflow](../.github/workflows/tests.yml)

Beta.2 JSON má přesně **596 308 B**, beta.1 **146 150 B** (4,08×). Lokální gzip měří 21 304 vs 5 749 B. Nejdelší vzor vzrostl z 37 997 na 128 848 znaků. Build reprodukuje stejný soubor. JVM i Windows ICU jeho 23 pravidel zkompilovaly. Růst je hlavně v rozbalených definicích a na zařízení je vhodné ověřit i první import a kompilaci po znovuotevření aplikace. Gzip je místní měření, nedokládá kódování síťové odpovědi klientovi.

## Grafika, URL, EN TIT a stabilní main

- Od `6a72d60` je Git diff pro `Badges/` a `design/` prázdný. Všech 23 `imageURL` míří na stejný neměnný `a14e37899655048472fe02bb426fdf6d7c284c42`, vrátilo HTTP 200 `image/png` a obsah měl stejný SHA-256 jako soubor v repozitáři. Vizuální přejímku stejné grafiky jsem neopakoval. [Předešlé posouzení grafiky](CODEX_AUDIT_BETA1.md#grafika-a-čitelnost-všech-23-štítků)
- Beta.2 na SHA kandidáta, na SHA dokumentace i na větvové URL vrátila HTTP 200 a stejný JSON se SHA-256 `06b059db002e9a9b743867db9d26f8c6b4d6ffc317fbc0a5f50050dee0b560e5`. Funkční je i neměnná beta.1. Beta.2 má 23 unikátních aktivních filtrů, šest skupin a jediný titulkový štítek CZ TIT. **EN TIT chybí v konfiguraci i grafické sadě.** [Beta.2 na SHA](https://raw.githubusercontent.com/Formix23/Formix_badges/e72151843b523a43cbe3080033051001f35212cc/badges-beta.json) · [Beta.1 na SHA](https://raw.githubusercontent.com/Formix23/Formix_badges/ac82e0c174fe457293ab6496378f20e1c69ddf32/badges-beta.json)
- Vzdálený `main` ukazoval přímo na `5390b67befc576276fccd78bc8d7c01eb1a6eea8`. Produkční URL i URL připnutá na v1 vrátily HTTP 200 a totožný SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d`. [Produkční konfigurace](https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json)

## Podmínky pro doporučení praktické přejímky

1. Zavřít B2-01 až B2-05 na jednoznačných případech a vyjasnit hranice B2-06. Základní smlouva zní, že údaj o titulcích nesmí vyrobit zvuk a nedostupná stopa se nesmí hlásit jako dostupná.
2. Přidat D13/D16, D24, D29, D38, D48 a X04 jako regresní případy. Zachovat párové důkazy pro S012/C23 a zohlednit přijatý výsledek C33 v nové sadě. Ověřit i normální souběh CZ audio + CZ TIT, aby oprava neztratila skutečnou stopu.
3. Doplnit ICU test normalizace a kontrakt atomické titulkové větve. Po krátké regresní kontrole ověřit import, výběr skutečné stopy, grafiku a výkon na cílovém NuvioTV. Praktická přejímka a schválení stabilního vydání jsou dvě samostatná rozhodnutí.

## Příloha s reprodukcemi

Řádky D mají rozsah `"lang"`. Text patří do `text`, objekty u označených řádků do `stream`. Prázdná očekávaná množina je `[]`. Šipka `↵` představuje LF, tvary `\u0085`, `\u000b` a `\u2003` představují skutečný znak po načtení JSON. Pokud se shody různých variant lišily, jsou ve sloupci oddělené ` / `.

```powershell
jjs -J-Dfile.encoding=UTF-8 tests/harness/nuvio-harness.js -- --config badges-beta.json --no-perf --cases cesta/k/pripadum.json --out audit-dev.json
```

Volbou `--nuvio 1.1.1` lze zopakovat stabilní pipeline. Volba `--dump-icu cesta/k/dump.json` vytvoří kandidáty pro ověření `node tools/icu-check.mjs --dump cesta/k/dump.json`. Pro JDK 17 je v [TESTING.md](TESTING.md) uveden standalone Nashorn. Sonda atomické skupiny nahradí v řetězci filtru `cz-tit` znakový sled `(?>` za `(?:` a porovná `Pattern.compile(...).matcher(...).find()` obou verzí na X06. Současný vzor má na X06 správný výsledek.

### D01–D71, beta.1 a beta.2

| ID | Vstup | Očekáváno | beta.2 | beta.1 |
|---|---|---|---|---|
| D01 | `Subtitles: EN (English audio commentary), CZ` | CZ TIT | **CZ, EN** | CZ, EN |
| D02 | `Subtitles: EN (translated from CZ audio), DE` | ∅ | **CZ** | CZ |
| D03 | `Subtitles: EN (2.0), CZ (5.1)` | CZ TIT | CZ TIT | CZ TIT |
| D04 | `Subtitles: EN — CZ 5.1` | CZ TIT | **∅** | ∅ |
| D05 | `Subtitles: EN \| [CZ] 5.1` | CZ TIT | CZ TIT | CZ |
| D06 | `Subtitles: [EN] \| [CZ] / Audio: French` | CZ TIT | CZ TIT | CZ, EN |
| D07 | `Subtitles: English, French, German, Italian, Spanish, Portuguese (Brazil), Norwegian, Swedish, Icelandic, Dutch, Finnish, Danish, CZ 5.1` | CZ TIT | **CZ 5.1, CZ TIT** | CZ 5.1 |
| D08 | `Subtitles: Arabic, Chinese, Dutch, English, Finnish, German, Hindi, Italian, Japanese, Korean, Lithuanian, Malay, Norwegian, Portuguese, Romanian, Spanish, Turkish, Ukrainian, Czech` | CZ TIT | **∅** | ∅ |
| D09 | `Subtitles: English / Español / Français / 日本語 \| Audio: CZ 2.0` | CZ 2.0 | CZ 2.0 | CZ 2.0 |
| D10 | `Subtitles: none; Audio: English, Czech AAC 2ch` | CZ 2.0, EN | CZ 2.0, EN | CZ 2.0, EN |
| D11 | `Audio: German \| Subtitles: EN (English 5.1 transcription), CZ` | CZ TIT | **∅** | ∅ |
| D12 | `Audio: EN 5.1 / Subtitles: Český překlad, CZ` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 |
| D13 | `SRT: EN, CZ 5.1` | CZ TIT | **CZ 5.1, CZ TIT** | CZ 5.1, CZ TIT |
| D14 | `PGS: English, CZ.5.1` | CZ TIT | **CZ 5.1, CZ TIT** | CZ 5.1, CZ TIT |
| D15 | `CC: EN 2.0 \| CZ 5.1` | CZ TIT | **CZ 5.1, EN 2.0** | CZ 5.1, EN 2.0 |
| D16 | `Audio: EN 2.0 / SRT: CZ 5.1` | CZ TIT, EN 2.0 | **CZ 5.1, CZ TIT, EN 2.0** | CZ 5.1, CZ TIT, EN 2.0 |
| D17 | `Titulky: anglicky (SDH); Zvuk: česky 5.1` | CZ 5.1 | **CZ 5.1, EN** | CZ 5.1 |
| D18 | `Audio: CZ 5.1 — Subtitles: EN 2.0` | CZ 5.1 | CZ 5.1 | CZ 5.1 |
| D19 | `Subtitles: EN / Original audio: CZ 5.1` | CZ 5.1 | CZ 5.1 | CZ 5.1 |
| D20 | `Subtitles: EN 5.1 / CZ dabing 2.0` | CZ 2.0 | **CZ** | CZ |
| D21 | `Subtitles: EN audio commentary transcript, Czech` | CZ TIT | **CZ, EN** | CZ, EN |
| D22 | `Subtitles: Polish / cs Čeština` | CZ TIT | **CZ, CZ TIT** | CZ, CZ TIT |
| D23 | `Subtitles: EN 5.1 en English, CZ` | CZ TIT | **EN 5.1** | EN 5.1 |
| D24 | `Subtitles: EN (5.1 en 日本語 commentary), CZ` | CZ TIT | **EN 5.1** | ∅ |
| D25 | `Audio: Czech [not available]; Subtitles: EN` | ∅ | ∅ | CZ |
| D26 | `Audio: EN 5.1 — unavailable / CZ 2.0` | CZ 2.0 | CZ 2.0 | CZ 2.0, EN 5.1 |
| D27 | `Audio: no Czech, English 5.1` | EN 5.1 | EN 5.1 | EN 5.1 |
| D28 | `Audio: English 5.1 (absent); CZ 2.0` | CZ 2.0 | **CZ 2.0, EN 5.1** | CZ 2.0, EN 5.1 |
| D29 | `Audio: CZ 5.1ch unavailable, English 2.0` | EN 2.0 | **CZ 5.1, EN 2.0** | CZ 5.1, EN 2.0 |
| D30 | `Czech audio unavailable / Subtitles: Czech` | CZ TIT | CZ TIT | CZ TIT |
| D31 | `Subtitles: CZ [forced only] / Audio: EN 5.1` | EN 5.1 | EN 5.1 | EN 5.1 |
| D32 | `Subtitles: [CZ forced] / Audio: EN 5.1` | EN 5.1 | EN 5.1 | EN 5.1 |
| D33 | `Subtitles: CZ (vynucené), CZ (plné); Audio: EN stereo` | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 |
| D34 | `Subtitles: CZ (forced), EN; Audio: CZ stereo` | CZ 2.0 | CZ 2.0 | CZ 2.0 |
| D35 | `No subtitles: EN, CZ subtitles` | ∅ | **CZ TIT** | CZ TIT |
| D36 | `bez: [CZ] titulky` | ∅ | ∅ | CZ |
| D37 | `Subtitles: EN, CZ – nedostupné` | ∅ | **CZ TIT** | CZ TIT |
| D38 | `{"subtitles":[],"video":{"id":"cs"}}` | ∅ | **CZ TIT** | CZ TIT |
| D39 | `{"subtitles":[{"lang":"en"}],"metadata":{"language":"cs"}}` | ∅ | **CZ, CZ TIT** | CZ, CZ TIT |
| D40 | `{"subtitles":[{"lang":"cs","type":"forced"}]}` | ∅ | **CZ TIT** | CZ TIT |
| D41 | `{"subtitles":[{"lang":"cs","available":false}]}` | ∅ | **CZ TIT** | CZ TIT |
| D42 | `{"subtitles":[{"lang":"cs","forced":false}]}` | CZ TIT | CZ TIT | CZ TIT |
| D43 | `Movie.1080p.WEB-DL.AAC.CZ.forced.srt` | ∅ | ∅ | CZ |
| D44 | `Movie.1080p.WEB-DL.DDP.EN.5.1.ass` | ∅ | ∅ | EN 5.1 |
| D45 | `Audio: English 5.1 / Czech 2.0 / Czech subtitles` | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 | CZ 2.0, CZ TIT, EN 5.1 |
| D46 | `Audio: CZ 5.1GiB, EN 2.0` | CZ, EN 2.0 | CZ, EN 2.0 | CZ, EN 2.0 |
| D47 | `Audio: CZ 5.1movie, EN 2.0` | CZ, EN 2.0 | **CZ 5.1, EN 2.0** | CZ 5.1, EN 2.0 |
| D48 | `Audio: EN channels: 6 / 10 \| CZ stereo` | CZ 2.0, EN | **CZ 2.0, EN 5.1** | CZ 2.0, EN 5.1 |
| D49 | `Audio: EN 5.1-GB / CZ stereo` | CZ 2.0, EN | **CZ 2.0, EN 5.1** | CZ 2.0, EN 5.1 |
| D50 | `Subtitles: DE \| Česky, Anglicky` | CZ TIT | **CZ, CZ TIT, EN** | CZ, CZ TIT |
| D51 | `Subtitles: EN, 🇺🇸 2.0, 🇨🇿` | CZ TIT | **∅** | ∅ |
| D52 | `Audio: EN 2.0 \| Subs\u0085: CZ` | CZ TIT, EN 2.0 | **EN 2.0** | EN 2.0 |
| D53 | `Audio: EN 2.0 \| Subs\u000b: CZ` | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 |
| D54 | `Audio: EN 2.0 \| Subs\u2003: CZ` | CZ TIT, EN 2.0 | **EN 2.0 / CZ TIT, EN 2.0** | EN 2.0 / CZ TIT, EN 2.0 |
| D55 | stream `{"title":"Release","description":"Audio: EN 5.1","addonName":"[CZ] 1080p"}` | EN 5.1 | **CZ, EN 5.1** | CZ, EN 5.1 |
| D56 | stream `{"behaviorHints":{"filename":"Movie.1080p.WEB-DL.mkv"},"description":"Audio: EN 5.1","addonName":"[CZ]"}` | EN 5.1 | **CZ, EN 5.1** | CZ, EN 5.1 |
| D57 | stream `{"name":"Subtitles: EN (SDH)","description":"CZ 5.1 subtitles","title":"Example"}` | CZ TIT | **CZ 5.1** | CZ 5.1 |
| D58 | stream `{"name":"Audio: EN","title":"7.1","description":"Subtitles: CZ"}` | CZ TIT, EN | **CZ TIT, EN, EN 7.1** | CZ TIT, EN, EN 7.1 |
| D59 | stream `{"description":"Audio: EN 7.1 Subtitles: CZ"}` | CZ TIT, EN 7.1 | CZ TIT, EN 7.1 | CZ TIT, EN 7.1 |
| D60 | `Audio: Hindi \| Subtitles: EN  \| 🇨🇿` | CZ TIT | CZ TIT | CZ TIT |
| D61 | `Audio: CZ 2.0 / Subtitles: EN 2.0, CZ Czech` | CZ 2.0, CZ TIT | **CZ 2.0** | CZ 2.0 |
| D62 | `Subtitles: CZ \| Video: H264 \| Audio: EN 5.1` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 |
| D63 | `Audio: CZ stereo / EN 5.1 (komentář), Subtitles: English SDH` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 |
| D64 | `Audio: French; Subtitles: Czech (Closed Captions), English` | CZ TIT | CZ TIT | CZ TIT |
| D65 | `Movie.EN.5.1.Czech.2.0.1080p.mkv` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 |
| D66 | `English 7.1, Czech 5.1` | ∅ | ∅ | CZ 5.1, EN 7.1 |
| D67 | `Subtitles: English audio description transcription, EN (SDH)` | ∅ | **EN** | EN |
| D68 | `Není český dabing, pouze české titulky` | CZ TIT | **CZ, CZ TIT** | CZ, CZ TIT |
| D69 | `Audio: bez [CZ] / EN 2.0` | EN 2.0 | EN 2.0 | CZ, EN 2.0 |
| D70 | `Subtitles: CZ {forced}; EN` | ∅ | **CZ TIT** | CZ TIT |
| D71 | `Titulky: CZ/EN \| Dabing: EN 2.0, CZ 5.1 (nedostupné)` | CZ TIT, EN 2.0 | CZ TIT, EN 2.0 | CZ 5.1, CZ TIT, EN 2.0 |

### Doplňkové kontrolní sondy X01–X10

| ID | Rozsah a vstup | Ideál | beta.2 |
|---|---|---|---|
| X01 | lang, stream `{"description":"Audio: CZ"}` | CZ | CZ |
| X02 | lang, stream `{"description":"Audio: EN 7.1 Release Notes Subtitles: CZ"}` | CZ TIT, EN 7.1 | CZ TIT, EN 7.1 |
| X03 | video, stream `{"behaviorHints":{"filename":"Movie.1080p.CAM.mkv"},"description":"Source: WEB-DL"}` | 1080p Full HD, WEB-DL | **1080p Full HD, KINO RIP, WEB-DL** |
| X04 | lang, stream `{"addonName":"[CZ] 1080p"}` | ∅ | **CZ** |
| X05 | lang, stream `{"description":"CZ 5.1 subtitles"}` | CZ TIT | **CZ 5.1** |
| X06 | lang, `Subtitles: EN (German, CZ), CZ (forced)` | ∅ | ∅ |
| X07 | lang, `Czech 5.1` | ∅ | ∅ |
| X08 | lang, `Audio: Czech 5.1` | CZ 5.1 | CZ 5.1 |
| X09 | lang, `Movie.Czech.5.1` | CZ 5.1 | CZ 5.1 |
| X10 | lang, `Audio: EN 5.1 — unavailable / CZ 2.0` | CZ 2.0 | CZ 2.0 |
