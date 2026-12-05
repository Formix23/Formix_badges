# Beta návod – vyzkoušení FORMIX Badges 2.0 v Nuvio

> **BETA / NEOVĚŘENO NA ZAŘÍZENÍ.** Stabilní verze na `main` se tím nemění a dál funguje.

## URL beta balíčku
Doporučená – **beta.2** (neměnná, vždy přesně tato verze, nepostihne ji cache větve):
```text
https://raw.githubusercontent.com/Formix23/Formix_badges/e72151843b523a43cbe3080033051001f35212cc/badges-beta.json
```
Pokud máte uloženou URL beta.1 (`…/ac82e0c…/badges-beta.json`), nahraďte ji touto (Nuvio dovolí uložit 3 URL, aktivní je jedna).
Alternativa (vždy nejnovější stav testovací větve; GitHub ji může několik minut cachovat):
```text
https://raw.githubusercontent.com/Formix23/Formix_badges/v2-cinema-premium/badges-beta.json
```
Stabilní verze (návrat):
```text
https://raw.githubusercontent.com/Formix23/Formix_badges/main/badges.json
```

## Zapnutí bety (Android TV / Google TV, NuvioTV)
1. **Nastavení → Styl Fusion → URL odznaků Fusion.**
2. Přidat URL beta balíčku a potvrdit. Nuvio dovolí uložit až 3 URL, **aktivní je vždy právě jedna** – nově přidaná se stane **Aktivní**, stará stabilní zůstane uložená jako **Neaktivní**. Není tedy potřeba nic mazat a obě verze se nesčítají.
3. Pokud máte zvlášť nastavené **Odznaky přehrávače**, zvolte **Stejné jako odznaky streamů** (nebo tam beta URL přidejte také), jinak přehrávač dál ukazuje staré štítky.
4. Otevřete seznam streamů libovolného filmu. Pokud se zobrazují staré obrázky, aplikaci zavřete a spusťte znovu (obrázky se cachují).

## Návrat na stabilní verzi
**Nastavení → Styl Fusion → URL odznaků Fusion** → u stabilní URL (`…/main/badges.json`) zvolte **Aktivní**. Betu můžete ponechat jako Neaktivní nebo ji smazat. Pokud jste stabilní URL smazali, přidejte ji znovu (adresa výše).

## Co sledovat a nahlásit
- stream, kde chybí CZ / CZ TIT, přestože film český dabing / titulky má (falešně negativní);
- stream, kde se CZ nebo EN objeví, ale stopa neexistuje (falešně pozitivní) – nejzávažnější;
- čitelnost štítků na vaší televizi (vzdálenost gauče), barvy, ořez;
- verze Nuvio (Nastavení → O aplikaci) a model zařízení.

U chybného streamu pomůže opsat **přesný text** popisu streamu (název souboru, řádek s Audio/Subtitles nebo vlajkami). Neposílejte odkazy na soubory ani přihlašovací údaje.

## Co dělá beta jinak než stabilní verze
- CZ/EN se hledá jen v **audio kontextu** (Audio:, 🎧, 🌐, dabing, tečková konvence `.CZ.`), ne kdekoli v textu → zmizí falešné CZ z titulků, domén `.cz`, názvů filmů;
- kanály patří jen jazyku, u kterého jsou uvedené; `5.1.2`, `5.1 GB` apod. se za kanály nepovažují;
- CZ TIT jen při skutečných českých titulcích, ne u „forced“ nebo negace („bez CZ titulků“);
- stejné názvy a skupiny štítků (23), žádný EN TIT, nová grafika Cinema Premium (0,8 MB místo 19,9 MB);
- beta.2 navíc: anglické/české titulky nikdy nevytvoří zvuk, velikosti a hodnocení se nečtou jako kanály, „unavailable“/„n/a“ u stopy ji vyřadí, KINO RIP se neukáže u WEB-DL/Blu-ray/REMUX ani u `MPEG-TS`, lepší rozpoznání jazyků v přehrávači v jiných jazycích systému.
Podrobnosti: `docs/DETECTION.md`.
