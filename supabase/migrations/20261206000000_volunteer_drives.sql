-- =============================================================================
-- Volunteer drives
--
-- Visitors register for drives (with or without a Google account) through the
-- register_for_drive() RPC. Staff (admins and coordinators) manage drives from
-- /admin. Admins are added by hand, see supabase/README.md.
--
-- Security model, in short:
--   * RLS is enabled on every table.
--   * Each table first loses every privilege the API roles might have picked up
--     from project defaults, then gets back only what it needs (least privilege).
--     The result is the same whether or not "auto-grant API access" is on.
--   * Role checks live in the `private` schema, which the Data API does not
--     expose, as security definer helpers.
--   * Policies call auth.uid() and the helpers as `(select ...)` so Postgres
--     runs them once per query instead of once per row.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

create type public.drive_activity as enum (
  'plantation', 'cleanup', 'health_camp', 'road_safety', 'animal_care', 'other'
);

create type public.drive_status as enum ('draft', 'published', 'cancelled', 'completed');

create type public.staff_role as enum ('admin', 'coordinator');


-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table public.drives (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(btrim(title)) between 3 and 120),
  activity         public.drive_activity not null,
  starts_at        timestamptz not null,
  ends_at          timestamptz not null,
  place            text not null check (char_length(btrim(place)) between 2 and 120),
  address          text check (char_length(address) <= 300),
  maps_url         text check (maps_url like 'https://%'),
  meeting_point    text check (char_length(meeting_point) <= 200),
  what_to_bring    text check (char_length(what_to_bring) <= 300),
  description      text check (char_length(description) <= 2000),
  -- Max people, counting party sizes. Null means unlimited.
  capacity         int check (capacity between 1 and 1000),
  status           public.drive_status not null default 'draft',
  -- Results, filled in after the drive.
  attended_count   int check (attended_count >= 0),
  saplings_planted int check (saplings_planted >= 0),
  result_summary   text check (char_length(result_summary) <= 2000),
  created_by       uuid default auth.uid() references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint drives_ends_after_start check (ends_at > starts_at)
);

comment on table public.drives is 'Volunteer drives. Drafts are visible to staff only.';

create table public.registrations (
  id         uuid primary key default gen_random_uuid(),
  drive_id   uuid not null references public.drives (id) on delete cascade,
  -- Set when the volunteer was signed in; null for anonymous registrations.
  user_id    uuid references auth.users (id) on delete set null,
  name       text not null check (char_length(btrim(name)) between 2 and 80),
  -- Indian mobile number, 10 digits, stored without +91 / leading 0.
  phone      text not null check (phone ~ '^[6-9][0-9]{9}$'),
  area       text check (char_length(area) <= 80),
  party_size int not null default 1 check (party_size between 1 and 10),
  -- Marked by staff after the drive. Null = not marked yet.
  attended   boolean,
  created_at timestamptz not null default now(),
  constraint registrations_drive_phone_key unique (drive_id, phone)
);

comment on table public.registrations is
  'Sign-ups for drives. Inserted only through register_for_drive().';

create table public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       public.staff_role not null,
  created_at timestamptz not null default now()
);

comment on table public.staff is 'Who can use /admin. Rows are added by hand in SQL.';


-- -----------------------------------------------------------------------------
-- Indexes
-- -----------------------------------------------------------------------------

create index drives_starts_at_idx on public.drives (starts_at);
create index registrations_user_id_idx on public.registrations (user_id);
-- registrations(drive_id) is already covered by the unique (drive_id, phone)
-- index, whose first column is drive_id, so a separate index would be a duplicate.


-- -----------------------------------------------------------------------------
-- Private helpers (schema not exposed by the Data API)
-- -----------------------------------------------------------------------------

create schema if not exists private;

-- Keeps drives.updated_at current on every update.
create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger drives_set_updated_at
  before update on public.drives
  for each row execute function private.set_updated_at();

