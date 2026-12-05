# FORMIX Badges 2.0 — Cinema Premium Edition
Zadání pro hlavního vývojáře (Claude Code) a nezávislého auditora (Codex). Schválený směr 5. 12. 2026. Jazyk dokumentace a komunikace: čeština. Uživatel chce hotový, jednoduchý balíček, nikoli řídit jednotlivé etapy. Technické detaily řeš samostatně, bez opakovaných dotazů; zásadní kompromisy a blokery eviduj. Nezaváděj placené služby ani server.

## 1. Bezpečné pracovní prostředí a výchozí stav
- Repo https://github.com/Formix23/Formix_badges, pracovní větev v2-cinema-premium, výchozí commit 5390b67befc576276fccd78bc8d7c01eb1a6eea8. Main je funkční produkce a nesmí se měnit ani automaticky mergovat. Nepřepisuj historii, neprováděj force-push, nemaž původní grafiku. Ověř aktuální stav před prací a nepřepisuj cizí změny.
- Produkční URL https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json musí zůstat funkční a nezměněná. Ověř hash proti výchozímu commitu. Nová testovací konfigurace badges-beta.json, URL obrázků musí odkazovat na existující soubory v publikované testovací větvi (ideálně immutable verze kandidáta pro přejímku); neodkazuj na dosud neexistující main soubory. Po schválení samostatně připrav stabilní vydání a rollback. Nekonfiguruj automatický deploy.
- Výchozí stav: 23 aktivních filtrů, 6 skupin, 23 PNG (10 vlastních, 13 Elite), cca 19,91 MB obrázků. README zastaralé: EN TIT již záměrně není. Žádné uložené testy v aktuálním stromu. Zachovej credit Elite-Badges a prověř licenci; nepřidávej novou cizí grafiku bez ověřeného oprávnění. Originální nové vektorové podklady.
- Pracuj s veřejnými syntetickými nebo anonymizovanými metadaty; nikdy necommituj přístupové tokeny, osobní údaje, soukromé URL či logy s klíči. Žádné vyhledávání či stahování filmů. Závislosti minimální, reprodukovatelné, zdarma.

## 2. Pevná produktová specifikace
Zachovat 23 základních štítků: CZ, CZ 2.0, CZ 5.1, CZ 7.1; EN, EN 2.0, EN 5.1, EN 7.1; CZ TIT; 4K Ultra HD, 1080p Full HD, 720p HD, 480p SD; Dolby Vision, HDR, SDR; REMUX, Blu-ray Disc, WEB-DL, WEBRip, HDTV, DVD RIP, KINO RIP.
EN TIT je zakázán, nevracet ani jako volitelný štítek. Anglické titulkové značky se přesto musí správně rozpoznat jako kontext, který NESMÍ spustit EN audio. Žádné nové viditelné štítky (Atmos, forced, SK, kodeky atd.) bez souhlasu. Forced titulky evidovat jako zvláštní případ v testech, neslibovat plné titulky z údaje forced-only; popsat zvolenou konzervativní politiku. HDR/HDR10/HDR10+/HLG jeden HDR badge, Dolby Vision samostatně; audio kodeky se nezobrazují. Zachovat stávající funkční video chování a vysvětlit všechny úmyslné změny.
CZ audio znamená přítomnost české zvukové stopy, nikoli potvrzení, že jde o dabing a nikoli originální češtinu. CZ TIT znamená české titulky. Obojí zobrazit dvěma jasnými odlišnými štítky; EN audio nezakládat na předpokladu, že každý zahraniční film je anglický. U nejasných metadat je lepší nezobrazit štítek než nepravdivý. Obecný CZ/EN jen při dostatečném důkazu jazyka a neznámých kanálech. Pokud je deklarováno více skutečných stop téhož jazyka, nezaměňuj je; explicitně dokumentuj a testuj zvolenou politiku více kanálů. Nikdy nedopočítávej kanály z velikosti souboru, obecného kodeku ani cizí stopy.

