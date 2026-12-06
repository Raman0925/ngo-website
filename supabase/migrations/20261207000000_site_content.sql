-- =============================================================================
-- Site content managed from /admin
--
-- Staff (admins and coordinators) post announcements, jobs, team members and
-- gallery photos. Admins also add and remove staff, by email, once the person
-- has signed in with Google at least once.
--
-- Same security model as the drives migration:
--   * RLS on every table; privileges are revoked, then granted back narrowly.
--   * Visitors only ever see published rows.
--   * Role checks use private.is_staff() / private.is_admin().
--   * Photos live in the public "media" storage bucket; only staff can write.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (char_length(btrim(title)) between 3 and 120),
  message    text not null check (char_length(btrim(message)) between 3 and 600),
  -- Optional button: a page on this site ("/events") or a full https:// link.
  -- "/\" is refused too: browsers read "/\evil.com" as another site.
  link_url   text check (link_url ~ '^(/[^/\\]|https://)' and char_length(link_url) <= 500),
  link_label text check (char_length(btrim(link_label)) between 2 and 40),
  published  boolean not null default false,
  -- Hidden automatically after this moment. Null = shows until unpublished.
  ends_at    timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_label_needs_link check (link_label is null or link_url is not null)
);

comment on table public.announcements is 'Notices shown on the home page.';

create table public.jobs (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(btrim(title)) between 3 and 120),
  location         text not null check (char_length(btrim(location)) between 2 and 80),
  type             text not null
                   check (type in ('Full-time', 'Part-time', 'Volunteer', 'Fellowship', 'Internship')),
  summary          text not null check (char_length(btrim(summary)) between 10 and 400),
  responsibilities text[] not null default '{}' check (cardinality(responsibilities) <= 15),
  requirements     text[] not null default '{}' check (cardinality(requirements) <= 15),
  -- How to apply: email or form link. Null = the general careers contact.
  apply_url        text check (apply_url ~ '^(https://|mailto:)' and char_length(apply_url) <= 500),
  published        boolean not null default false,
  created_by       uuid default auth.uid() references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on table public.jobs is 'Openings on /careers.';

create table public.team_members (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 2 and 80),
  role       text not null check (char_length(btrim(role)) between 2 and 80),
  team_group text not null
             check (team_group in ('Founders', 'Leadership', 'Board of Trustees', 'Advisors', 'Volunteers')),
  bio        text check (char_length(bio) <= 400),
  -- Path inside the "media" bucket, e.g. team/<uuid>.jpg.
  photo_path text check (photo_path ~ '^team/[A-Za-z0-9._-]+$'),
  linkedin   text check (linkedin like 'https://%' and char_length(linkedin) <= 300),
  -- Lower numbers first within a group.
  sort_order int not null default 100 check (sort_order between 0 and 10000),
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.team_members is 'People on /about/team.';

