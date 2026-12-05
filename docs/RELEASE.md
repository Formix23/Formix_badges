# Postup stabilního vydání a rollbacku (připraveno, NEPROVEDENO)

Vydání smí proběhnout až po: (1) auditu Codex s verdiktem PASS nebo PASS S VÝHRADAMI bez blokujících výhrad, (2) přejímce uživatele na reálném zařízení, (3) **samostatném explicitním schválení vydání** uživatelem. Nic z toho není automatizované.

## Princip
Produkční URL `https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json` zůstává stejná – uživatelé nemusí nic měnit. Vydání = nahrazení obsahu `main/badges.json` vygenerovaným souborem s `imageURL` mířícími na `main`.

## Kroky vydání
1. Na větvi `v2-cinema-premium` ověřit zelené testy (lokálně i CI) a čistý strom.
2. Vytvořit větev `release/2.0.0` z `v2-cinema-premium`.
3. V `release.json` nastavit `"version": "2.0.0"`, `"assetRef": "main"`.
4. Vygenerovat produkční soubor přímo do `badges.json`:
   ```powershell
   node tools/build.mjs --asset-ref main --out badges.json
   ```
   (Kontrola existence obrázků proběhne lokálně; `Badges/v2/` musí být součástí stejného merge.)
5. Spustit testy proti novému `badges.json`:
   ```powershell
   jjs -J-Dfile.encoding=UTF-8 tests/harness/nuvio-harness.js -- --config badges.json --baseline baseline/badges-5390b67.json
   ```
6. Otevřít PR `release/2.0.0 → main`, zkontrolovat diff (jen `badges.json`, `Badges/v2/`, docs, nástroje; **žádné mazání** `Badges/elite/` a `Badges/custom/`), sloučit běžným merge (ne force-push, ne squash přepisující historii).
7. Po merge ověřit: raw `main/badges.json` vrací nový obsah (cache až ~5 min), všech 23 `imageURL` vrací 200 `image/png`.
8. Vytvořit tag `v2.0.0` na merge commitu. Starou verzi označit tagem `v1-final` na `5390b67` (pokud ještě není).

## Rollback
Stará verze je trvale dostupná: commit `5390b67`, kopie `baseline/badges-5390b67.json` (SHA-256 `3b9c2463…876d`), obrázky v1 zůstávají v `Badges/elite/` a `Badges/custom/`.

**Okamžitý rollback pro uživatele (bez zásahu do repozitáře):** v Nuvio přepnout aktivní URL na neměnnou adresu staré verze:
```text
https://raw.githubusercontent.com/Formix23/Formix_badges/5390b67befc576276fccd78bc8d7c01eb1a6eea8/badges.json
```

**Rollback produkční URL:** nový commit na `main` (přes PR), který vrátí `badges.json` na obsah baseline:
```powershell
git checkout -b rollback/v1 main
```
```powershell
git checkout 5390b67 -- badges.json
```
```powershell
git commit -m "Rollback badges.json na v1 (5390b67)"
```
Ověřit SHA-256 `3b9c2463bce1c5ed2d28b89d133144b2eb5411354c4cb898c5ca924f57ec876d`, otevřít PR, sloučit. Žádný `git revert` s force-push, žádný přepis historie. Protože v1 obrázky nebyly nikdy smazány, rollback funguje okamžitě.
