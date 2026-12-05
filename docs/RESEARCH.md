# Rešerše a připnuté zdroje (FORMIX Badges 2.0)

Ověřeno 5. 12. 2026. Komunitní popisy nebyly brány jako autoritativní proti zdrojovému kódu.

## 1. NuvioTV – párování štítků (autoritativní zdroj chování)

| Položka | Hodnota |
|---|---|
| Repozitář | https://github.com/NuvioMedia/NuvioTV |
| Větev `dev` | `68ef2905ce55449e23babecb5d5dc6c6368e9d8e` (4. 12. 2026) |
| Poslední pre-release | `1.2.0-beta.5` (4. 12. 2026) – `StreamBadgeRules.kt` **byte-identický** s dev 68ef290 |
| Poslední stabilní | `1.1.1` (21. 11. 2026) – liší se jen tím, že **nemá** kandidáta `behaviorHints.bingeGroup` |
| PR #4762 (bingeGroup) | sloučeno 4. 12. 2026 02:29 UTC, merge commit `93a011ad376d5e5d63ae65803f469b948ef73a92` |

Zkoumané soubory (na `68ef290`):
- `app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt` – parser, `compile`, `extractLiteralHint`, `matchedBadges`, `matchedBadgesPooled`, `matchedPlayerBadges`, `badgeMatchCandidates`.
- `app/src/main/java/com/nuvio/tv/core/streams/StreamBadgePresentation.kt` – seznam streamů používá `matchedBadgesPooled`.
- `app/src/main/java/com/nuvio/tv/ui/screens/player/PlayerBadges.kt`, `PlaybackMatchText.kt`, `PlayerMediaInfo.kt` – přehrávač.
- `app/src/main/java/com/nuvio/tv/ui/components/StreamBadgeChips.kt` – vykreslení obrázku.
- `app/src/main/java/com/nuvio/tv/ui/util/LanguageUtils.kt` – `languageCodeToName` (jméno jazyka v locale zařízení).
- `app/src/main/res/values-cs/strings.xml` – české názvy v UI.

### Zjištěná fakta, na kterých stojí návrh pravidel
1. **Regex engine:** `java.util.regex.Pattern.compile(filter.pattern)` bez příznaků + `Matcher.find()`. Vzor, který se nezkompiluje, je **tiše zahozen** (`runCatching … getOrNull()`).
2. **Normalizace:** každý kandidát projde `replace(Regex("\\s+"), " ")` a `trim()`. Na JVM je `\s` jen ASCII → **v aplikaci neexistují konce řádků**; `^…$`, `(?m)` a `[^\r\n]` z v1 se chovaly jinak, než autor zamýšlel. NBSP, U+2028, U+2800 se nenormalizují. **Oprava (beta.2, audit Codex):** to platí pro OpenJDK; na Androidu je `java.util.regex` postaven na ICU, kde `s` = `[	
p{Z}]` zahrnuje NBSP a U+2028 (ověřeno v ICU 72.1). Harness proto testuje obě normalizace (varianty `*-icu`) a pravidla s oběma počítají.
3. **Kandidáti (pořadí):** raw.filename, clientResolve.filename, behaviorHints.filename, behaviorHints.bingeGroup (≤ 1024 znaků, jen dev/1.2.0-beta.5), debridCacheStatus.cachedName, raw.torrentName, clientResolve.torrentName, name, title, description, parsed.rawTitle, parsedTitle, resolution, quality, codec, edition, audio (spojeno mezerou), channels, hdr, group, addonName. Prázdné vyřazeny, duplicity odstraněny, a je-li kandidátů víc než 1, **přidá se spojený kandidát** (všechny spojené mezerou).
4. **Filtr se aktivuje při shodě kteréhokoli kandidáta**; filtry se vyhodnocují nezávisle, nevidí výsledky ostatních.
5. **Deduplikace** podle `imageURL` (nebo názvu, je-li URL prázdná) – nikoli podle `groupId`. Dva filtry téže skupiny s různými obrázky se zobrazí oba.
6. **literalHint:** u vzoru bez `|` se může použít rychlé předfiltrování literálem. Všechny nové jazykové vzory obsahují `|`, takže hint je `null` (kontroluje build).
7. **Přehrávač (dvoufázový):** fáze 1 = `playbackMatchText` z dekodéru, např. `2160p 4K UHD HEVC H.265 H265 x265 DV DoVi Dolby Vision HDR HDR10 10bit DD+ DDP EAC3 Atmos 5.1 cs Čeština`; skupiny (`groupId`), které fáze 1 trefí, se ve fázi 2 (filename + název streamu) přeskočí. Kanály: 1→`1.0`, 2→`2.0`, 6→`5.1`, 8→`7.1`, jinak nic. Jméno jazyka je v **locale zařízení** (`Čeština`, `Czech`, `Tschechisch` …).
8. **Importy:** max. 3 URL (`STREAM_BADGE_IMPORT_LIMIT = 3`), aktivní je vždy **právě jedna**; nově přidaná URL se stává aktivní, ostatní zůstávají uložené jako Neaktivní. Přehrávač může mít vlastní balíček („Odznaky přehrávače“).
9. **Vykreslení:** výška obrázku 16 dp (`spacing.lg`), šířka 34–92 dp, `ContentScale.Fit`, dekódování ve 2× hustotě. → maximální poměr stran 5,75 : 1.