create table public.gallery_photos (
  id         uuid primary key default gen_random_uuid(),
  photo_path text not null unique check (photo_path ~ '^gallery/[A-Za-z0-9._-]+$'),
  album      text not null
             check (album in ('Education', 'Health', 'Community', 'Events', 'Environment')),
  caption    text not null check (char_length(btrim(caption)) between 3 and 160),
  published  boolean not null default true,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.gallery_photos is 'Photos uploaded by staff, shown on /gallery.';

create index announcements_published_idx on public.announcements (created_at desc) where published;
create index jobs_published_idx on public.jobs (created_at desc) where published;
create index team_members_order_idx on public.team_members (team_group, sort_order);
create index gallery_photos_created_idx on public.gallery_photos (created_at desc);

create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function private.set_updated_at();
create trigger jobs_set_updated_at
  before update on public.jobs
  for each row execute function private.set_updated_at();
create trigger team_members_set_updated_at
  before update on public.team_members
  for each row execute function private.set_updated_at();


-- -----------------------------------------------------------------------------
-- Privileges and RLS
-- Visitors read published rows; staff read and write everything.
-- -----------------------------------------------------------------------------

alter table public.announcements enable row level security;
alter table public.jobs enable row level security;
alter table public.team_members enable row level security;
alter table public.gallery_photos enable row level security;

revoke all on table public.announcements, public.jobs, public.team_members, public.gallery_photos
  from anon, authenticated, service_role;

grant select on table public.announcements, public.jobs, public.team_members, public.gallery_photos
  to anon, authenticated;
grant delete on table public.announcements, public.jobs, public.team_members, public.gallery_photos
  to authenticated;
grant select, insert, update, delete
  on table public.announcements, public.jobs, public.team_members, public.gallery_photos
  to service_role;

-- Writable columns only; ids, authors and timestamps are set by the database.
grant insert (title, message, link_url, link_label, published, ends_at),
      update (title, message, link_url, link_label, published, ends_at)
  on table public.announcements to authenticated;
grant insert (title, location, type, summary, responsibilities, requirements, apply_url, published),
      update (title, location, type, summary, responsibilities, requirements, apply_url, published)
  on table public.jobs to authenticated;
grant insert (name, role, team_group, bio, photo_path, linkedin, sort_order, published),
      update (name, role, team_group, bio, photo_path, linkedin, sort_order, published)
  on table public.team_members to authenticated;
grant insert (photo_path, album, caption, published),
      update (album, caption, published)
  on table public.gallery_photos to authenticated;

-- announcements
create policy "Anyone can view live announcements"
  on public.announcements for select to anon, authenticated
  using (published and (ends_at is null or ends_at > now()));
create policy "Staff can view all announcements"
  on public.announcements for select to authenticated
  using ((select private.is_staff()));
create policy "Staff can create announcements"
  on public.announcements for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff can update announcements"
  on public.announcements for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can delete announcements"
  on public.announcements for delete to authenticated
  using ((select private.is_staff()));

-- jobs
create policy "Anyone can view published jobs"
  on public.jobs for select to anon, authenticated
  using (published);
create policy "Staff can view all jobs"
  on public.jobs for select to authenticated
  using ((select private.is_staff()));
create policy "Staff can create jobs"
  on public.jobs for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff can update jobs"
  on public.jobs for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can delete jobs"
  on public.jobs for delete to authenticated
  using ((select private.is_staff()));

-- team_members
create policy "Anyone can view published team members"
  on public.team_members for select to anon, authenticated
  using (published);
create policy "Staff can view all team members"
  on public.team_members for select to authenticated
  using ((select private.is_staff()));
create policy "Staff can add team members"
  on public.team_members for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff can update team members"
  on public.team_members for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can remove team members"
  on public.team_members for delete to authenticated
  using ((select private.is_staff()));

-- gallery_photos
create policy "Anyone can view published photos"
  on public.gallery_photos for select to anon, authenticated
  using (published);
create policy "Staff can view all photos"
  on public.gallery_photos for select to authenticated
  using ((select private.is_staff()));
create policy "Staff can add photos"
  on public.gallery_photos for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff can update photos"
  on public.gallery_photos for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff can delete photos"
  on public.gallery_photos for delete to authenticated
  using ((select private.is_staff()));


-- -----------------------------------------------------------------------------
-- Staff management (admins only)
-- Errors use plain codes the client matches:
--   not_admin, user_not_found, cannot_change_self
-- -----------------------------------------------------------------------------

comment on table public.staff is
  'Who can use /admin. Admins manage it with add_staff() / remove_staff().';

-- Everyone with a staff role, with their email (which lives in auth.users).
create function public.list_staff()
returns table (user_id uuid, email text, role public.staff_role, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'not_admin';
  end if;
  return query
    select s.user_id, u.email::text, s.role, s.created_at
    from public.staff s
    join auth.users u on u.id = s.user_id
    order by s.role, u.email;
end;
$$;

-- Refuse a change that would take away the last admin role. Two admins demoting
-- each other at the same time could otherwise leave nobody able to manage staff.
create function private.keep_one_admin(p_losing_admin uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  -- Lock the admin rows so concurrent changes wait for each other.
  perform 1 from public.staff where role = 'admin' for update;
  if exists (select 1 from public.staff where user_id = p_losing_admin and role = 'admin')
     and (select count(*) from public.staff where role = 'admin') <= 1 then
    raise exception 'last_admin';
  end if;
end;
$$;
revoke all on function private.keep_one_admin(uuid) from public, anon, authenticated, service_role;

-- Give someone a staff role (or change it). They must have signed in once.
create function public.add_staff(p_email text, p_role public.staff_role)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if not private.is_admin() then
    raise exception 'not_admin';
  end if;

  select u.id into v_user_id
  from auth.users u
  where lower(u.email) = lower(btrim(p_email))
    and u.email_confirmed_at is not null;

  if v_user_id is null then
    raise exception 'user_not_found';
  end if;
  -- An admin demoting themselves could lock everyone out.
  if v_user_id = (select auth.uid()) then
    raise exception 'cannot_change_self';
  end if;

  if p_role <> 'admin' then
    perform private.keep_one_admin(v_user_id);
  end if;

  insert into public.staff (user_id, role)
  values (v_user_id, p_role)
  on conflict (user_id) do update set role = excluded.role;

  return v_user_id;
end;
$$;

-- Take away someone's staff role. Admins can't remove themselves.
create function public.remove_staff(p_user_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'not_admin';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'cannot_change_self';
  end if;
  perform private.keep_one_admin(p_user_id);
  delete from public.staff where user_id = p_user_id;
end;
$$;

revoke all on function public.list_staff() from public, anon, authenticated, service_role;
revoke all on function public.add_staff(text, public.staff_role)
  from public, anon, authenticated, service_role;
revoke all on function public.remove_staff(uuid) from public, anon, authenticated, service_role;
grant execute on function public.list_staff() to authenticated;
grant execute on function public.add_staff(text, public.staff_role) to authenticated;
grant execute on function public.remove_staff(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- Photo storage
-- Public bucket (photos appear on public pages); only staff can write.
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Staff can upload media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('team', 'gallery')
    and (select private.is_staff())
  );
-- Supabase Storage needs SELECT too: replace and delete find the file first.
create policy "Staff can view media"
  on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select private.is_staff()));
create policy "Staff can replace media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('team', 'gallery')
    and (select private.is_staff())
  )
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('team', 'gallery')
    and (select private.is_staff())
  );
create policy "Staff can delete media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('team', 'gallery')
    and (select private.is_staff())
  );
