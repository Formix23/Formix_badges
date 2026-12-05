# Grafika – Cinema Premium design systém

**Stav:** schválený vizuální směr převeden do reprodukovatelného SVG systému. Finální podoba vyžaduje uživatelskou přejímku na zařízení.

## Zdroj a export
| Krok | Soubor |
|---|---|
| Design systém (geometrie kapsle, rámy, odlesky, ikony, vlajky, typografie, 23 specifikací) | `design/badge-system.mjs` |
| Export SVG → PNG + validace + náhledy | `tools/render-badges.mjs` (`npm run render`) |
| Vygenerované SVG (zdroj) | `design/svg/*.svg` |
| Runtime PNG (odkazuje na ně `badges-beta.json`) | `Badges/v2/*.png` |
| Náhledy | `design/preview/contact-sheet-dark.png`, `contact-sheet-light.png`, `small-scale-dark.png`, `small-scale-light.png` |
| Měření (rozměry, poměr, velikost, SHA-256) | `design/preview/manifest.json` |

Renderer `@resvg/resvg-js` 2.6.2 (přesná verze v `package-lock.json`) s vypnutými systémovými písmy – použijí se jen písma z `design/fonts/`, takže export je stejný na každém stroji. Šířka textu se měří skutečným vykreslením (getBBox), šířka kapsle se podle něj dopočítá.

## Konstrukce kapsle
- Výška **120 px** (Nuvio kreslí 16 dp a dekóduje ve 2× hustotě → 120 px dává rezervu i pro xxhdpi), průhledný okraj 4 px, plně oblé konce.
- Černé sklo `#0C0816 → #1B102A`, vnitřní záře v barvě akcentu podél obvodu, lesklý horní odlesk (maska s gradientem).
- Dvojitý tenký rám: vnější chrom (stříbrný lineární gradient), vnitřní akcent (fialový / dle štítku).
- Levá zóna: ikona v jemném halo kruhu; u CZ/EN integrovaná vlajka v levém oblém konci (správný poměr, ne deformovaná, ořez maskou kapsle) + reproduktor s vlnami.
- Tenká svislá dělicí linka, pak text: Barlow Semi Condensed ExtraBold, kovově stříbrný gradient `#FFFFFF → #F1EBF0 → #B9B0C2` s tmavým obrysem pro čitelnost na světlém pozadí.
- Poměr stran 2,3–4,5 (limit Nuvio 5,75 : 1 kontroluje export).

## Akcenty
| Štítky | Akcent | Ikona |
|---|---|---|
| CZ, CZ 2.0/5.1/7.1 | fialová `#9D4EDD` | vlajka ČR + reproduktor |
| EN, EN 2.0/5.1/7.1 | fialová | vlajka UK + reproduktor |
| CZ TIT | fialovo-růžová `#D16BEF` | titulková bublina se dvěma řádky (bez reproduktoru) |
| 4K | zlatá `#F1B95A`, zlatý text | monitor |
| 1080p / 720p / 480p | fialová / levandulová / stříbrná | monitor |
| HDR | duhové spektrum | tři barevné vrstvy |
| DOLBY VISION | stříbrno-fialová, **bez loga Dolby** | oko (vlastní symbol) |
| SDR | neutrální stříbrná | jednobarevné vrstvy |
| REMUX / BLU-RAY / WEB-DL / WEBRip / HDTV / DVD RIP | tyrkys / modrá / fialová / levandulová / jantar / stříbrná | filmový pás / disk / stažení / glóbus / TV / disk |
| KINO RIP | výrazná červená, varovný rám | výstražný trojúhelník |

Text „BLU-RAY“ (místo „Blu-ray Disc“) a „DOLBY VISION“ v menší velikosti zachovávají čitelnost při 16 dp; **názvy filtrů zůstaly beze změny**. Ochranné známky (logo Dolby, logo Blu-ray) nejsou použity – jen obecný text a vlastní ikony.

## Validace exportu (automaticky při každém `npm run render`)
- PNG RGBA (color type 6), výška 120, šířka dle obsahu, poměr ≤ 5,75;
- **průhledné rohy** (alfa = 0) – žádné pozadí kolem kapsle;
- unikátní názvy souborů, 23 kusů, odkazy z `badges-beta.json` existují (kontroluje `tools/build.mjs`).

## Velikost
| Sada | Velikost |
|---|---|
| v1 (13 Elite + 10 vlastních) | 19,91 MB |
| **v2 Cinema Premium (23 PNG)** | **801 KiB (0,78 MiB)** – v preferovaném pásmu 0,2–0,8 MB |

Jednotlivé soubory 27–43 KiB. SVG by bylo menší, ale podpora SVG v Nuvio `AsyncImage` není ověřená → runtime zůstává PNG.

## Čitelnost
`design/preview/small-scale-*.png` ukazuje štítky ve výšce 16, 20, 32 a 40 px na tmavém i světlém pozadí. Při 16 px zůstává čitelný jazyk i kanály (CZ 5.1 vs. CZ 7.1); jemné efekty (odlesk, záře) jsou při této velikosti potlačené, což je záměr – čitelnost má přednost.

## Licence
- Písmo Barlow Semi Condensed – SIL Open Font License 1.1 (`design/fonts/OFL.txt`); vložení do obrázků i redistribuce povoleny.
- Geometrie kapslí a ikon – původní dílo tohoto repozitáře.
- Vlajky ČR a UK – státní symboly nakreslené podle geometrického předpisu.
- Původní grafika v `Badges/elite/` a `Badges/custom/` zůstává beze změny (main ji používá).
