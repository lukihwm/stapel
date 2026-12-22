-- Stapel: Datenbank für Supabase
-- Einmal komplett im SQL Editor ausführen. Mehrfaches Ausführen schadet nicht.

-- ---------------------------------------------------------------- Tabellen
create table if not exists public.items (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  id         text not null check (length(id) between 1 and 80),
  data       jsonb not null default '{}' check (length(data::text) < 200000),
  deleted    boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists items_sync on public.items (user_id, updated_at);

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  name    text not null check (length(trim(name)) between 1 and 40)
);

create table if not exists public.friends (
  user_id    uuid not null references auth.users on delete cascade,
  friend_id  uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.invites (
  code       text primary key,
  user_id    uuid not null references auth.users on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days'
);

-- Schlüssel für TMDB und Co.: nur angemeldete Nutzer können sie lesen
create table if not exists public.app_config (key text primary key, value text not null);
-- Vorberechnete Charts, zum Beispiel aus den IMDb-Daten
create table if not exists public.charts (id text primary key, data jsonb not null, updated_at timestamptz not null default now());

create or replace function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before insert or update on public.items for each row execute function public.touch();

-- ---------------------------------------------------------- Zugriffsregeln
alter table public.items      enable row level security;
alter table public.profiles   enable row level security;
alter table public.friends    enable row level security;
alter table public.invites    enable row level security;
alter table public.app_config enable row level security;
alter table public.charts     enable row level security;

drop policy if exists "eigene Titel" on public.items;
create policy "eigene Titel" on public.items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "eigenes Profil" on public.profiles;
create policy "eigenes Profil" on public.profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "eigene Freunde" on public.friends;
create policy "eigene Freunde" on public.friends for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "eigene Einladungen" on public.invites;
create policy "eigene Einladungen" on public.invites for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Schluessel lesen" on public.app_config;
create policy "Schluessel lesen" on public.app_config for select to authenticated using (true);
drop policy if exists "Charts lesen" on public.charts;
create policy "Charts lesen" on public.charts for select to authenticated using (true);

revoke all on public.items, public.profiles, public.friends, public.invites, public.app_config, public.charts from anon, authenticated;
grant select, insert, update, delete on public.items, public.profiles to authenticated;
grant select on public.friends, public.invites, public.app_config, public.charts to authenticated;
grant all on public.items, public.profiles, public.friends, public.invites, public.app_config, public.charts to service_role;

-- -------------------------------------------------------------- Funktionen
-- Neuer Einladungslink, 14 Tage gültig. Der alte Link wird dabei ungültig.
create or replace function public.create_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare c text := replace(gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then raise exception 'nicht angemeldet'; end if;
  delete from public.invites where user_id = auth.uid() or expires_at < now();
  insert into public.invites (code, user_id) values (c, auth.uid());
  return c;
end $$;

-- Einladung annehmen: beide sind danach befreundet. Gibt den Namen zurück.
create or replace function public.accept_invite(invite text) returns text
language plpgsql security definer set search_path = '' as $$
declare host uuid;
begin
  if auth.uid() is null then raise exception 'nicht angemeldet'; end if;
  select i.user_id into host from public.invites i where i.code = invite and i.expires_at > now();
  if host is null then raise exception 'ungueltig'; end if;
  if host = auth.uid() then raise exception 'eigene'; end if;
  insert into public.friends (user_id, friend_id) values (auth.uid(), host), (host, auth.uid()) on conflict do nothing;
  return coalesce((select p.name from public.profiles p where p.user_id = host), 'Jemand');
end $$;

create or replace function public.remove_friend(friend uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.friends f where (f.user_id = auth.uid() and f.friend_id = friend) or (f.user_id = friend and f.friend_id = auth.uid());
$$;

-- Was Freunde sehen: nur ausgewählte Felder. Notizen, Zitate und verborgene Titel nie.
create or replace function public.friends_overview() returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (select f.friend_id from public.friends f where f.user_id = auth.uid()),
  t as (
    select i.user_id, i.id, i.data ->> 'type' as type, i.data ->> 'status' as status, coalesce(i.data ->> 'finished', '') as finished,
      (select jsonb_object_agg(e.key, e.value) from jsonb_each(i.data) e
        where e.key in ('type','title','titleEn','author','year','genre','pages','minutes','format','status','rating','pos',
                        'seasons','episodes','eps','finished','img','back','tone','tmdb','ol')) as card
    from public.items i join mine m on m.friend_id = i.user_id
    where not i.deleted and i.id not like 'meta-%' and coalesce(i.data ->> 'hidden', 'false') <> 'true'
  ),
  r as (select t.*, row_number() over (partition by user_id order by finished desc, id) as n from t where status = 'done')
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', m.friend_id,
    'name', coalesce((select p.name from public.profiles p where p.user_id = m.friend_id), 'Ohne Namen'),
    'goals', (select g.data -> 'years' -> to_char(now(), 'YYYY') from public.items g where g.user_id = m.friend_id and g.id = 'meta-goals' and not g.deleted),
    'year', (select coalesce(jsonb_object_agg(c.type, c.n), '{}') from (select t.type, count(*) as n from t where t.user_id = m.friend_id and t.status = 'done' and left(t.finished, 4) = to_char(now(), 'YYYY') and t.type is not null group by t.type) c),
    'now', (select coalesce(jsonb_agg(t.card), '[]') from t where t.user_id = m.friend_id and t.status = 'now'),
    'done', (select coalesce(jsonb_agg(r.card order by r.n), '[]') from r where r.user_id = m.friend_id and r.n <= 60)
  )), '[]') from mine m;
$$;

-- Konto mit allen Daten löschen
create or replace function public.delete_account() returns void
language sql security definer set search_path = '' as $$ delete from auth.users u where u.id = auth.uid(); $$;

revoke execute on function public.create_invite(), public.accept_invite(text), public.remove_friend(uuid), public.friends_overview(), public.delete_account() from public, anon;
grant execute on function public.create_invite(), public.accept_invite(text), public.remove_friend(uuid), public.friends_overview(), public.delete_account() to authenticated;

-- ---------------------------------------------- Speicher für eigene Cover
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('covers', 'covers', true, 2000000, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists "eigene Cover lesen" on storage.objects;
create policy "eigene Cover lesen" on storage.objects for select to authenticated using (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "eigene Cover hochladen" on storage.objects;
create policy "eigene Cover hochladen" on storage.objects for insert to authenticated with check (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "eigene Cover loeschen" on storage.objects;
create policy "eigene Cover loeschen" on storage.objects for delete to authenticated using (bucket_id = 'covers' and (storage.foldername(name))[1] = (select auth.uid())::text);
