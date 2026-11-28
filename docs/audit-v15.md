# HOMEVERSE: audit van versie 15 (stap 1 tot 3 van de masterprompt)

Datum: 28 november 2026 · Onderzocht: `homeverse/index.html` (v15 "RoomFlow" met 4 ECC-correcties), de artifacts "HOMEVERSE" en "HOMEVERSE prototype", het document "Fase 0: evaluatie, markt, juridische haalbaarheid en bouwplan" en het "Assetregister beeldmateriaal".

**Kort:** v15 is een sterke en eerlijke technische demo: echte notariële zoekertjes, open overheidsdata en een duidelijke bronstatus. Als product voldoet hij nog niet aan de masterprompt. Het is één bestand van 470 KB zonder backend, zoeken of aanbod. Het ontwerp is donker en "app-achtig" in plaats van een licht, redactioneel vastgoedplatform, en er zijn 12 modules zonder rangorde. Vier beslissingen moeten eerst genomen worden (onderaan), daarna kan stap 4 beginnen.

---

## Stap 1: projectaudit

### Wat er is

| Onderdeel | Toestand | Bewijs |
| --- | --- | --- |
| Codebasis | Eén HTML-bestand, 470 KB, ~4.700 regels, ~430 functies, geen build, geen types, geen tests | `homeverse/index.html` |
| 3D | Three.js 0.170 via CDN (vaste versie), extra `3d-tiles-renderer` en `three-gpu-pathtracer` via esm.sh | importmap regel 342 |
| Kaart | MapLibre 4.7.1, NGI Cartoweb-tegels, OSM; lagen: luchtfoto, overstroming (VMM), NO₂ (IRCEL), gewestplan, monumenten | scherm "Kaart van België" |
| Woningen | 4 echte notariële verkopen (Kontich, Lier, Sint-Amandsberg, Velzeke), met link naar immo.notaire.be | woningenlijst regel 782 tot 815 |
| Open data | Basisregisters Vlaanderen, geo.api.vlaanderen.be, Overpass/Nominatim, Open-Meteo, Panoramax, Wallonië, Brussel | 19 aanroepen naar geo.api.vlaanderen.be |
| Woning in 3D | Procedureel huis uit de gebouwomtrek (GRB), buitenmaten "geschat" | scherm "Woning" |
| RoomFlow | Indeling binnen "berekend" uit maten en advertentie, rondwandelen, plattegrond, kamerminiaturen | scherm "RoomFlow" |
| CityFlow | Buurt, scholen, winkels, haltes, zorg; optioneel Google Photorealistic 3D met eigen sleutel | scherm "CityFlow" |
| Zon en tuin | Zonnestand met echte buurgebouwen | scherm "Zon en tuin" |
| Dossier | Tijdlijn van de verkoop, risico's met bronlabel (Bevestigd, Onbekend…) | scherm "Dossier" |
| Vergelijken | Tabel van 4 woningen op 13 kenmerken | scherm "Vergelijk" |
| Over jou | Volwassenen, leeftijden kinderen, vaste bestemmingen, hobby's; alleen op het toestel | venster "Over jou" |
| Opslag | `localStorage` (`hv_profile`, `hv_favs`, `hv_docs_*`, `hv_gkey`, `hv_sb`…) | regel 2645 |
| Backend | Optionele lokale server op `localhost:8787` (`homeverse-server.zip`), optioneel Supabase (`supabase/migrations/0001_cityflow.sql`) | regel 3012, 3855 |

### Wat ontbreekt in de repository

De app verwijst naar onderdelen die hier niet staan:

- `homeverse-server.zip` (lokale server met `/api/config` en opslag)
- `supabase/migrations/0001_cityflow.sql`
- de Netlify-site
- de v1.0-app uit het Fase 0-document, met pagina's als `Woning/[id]`, `MapView` en `WeatherOverlay`. Dat wijst op een aparte codebasis (waarschijnlijk React/Next.js).

Zonder die onderdelen kan ik alleen voor v15 garanderen dat er geen werkende functionaliteit verloren gaat.

### Wat werkt (getest in Chromium, desktop 1440 × 900 en telefoon 390 × 844)

- Alle 12 modules openen. Er zijn geen JavaScript-fouten, behalve kaarttegels die hier niet laadden: dit testnetwerk blokkeert externe kaartdiensten, dat ligt niet aan de app.
- Bronstatus is overal zichtbaar ("geschat", "berekend", "Bevestigd risico", "Onbekend"). Dat is precies wat deel 14 en 24 van de masterprompt vragen.
- De ECC-review heeft al 4 correcties gepusht: velden uit advertenties worden ge-escaped, advertentielinks gecontroleerd, opslag en lussen kunnen niet meer stil vastlopen, HTTP-status wordt gecontroleerd, en er zijn toegankelijke namen en een zichtbare focusrand.