### Co nebylo možné ověřit
- **Android používá ICU regex** (libcore), ne OpenJDK. Testy běží na skutečném JDK `java.util.regex`. Pravidla se proto omezují na konstrukce shodné v obou enginech (viz DETECTION.md §Přenositelnost). Ověření na zařízení = samostatná povinná přejímka.
- Mobilní aplikace Nuvio (jiný repozitář) nebyla zkoumána; neplatí pro ni žádná tvrzení tohoto balíčku.
- Uživatelova přesná verze Nuvio a reálná problematická metadata zatím chybí.

## 2. Ostatní zdroje

| Zdroj | Stav / použití |
|---|---|
| leonevz/Elite-Badges (`b215231f30ec`) | **Repozitář nemá žádnou licenci** (GitHub API `license: null`, `/license` 404) → výchozí „všechna práva vyhrazena“. v2 proto jejich grafiku **nepoužívá**; v1 soubory zůstávají beze změny v `Badges/elite/` s creditem. |
| Barlow Semi Condensed (Google Fonts, `ofl/barlowsemicondensed`, commit `a04e6ec99c9a`) | SIL OFL 1.1, soubory + `OFL.txt` v `design/fonts/`. Redistribuce i vložení do obrázků povoleno. |
| @resvg/resvg-js 2.6.2 | MPL-2.0, jen vývojová závislost pro export PNG. |
| Nashorn (OpenJDK) | GPLv2+CE; lokálně součást JRE 8, v CI `org.openjdk.nashorn:nashorn-core:15.4` z Maven Central. Jen pro testy. |
| ISO 639-2 (loc.gov) | kódy `cze`/`ces`, `eng` – použity v tokenech. |
| MediaInfo Fields (mediaarea.net) | inspirace pro strukturované zápisy („Audio #1: Czech, AC-3, 6 channels“). |
| AIOStreams custom formatter, skoruppa/player-badges, kingsizew/badges, farizmohd70/FR-Badges, stremio.cz, r/Nuvio | pouze inspirace pro podoby vstupů (emoji sekce 🎧/💬/🌐, `Audio:`/`Subtitles:`), žádný převzatý kód ani grafika. |

## 3. Výchozí stav repozitáře (baseline)
- Výchozí commit `5390b67befc576276fccd78bc8d7c01eb1a6eea8`, `main/badges.json` SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d` (ověřeno proti raw URL na `main` – shodné). Kopie: `baseline/badges-5390b67.json`.
- 23 filtrů, 6 skupin, 23 PNG (10 vlastních + 13 Elite), 19,91 MB obrázků.
- Reprodukce chyb v1 na povinných příkladech: v1 splní **6/28** (tabulka v `tests/results/SUMMARY.md`), na celé sadě 619/1025.
- Výkon v1: nepřátelské vstupy 20–33 kB trvají 1–17 s na jeden stream (kvadratický backtracking ve vzorech 4K/1080p/720p).
