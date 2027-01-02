# Veľká kapustová krádež

Ironická 3D hra v štýle GTA z Kysúc. Vrátil si sa z fabriky v Nemecku, máš 40 €, dedkovu valašku a hlad. Kapustnica je zakázaná, prasatá sú osedlané a primátor má nový plagát.

![Farma v štýle pohľadnice](img/uvod.jpg)

Beží v prehliadači na počítači, tablete aj mobile. Nič sa neinštaluje ani neprekladá.

## Spustenie

Hra je statická stránka s ES modulmi, preto potrebuje obyčajný webový server (dvojklik na `index.html` nestačí):

```bash
npx serve .
# alebo
python3 -m http.server 8000
```

Three.js a cannon-es sa načítajú z jsDelivr, takže treba internet.

### GitHub Pages

Hra beží na https://matokoplok47.github.io/velka-kapustova-kradez/

Nastavenie: **Settings → Pages → Deploy from a branch**, vetva `main`, priečinok `/ (root)`. Každá zmena vo vetve `main` sa potom zverejní sama.

### Na mobile

Otvor stránku a daj **Zdieľať → Pridať na plochu**. Hra sa potom spúšťa na celú obrazovku.

## Ovládanie

| | Počítač | Dotyk |
|---|---|---|
| Pohyb | WASD, Shift beh | ľavý palec, kdekoľvek vľavo |
| Kamera | myš | ťahanie vpravo, otáča sa aj sama |
| Úder, zbraň | ľavé tlačidlo, 1 až 6 | veľké červené tlačidlo, Zbraň |
| Hod valaškou | pravé tlačidlo alebo Q | Hod |
| Vojsť, pokecať, nasadnúť | E, F | žlté tlačidlo |
| Auto | W a S | PLYN a BRZDA |
| Taška, mapa, pauza | I, M, Esc | Taška, ťuk na minimapu, II |
| Zápisník (impérium, dom, vojna, odznaky) | Z | Taška → Zápisník |
| Fotoaparát | B | Taška → Foto |
| Rádio v aute | R | ťuk na názov auta dole |
| Zväčšiť, naležato | Celá obrazovka v pauze | tlačidlo so štyrmi rohmi pri mapke |
| Štýl grafiky | Pauza → Štýl | Pauza → Štýl |
| Nápad alebo bug | N | Nápad |

## Čo sa dá robiť okrem misií

- **Uložené hry:** štyri miesta, kopírovanie a záloha pred každým koncom; hotové misie sa dajú hrať znova zo Zápisníka
- **Nákupné centrá:** Zóna pod kopcom v Čadci, Obchodný dom v Krásne, Hobby Ložisko v KNM a Žilmall, každé s iným tovarom
- **Kapustové impérium:** záhony pri starkinom dome, vlastné recepty, predajcovia v štyroch mestách
- **Starkin dom:** z ruiny na sídlo s garážou a skrýšou
- **Schopnosti:** sila, šoférovanie, výrečnosť a výdrž na slivovicu rastú tým, čo robíš
- **Vlastné autá:** autobazár v Čadci, Golf, čip, výfuk a lakovňa v Automege nad KYSZDROJOM
- **Oblečenie, účesy a brady:** v každom meste iné (KNM moderne, Čadca po starom), najprv sa v tom vidíš, až potom platíš, kúpené je doma v šatníku
- **Lúpeže:** plánujú sa pri stole v starkinom dome
- **Vojna dedín:** deväť štvrtí v Krásne, Čadci a KNM
- **Preteky** u Jančiho Turba pri štadióne, **kolky** v kolkárni, **oko** v Lapeku
- **Album pohľadníc, odznaky, tajomstvá a štyri konce**
- Počasie s blatom a povodňou, ľudia s denným režimom, Rádio Kysuce a viditeľné škody na autách aj domoch
- **Rádio Kysuce:** nahraté vstupy, súťaže, v ktorých sa volajúci hádajú, reklamy, správy podľa toho, čo si vyviedol, a skutočné pesničky

## Štýly grafiky

Hlavný štýl je **Pohľadnica 1972**. Ostatné sa zapínajú samy:

| Štýl | Kedy |
|---|---|
| Svadba na VHS | misia uja Laca, svadba na námestí, po slivovici |
| Budovateľský plagát | Akcia Z, šichta v KOMADe, primátorove plagáty |
| Prvá PlayStation | Hra roku 1998, UFO nad dolinou |
| Modrotlač | Babkina zástera, smrť |
| Podmaľba na skle | po kapustnici |
| Komiks | derby, finále, zápas, zlodej |
| Vážna dráma | medveď Vendelín, kamión, 4 a viac klobás hanby |
| Večerníček | každý deň o 18:45 |
| Maketa z pivnice | hore na rozhľadni |

Vypnúť sa to dá v Ovládaní.

## Kde čo je