### Zwakke plekken in de architectuur

1. **Eén bestand voor alles.** Kaart, 3D, data, UI en opslag delen globale variabelen. Elke wijziging raakt alles. Dit schaalt niet naar de modules en het team uit de masterprompt.
2. **Geen echte backend.** Favorieten, profiel en documenten staan alleen in `localStorage`. Ze verdwijnen op een ander toestel of bij het wissen van browserdata.
3. **Geen zoek- of aanbodlaag.** De 4 woningen staan vast in de code. Er is geen datamodel, geen ingest, geen ontdubbeling en geen geocoding-pijplijn.
4. **Sleutels in de browser.** De Google-sleutel kan via de adresbalk (`?key=`) of `localStorage` komen. Met een websitebeperkte sleutel mag dat, maar het hoort in een serverconfiguratie.
5. **Afhankelijk van gratis publieke diensten** (Overpass, Nominatim, OSRM, Open-Meteo) zonder cache. Bij echt verkeer overschrijdt dat hun fair-use-limieten. Open-Meteo is voor commercieel gebruik betalend.
6. **72 keer `innerHTML`.** Advertentievelden zijn nu ge-escaped, maar het patroon blijft foutgevoelig.

---

## Stap 2: ontwerpaudit tegenover de masterprompt

| Regel uit de masterprompt | v15 | Oordeel |
| --- | --- | --- |
| Licht, warm, residentieel; "niet alles donker maken omdat het technologie is" | Volledig donker groen met goud | Voldoet niet |
| Palet ivoor, antraciet, salie, zandsteen | Donkergroen `#1f3a2e`, goud `#c8a24a`, crème | Voldoet niet; goud en groen kunnen accent blijven |
| Geen overdreven glassmorphism, geen zwevende panelen | Doorschijnende panelen over de 3D-scène, zwevende knoppen | Voldoet niet |
| Grote, echte vastgoedfotografie | Geen enkele woningfoto; 3D-modellen en een procedureel huis | Voldoet niet; vraagt fotorechten (zie assetregister) |
| Eenduidige iconen | Unicode-tekens als iconen (▦ ◎ ⌂ ⌘ ☺ ⚙), plus emoji (📷 ✨) | Voldoet niet |
| Niet alles tegelijk tonen | 12 menu-items, plus 6 knoppen in de bovenbalk (tijdschuif, server, cloud, foto, thema, profiel) | Voldoet niet |
| Navigatie: Ontdekken, Huren, Kopen, Nieuwbouw, Bewaard, Mijn HOMEVERSE | Dashboard, Kaart, Woning, Verdiepingen, RoomFlow, CityFlow, Zon, Dossier, Vergelijk, Over jou, Systeem, Website | Voldoet niet: technische modules in plaats van gebruikersdoelen |
| Mag niet op Google Maps lijken; kaart is een hulpmiddel | Kaart is het startscherm | Gedeeltelijk |
| Eerlijkheid over data en AI | Duidelijke labels "geschat", "berekend", bronvermelding | Voldoet: het sterkste punt |

### Concrete gebreken

- **Systeem** (API-sleutels, server, Supabase) staat in het hoofdmenu voor consumenten.
- **Kaartmarkers overlappen:** Kontich valt achter Lier. Er is geen clustering.
- **Dashboard, kaart "Aftelling":** de tekst "start over 10 dagen" loopt buiten de kaart.
- **Dossier:** het label "Bevestigd risico" overlapt de titel "Renovatieplicht naar label D".
- **"Website" en de app** zijn twee aparte ervaringen, met een ander menu en een andere stijl.
- **Telefoon:** 12 tabs in een horizontaal scrollende balk onderaan, 5 knoppen bovenaan op 390 px, en de zoekbalk is afgekapt ("Zoek een adres").
- **Merkregel "Explore. Experience. Live."** is Engels in een Nederlandstalige interface.

### Wat behouden moet blijven

- De bronstatus en de labels "geschat" en "berekend": dat is het echte onderscheid.
- Het patroon "plattegrond naast de kamer" in RoomFlow (zie het assetregister).
- De koppeling met Vlaamse open data (GRB, VMM, IRCEL, Onroerend Erfgoed).
- De tijdlijn en de risico's in het Dossier.
- Serif-koppen (Cormorant Garamond) als redactionele stem.

---

## Stap 3: productarchitectuur

### Spanning tussen de masterprompt en Fase 0

| | Masterprompt | Fase 0 (25 november) |
| --- | --- | --- |
| Kern | "Centrale plek voor de Belgische huur- en koopmarkt" | "Geen zoekertjesportaal, maar een beslissingslaag bovenop elk pand" |
| Aanbod | Breed, via API's, feeds en partners | De gebruiker brengt een link of adres mee; aanbod pas via contracten |
| Eerste doelgroep | Iedereen die zoekt | Kopers die al een pand op het oog hebben, Vlaanderen eerst |