-- True when the signed-in user is staff (any role).
-- Security definer so it can read public.staff regardless of the caller's RLS.
create function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff where user_id = (select auth.uid())
  );
$$;

-- True when the signed-in user is an admin.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff where user_id = (select auth.uid()) and role = 'admin'
  );
$$;


-- -----------------------------------------------------------------------------
-- Public RPCs
-- -----------------------------------------------------------------------------

-- Register for a drive. Works for anonymous visitors and signed-in users.
-- Returns the registration id. Errors are raised with a plain code as the
-- message so the client can match it:
--   invalid_input, drive_not_open, try_later, drive_full
--
-- Privacy: the answer must not reveal whether a phone number is already
-- registered. So a repeat sign-up (same drive and phone) is not an error: it
-- returns the existing registration's id and changes nothing, which looks the
-- same as a new sign-up. Capacity is checked first, so on a full drive every
-- caller gets drive_full, registered or not.
create function public.register_for_drive(
  p_drive_id   uuid,
  p_name       text,
  p_phone      text,
  p_area       text,
  p_party_size int
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name     text := btrim(p_name);
  v_area     text := nullif(btrim(p_area), '');
  -- Keep digits only: '+91 98765 43210' -> '919876543210'.
  v_phone    text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_capacity int;
  v_taken    int;
  v_recent   int;
  v_id       uuid;
begin
  -- Drop the country code or the trunk prefix.
  if char_length(v_phone) = 12 and left(v_phone, 2) = '91' then
    v_phone := substr(v_phone, 3);
  elsif char_length(v_phone) = 11 and left(v_phone, 1) = '0' then
    v_phone := substr(v_phone, 2);
  end if;

  -- Validate input (same rules as the table checks).
  if v_name is null
     or char_length(v_name) not between 2 and 80
     or v_phone !~ '^[6-9][0-9]{9}$'
     or coalesce(char_length(v_area), 0) > 80
     or p_party_size is null
     or p_party_size not between 1 and 10
  then
    raise exception 'invalid_input';
  end if;

  -- The drive must be published and not started yet. FOR UPDATE locks the
  -- drive row, so registrations for the same drive run one at a time and the
  -- capacity check below cannot be raced.
  select capacity into v_capacity
  from public.drives
  where id = p_drive_id
    and status = 'published'
    and starts_at > now()
  for update;

  if not found then
    raise exception 'drive_not_open';
  end if;

  -- Light spam brake: at most 30 sign-ups per drive in any 10 minutes.
  select count(*) into v_recent
  from public.registrations
  where drive_id = p_drive_id
    and created_at > now() - interval '10 minutes';

  if v_recent >= 30 then
    raise exception 'try_later';
  end if;

  -- Capacity comes before the repeat check, see "Privacy" above.
  if v_capacity is not null then
    select coalesce(sum(party_size), 0) into v_taken
    from public.registrations
    where drive_id = p_drive_id;

    if v_taken + p_party_size > v_capacity then
      raise exception 'drive_full';
    end if;
  end if;

  -- Repeat sign-up: return the existing id, change nothing.
  select id into v_id
  from public.registrations
  where drive_id = p_drive_id and phone = v_phone;

  if found then
    return v_id;
  end if;

  insert into public.registrations (drive_id, user_id, name, phone, area, party_size)
  values (p_drive_id, (select auth.uid()), v_name, v_phone, v_area, p_party_size)
  returning id into v_id;

  return v_id;
end;
$$;

-- People registered per drive (sum of party sizes), for the given drives.
-- Skips drafts, and drives with no registrations get no row. No personal data.
create function public.drive_spots_taken(p_drive_ids uuid[])
returns table (drive_id uuid, taken int)
language sql
stable
security definer
set search_path = ''
as $$
  select r.drive_id, sum(r.party_size)::int
  from public.registrations r
  join public.drives d on d.id = r.drive_id
  where r.drive_id = any (p_drive_ids)
    and d.status <> 'draft'
  group by r.drive_id;
$$;


-- -----------------------------------------------------------------------------
-- Function privileges
-- Postgres lets PUBLIC execute every new function, so take that away first.
-- -----------------------------------------------------------------------------

revoke all on function private.set_updated_at() from public, anon, authenticated, service_role;
revoke all on function private.is_staff() from public, anon, authenticated, service_role;
revoke all on function private.is_admin() from public, anon, authenticated, service_role;
revoke all on function public.register_for_drive(uuid, text, text, text, int)
  from public, anon, authenticated, service_role;
revoke all on function public.drive_spots_taken(uuid[])
  from public, anon, authenticated, service_role;

-- Policies run as the querying role, so signed-in users need to be able to
-- call the helpers. Anon policies never call them.
grant usage on schema private to authenticated;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.is_admin() to authenticated;

grant execute on function public.register_for_drive(uuid, text, text, text, int)
  to anon, authenticated, service_role;
grant execute on function public.drive_spots_taken(uuid[])
  to anon, authenticated, service_role;


-- -----------------------------------------------------------------------------
-- drives: RLS and privileges
-- -----------------------------------------------------------------------------

alter table public.drives enable row level security;

revoke all on table public.drives from anon, authenticated, service_role;

grant select on table public.drives to anon, authenticated;
-- Staff may write these columns only. id, created_by, created_at and
-- updated_at are always set by the database.
grant insert (
  title, activity, starts_at, ends_at, place, address, maps_url, meeting_point,
  what_to_bring, description, capacity, status, attended_count, saplings_planted, result_summary
) on table public.drives to authenticated;
grant update (
  title, activity, starts_at, ends_at, place, address, maps_url, meeting_point,
  what_to_bring, description, capacity, status, attended_count, saplings_planted, result_summary
) on table public.drives to authenticated;
grant delete on table public.drives to authenticated;
grant select, insert, update, delete on table public.drives to service_role;

create policy "Anyone can view non-draft drives"
  on public.drives for select
  to anon, authenticated
  using (status <> 'draft');

create policy "Staff can view all drives"
  on public.drives for select
  to authenticated
  using ((select private.is_staff()));

create policy "Staff can create drives"
  on public.drives for insert
  to authenticated
  with check ((select private.is_staff()));

create policy "Staff can update drives"
  on public.drives for update
  to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

create policy "Admins can delete drives"
  on public.drives for delete
  to authenticated
  using ((select private.is_admin()));


-- -----------------------------------------------------------------------------
-- registrations: RLS and privileges
-- No direct access for anon: visitors register through register_for_drive().
-- -----------------------------------------------------------------------------

alter table public.registrations enable row level security;

revoke all on table public.registrations from anon, authenticated, service_role;

grant select, delete on table public.registrations to authenticated;
-- Staff can only mark attendance; every other column is read-only.
grant update (attended) on table public.registrations to authenticated;
grant select, insert, update, delete on table public.registrations to service_role;

create policy "Volunteers can view their own registrations"
  on public.registrations for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Staff can view all registrations"
  on public.registrations for select
  to authenticated
  using ((select private.is_staff()));

create policy "Staff can mark attendance"
  on public.registrations for update
  to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

create policy "Volunteers can cancel their own upcoming registrations"
  on public.registrations for delete
  to authenticated
  using (
    user_id = (select auth.uid())
    and drive_id in (select id from public.drives where starts_at > now())
  );

create policy "Admins can delete any registration"
  on public.registrations for delete
  to authenticated
  using ((select private.is_admin()));


-- -----------------------------------------------------------------------------
-- staff: RLS and privileges
-- Read-only through the API. Add or remove staff in the SQL editor.
-- -----------------------------------------------------------------------------

alter table public.staff enable row level security;

revoke all on table public.staff from anon, authenticated, service_role;

grant select on table public.staff to authenticated;
grant select on table public.staff to service_role;

create policy "Users can view their own staff row"
  on public.staff for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Admins can view all staff"
  on public.staff for select
  to authenticated
  using ((select private.is_admin()));