| Súbor | Obsah |
|---|---|
| `js/layout.js` | mapa: cesty, rieky, polohy a natočenie budov |
| `js/world.js` | terén, budovy, mestá, stromy, voda, obloha |
| `js/styles.js` | grafické štýly a kedy sa prepínajú |
| `js/core.js` | stavebnica modelov, shadery, častice, zničiteľné veci |
| `js/actors.js` | ľudia, zvieratá, vozidlá |
| `js/missions.js`, `quests.js`, `specials.js` | misie, postavy, udalosti |
| `js/places.js`, `krasno.js` | interiéry, obchody, zápas, pohreby |
| `js/extra.js` | povesť, valaška, taška, automaty, šichta |
| `js/cesty.js`, `lots.js` | chodníky, parcely |
| `js/skody.js`, `pocasie.js`, `rezim.js`, `ohlas.js`, `radio.js` | škody, počasie, denný režim, klebety, rádio a dabing |
| `js/postup.js`, `dvor.js` | zápisník, schopnosti, dom, impérium, dvor so zvieratami |
| `js/minihry.js`, `foto.js`, `pribeh.js` | kolky, oko, preteky, album, lúpeže, vojna, konce, odznaky |
| `js/obleky.js`, `garaz.js`, `obchody.js` | oblečenie a kabínka, vlastné autá a tuning, Tesco, KYSZDROJ, Automega |
| `js/mesta.js`, `moda.js`, `okres.js` | podniky, miestni a misie v Čadci a KNM, obchody s oblečením, okresný úrad |
| `js/cadca.js` | centrum Čadce podľa Street View, čínsky obchod |
| `js/centra.js` | stanica v Čadci s okolím, nákupné centrá v Čadci, Krásne, KNM a Žiline |
| `js/krasnoplus.js` | bytovky, vežiaky, škôlka, ihriská a ďalšie domy v Krásne podľa satelitu |
| `js/oscadnica.js` | tunel Horelica, Horelica po starej, Oščadnica, smerové tabule a závory na konci sveta |
| `js/arena.js` | MM aréna s okolím a hokejové minihry |
| `js/vysky.js` | skutočný reliéf Kysúc, lesy, názvy vrchov a osád |
| `js/znacky.js` | dopravné značky, názvy ulíc, priechody, zvodidlá, chaty v osadách, vrcholy |
| `js/auta.js` | druhy áut, zaparkované autá, cyklisti, opitý vodič |
| `js/zdravie.js` | zdravotné stredisko v Krásne a nemocnica v Čadci |
| `js/uvod.js`, `hry.js` | úvodná scéna, uložené hry a opakovanie misií |
| `js/doprava.js` | hustota premávky podľa hodín, semafor na moste cez Bystricu |
| `js/vysielanie.js`, `radio/` | program rádia a nahrávky |
| `js/screen.js` | veľkosť plochy a hra naležato |
| `js/vozovka.js` | povrch ciest: asfalt, čiary a krajnice podľa triedy cesty |
| `js/mesto.js` | premávka v uliciach, skupinky ľudí podľa hodiny, nočná partia |
| `js/policia.js` | svedkovia, hlásenia, pátranie a útek |
| `js/podniky.js` | čerpacie stanice, Pohoda Burger, AGROŽEL, jazda na zvieratách |
| `js/mobil.js` | mobil hráča: volanie a 112, Kysbuk, robota, galéria, poznámky, úspechy, tapety |
| `js/politika.js` | vymyslení politici, ankety, skupiny a diskusie |
| `js/komentare.js` | komentáre k veci podľa témy, na claude.ai ich píše Claude |
| `js/dabing.js` | dĺžky nahrávok reelsiek (radio/dab*.mp3) |
| `js/texty.js` | zásoba príspevkov a reakcií na Kysbook |
| `js/reely.js` | reelska: vlogy, reakcie, správy, ankety a zábery z hry |
| `js/siet.js` | príspevky, reakcie na činy, zľavy a kreslené reelska |
| `js/eventy.js` | eventy, na ktoré sa dá prísť alebo ich pokaziť |
| `js/brigady.js` | donáška jedla, šofér a zavolané autá (taxík, sanitka) |
| `js/main.js` | slučka hry, hráč, kamera, ovládanie |
| `js/ui.js`, `feedback.js`, `audio.js` | HUD, nastavenia, nápady, zvuk |

## Testy

```bash
npm install
npx playwright install chromium
npm test            # prejde všetky misie, dobrou cestou
npm run test:zla    # to isté, zlou cestou
npm run test:systemy # dom, impérium, počasie, preteky, lúpeže, vojna...
npm run test:blik   # zmeria preblikávanie plôch
```

## Nápady a bugy

V hre je tlačidlo **Nápad / Bug**. Uloží text aj s miestom na mape a vie ho poslať sem ako issue.

## Poznámka

Hra je paródia. Postavy, dialógy a udalosti sú vymyslené. Mapy a budovy sú vlastné zjednodušené modely inšpirované skutočnými miestami.

## Hudba a hlasy

- Pesničky *Honky-Tonk Villain, Syntheticity, Thugs, Clowns, Now or Never, Surreptitious, Reign of Anarchy* a *Home*: hudba [Tanner Helland](https://github.com/tannerhelland/free-music), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Skladby sú skrátené, prevedené do mono a stíšené.
- Výškový model: Terrain Tiles (Mapzen, SRTM a ďalšie otvorené zdroje, AWS Open Data).
- Lesy, názvy vrchov a osád: © prispievatelia OpenStreetMap (ODbL), zobrazenie OpenTopoMap (CC-BY-SA).
- *Golf trojka (čip mix), Kapustová polka* a *Kolóna na Oškerde* vznikli pre túto hru.
- **Všetky hlasy v rádiu a v úvode sú strojovo vytvorené**, nepatria skutočným ľuďom. Syntéza [Supertonic 3](https://github.com/supertone-inc/supertonic) od Supertone (váhy OpenRAIL-M), melódia hlasu upravená nástrojom WORLD.
