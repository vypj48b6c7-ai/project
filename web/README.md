# HOMEVERSE web (fase 1)

Next.js 15, TypeScript en Supabase. Licht ontwerpsysteem volgens de masterprompt (ivoor, antraciet, salie, zandsteen).

## Starten

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

Zonder instellingen werkt alles met lokale gegevens: 4 echte notariële verkopen en 4 gelabelde demohuurwoningen in Sint-Niklaas (`src/lib/data/listings.ts`).

## Supabase koppelen

Doe dit in deze volgorde. Zodra `.env.local` bestaat, leest de app alleen nog uit Supabase.

1. **Tabellen:** open in het Supabase-dashboard de SQL Editor en voer `supabase/migrations/0001_foundation.sql` uit. Opnieuw uitvoeren is veilig.
2. **Woningen:** voer daarna `supabase/seed.sql` uit (8 woningen). Ook dit is herhaalbaar. Na een wijziging in `src/lib/data/listings.ts` maak je de seed opnieuw met `npm run db:seed-sql`.
3. **Aanmelden:** zet in Authentication → URL Configuration de Site URL op je adres (bv. `http://localhost:3000`) en voeg `http://localhost:3000/mijn` toe aan de Redirect URLs.
4. **Instellingen:** `web/.env.local` (staat in `.gitignore`):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co      # zonder /rest/v1
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

5. **Testen:** `npm run db:check`. Dit toont nooit je sleutel en controleert of de woningen leesbaar zijn, of schrijven met de publieke sleutel geweigerd wordt (RLS), of huishoudens afgeschermd zijn en of aanmelden met e-mail aanstaat. Het weigert te draaien als er een secret of service_role key in een publieke variabele staat.

Zet nooit een secret of service_role key in een `NEXT_PUBLIC_`-variabele of in frontendcode. Voor seeden is die niet nodig.

Na aanmelden worden bewaarde woningen en het huishouden gesynchroniseerd met het account (`src/components/AccountSync.tsx`). Startpagina, Bronnen en Bewaard halen elke 5 minuten nieuwe gegevens op.

Bij hosting (Vercel of Netlify): zet dezelfde twee variabelen in de instellingen van het project, en voer stap 1 en 2 uit vóór de eerste build.

## Opbouw

| Map | Inhoud |
| --- | --- |
| `src/lib/types.ts` | Eén woningformaat; elk feit heeft een status (bevestigd, schatting, demo, onbekend) en een bron |
| `src/lib/repo.ts` | Datalaag: Supabase of lokale gegevens, filters en sortering |
| `src/lib/fit.ts` | "Leven hier": controles met uitleg, zonder totaalscore |
| `src/components/` | Ontwerpsysteem: kop, kaarten, statuslabels, zoeken, kaart |
| `src/app/` | Routes: `/`, `/zoeken`, `/woning/[id]`, `/bewaard`, `/vergelijken`, `/mijn`, `/nieuwbouw`, `/bronnen` |
| `supabase/migrations/` | Datamodel met PostGIS en Row Level Security |