## 3. Referenční implementace Nuvio (ověřit a připnout SHA)
- https://github.com/NuvioMedia/NuvioTV/blob/dev/app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt
- https://github.com/NuvioMedia/NuvioTV/issues/4705 a https://github.com/NuvioMedia/NuvioTV/pull/4762 (sloučeno 4.12.2026 do vývoje; nepředpokládat dostupnost v uživatelově verzi).
- Ve zkoumaném kódu java.util.regex.Pattern.compile + Matcher.find. Kandidáty zahrnují filename, torrentName, name, title, description, parsed údaje, addonName a po změně bingeGroup; whitespace je normalizován na mezeru, jednotlivé kandidáty mohou být doplněny spojeným textem. Filtr se aktivuje při shodě kteréhokoli kandidáta. Deduplikace podle klíče štítku, nikoli obecně podle groupId. Přehrávač má dvoufázovou logiku: playback metadata a fallback dle skupin. Ověř také pooled matching, přesný formát playbackCandidate, aktuální stabilní verzi, případně mobilní platformu; nepředpokládej stejnou implementaci. Nejsou-li dostupné, uveď omezení a testované verze. Nevyžaduj fork aplikace.
- Všechna pravidla testovat skutečným Java Pattern (ideálně JDK 17 + testovací harness simulující přesnou pipeline); JavaScript/Python regex není důkaz kompatibility. Nuvio filtr není obecný parser: neumí předat výsledek jinému filtru, řešit konflikty napříč kandidáty, ani poznat původní strukturu po ztrátě hranic. Přiznat neřešitelné případy, neslibovat 100% přesnost. Nepoužívat komplexní backtracking bez měření; testovat dlouhé a nepříznivé vstupy. Nedělat plošné negativní lookahead přes celý text, které odstraní platné CZ audio při současných CZ titulcích.

## 4. Nové detekční jádro
Preferovat explicitní kontext a hranice lokálních segmentů, směrové přiřazení jazyk–kanály, případně konzervativní pravidla pro známé filename konvence. Oddělit audio/dabing sekce od subs/titulky sekcí, jejich vlajek a značek; konec sekce rozpoznat i po normalizaci whitespace. Nepoužívat bezmyšlenkovitě vzdálenost 24–32 znaků v obou směrech jako stávající konfigurace. Nehádat při konfliktních nebo smíšených polích. Prověř negace, názvy filmů, názvy doplňků, jazykové zkratky ve slovech a mezikandidátové falešné shody.
- CZ: CZ/CS/CZE/CES/Czech, čeština/cestina, česky/cesky, český dabing, CZ DAB/DUB, CZ audio, český zvuk, cs-CZ, česká vlajka v audio kontextu. EN: EN/ENG/English, EN audio, en-US/en-GB, 🇬🇧/🇺🇸 v audio kontextu. Varianty Unicode case-insensitive, typografická písma a oddělovače jen pokud spolehlivě ověřené. Samotné CZ/EN ve volném textu není dostatečný důkaz; známé konvence souborů vyhodnotit odděleně a zdokumentovat.
- CZ TIT: české titulky, CZ titulky, CZ TIT, CZTIT, CZSUB(S), Czech subtitles, SUB CZ, TIT CZ, SRT CZ/ASS CZ/PGS Czech pouze s dostatečným kontextem, 💬/🗨/🗯 + česká vlajka, subtitles: 🇨🇿; anglické a ostatní titulkové údaje využít pro hranice. Negace no Czech subtitles, bez CZ titulků, CZ subtitles unavailable. Nepřidávat EN TIT.
- Kanály 2.0/5.1/7.1, dot/comma/underscore/hyphen podle důvěryhodného kontextu, 2/6/8ch, stereo, channels: 2/6/8, AC3/EAC3/DD/DDP a další známé konvence jen když jasně připojené k jazyku. 5.1.2/7.1.4 neoznačovat za přesné 5.1/7.1 bez zdokumentované politiky; doporučení generic, pokud přesnou konfiguraci nelze zobrazit. GB/GiB/MB/MiB/TB, velikosti, verze, epizody, bitrate nesmí vytvářet kanály.
- MULTI, DUAL AUDIO nebo jazyk titulků nejsou důkaz konkrétního jazyka zvuku. Nepřiřazovat globální počet kanálů všem jazykům. U skutečně strukturovaných track údajů využít přímou asociaci; volitelné značky formátovače až později, nevyžadovat AIOStreams ani placený addon.
- Video regrese: BRRip, CAM, TS (pozor přípona .ts), HDCAM, HDR varianty, Dolby Vision, 4K/1080p/720p/SD, bitrate/rozlišení vs název addonu, formáty SC a další zdokumentované konvence původních pravidel. KINO RIP je varování, neměnit priority bez testu a zdůvodnění. Neodstraňovat záměrné výjimky pro samostatné rozlišení bez pochopení původu.
- Zdrojové inspirace: https://github.com/skoruppa/player-badges ; https://github.com/kingsizew/badges ; https://github.com/farizmohd70/FR-Badges ; https://github.com/leonevz/Elite-Badges ; https://aiostreams.org/reference/custom-formatter/ ; https://www.loc.gov/standards/iso639-2/php/code_list.php ; https://mediaarea.net/en/MediaInfo/Support/Fields ; https://stremio.cz/ ; https://www.reddit.com/r/Nuvio/. Ověřit konkrétní verze, licence a relevantní tvrzení před převzetím; nebrat komunitní popis jako autoritativní oproti kódu.

