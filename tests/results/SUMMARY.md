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
| typicky stream (6 poli + spojeny kandidat) | 1.042 | 2.132 | 0.629 | 1.65 | en-generic 0.12, cz-20 0.1, cz-71 0.093, en-20 0.092 |
| dlouhy popis 10 kB (opakovany realisticky text) | 32.960 | 36.020 | 12.623 | 2.61 | cz-71 6.905, en-20 6.796, cz-20 6.744, en-51 6.68 |
| adversarial: 4000x "audio " | 213.376 | 218.900 | 6102.734 | 0.03 | cz-generic 53.668, en-generic 53.056, cz-71 13.072, cz-20 13.005 |
| adversarial: 3000x "CZ " bez kanalu | 65.551 | 65.720 | 908.263 | 0.07 | cz-generic 24.744, cz-tit 8.042, cz-20 5.961, cz-51 5.779 |
| adversarial: "Subtitles: " + 2000 jazyku | 30.950 | 31.385 | 689.510 | 0.04 | en-generic 9.317, en-71 2.478, cz-generic 2.143, en-20 2.142 |
| adversarial: 3000x "CZ DD+ DTS " bez kanalu | 136.131 | 139.488 | 11590.745 | 0.01 | cz-generic 36.644, cz-20 11.947, cz-51 11.595, cz-71 11.132 |
| adversarial: 20 kB nahodne ASCII | 45.524 | 46.244 | 4390.664 | 0.01 | cz-generic 5.311, 480p-sd 5.118, 720p-hd 4.72, en-generic 4.603 |
| bingeGroup 1024 znaku | 4.266 | 4.361 | 13.426 | 0.32 | cz-generic 0.741, en-generic 0.662, 480p-sd 0.3, 720p-hd 0.275 |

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

