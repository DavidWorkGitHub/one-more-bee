-- Friends. Run this after saves.sql, in the same Supabase project.
--
-- A player who wants friends gets a bee name and a friend code such as KX7-QP42. The name is only a number here: the
-- game has a list of words to go with it, so nobody can type a name, let alone a real one. There is no chat.
--
-- What friends get to see comes straight from the save, and only the parts that face() picks out. The hash of a save
-- is the key to it, so it never leaves the database. Friends know each other by the number of their friendship.
--
-- As with the saves, the tables can't be reached from outside. The functions at the bottom are the only way in.

create table if not exists hive.bees (
  id text primary key references hive.saves (id) on delete cascade,
  code text not null unique check (code ~ '^[B-DF-HJ-NP-RTV-XZ]{2}[0-9][B-DF-HJ-NP-RTV-XZ]{2}[0-9]{2}$'),
  name smallint not null check (name between 0 and 4095),
  tried date not null default current_date, -- the last day this player typed in codes, and how many
  tries smallint not null default 0
);
create table if not exists hive.pairs (
  key bigint generated always as identity primary key,
  a text not null references hive.bees (id) on delete cascade,
  b text not null references hive.bees (id) on delete cascade,
  -- asked: a would like to be friends, and b hasn't answered yet
  -- over: b said no or stopped being friends, so a can't ask again. b can
  state text not null default 'asked' check (state in ('asked', 'friends', 'over')),
  made timestamptz not null default now(),
  a_sent integer not null default 0, -- presents from a to b, ever
  a_gave date, -- and the day of the last one
  b_sent integer not null default 0,
  b_gave date,
  check (a <> b)
);
create unique index if not exists pairs_both on hive.pairs (least(a, b), greatest(a, b));
create index if not exists pairs_a on hive.pairs (a);
create index if not exists pairs_b on hive.pairs (b);
create index if not exists pairs_over on hive.pairs (made) where state = 'over';
alter table hive.bees enable row level security;
alter table hive.pairs enable row level security;
revoke all on hive.bees, hive.pairs from public, anon, authenticated;

-- ==== Used by the functions below ====
-- A whole number out of a save, or 0 if somebody has put something else there
create or replace function hive.num(v jsonb, top integer) returns integer
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then greatest(0, least(top, floor(v::numeric)))::integer else 0 end;
$$;

-- The only parts of a save that friends can see
create or replace function hive.face(s jsonb) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'best', hive.num(s->'best', 10),
    'far', hive.num(s->'far', 9999),
    'wins', hive.num(s->'wins', 99999),
    'ach', (select least(count(*), 999) from jsonb_object_keys(
      case when jsonb_typeof(s->'ach') = 'object' then s->'ach' else '{}' end)),
    'quick', hive.num(s->'fastest', 999999),
    -- the clock after each boss of the best Boss Rush, in tenths of a second
    'rush', (select coalesce(jsonb_agg(hive.num(v, 99999) order by i), '[]') from jsonb_array_elements(
      case when jsonb_typeof(s->'rush'->'laps') = 'array' then s->'rush'->'laps' else '[]' end)
      with ordinality as l (v, i) where i <= 9),
    -- the longest nightmare, in days, and how many were finished
    'night', hive.num(s->'night'->'best', 9999),
    'nights', hive.num(s->'night'->'wins', 99999),
    'wear', (select coalesce(jsonb_object_agg(k, s->'wear'->>k), '{}')
      from unnest(array['hat', 'face', 'wings', 'coat', 'trail']) k
      where s->'wear'->>k ~ '^[A-Za-z0-9]{1,24}$'),
    'day', case when s->'daily'->>'date' ~ '^\d{4}-\d\d-\d\d$' then jsonb_build_object(
      'date', s->'daily'->>'date', 'best', hive.num(s->'daily'->'best', 99999), 'days', hive.num(s->'daily'->'days', 10),
      -- the clock at the end of each day, in tenths of a second
      'laps', (select coalesce(jsonb_agg(hive.num(v, 99999) order by i), '[]') from jsonb_array_elements(
        case when jsonb_typeof(s->'daily'->'laps') = 'array' then s->'daily'->'laps' else '[]' end)
        with ordinality as l (v, i) where i <= 10))
      end);
$$;