## 5. Povinné regresní příklady (očekávané jazykové štítky)
Textové vstupy jsou syntetické, ověř s původním i novým JSON, včetně rozdělení polí a spojené/normalizované verze. Výstup je přesná množina, nikoli pouze přítomnost jednoho správného štítku.
| Vstup | Výsledek |
|---|---|
| CZ titulky | CZ TIT |
| EN audio / CZ titulky | EN, CZ TIT |
| Audio: EN 5.1 / Subtitles: CZ | EN 5.1, CZ TIT |
| Audio: CZ 5.1 / Subtitles: EN | CZ 5.1 |
| Audio: EN 5.1\nSubtitles: CZ | EN 5.1, CZ TIT |
| Audio: CZ\nSubs: EN | CZ |
| Audio: CZ 5.1 / EN 2.0 | CZ 5.1, EN 2.0 |
| Audio: EN 5.1, CZ 2.0 | EN 5.1, CZ 2.0 |
| Audio: CZ / EN 5.1 | CZ, EN 5.1 |
| Audio: CZ 5.1 / EN | CZ 5.1, EN |
| 🎧 🇬🇧 5.1 💬 🇨🇿 | EN 5.1, CZ TIT |
| 🎧 🇨🇿 5.1 💬 🇬🇧 | CZ 5.1 |
| Český dabing | CZ |
| CZ dabing + CZ titulky | CZ, CZ TIT |
| CZtit | CZ TIT |
| Subtitles: 🇨🇿 | CZ TIT |
| Audio: cs 5.1 | CZ 5.1 |
| Audio: CZ 5.1 GB | CZ |
| EN subtitles | žádný |
| No CZ subtitles | žádný |
| bez CZ titulků | žádný |
| Audio: French / Subtitles: CZ | CZ TIT |
| MULTI, DUAL AUDIO, 5.1 GB | žádný |
| Movie.CZ.5.1.EN.2.0 | CZ 5.1, EN 2.0 (filename konvence) |
| Movie.EN.5.1.CZ.2.0 | EN 5.1, CZ 2.0 (filename konvence) |
| Subtitles: CZ 5.1 | CZ TIT |
| Audio: CZ 5.1.2 | CZ (konzervativní doporučení) |
| Audio: EN / 7.1 GB | EN |
Další povinné testy: smíšené jazyky v názvu, oddělené kandidáty s protichůdnými hodnotami, názvy obsahující CZ/EN jako část jiného slova, unicode, vlajky, různé mezery a oddělovače, normalizace, jediný jazyk bez kanálů, více stop, chybějící údaje, negace, hranice, falešné velikosti, výkon a import. Příklady s nejasnými daty označit jako neřešitelné a konzervativně řešit; neohýbat očekávání pouze kvůli PASS.

