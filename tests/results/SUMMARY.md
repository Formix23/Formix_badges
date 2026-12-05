# Výsledky testů (generováno tools/summarize.mjs)

Zdroj: `tests/results/latest-jdk8-nuvio-1.1.1.json`, `tests/results/latest-jdk8-nuvio-dev.json`

## latest-jdk8-nuvio-1.1.1.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **1.1.1**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1021 PASS / 1025**, FAIL 0, zdokumentované limity s neshodou: 4
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 3021
- Baseline v1 (5390b67) na stejné sadě: 621/1025 (informativní)
- Video parita v2↔v1: 3021 variant, rozdílů 21, z toho neočekávaných 0
- Výsledek běhu: **PASS**

| Sada | PASS | Celkem |
|---|---|---|
| 01-required | 28 | 28 |
| 02-edge-language | 102 | 104 |
| 03-streams | 18 | 20 |
| 04-player | 16 | 16 |
| 05-video | 40 | 40 |
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| E088 | `Johnny English 2.0` | ∅ | EN 2.0 | ne |
| E102 | `Subtitles: English, Deutsch, Français, Español, Italiano, Polski, Magyar, Čeština` | CZ TIT | ∅ | ne |
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| S013 | `{"name":"Formix CZ","clientResolve":{"stream":{"raw":{"parsed":{"audio":["DD+"],"channels"` | ∅ | CZ 5.1 | ne |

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

## latest-jdk8-nuvio-dev.json

- Java: **Oracle Corporation 1.8.0_513 (Java HotSpot(TM) 64-Bit Server VM)**, emulovaná pipeline Nuvio: **dev**
- Filtry: 23/23 zkompilováno skutečným `java.util.regex.Pattern`
- Případy: **1021 PASS / 1025**, FAIL 0, zdokumentované limity s neshodou: 4
- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): 3021
- Baseline v1 (5390b67) na stejné sadě: 619/1025 (informativní)
- Video parita v2↔v1: 3021 variant, rozdílů 21, z toho neočekávaných 0
- Výsledek běhu: **PASS**

| Sada | PASS | Celkem |
|---|---|---|
| 01-required | 28 | 28 |
| 02-edge-language | 102 | 104 |
| 03-streams | 18 | 20 |
| 04-player | 16 | 16 |
| 05-video | 40 | 40 |
| 90-generated | 817 | 817 |

**Zdokumentované limity** (očekávání = ideál, ne skutečnost):

| ID | Vstup | Ideál | Skutečnost | Shoda |
|---|---|---|---|---|
| E088 | `Johnny English 2.0` | ∅ | EN 2.0 | ne |
| E102 | `Subtitles: English, Deutsch, Français, Español, Italiano, Polski, Magyar, Čeština` | CZ TIT | ∅ | ne |
| S012 | `{"description":"Audio: CZ","behaviorHints":{"filename":"Movie.2020.CZ.5.1.mkv"}}` | CZ 5.1 | CZ, CZ 5.1 | ne |
| S013 | `{"name":"Formix CZ","clientResolve":{"stream":{"raw":{"parsed":{"audio":["DD+"],"channels"` | ∅ | CZ 5.1 | ne |

| Výkon (1 stream, 23 filtrů) | v2 průměr ms | v2 nejhorší ms | v1 průměr ms | poměr v2/v1 | nejpomalejší filtry v2 |
|---|---|---|---|---|---|
| typicky stream (6 poli + spojeny kandidat) | 1.030 | 2.409 | 0.636 | 1.62 | en-generic 0.117, cz-20 0.098, en-20 0.09, cz-71 0.09 |
| dlouhy popis 10 kB (opakovany realisticky text) | 32.546 | 34.699 | 11.974 | 2.72 | cz-20 6.838, en-20 6.729, cz-71 6.718, en-51 6.662 |
| adversarial: 4000x "audio " | 208.834 | 210.990 | 5873.933 | 0.04 | cz-generic 52.823, en-generic 51.24, cz-51 12.909, cz-20 12.867 |
| adversarial: 3000x "CZ " bez kanalu | 65.006 | 65.275 | 873.442 | 0.07 | cz-generic 24.416, cz-tit 8.19, cz-20 5.833, cz-51 5.798 |
| adversarial: "Subtitles: " + 2000 jazyku | 29.746 | 31.355 | 662.553 | 0.04 | en-generic 9.413, en-20 2.119, en-51 2.103, en-71 2.084 |
| adversarial: 3000x "CZ DD+ DTS " bez kanalu | 130.847 | 132.137 | 11077.883 | 0.01 | cz-generic 35.258, cz-20 11.42, cz-51 10.963, cz-71 10.938 |
| adversarial: 20 kB nahodne ASCII | 44.709 | 45.115 | 4169.673 | 0.01 | cz-generic 5.233, 480p-sd 5.131, 720p-hd 4.673, en-generic 4.542 |
| bingeGroup 1024 znaku | 4.306 | 5.408 | 13.103 | 0.33 | cz-generic 0.726, en-generic 0.681, 480p-sd 0.316, 720p-hd 0.297 |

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

