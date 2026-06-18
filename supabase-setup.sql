-- Rulează acest SQL în Supabase: meniul "SQL Editor" → New query → paste → Run

create table if not exists proiecte_app (
  id text primary key default 'singleton',
  date jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- O singură linie ține toate proiectele (lista completă în coloana "date" tip JSON).
-- E suficient pentru o echipă mică; simplu și fără migrări complicate.
insert into proiecte_app (id, date)
values ('singleton', '[]'::jsonb)
on conflict (id) do nothing;
