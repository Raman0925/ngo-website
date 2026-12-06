# Supabase

The database for volunteer drives: tables, row-level security and the two RPCs the site calls.

```
supabase/
  migrations/   SQL migrations, applied in file-name order
  tests/        database tests (plain SQL) and the runner, run.sh
```

## Run the database tests

Needs Postgres 16 installed locally (`sudo apt-get install postgresql-16` on Ubuntu). Nothing
touches a real Supabase project.

```sh
bash supabase/tests/run.sh
```

The script starts a throwaway Postgres, loads a small stand-in for Supabase
(`tests/supabase-stub.sql`: the `anon`, `authenticated` and `service_role` roles, `auth.users`
and `auth.uid()`), applies every migration, loads `tests/fixtures.sql` and runs each
`tests/*.test.sql` file. It prints one `ok - ...` line per check and exits non-zero if any check
fails. If your binaries live elsewhere, set `PG_BIN`, e.g.
`PG_BIN=/opt/homebrew/opt/postgresql@16/bin bash supabase/tests/run.sh`.

Tests act as a visitor or user the same way the API does:

```sql
set local role authenticated;
set local request.jwt.claims = '{"sub":"<user id>"}';
```

CI runs these tests in the `db-tests` job; deploys wait for it.

## Apply a migration

Either paste the migration file into the SQL editor of the staging project,
https://supabase.com/dashboard/project/wdojxysbcacirahtgdku/sql, and run it, or use the
Supabase CLI from the repo root:

```sh
supabase link --project-ref wdojxysbcacirahtgdku
supabase db push
```

Apply each migration once, to staging first. The migration grants exactly the access the site
needs, so it works whether or not the project auto-grants API access to new tables.

## Project setup checklist

Do this once per Supabase project (staging and production), in the dashboard:

1. **Authentication → Sign In / Providers**
   - Turn **off** the Email provider. Sign-in is Google only.
   - Turn **on** Google, with the client ID and secret from Google Cloud. In Google Cloud, the
     authorised redirect URI is the callback URL Supabase shows on that screen.
2. **Authentication → URL Configuration**
   - Site URL: the site's own address (`https://sahaswelfaresociety.in` for production, the
     workers.dev address for staging).
   - Redirect URLs: exactly these, no `*` or `**` wildcards:
     ```
     https://sahaswelfaresociety.in/account
     https://sahaswelfaresociety.in/admin
     https://sahas-welfare-society-staging.ramankumarkannaujiya.workers.dev/account
     https://sahas-welfare-society-staging.ramankumarkannaujiya.workers.dev/admin
     http://localhost:5173/account
     http://localhost:5173/admin
     ```
3. Apply the migrations (above), then add the first admin (below).

## Make someone an admin

Staff are added by hand. The person signs in with Google once (on `/account` or `/admin`), then
run this in the SQL editor with their email. It only matches a confirmed email address:

```sql
insert into public.staff (user_id, role)
select id, 'admin' from auth.users
where email = 'someone@example.com' and email_confirmed_at is not null;
```

Check it says `INSERT 0 1`. Use `'coordinator'` instead of `'admin'` for a coordinator (can manage
drives and mark attendance, but cannot delete). To remove someone:
`delete from public.staff where user_id = '<user id>';`.

## Data retention

Anonymous registrations hold a name and phone number we only need around the drive. Every month or
so, delete the ones for drives that ended more than 6 months ago (signed-in volunteers keep their
history on "My drives"):

```sql
delete from public.registrations r
using public.drives d
where d.id = r.drive_id
  and r.user_id is null
  and d.ends_at < now() - interval '6 months';
```

## Cleaning up spam

Sign-ups are limited to 30 per drive in any 10 minutes (`try_later`). If junk still gets through,
look at the burst first, then delete it:

```sql
-- 1. Recent sign-ups for one drive, newest first.
select id, name, phone, area, party_size, user_id, created_at
from public.registrations
where drive_id = '<drive id>' and created_at > now() - interval '1 day'
order by created_at desc;

-- 2. Delete the anonymous sign-ups in the burst's time window (check the list above first).
delete from public.registrations
where drive_id = '<drive id>'
  and user_id is null
  and created_at between '<first junk created_at>' and '<last junk created_at>';
```
