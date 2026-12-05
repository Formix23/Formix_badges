# STATUS – FORMIX Badges 2.0 Cinema Premium

**Stav: 2.0.0-beta.1 – BETA / NEOVĚŘENO NA ZAŘÍZENÍ** (5. 12. 2026)

| Oblast | Stav |
|---|---|
| `main` / produkční URL | beze změny, byte-identické s 5390b67 (SHA-256 `3b9c2463…876d`) |
| Beta balíček `badges-beta.json` | hotovo, 23 filtrů, 6 skupin, bez EN TIT |
| Detekce jazyků | hotovo; 1025 případů, 0 FAIL, 4 zdokumentované limity |
| Video pravidla | v1 + 3 zdokumentované změny; parita ověřena |
| Grafika | hotovo, 23 PNG, 0,78 MiB; čeká na uživatelskou přejímku |
| Testy JDK 8 (lokálně, skutečný `java.util.regex`) | PASS (dev i 1.1.1) |
| Testy JDK 11 / 17 (CI) | správnost PASS na obou (1021/1025, 0 FAIL); běhy #1–#3 selhaly jen na absolutním časovém limitu na sdílených runnerech; limit upraven (c006c5d), výsledek běhu #4 viz `docs/REPORT.md` §7 |
| Ověření na zařízení (Nuvio, Android ICU) | **NEPROVEDENO** – povinná samostatná přejímka |
| Audit Codex | čeká |
| Stabilní vydání | **NEPROVEDENO** – postup v `docs/RELEASE.md`, vyžaduje explicitní schválení |

## Blokery a neověřené body
1. **JDK 17 lokálně:** stažení JDK bylo v pracovním prostředí zamítnuto; lokální testy běží na JRE 8 (Nashorn `jjs`). Pokrytí JDK 11/17 zajišťuje CI.
2. **Android ICU regex:** Nuvio na zařízení používá ICU, ne OpenJDK. Pravidla používají jen společné konstrukce (kontroluje build), ale skutečné ověření je možné jen na zařízení.
3. **Reálná metadata:** od uživatele zatím nejsou skutečné problematické stream popisy; testy jsou syntetické podle tvaru výstupů běžných doplňků.
4. **Verze Nuvio uživatele** neznámá – harness pokrývá dev/1.2.0-beta.5 i stabilní 1.1.1.
5. Nelze slíbit 100% přesnost: pravidla vidí jen text, který doplněk dodá; známé limity v `docs/DETECTION.md` §8.

6. **CI výkon:** absolutní časy na sdílených runnerech kolísají; strojově nezávislá brána je poměr k v1 (≤ 0,25×). Další běhy jen kvůli kolísání se nespouštějí.

## Další kroky
1. Audit Codex (`docs/AUDIT.md`).
2. Uživatel vyzkouší betu (`docs/BETA_NAVOD.md`) a pošle případné chybné texty streamů.
3. Opravy → nová beta → po schválení vydání podle `docs/RELEASE.md`.