-- Everything the friends page needs to know, or null for somebody who has not joined
create or replace function hive.circle(p_id text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('code', me.code, 'name', me.name,
    'friends', (select coalesce(jsonb_agg(hive.face(s.data) || jsonb_build_object('key', p.key, 'name', o.name,
        'gave', coalesce(case when p.a = p_id then p.a_gave else p.b_gave end = current_date, false),
        'got', case when p.a = p_id then p.b_sent else p.a_sent end) order by p.key), '[]')
      from hive.pairs p
      join hive.bees o on o.id = case when p.a = p_id then p.b else p.a end
      join hive.saves s on s.id = o.id
      where (p.a = p_id or p.b = p_id) and p.state = 'friends'),
    'asks', (select coalesce(jsonb_agg(jsonb_build_object('key', p.key, 'name', o.name,
        'wear', hive.face(s.data)->'wear') order by p.key), '[]')
      from hive.pairs p join hive.bees o on o.id = p.a join hive.saves s on s.id = o.id
      where p.b = p_id and p.state = 'asked'),
    'asked', (select coalesce(jsonb_agg(jsonb_build_object('key', p.key, 'name', o.name) order by p.key), '[]')
      from hive.pairs p join hive.bees o on o.id = p.b
      where p.a = p_id and p.state = 'asked'))
  from hive.bees me where me.id = p_id;
$$;

-- How many friends somebody has. The most is 30
create or replace function hive.count_friends(p_id text) returns integer
language sql stable set search_path = '' as $$
  select count(*)::integer from hive.pairs where (a = p_id or b = p_id) and state = 'friends';
$$;

-- Two letters, a digit, two letters and two digits. Without vowels it can't spell anything
create or replace function hive.new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  letters constant text := 'BCDFGHJKLMNPQRTVWXZ';
  r text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  c text := '';
  n integer;
begin
  for i in 1..7 loop
    -- the first 12 digits of each uuid are fully random
    n := ('x' || substr(r, case when i <= 3 then i * 4 - 3 else (i - 4) * 3 + 33 end, 3))::bit(12)::integer;
    c := c || case when i in (3, 6, 7) then (n % 10)::text else substr(letters, n % 19 + 1, 1) end;
  end loop;
  return c;
end $$;
revoke all on function hive.num(jsonb, integer), hive.face(jsonb), hive.circle(text), hive.count_friends(text),
  hive.new_code() from public, anon, authenticated;

-- ==== What the game can call ====
-- Every answer is { ok, why, circle }, so the page is always up to date afterwards

create or replace function public.bee_friends(p_id text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select hive.circle(p_id);
$$;

-- Joins, or changes the name. p_fresh swaps the friend code for a new one, and the old one stops working
create or replace function public.bee_join(p_id text, p_name integer, p_fresh boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  t integer;
begin
  if not exists (select 1 from hive.saves where id = p_id) then
    return jsonb_build_object('ok', false, 'why', 'gone');
  elsif p_name is null or p_name not between 0 and 4095 then
    return jsonb_build_object('ok', false, 'why', 'name');
  end if;
  update hive.bees set name = p_name where id = p_id;
  if not found and pg_total_relation_size('hive.bees') > 30000000 then
    return jsonb_build_object('ok', false, 'why', 'packed');
  elsif not found then
    p_fresh := true;
  elsif p_fresh then
    update hive.bees set tries = case when tried = current_date then tries + 1 else 1 end, tried = current_date
      where id = p_id returning tries into t;
    if t > 40 then
      return jsonb_build_object('ok', false, 'why', 'slow', 'circle', hive.circle(p_id));
    end if;
  end if;
  for i in 1..8 loop
    exit when not p_fresh;
    begin
      insert into hive.bees (id, code, name) values (p_id, hive.new_code(), p_name)
        on conflict (id) do update set code = excluded.code;
      p_fresh := false;
    exception when unique_violation then
      null; -- somebody has that code already, so try another
    end;
  end loop;
  return jsonb_build_object('ok', not p_fresh, 'why', case when p_fresh then 'slow' end, 'circle', hive.circle(p_id));
end $$;

-- Asks the player with this friend code. If that player has asked already, the two are friends straight away
create or replace function public.bee_ask(p_id text, p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  other text;
  t integer;
  p hive.pairs;
  answer text;
begin
  select id into other from hive.bees where code = p_code;
  -- always in the same order, so two players who ask each other can't end up waiting for one another
  perform 1 from hive.bees where id in (p_id, other) order by id for update;
  update hive.bees set tries = case when tried = current_date then least(tries + 1, 1000) else 1 end, tried = current_date
    where id = p_id returning tries into t;
  if t is null then
    return jsonb_build_object('ok', false, 'why', 'gone');
  end if;
  delete from hive.pairs where key in (
    select key from hive.pairs where state = 'over' and made < now() - interval '90 days' order by made limit 20);
  select * into p from hive.pairs where least(a, b) = least(p_id, other) and greatest(a, b) = greatest(p_id, other);

  if t > 40 then
    answer := 'slow';
  elsif other is null then
    answer := 'none';
  elsif other = p_id then
    answer := 'self';
  elsif p.state = 'friends' then
    answer := 'already';
  elsif p.state = 'asked' and p.a = p_id then
    answer := 'asked';
  elsif p.state = 'over' and p.a = p_id then
    answer := 'no';
  elsif (select count(*) from hive.pairs where a = p_id and state = 'asked') + hive.count_friends(p_id) >= 30 then
    answer := 'full';
  elsif hive.count_friends(other) >= 30
    or (select count(*) from hive.pairs where b = other and state = 'asked') >= 30 then
    answer := 'theirs';
  elsif p.state = 'asked' then
    update hive.pairs set state = 'friends', made = now() where key = p.key;
    answer := 'friends';
  elsif pg_total_relation_size('hive.pairs') > 40000000 then
    answer := 'packed';
  else
    delete from hive.pairs where key = p.key;
    insert into hive.pairs (a, b) values (p_id, other);
    answer := 'sent';
  end if;
  return jsonb_build_object('ok', answer in ('sent', 'friends'), 'why', answer, 'circle', hive.circle(p_id));
exception when integrity_constraint_violation then
  -- can't happen while both are locked. But the error would show the hash of the other save, so it stays in here
  return jsonb_build_object('ok', false, 'why', 'busy');
end $$;

-- Says yes or no to somebody who asked. No also takes back a question, and ends a friendship
create or replace function public.bee_answer(p_id text, p_key bigint, p_yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  p hive.pairs;
  answer text;
begin
  select * into p from hive.pairs where key = p_key and (a = p_id or b = p_id);
  perform 1 from hive.bees where id in (p.a, p.b) order by id for update;
  select * into p from hive.pairs where key = p_key and (a = p_id or b = p_id) for update;
  if p.key is null or p.state = 'over' then
    answer := 'done';
  elsif p_yes then
    if p.state = 'friends' then
      answer := 'done';
    elsif p.a = p_id then
      answer := 'wait'; -- only the other one can say yes
    elsif hive.count_friends(p.b) >= 30 then
      answer := 'full';
    elsif hive.count_friends(p.a) >= 30 then
      answer := 'theirs';
    else
      update hive.pairs set state = 'friends', made = now() where key = p_key;
      answer := 'friends';
    end if;
  elsif p.state = 'asked' and p.a = p_id then
    delete from hive.pairs where key = p_key;
    answer := 'done';
  else
    update hive.pairs set state = 'over', made = now(), a = case when p.a = p_id then p.b else p.a end, b = p_id,
      a_sent = 0, b_sent = 0, a_gave = null, b_gave = null where key = p_key;
    answer := 'done';
  end if;
  return jsonb_build_object('ok', answer in ('done', 'friends'), 'why', answer, 'circle', hive.circle(p_id));
end $$;

-- A present for one friend, or for all of them if p_key is null. One each, every day. It is only counted here:
-- the game remembers how many it has collected, so an answer that gets lost can't lose a present
create or replace function public.bee_gift(p_id text, p_key bigint default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  update hive.pairs set
    a_sent = a_sent + (a = p_id)::integer, a_gave = case when a = p_id then current_date else a_gave end,
    b_sent = b_sent + (b = p_id)::integer, b_gave = case when b = p_id then current_date else b_gave end
    where key in (
      select key from hive.pairs
        where (a = p_id or b = p_id) and state = 'friends' and (p_key is null or key = p_key)
          and case when a = p_id then a_gave else b_gave end is distinct from current_date
        order by key for update);
  return jsonb_build_object('ok', true, 'circle', hive.circle(p_id));
end $$;

-- Leaves for good. The save stays, but all friendships are gone on both sides
create or replace function public.bee_part(p_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from hive.bees where id = p_id;
  return found;
end $$;

revoke all on function public.bee_friends(text), public.bee_join(text, integer, boolean), public.bee_ask(text, text),
  public.bee_answer(text, bigint, boolean), public.bee_gift(text, bigint), public.bee_part(text)
  from public, authenticated;
grant execute on function public.bee_friends(text), public.bee_join(text, integer, boolean), public.bee_ask(text, text),
  public.bee_answer(text, bigint, boolean), public.bee_gift(text, bigint), public.bee_part(text) to anon;