## 6. Vizuální specifikace – schválený Cinema Premium
Uživatel odmítl ploché obdélníkové štítky a vybral konkrétní třetí fialovo-stříbrný filmový návrh z chatu. Závazný směr: podlouhlé černé skleněné kapsle s výrazným oblým profilem, tenký dvojitý kovový chromový/fialový rámeček, subtilní fialová záře uvnitř obvodu, lesklý horní odlesk, kovově stříbrná velká tučná písmena. Moderní prémiové domácí kino, nikoli pastel, jednobarevné ploché boxy ani přehnaný neon.
- CZ/EN audio: česká/britská vlajka jako integrovaná levá část kapsle (ne deformovaná), výrazný symbol reproduktoru s vlnami, tenká svislá dělicí linka, CZ nebo EN a kanály. Všechny varianty stejné konstrukce. Obecný CZ/EN bez vymyšlených kanálů. Velikost písma a reproduktoru zvolit tak, aby rozlišení bylo čitelné i ve výšce 16–20 dp.
- CZ TIT: samostatná výrazná ikona titulkové bubliny se dvěma řádky, svislý oddělovač, CZ TIT. Bez reproduktoru. Fialovo-růžový akcent, tvar stejné rodiny. Česká vlajka zde není nutná (ve vybraném obrázku není); důraz na čitelné CZ TIT. Oba štítky vedle sebe = zvuk i titulky.
- 4K: teplý zlatý kovový akcent a výrazné 4K, volitelně jednoduchý monitor; 1080p/720p/480p stejná rodina s jasně čitelným rozlišením, nepřeplácat.
- HDR: duhový spektrální akcent, stříbrné HDR, zjednodušený barevný symbol vrstev jen pokud čitelný. Dolby Vision: stříbrno-fialová, čitelný text; nepoužívat cizí chráněné logo bez ověření práv, nepřidávat registrované značky. SDR neutrální.
- Source: stejný obrys a typografie, decentní rozdíly akcentů, čitelné názvy; KINO RIP výrazně varovný, červený. Zachovat názvy filtrů. Žádné filmové pozadí, podlahové odrazy, plakát, nadpis Cinema Premium ani vnější dekorace v jednotlivých exportovaných obrázcích. Transparentní okolí, jednotná výška, proměnná šířka, minimální padding. Jemné efekty zachovat, ale nepodřídit jim čitelnost.
- Orientační barvy: pozadí #0C0816 až #1B102A, stříbrná #F1EBF0, fialová #9D4EDD/#C77DFF, růžová #E99CF6, zlatá #F1B95A. Nejde o povinné pixelové hodnoty. Vytvořit vlastní reprodukovatelný SVG design systém (gradienty, masky, typografie), export transparentního PNG s ověřenými rozměry a licencí fontu. Nedělat 23 nekonzistentních AI obrázků ani nekvalitní výřezy z plakátu.
- Preferovaný cíl celé sady 0,2–0,8 MB při zachování čitelnosti; nejde o bezpodmínečný limit, změřit velikost a vizuální výsledek. Zvážit SVG jako zdroj, PNG jako runtime, dokud skutečná podpora SVG není ověřená. Vytvořit kontaktní náhled všech štítků a ukázku ve skutečné malé velikosti na světlém/tmavém pozadí. Vizuální návrh je schválený směr, finální grafika vyžaduje uživatelskou přejímku.

