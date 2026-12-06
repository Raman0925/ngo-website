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