Beide documenten zijn het eens over: geen scraping, een bron bij elk cijfer, geen verzinsels van AI, en de gebruiker beslist zelf. Het verschil zit in het aanbod. Zonder contracten met portalen of makelaarssoftware heeft een portaal geen woningen.

**Advies:** bouw de structuur van de masterprompt (zoeken, kaart, fiche, vergelijken), maar laat het aanbod in fase 1 komen uit (a) een link of adres van de gebruiker, (b) de notariële verkopen die er al zijn, en (c) duidelijk gelabelde demowoningen. Zo werkt de hele reis, en kunnen echte feeds later in dezelfde vorm binnenkomen.

### Structuur

```mermaid
flowchart LR
  Home[Home: zoeken en collecties] --> Results[Resultaten: lijst en kaart]
  Results --> Fiche[Woningfiche]
  Paste[Link of adres plakken] --> Fiche
  Fiche --> Street[Buurt: StreetFlow]
  Fiche --> City[Omgeving in 3D: CityFlow]
  Fiche --> Tour[Living View 360°]
  Tour --> Room[RoomFlow]
  Tour --> Garden[Tuin]
  Fiche --> Life[Levensstijl-simulator]
  Life --> Compare[Vergelijken]
  Fiche --> Compare
  Compare --> Decide[Bewaren, delen, zelf beslissen]
  Account[Mijn HOMEVERSE: bewaard, zoekopdrachten, huishouden] -.-> Results
  Account -.-> Life
```

De woningfiche is het centrum. Elke module opent als tabblad of paneel van de gekozen woning, zodat woning, filters en huishouden behouden blijven (deel 6).

### Navigatie (van 12 naar 6)

| Menu | Inhoud | Komt uit v15 |
| --- | --- | --- |
| Ontdekken | Zoeken, collecties, kaart | Kaart van België, Dashboard |
| Huren | Zoeken met transactie huur | nieuw |
| Kopen | Zoeken met transactie koop | nieuw |
| Nieuwbouw | Projecten van ontwikkelaars | "Nieuwbouwproject" |
| Bewaard | Favorieten, zoekopdrachten, vergelijken | Vergelijk, favorieten |
| Mijn HOMEVERSE | Huishouden, voorkeuren, account | Over jou; Systeem alleen voor beheerders |

Woning, Verdiepingen, RoomFlow, CityFlow, Zon en tuin en Dossier worden tabbladen van de fiche: Overzicht · Buurt · Omgeving 3D · Binnen (360° en RoomFlow) · Tuin en zon · Leven hier · Dossier.

### Technische architectuur (voorstel)

| Laag | Keuze | Waarom |
| --- | --- | --- |
| Frontend | Next.js (App Router), TypeScript, React | Een route per woning (`/woning/[id]`), snelle eerste lading, vindbaar in zoekmachines |
| Ontwerpsysteem | Eigen tokens (CSS-variabelen) en componenten | Deel 16 |
| 3D | Three.js-code uit v15 opsplitsen in losse modules (`RoomFlow`, `HouseModel`, `SunStudy`) en pas laden wanneer nodig | Bestaande waarde behouden, niet herschrijven |
| Kaart | MapLibre met NGI en OSM; Google 3D als optionele aanbieder achter een eigen interface | Deel 12: geen Google-afhankelijkheid als standaard |
| Database | Supabase: Postgres, PostGIS, Auth, Storage, Row Level Security | Deel 12 en 13 |
| Data-ingest | Serverfuncties met één woningformaat, met bron en verificatiedatum per veld | Deel 11 |
| Open data | Serverproxy met cache | Fair use; sleutels uit de browser |
| Hosting | Vercel, of Netlify als dat er al is | Deel 12 |

---

## Beslissingen voor stap 4

1. **Productrichting:** portaal volgens de masterprompt, beslissingslaag volgens Fase 0, of de combinatie hierboven?
2. **Ontbrekende code:** waar staan de v1.0-app, `homeverse-server.zip` en de Supabase-migratie? Die zijn nodig voor een volledige audit.
3. **Stack:** overstappen naar Next.js en Supabase (aanbevolen), of v15 als één bestand verder verbeteren?
4. **Huisstijl:** het lichte palet uit de masterprompt (ivoor, antraciet, salie, zandsteen), of het huidige groen-goud lichter maken?

Nodig voor stap 5: een Supabase-project (URL en publishable key) en, voor de demowoning Driekoningenstraat 63 B in Sint-Niklaas, de link naar de advertentie. Ik kan die niet zelf ophalen: het netwerk van deze sessie blokkeert vastgoedsites en kaartdiensten.
