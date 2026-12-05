# Výsledky testů (generováno tools/summarize.mjs)

Zdroj: `tests/results/latest-jdk8-nuvio-1.1.1.json`, `tests/results/latest-jdk8-nuvio-dev-perf.json`, `tests/results/latest-jdk8-nuvio-dev.json`

## latest-jdk8-nuvio-1.1.1.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **1.1.1**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1148 PASS / 1151**, FAIL 0, zdokumentované limity s neshodou: 3
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 4523
- Baseline v1 (5390b67) na stejné sadě: 661/1151 (informativní)
- Video parita v2↔v1: 4523 variant, rozdílů 36, z toho neočekávaných 0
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
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| C23 | `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| C33 | `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename"` | CZ 5.1, CZ TIT | CZ 5.1, CZ TIT, EN 7.1 | ne |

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
| typicky stream (6 poli + spojeny kandidat) | 1.101 | 60.148 | 0.662 | 1.66 | en-generic 0.122, cz-generic 0.092, cz-20 0.083, 480p-sd 0.082 |
| dlouhy popis 10 kB (opakovany realisticky text) | 23.096 | 24.957 | 11.340 | 2.04 | en-20 4.528, cz-20 4.457, en-51 4.395, cz-71 4.359 |
| adversarial: 4000x "audio " | 177.901 | 187.873 | 4680.067 | 0.04 | cz-20 19.772, cz-71 19.666, en-20 19.413, cz-51 19.309 |
| adversarial: 3000x "CZ " bez kanalu | 50.590 | 54.564 | 695.649 | 0.07 | cz-tit 14.971, cz-generic 13.558, cz-20 3.294, cz-71 2.971 |
| adversarial: "Subtitles: " + 2000 jazyku | 20.342 | 20.655 | 526.888 | 0.04 | en-generic 5.701, 480p-sd 1.908, 720p-hd 1.62, 1080p-full-hd 1.251 |
| adversarial: 3000x "CZ DD+ DTS " bez kanalu | 80.617 | 82.050 | 8761.336 | 0.01 | cz-tit 10.413, 480p-sd 7.677, cz-generic 6.878, 720p-hd 6.778 |
| adversarial: 20 kB nahodne ASCII | 34.827 | 35.216 | 3831.792 | 0.01 | 480p-sd 4.686, 720p-hd 4.346, 1080p-full-hd 3.369, kinorip 2.579 |
| bingeGroup 1024 znaku | 2.657 | 2.937 | 12.143 | 0.22 | cz-tit 0.289, 480p-sd 0.286, 720p-hd 0.256, cz-generic 0.243 |

| Škálování (n → 2n → 4n) | medián ms | poměry |
|---|---|---|
| "audio " | 44.65 → 88.86 → 176.53 | 1.99, 1.99 |
| "CZ " bez kanalu | 16.28 → 32.64 → 65.58 | 2.00, 2.01 |
| "Audio: " + "CZ DD+ DTS " | 15.17 → 28.44 → 57.39 | 1.88, 2.02 |
| "Subtitles: " + seznam jazyku | 8.32 → 16.17 → 32.20 | 1.94, 1.99 |
| nahodne ASCII | 4.42 → 9.04 → 17.27 | 2.05, 1.91 |
| "WEB__________ " | 4.50 → 8.89 → 17.63 | 1.98, 1.98 |

## latest-jdk8-nuvio-dev.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **dev**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1148 PASS / 1151**, FAIL 0, zdokumentované limity s neshodou: 3
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 4523
- Baseline v1 (5390b67) na stejné sadě: 659/1151 (informativní)
- Video parita v2↔v1: 4523 variant, rozdílů 36, z toho neočekávaných 0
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
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| C23 | `{"name":"Audio: EN","title":"7.1 Release Notes","description":"Subtitles: CZ"}` | CZ TIT, EN | CZ TIT, EN, EN 7.1 | ne |
| C33 | `{"info":{"audioCodec":"AC-3","audioChannels":6},"languages":["cs","Ceco"],"streamFilename"` | CZ 5.1, CZ TIT | CZ 5.1, CZ TIT, EN 7.1 | ne |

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
- Variant 4484, přísných 4478: neshoda JVM↔ICU **0**, informativních neshod 0

