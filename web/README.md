# HOMEVERSE web (fase 1)

Next.js 15, TypeScript en Supabase. Licht ontwerpsysteem volgens de masterprompt (ivoor, antraciet, salie, zandsteen).

## Starten

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

Zonder instellingen werkt alles met lokale gegevens: 4 echte notariële verkopen en 4 gelabelde demohuurwoningen in Sint-Niklaas (`src/lib/data/listings.ts`).

## Supabase koppelen (optioneel)

1. Maak een project op supabase.com.
2. Voer `supabase/migrations/0001_foundation.sql` uit in de SQL-editor.
3. Maak `web/.env.local` aan:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Daarna leest de app woningen uit de tabel `properties` en werkt aanmelden met een e-maillink op `/mijn`. Zet nooit de service-sleutel in een `NEXT_PUBLIC_`-variabele.

## Opbouw

| Map | Inhoud |
| --- | --- |
| `src/lib/types.ts` | Eén woningformaat; elk feit heeft een status (bevestigd, schatting, demo, onbekend) en een bron |
| `src/lib/repo.ts` | Datalaag: Supabase of lokale gegevens, filters en sortering |
| `src/lib/fit.ts` | "Leven hier": controles met uitleg, zonder totaalscore |
| `src/components/` | Ontwerpsysteem: kop, kaarten, statuslabels, zoeken, kaart |
| `src/app/` | Routes: `/`, `/zoeken`, `/woning/[id]`, `/bewaard`, `/vergelijken`, `/mijn`, `/nieuwbouw`, `/bronnen` |
| `supabase/migrations/` | Datamodel met PostGIS en Row Level Security |
