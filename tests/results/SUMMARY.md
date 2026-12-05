# Výsledky testů (generováno tools/summarize.mjs)

Zdroj: `tests/results/latest-jdk8-nuvio-1.1.1.json`, `tests/results/latest-jdk8-nuvio-dev-perf.json`, `tests/results/latest-jdk8-nuvio-dev.json`

## latest-jdk8-nuvio-1.1.1.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **1.1.1**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1220 PASS / 1232**, FAIL 0, zdokumentované limity s neshodou: 12
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 4827
- Baseline v1 (5390b67) na stejné sadě: 677/1232 (informativní)
- Video parita v2↔v1: 4827 variant, rozdílů 38, z toho neočekávaných 0
- Výsledek běhu: **PASS**

| Sada | PASS | Celkem |
|---|---|---|
| 01-required | 28 | 28 |
| 02-edge-language | 104 | 104 |
| 03-streams | 19 | 20 |
| 04-player | 16 | 16 |
| 05-video | 40 | 40 |
| 06-codex-audit | 50 | 52 |
| 07-beta2-edge | 74 | 74 |
| 08-codex-beta2 | 72 | 81 |
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| C23 | `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| C33 | `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename"` | CZ 5.1, CZ TIT | CZ 5.1, CZ TIT, EN 7.1 | ne |
| D20 | `Subtitles: EN 5.1 / CZ dabing 2.0` | CZ 2.0 | ∅ | ne |
| D21 | `Subtitles: EN audio commentary transcript, Czech` | CZ TIT | ∅ | ne |
| D35 | `No subtitles: EN, CZ subtitles` | ∅ | CZ TIT | ne |
| D39 | `{"subtitles":[{"lang":"en"}],"metadata":{"language":"cs"}}` | ∅ | CZ | ne |
| D52 | `Audio: EN 2.0 \| Subs: CZ` | CZ TIT, EN 2.0 | EN 2.0 | ne |
| D54 | `Audio: EN 2.0 \| Subs : CZ` | CZ TIT, EN 2.0 | EN 2.0 | ne |
| D56 | `{"behaviorHints":{"filename":"Movie.1080p.WEB-DL.mkv"},"description":"Audio: EN 5.1","addo` | EN 5.1 | CZ, EN 5.1 | ne |
| D58 | `{"name":"Audio: EN","title":"7.1","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| X03 | `{"behaviorHints":{"filename":"Movie.1080p.CAM.mkv"},"description":"Source: WEB-DL"}` | 1080p Full HD, WEB-DL | 1080p Full HD, KINO RIP, WEB-DL | ne |

**Povinné příklady (§5) – v2 vs. baseline v1** (varianta description):

| ID | Vstup | Očekáváno | v2 | v1 |
|---|---|---|---|---|
| R01 | `CZ titulky` | CZ TIT | CZ TIT ✅ | CZ TIT ✅ |
| R02 | `EN audio / CZ titulky` | CZ TIT, EN | CZ TIT, EN ✅ | CZ, CZ TIT, EN ❌ |
| R03 | `Audio: EN 5.1 / Subtitles: CZ` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ TIT, EN 5.1 ✅ |
| R04 | `Audio: CZ 5.1 / Subtitles: EN` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1, CZ TIT ❌ |
| R05 | `Audio: EN 5.1⏎Subtitles: CZ` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ 5.1, CZ TIT, EN 5.1 ❌ |
| R06 | `Audio: CZ⏎Subs: EN` | CZ | CZ ✅ | CZ, CZ TIT, EN ❌ |
| R07 | `Audio: CZ 5.1 / EN 2.0` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0 ✅ |
| R08 | `Audio: EN 5.1, CZ 2.0` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, CZ 5.1, EN 5.1 ❌ |
| R09 | `Audio: CZ / EN 5.1` | CZ, EN 5.1 | CZ, EN 5.1 ✅ | EN 5.1 ❌ |
| R10 | `Audio: CZ 5.1 / EN` | CZ 5.1, EN | CZ 5.1, EN ✅ | CZ 5.1 ❌ |
| R11 | `🎧 🇬🇧 5.1 💬 🇨🇿` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ 5.1, CZ TIT, EN 5.1 ❌ |
| R12 | `🎧 🇨🇿 5.1 💬 🇬🇧` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1, EN 5.1 ❌ |
| R13 | `Český dabing` | CZ | CZ ✅ | ∅ ❌ |
| R14 | `CZ dabing + CZ titulky` | CZ, CZ TIT | CZ, CZ TIT ✅ | CZ TIT ❌ |
| R15 | `CZtit` | CZ TIT | CZ TIT ✅ | ∅ ❌ |
| R16 | `Subtitles: 🇨🇿` | CZ TIT | CZ TIT ✅ | ∅ ❌ |
| R17 | `Audio: cs 5.1` | CZ 5.1 | CZ 5.1 ✅ | ∅ ❌ |
| R18 | `Audio: CZ 5.1 GB` | CZ | CZ ✅ | CZ 5.1 ❌ |
| R19 | `EN subtitles` | ∅ | ∅ ✅ | ∅ ✅ |
| R20 | `No CZ subtitles` | ∅ | ∅ ✅ | CZ TIT ❌ |
| R21 | `bez CZ titulků` | ∅ | ∅ ✅ | ∅ ✅ |
| R22 | `Audio: French / Subtitles: CZ` | CZ TIT | CZ TIT ✅ | CZ, CZ TIT ❌ |
| R23 | `MULTI, DUAL AUDIO, 5.1 GB` | ∅ | ∅ ✅ | ∅ ✅ |
| R24 | `Movie.CZ.5.1.EN.2.0` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0, EN 5.1 ❌ |
| R25 | `Movie.EN.5.1.CZ.2.0` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, CZ 5.1, EN 5.1 ❌ |
| R26 | `Subtitles: CZ 5.1` | CZ TIT | CZ TIT ✅ | CZ 5.1, CZ TIT ❌ |
| R27 | `Audio: CZ 5.1.2` | CZ | CZ ✅ | CZ 5.1 ❌ |
| R28 | `Audio: EN / 7.1 GB` | EN | EN ✅ | EN 7.1 ❌ |

## latest-jdk8-nuvio-dev-perf.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **dev**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Samostatný výkonový běh (`--perf`): případy správnosti se v něm nevyhodnocují.
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 0
- Baseline v1 (5390b67) na stejné sadě: 0/0 (informativní)
- Video parita v2↔v1: 0 variant, rozdílů 0, z toho neočekávaných 0
- Výsledek běhu: **PASS**

| Sada | PASS | Celkem |
|---|---|---|


| Výkon (1 stream, 23 filtrů) | v2 průměr ms | v2 nejhorší ms | v1 průměr ms | poměr v2/v1 | nejpomalejší filtry v2 |
|---|---|---|---|---|---|
| typicky stream (6 poli + spojeny kandidat) | 1.204 | 3.585 | 0.658 | 1.83 | cz-20 0.135, en-20 0.13, cz-71 0.122, en-51 0.12 |
| dlouhy popis 10 kB (opakovany realisticky text) | 52.089 | 54.190 | 10.612 | 4.91 | en-20 11.708, cz-20 11.63, en-51 11.493, cz-71 11.486 |
| adversarial: 4000x "audio " | 352.697 | 361.994 | 4654.078 | 0.08 | cz-51 43.123, cz-20 41.805, cz-71 41.07, en-71 40.981 |
| adversarial: 3000x "CZ " bez kanalu | 52.387 | 52.792 | 690.339 | 0.08 | cz-tit 15.605, cz-generic 13.323, cz-20 3.517, cz-51 3.184 |
| adversarial: "Subtitles: " + 2000 jazyku | 32.231 | 70.780 | 522.936 | 0.06 | en-generic 6.529, 480p-sd 1.887, 720p-hd 1.695, 1080p-full-hd 1.337 |
| adversarial: 3000x "CZ DD+ DTS " bez kanalu | 91.588 | 92.289 | 8730.787 | 0.01 | cz-tit 11.883, cz-generic 8.248, 480p-sd 8.044, 720p-hd 7.326 |
| adversarial: 20 kB nahodne ASCII | 42.806 | 43.504 | 3822.757 | 0.01 | 480p-sd 5.045, 720p-hd 4.683, 1080p-full-hd 3.573, kinorip 2.857 |
| bingeGroup 1024 znaku | 2.962 | 3.041 | 12.258 | 0.24 | cz-tit 0.339, 480p-sd 0.294, cz-generic 0.279, 720p-hd 0.268 |

| Škálování (n → 2n → 4n) | medián ms | poměry |
|---|---|---|
| "audio " | 88.32 → 173.97 → 347.43 | 1.97, 2.00 |
| "CZ " bez kanalu | 17.50 → 34.49 → 68.89 | 1.97, 2.00 |
| "Audio: " + "CZ DD+ DTS " | 17.54 → 31.48 → 58.56 | 1.79, 1.86 |
| "Subtitles: " + seznam jazyku | 8.82 → 17.45 → 33.84 | 1.98, 1.94 |
| nahodne ASCII | 5.07 → 10.67 → 20.01 | 2.10, 1.87 |
| "WEB__________ " | 4.78 → 9.37 → 18.64 | 1.96, 1.99 |

## latest-jdk8-nuvio-dev.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **dev**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1220 PASS / 1232**, FAIL 0, zdokumentované limity s neshodou: 12
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 4827
- Baseline v1 (5390b67) na stejné sadě: 675/1232 (informativní)
- Video parita v2↔v1: 4827 variant, rozdílů 38, z toho neočekávaných 0
- Výsledek běhu: **PASS**

| Sada | PASS | Celkem |
|---|---|---|
| 01-required | 28 | 28 |
| 02-edge-language | 104 | 104 |
| 03-streams | 19 | 20 |
| 04-player | 16 | 16 |
| 05-video | 40 | 40 |
| 06-codex-audit | 50 | 52 |
| 07-beta2-edge | 74 | 74 |
| 08-codex-beta2 | 72 | 81 |
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| C23 | `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| C33 | `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename"` | CZ 5.1, CZ TIT | CZ 5.1, CZ TIT, EN 7.1 | ne |
| D20 | `Subtitles: EN 5.1 / CZ dabing 2.0` | CZ 2.0 | ∅ | ne |
| D21 | `Subtitles: EN audio commentary transcript, Czech` | CZ TIT | ∅ | ne |
| D35 | `No subtitles: EN, CZ subtitles` | ∅ | CZ TIT | ne |
| D39 | `{"subtitles":[{"lang":"en"}],"metadata":{"language":"cs"}}` | ∅ | CZ | ne |
| D52 | `Audio: EN 2.0 \| Subs: CZ` | CZ TIT, EN 2.0 | EN 2.0 | ne |
| D54 | `Audio: EN 2.0 \| Subs : CZ` | CZ TIT, EN 2.0 | EN 2.0 | ne |
| D56 | `{"behaviorHints":{"filename":"Movie.1080p.WEB-DL.mkv"},"description":"Audio: EN 5.1","addo` | EN 5.1 | CZ, EN 5.1 | ne |
| D58 | `{"name":"Audio: EN","title":"7.1","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| X03 | `{"behaviorHints":{"filename":"Movie.1080p.CAM.mkv"},"description":"Source: WEB-DL"}` | 1080p Full HD, WEB-DL | 1080p Full HD, KINO RIP, WEB-DL | ne |

**Povinné příklady (§5) – v2 vs. baseline v1** (varianta description):

| ID | Vstup | Očekáváno | v2 | v1 |
|---|---|---|---|---|
| R01 | `CZ titulky` | CZ TIT | CZ TIT ✅ | CZ TIT ✅ |
| R02 | `EN audio / CZ titulky` | CZ TIT, EN | CZ TIT, EN ✅ | CZ, CZ TIT, EN ❌ |
| R03 | `Audio: EN 5.1 / Subtitles: CZ` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ TIT, EN 5.1 ✅ |
| R04 | `Audio: CZ 5.1 / Subtitles: EN` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1, CZ TIT ❌ |
| R05 | `Audio: EN 5.1⏎Subtitles: CZ` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ 5.1, CZ TIT, EN 5.1 ❌ |
| R06 | `Audio: CZ⏎Subs: EN` | CZ | CZ ✅ | CZ, CZ TIT, EN ❌ |
| R07 | `Audio: CZ 5.1 / EN 2.0` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0 ✅ |
| R08 | `Audio: EN 5.1, CZ 2.0` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, CZ 5.1, EN 5.1 ❌ |
| R09 | `Audio: CZ / EN 5.1` | CZ, EN 5.1 | CZ, EN 5.1 ✅ | EN 5.1 ❌ |
| R10 | `Audio: CZ 5.1 / EN` | CZ 5.1, EN | CZ 5.1, EN ✅ | CZ 5.1 ❌ |
| R11 | `🎧 🇬🇧 5.1 💬 🇨🇿` | CZ TIT, EN 5.1 | CZ TIT, EN 5.1 ✅ | CZ 5.1, CZ TIT, EN 5.1 ❌ |
| R12 | `🎧 🇨🇿 5.1 💬 🇬🇧` | CZ 5.1 | CZ 5.1 ✅ | CZ 5.1, EN 5.1 ❌ |
| R13 | `Český dabing` | CZ | CZ ✅ | ∅ ❌ |
| R14 | `CZ dabing + CZ titulky` | CZ, CZ TIT | CZ, CZ TIT ✅ | CZ TIT ❌ |
| R15 | `CZtit` | CZ TIT | CZ TIT ✅ | ∅ ❌ |
| R16 | `Subtitles: 🇨🇿` | CZ TIT | CZ TIT ✅ | ∅ ❌ |
| R17 | `Audio: cs 5.1` | CZ 5.1 | CZ 5.1 ✅ | ∅ ❌ |
| R18 | `Audio: CZ 5.1 GB` | CZ | CZ ✅ | CZ 5.1 ❌ |
| R19 | `EN subtitles` | ∅ | ∅ ✅ | ∅ ✅ |
| R20 | `No CZ subtitles` | ∅ | ∅ ✅ | CZ TIT ❌ |
| R21 | `bez CZ titulků` | ∅ | ∅ ✅ | ∅ ✅ |
| R22 | `Audio: French / Subtitles: CZ` | CZ TIT | CZ TIT ✅ | CZ, CZ TIT ❌ |
| R23 | `MULTI, DUAL AUDIO, 5.1 GB` | ∅ | ∅ ✅ | ∅ ✅ |
| R24 | `Movie.CZ.5.1.EN.2.0` | CZ 5.1, EN 2.0 | CZ 5.1, EN 2.0 ✅ | CZ 5.1, EN 2.0, EN 5.1 ❌ |
| R25 | `Movie.EN.5.1.CZ.2.0` | CZ 2.0, EN 5.1 | CZ 2.0, EN 5.1 ✅ | CZ 2.0, CZ 5.1, EN 5.1 ❌ |
| R26 | `Subtitles: CZ 5.1` | CZ TIT | CZ TIT ✅ | CZ 5.1, CZ TIT ❌ |
| R27 | `Audio: CZ 5.1.2` | CZ | CZ ✅ | CZ 5.1 ❌ |
| R28 | `Audio: EN / 7.1 GB` | EN | EN ✅ | EN 7.1 ❌ |

## ICU (tests/results/icu-check.json)

- ICU 72.1.0 (Windows icu.dll): chyby kompilace 0, chyby běhu 0
- Variant 4788, přísných 4773: neshoda JVM↔ICU **0**, informativních neshod 6

