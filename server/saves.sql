-- The online saves. Run this once in the SQL editor of a Supabase project, and put the project's address and its
-- publishable key in js/config.js.
--
-- A save has no owner, name or email address. A player gets a code such as HONEY-OTTER-MAPLE-KITE-4821, the game turns
-- it into a SHA-256 hash, and only that hash comes here. So nobody can get from this table to a working code.
--
-- The table is in a schema that the API can't see. The three functions below are the only way in, and each of them
-- needs the hash of one save: there is no way to list saves or to look around.

create schema if not exists hive;
revoke all on schema hive from public, anon, authenticated;

create table if not exists hive.saves (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 24000),
  rev integer not null default 1, -- goes up with every change, so two devices can't overwrite each other unseen
  made timestamptz not null default now(),
  changed timestamptz not null default now(),
  seen timestamptz not null default now()
);
create index if not exists saves_made on hive.saves (made);
create index if not exists saves_seen on hive.saves (seen);
alter table hive.saves enable row level security;
revoke all on hive.saves from public, anon, authenticated;

-- The save that belongs to a hash, or null
create or replace function public.bee_load(p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s hive.saves;
begin
  select * into s from hive.saves where id = p_id;
  if not found then
    return null;
  end if;
  if s.seen < now() - interval '1 day' then
    update hive.saves set seen = now() where id = p_id;
  end if;
  return jsonb_build_object('rev', s.rev, 'data', s.data, 'at', s.changed);
end $$;

-- Stores a save. p_base is the revision this device last had, or 0 for a new save. If another device has stored
-- something in the meantime nothing is changed, and the answer holds that save, so the player can choose
create or replace function public.bee_save(p_id text, p_data jsonb, p_base integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  s hive.saves;
begin
  update hive.saves set data = p_data, rev = rev + 1, changed = now(), seen = now()
    where id = p_id and rev = p_base returning * into s;
  if found then
    return jsonb_build_object('ok', true, 'rev', s.rev);
  end if;

  select * into s from hive.saves where id = p_id;
  if found then
    -- the same save again, because the first answer never arrived
    if s.data = p_data then
      return jsonb_build_object('ok', true, 'rev', s.rev);
    end if;
    return jsonb_build_object('ok', false, 'why', 'newer', 'rev', s.rev, 'data', s.data, 'at', s.changed);
  end if;
  if p_base <> 0 then
    return jsonb_build_object('ok', false, 'why', 'gone');
  end if;

  -- A new save. Nobody has played these for two years, so they make room
  delete from hive.saves where id in (
    select id from hive.saves where seen < now() - interval '2 years' order by seen limit 20);
  -- Somebody who tries to fill the database can only stop new saves, never touch the ones that are there
  if pg_total_relation_size('hive.saves') > 400000000
    or (select count(*) from (select 1 from hive.saves where made > now() - interval '1 hour' limit 1000) n) >= 1000 then
    return jsonb_build_object('ok', false, 'why', 'full');
  end if;
  insert into hive.saves (id, data) values (p_id, p_data) on conflict do nothing returning * into s;
  if not found then
    return jsonb_build_object('ok', false, 'why', 'busy');
  end if;
  return jsonb_build_object('ok', true, 'rev', s.rev);
end $$;

-- Deletes a save for good
create or replace function public.bee_erase(p_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from hive.saves where id = p_id;
  return found;
end $$;

-- Functions can be called by everybody unless that is taken away first
revoke all on function public.bee_load(text), public.bee_save(text, jsonb, integer), public.bee_erase(text)
  from public, authenticated;
grant execute on function public.bee_load(text), public.bee_save(text, jsonb, integer), public.bee_erase(text) to anon;
