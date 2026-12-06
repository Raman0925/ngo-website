-- Just enough of Supabase for the migration and the tests to run on plain Postgres.
-- Run as the bootstrap superuser (supabase_admin), like Supabase's own setup.

-- Roles the Data API switches to, plus `postgres`, which owns the app's objects
-- and runs migrations. As on Supabase, `postgres` is not a superuser.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create role postgres login;
grant anon, authenticated, service_role to postgres;

grant usage on schema public to anon, authenticated, service_role;
grant create on schema public to postgres;
grant create on database postgres to postgres;

-- Like a project that still auto-grants API access to new objects. The
-- migration must revoke these itself, so the tests prove it works either way.
alter default privileges for role postgres in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant all on functions to anon, authenticated, service_role;

-- auth schema: users table and auth.uid().
create schema auth;
grant usage on schema auth to anon, authenticated, service_role, postgres;

create table auth.users (
  id                 uuid primary key,
  email              text,
  email_confirmed_at timestamptz
);
grant select, insert, references on auth.users to postgres;

-- The `sub` claim of the request's JWT, or null when signed out.
create function auth.uid()
returns uuid
language sql
stable
as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub')::uuid;
$$;

-- storage schema: just the bucket and object tables and storage.foldername().
-- Owned by postgres so the migration can add buckets and policies, as on Supabase.
create schema storage;
grant usage on schema storage to anon, authenticated, service_role, postgres;

create table storage.buckets (
  id                 text primary key,
  name               text not null,
  public             boolean default false,
  file_size_limit    bigint,
  allowed_mime_types text[]
);

create table storage.objects (
  id        uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name      text,
  owner     uuid default auth.uid()
);
alter table storage.buckets owner to postgres;
alter table storage.objects owner to postgres;
alter table storage.objects enable row level security;
grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;

-- 'team/a/b.jpg' -> {team,a}
create function storage.foldername(name text)
returns text[]
language sql
immutable
as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1];
$$;