## 7. Implementační plán (jeden autonomní pracovní běh, nikoli desítky promptů)
1. Ověřit stav, baseline, upstream matcher a testovací prostředí. Zapsat reprodukci známých chyb s přesnými výstupy baseline. Uložit referenční zdroje, SHA a verze v docs/RESEARCH.md.
2. Vytvořit udržovatelné definice pravidel a deterministický generátor JSON (nepřepisovat hlavní produkci), testovací harness s Java Pattern, automatizaci bez zbytečných frameworků. Zaměřit se na přesnou detekci a lokální kontext.
3. Pokrýt povinné testy, kombinatorické a negativní případy, video regrese; oddělit skutečná anonymizovaná metadata od syntetických. Cíl široké pokrytí (orientačně až 1000 smysluplných případů včetně generovaných), počet není náhrada kvality. Uvést false positive/negative, přesné shody, počet a typ testů, známé limity a případné regresní rozdíly. Žádný vymyšlený PASS.
4. Vytvořit jednotnou grafiku 23 štítků podle bodu 6, testovat čitelnost v malém měřítku, validovat PNG, průhlednost, rozměry, odkazy, unikátní ID/skupiny, reprodukovatelnost exportu. Uložit zdroje i preview.
5. Připravit beta balíček, jednoduchý návod pouze k importu URL a návratu na starou verzi. Ověřit, že zveřejněné raw URL skutečně vrací správná data a obrázky. Pozor na cache a souběžně aktivní starý import; ověř aktuální chování Nuvio a vysvětli uživateli, jak dočasně vypnout starý balíček.
6. Přidat README pro větev nebo samostatný beta návod, CHANGELOG, STATUS, dokumentaci detekce, příkazy testů, CI (pokud dostupné), závěrečný report a jednoduchý lokální tester pouze pokud nezvyšuje složitost; tester musí používat stejné generované regexy a matching semantiku, jinak zřetelně označit omezení. Nevyžadovat od uživatele instalaci testeru.
7. Commitnout a pushnout pouze pracovní větev, ověřit vzdálený commit a tree. Připravit report v češtině s beta URL, preview, výsledky a limity, jednoduchým postupem pro uživatele a odkazy. Neprovádět merge ani přepis stabilní verze. Pokud něco nejde ověřit, pokračuj bezpečně ve zbytku a uveď blokery.

## 8. Akceptační brána před nezávislým auditem
- 23 základních štítků, žádný EN TIT, žádné placené nebo nepovinné služby, main byte-identický vůči původnímu produkčnímu souboru.
- Povinné jednoznačné regresní příklady PASS v Java Pattern + věrná Nuvio pipeline; žádné známé nové závažné falešné jazykové štítky na testovací sadě. Explicitní výjimky zdůvodnit, u neřešitelných případů nezkreslovat výsledky.
- Validní JSON, všechny filtry kompilují, asset URL funkční, obrázky čitelné a transparentní; performance test s baseline a dlouhými vstupy; žádné nepřiměřené zpomalení či rizikový backtracking.
- Testy, příkazy, skutečné logy a přesný commit v repozitáři. Ověření v Nuvio na reálném zařízení je samostatná povinná přejímka; není-li možné provést, výsledek označit BETA/NEOVĚŘENO NA ZAŘÍZENÍ, nikoli finální PASS.
- Nezávislý auditor (Codex): zkontroluje diff proti baseline, věrnost harnessu, zkusí vlastní nepřátelské případy, ověří výsledky a odkazy, design/velikost, licence, regresi main; nevydává stabilní verzi. Verdikt PASS / PASS S VÝHRADAMI / FAIL s důkazy. Nejprve audit, následně uživatel otestuje beta v Nuvio, teprve poté samostatné explicitní schválení vydání.

## 9. Stav před zahájením
Výzkum a produktové zadání hotové; implementace 2.0 dosud neprovedena. Zdrojový kód NuvioTV dev zkoumán v předchozí analýze, ale přesný upstream SHA a verzi zařízení je třeba ověřit. Dosavadní cca 31 obecných + 60 jazykových orientačních případů byly zkoušeny v JavaScriptu, nejsou důkazem Java/Nuvio kompatibility. Skutečná problematická metadata od uživatele a verze Nuvio zatím chybí. Grafický koncept byl schválen jako vizuální směr, nikoli hotové exporty; viz popis v sekci 6, originální obrázek lze dodat z chatu. 
