-- HOMEVERSE fase 1: basis van het datamodel (masterprompt deel 11, 13 en 15)
-- Uitvoeren in de SQL-editor van Supabase, of met `supabase db push`.

create extension if not exists postgis;

-- Bronnen van aanbod: elk record weet waar het vandaan komt.
create table if not exists property_sources (
  id            text primary key,              -- bv. 'notaris', 'demo', 'makelaar-xyz'
  name          text not null,
  kind          text not null check (kind in ('notaris','makelaarsfeed','api','eigenaar','gebruiker','demo')),
  licence_note  text,                          -- wat we met de gegevens mogen doen
  created_at    timestamptz not null default now()
);

-- Woningen in één intern formaat. Kolommen voor zoeken en filteren;
-- het volledige record met bron en status per feit staat in `data` (zie web/src/lib/types.ts).
create table if not exists properties (
  id                 text primary key,
  source_id          text not null references property_sources(id),
  source_external_id text,
  source_url         text,
  origin             text not null check (origin in ('listing','demo')),
  transaction        text not null check (transaction in ('koop','huur')),
  property_type      text not null,
  status             text not null default 'onbekend',
  price_eur          integer,
  bedrooms           smallint,
  living_area_m2     integer,
  postal_code        text not null,
  municipality       text not null,
  location           geography(point, 4326),  -- null zolang de positie niet vaststaat
  location_precision text not null check (location_precision in ('adres','straat','gemeente')),
  data               jsonb not null,
  published          boolean not null default true,
  published_on       date,
  last_verified_on   date not null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (source_id, source_external_id)
);

create index if not exists properties_search_idx on properties (transaction, municipality, price_eur) where published;
create index if not exists properties_location_idx on properties using gist (location);

-- Mogelijke dubbels tussen bronnen: nooit automatisch samenvoegen zonder voldoende zekerheid.
create table if not exists property_duplicates (
  property_a  text references properties(id) on delete cascade,
  property_b  text references properties(id) on delete cascade,
  confidence  numeric(3,2) not null check (confidence between 0 and 1),
  evidence    jsonb not null,                -- welke kenmerken overeenkomen
  decision    text not null default 'open' check (decision in ('open','zelfde','verschillend')),
  primary key (property_a, property_b)
);

create table if not exists property_media (
  id           uuid primary key default gen_random_uuid(),
  property_id  text not null references properties(id) on delete cascade,
  kind         text not null check (kind in ('photo','panorama','video','floorplan','model3d')),
  storage_path text not null,
  caption      text,
  provenance   text not null check (provenance in ('echte foto','render','ai-visualisatie','reconstructie','videostill')),
  licence      text not null,                -- gebruiksrecht; leeg mag niet
  created_at   timestamptz not null default now()
);

-- Gebruikers ---------------------------------------------------------------

create table if not exists household_profiles (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  adults          smallint not null default 2 check (adults between 1 and 8),
  child_ages      text[] not null default '{}',   -- leeftijdsgroepen, nooit namen of geboortedata
  pets            jsonb not null default '{}',
  home_office     smallint not null default 0,
  needs_step_free boolean not null default false,
  priorities      text[] not null default '{}',
  updated_at      timestamptz not null default now()
);

create table if not exists saved_properties (
  user_id     uuid not null references auth.users(id) on delete cascade,
  property_id text not null references properties(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, property_id)
);

create table if not exists saved_searches (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  query      text not null,                   -- de zoekparameters zoals in de url
  notify     boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists property_comparisons (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  property_ids text[] not null check (cardinality(property_ids) between 2 and 4),
  weights      jsonb not null default '{}',
  created_at   timestamptz not null default now()
);

-- Row Level Security ------------------------------------------------------

alter table property_sources      enable row level security;
alter table properties            enable row level security;
alter table property_duplicates   enable row level security;
alter table property_media        enable row level security;
alter table household_profiles    enable row level security;
alter table saved_properties      enable row level security;
alter table saved_searches        enable row level security;
alter table property_comparisons  enable row level security;

-- Rechten per rol. RLS hieronder beperkt daarna welke rijen zichtbaar zijn.
-- Aanbod: alleen lezen. Schrijven gebeurt server-side met de service-rol.
grant usage on schema public to anon, authenticated;
grant select on property_sources, properties, property_media to anon, authenticated;
revoke insert, update, delete on property_sources, properties, property_media, property_duplicates from anon, authenticated;
revoke all on property_duplicates from anon, authenticated;
-- Gebruikersgegevens: alleen voor aangemelde gebruikers, en via RLS alleen hun eigen rijen.
grant select, insert, update, delete on household_profiles, saved_properties, saved_searches, property_comparisons to authenticated;
revoke all on household_profiles, saved_properties, saved_searches, property_comparisons from anon;

-- Policies opnieuw aanmaken, zodat deze migratie veilig herhaald kan worden.
drop policy if exists "bronnen lezen"      on property_sources;
drop policy if exists "woningen lezen"     on properties;
drop policy if exists "media lezen"        on property_media;
drop policy if exists "eigen huishouden"   on household_profiles;
drop policy if exists "eigen bewaard"      on saved_properties;
drop policy if exists "eigen zoekopdracht" on saved_searches;
drop policy if exists "eigen vergelijking" on property_comparisons;

-- Aanbod is publiek leesbaar; schrijven gebeurt alleen server-side met de service-rol.
create policy "bronnen lezen"  on property_sources for select using (true);
create policy "woningen lezen" on properties       for select using (published);
create policy "media lezen"    on property_media   for select using (
  exists (select 1 from properties p where p.id = property_id and p.published)
);
-- property_duplicates: geen policy = niet leesbaar voor gebruikers.

-- Gebruikersgegevens: alleen de eigenaar.
create policy "eigen huishouden"   on household_profiles   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigen bewaard"      on saved_properties     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigen zoekopdracht" on saved_searches       for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigen vergelijking" on property_comparisons for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Startgegevens van de bronnen
insert into property_sources (id, name, kind, licence_note) values
  ('notaris', 'immo.notaris.be', 'notaris', 'Alleen feiten en een link; geen foto''s of teksten overnemen'),
  ('demo', 'HOMEVERSE demonstratie', 'demo', 'Verzonnen gegevens, altijd zichtbaar gelabeld')
on conflict (id) do nothing;
