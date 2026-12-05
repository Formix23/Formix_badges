# FORMIX Badges 2.0 – Cinema Premium Edition (BETA)

> Tato větev (`v2-cinema-premium`) je **testovací**. Stav: **2.0.0-beta.3 – BETA / NEOVĚŘENO NA ZAŘÍZENÍ** – viz [STATUS.md](STATUS.md) a [docs/BETA3_REPORT.md](docs/BETA3_REPORT.md).
> Stabilní verze zůstává beze změny na `main`.

Balíček štítků (badges) pro **NuvioTV** – rozpoznává **český a anglický zvuk** (CZ / EN, 2.0 / 5.1 / 7.1), **české titulky** (CZ TIT), rozlišení, HDR/Dolby Vision a zdroj (REMUX … KINO RIP).

![Náhled štítků](design/preview/contact-sheet-dark.png)

## URL do Nuvio
| | URL |
|---|---|
| **Beta 2.0 (beta.3, neměnná)** | `https://raw.githubusercontent.com/Formix23/Formix_badges/4ef88911877b3859e8c105d2909d373e11db6826/badges-beta.json` |
| Beta – nejnovější stav větve | `https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json` |
| Stabilní (beze změny) | `https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json` |

Jak betu zapnout a jak se vrátit: **[docs/BETA_NAVOD.md](docs/BETA_NAVOD.md)** (Nastavení → Styl Fusion → URL odznaků Fusion).

## Štítky (23)
- **Zvuk:** CZ, CZ 2.0, CZ 5.1, CZ 7.1, EN, EN 2.0, EN 5.1, EN 7.1 (obecné CZ/EN = jazyk doložen, kanály ne – nic se nevymýšlí)
- **Titulky:** CZ TIT (EN TIT záměrně není)
- **Rozlišení:** 4K Ultra HD, 1080p Full HD, 720p HD, 480p SD
- **Obraz:** HDR (HDR/HDR10/HDR10+/HLG), Dolby Vision, SDR
- **Zdroj:** REMUX, Blu-ray Disc, WEB-DL, WEBRip, HDTV, DVD RIP, KINO RIP (varování)

## Dokumentace
| Dokument | Obsah |
|---|---|
| [docs/BETA3_REPORT.md](docs/BETA3_REPORT.md) | **report beta.3**: opravy po auditu beta.2 (B2-01…B2-08), odložené případy, výsledky |
| [docs/CODEX_AUDIT_BETA2.md](docs/CODEX_AUDIT_BETA2.md) | audit Codex beta.2 (verdikt FAIL) |
| [docs/BETA2_REPORT.md](docs/BETA2_REPORT.md) | report beta.2: nálezy auditu A1–A7, výsledky, limity, výkon, ICU, CI |
| [docs/CODEX_AUDIT_BETA1.md](docs/CODEX_AUDIT_BETA1.md) | audit Codex beta.1 (verdikt FAIL) |
| [docs/REPORT.md](docs/REPORT.md) | závěrečný report beta.1 (historie) |
| [docs/DETECTION.md](docs/DETECTION.md) | jak detekce funguje, politiky, známé limity |
| [docs/DESIGN.md](docs/DESIGN.md) | grafický systém, export, velikost, licence |
| [docs/TESTING.md](docs/TESTING.md) | spuštění testů, harness, sady |
| [docs/RESEARCH.md](docs/RESEARCH.md) | připnuté zdroje Nuvio (SHA), fakta, baseline |
| [docs/AUDIT.md](docs/AUDIT.md) | podklady pro nezávislý audit |
| [docs/RELEASE.md](docs/RELEASE.md) | postup vydání a rollbacku (neprovedeno) |
| [CHANGELOG.md](CHANGELOG.md), [STATUS.md](STATUS.md), [LICENSES.md](LICENSES.md) | změny, stav, licence |

## Pro vývojáře
```powershell
npm ci
```
```powershell
npm run build
```
```powershell
npm run render
```
```powershell
npm test
```
```powershell
npm run test:perf
```
```powershell
npm run test:icu
```
- `src/language-rules.mjs`, `src/filters.mjs` – zdroj pravidel; `badges-beta.json` je **generovaný**, ručně ho neupravujte.
- `design/badge-system.mjs` – SVG design systém; `Badges/v2/` generované PNG.
- `tests/` – harness nad skutečným `java.util.regex` + 1151 případů (vč. 52 z auditu Codex); ICU kontrola `tools/icu-check.mjs`; výsledky `tests/results/SUMMARY.md`.

## Struktura
```
badges.json              stabilní v1 (main, nesahat)
badges-beta.json         beta 2.0 (generováno)
baseline/                kopie v1 pro testy
Badges/elite, custom/    grafika v1 (beze změny)
Badges/v2/               grafika 2.0
design/                  SVG systém, fonty, náhledy
src/ tools/ tests/ docs/
```

## Credit
Původní Elite grafika (používaná verzí 1 na `main`): [`leonevz/Elite-Badges`](https://github.com/leonevz/Elite-Badges). Grafika 2.0 je původní práce; písmo Barlow Semi Condensed (SIL OFL 1.1).
