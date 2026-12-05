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
| typicky stream (6 poli + spojeny kandidat) | 1.040 | 2.146 | 0.602 | 1.73 | en-generic 0.123, cz-20 0.102, cz-71 0.095, en-20 0.094 |
| dlouhy popis 10 kB (opakovany realisticky text) | 33.098 | 35.244 | 12.295 | 2.69 | cz-71 6.885, cz-20 6.862, en-20 6.856, en-51 6.81 |
| adversarial: 4000x "audio " | 221.509 | 229.535 | 5815.474 | 0.04 | en-generic 55.283, cz-generic 54.942, cz-20 14.041, en-20 13.735 |
| adversarial: 3000x "CZ " bez kanalu | 67.783 | 69.059 | 862.731 | 0.08 | cz-generic 25.807, cz-tit 8.786, cz-20 5.952, cz-51 5.929 |
| adversarial: "Subtitles: " + 2000 jazyku | 30.720 | 31.305 | 654.297 | 0.05 | en-generic 9.563, en-71 2.24, en-20 2.238, en-51 2.218 |
| adversarial: 3000x "CZ DD+ DTS " bez kanalu | 134.744 | 136.775 | 10934.011 | 0.01 | cz-generic 36.409, cz-20 11.754, cz-71 11.269, cz-51 11.249 |
| adversarial: 20 kB nahodne ASCII | 45.832 | 46.987 | 4129.851 | 0.01 | cz-generic 5.744, 480p-sd 5.12, en-generic 4.737, 720p-hd 4.694 |
| bingeGroup 1024 znaku | 4.287 | 4.335 | 13.029 | 0.33 | cz-generic 0.749, en-generic 0.662, 480p-sd 0.303, 720p-hd 0.28 |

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

