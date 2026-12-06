-- public.drives: who can see and change drives. See fixtures.sql for the data.

-- Signed-out visitor -----------------------------------------------------------
begin;
set local role anon;

select tests.check(
  (select count(*) from public.drives) = 5,
  'anon sees the 5 non-draft drives');
select tests.check(
  not exists (select 1 from public.drives where id = 'd0000000-0000-0000-0000-000000000002'),
  'anon cannot see the draft drive');
select tests.check(
  (select array_agg(status order by status) from public.drives
   where id in ('d0000000-0000-0000-0000-000000000001',
                'd0000000-0000-0000-0000-000000000003',
                'd0000000-0000-0000-0000-000000000004'))
    = array['published', 'cancelled', 'completed']::public.drive_status[],
  'anon sees published, cancelled and completed drives');
select tests.throws(
  $$insert into public.drives (title, activity, starts_at, ends_at, place)
    values ('Sneaky drive', 'other', now(), now() + interval '1 hour', 'Nowhere')$$,
  'permission denied',
  'anon cannot insert drives');
select tests.throws(
  $$update public.drives set title = 'Changed'$$,
  'permission denied',
  'anon cannot update drives');
select tests.throws(
  $$delete from public.drives$$,
  'permission denied',
  'anon cannot delete drives');
rollback;

-- Signed-in volunteer (not staff) ------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.drives) = 5,
  'volunteer sees the 5 non-draft drives but not the draft');
select tests.throws(
  $$insert into public.drives (title, activity, starts_at, ends_at, place)
    values ('Sneaky drive', 'other', now(), now() + interval '1 hour', 'Nowhere')$$,
  'row-level security',
  'volunteer cannot insert drives');
select tests.check(
  tests.rows_affected($$update public.drives set title = 'Changed'$$) = 0,
  'volunteer cannot update drives');
select tests.check(
  tests.rows_affected($$delete from public.drives$$) = 0,
  'volunteer cannot delete drives');
rollback;

-- Coordinator ------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.drives) = 6,
  'coordinator sees all 6 drives, including the draft');
select tests.check(
  tests.rows_affected(
    $$insert into public.drives (title, activity, starts_at, ends_at, place)
      values ('New drive', 'cleanup', now() + interval '1 day',
              now() + interval '1 day 2 hours', 'Lake side')$$) = 1,
  'coordinator can insert a drive');
select tests.check(
  (select created_by from public.drives where title = 'New drive')
    = 'cccccccc-0000-0000-0000-000000000001',
  'created_by defaults to the signed-in user');
select tests.throws(
  $$insert into public.drives (title, activity, starts_at, ends_at, place, created_by)
    values ('Forged', 'other', now() + interval '1 day', now() + interval '2 days', 'Somewhere',
            '11111111-0000-0000-0000-000000000001')$$,
  'permission denied',
  'coordinator cannot set created_by');
select tests.check(
  tests.rows_affected(
    $$update public.drives set status = 'published'
      where id = 'd0000000-0000-0000-0000-000000000002'$$) = 1,
  'coordinator can update a drive');
select tests.check(
  (select updated_at from public.drives where id = 'd0000000-0000-0000-0000-000000000002')
    > (select created_at from public.drives where id = 'd0000000-0000-0000-0000-000000000002'),
  'updating a drive bumps updated_at');
select tests.throws(
  $$update public.drives set id = gen_random_uuid()
    where id = 'd0000000-0000-0000-0000-000000000006'$$,
  'permission denied',
  'coordinator cannot change a drive id');
select tests.throws(
  $$insert into public.drives (id, title, activity, starts_at, ends_at, place)
    values (gen_random_uuid(), 'Chosen id', 'other', now() + interval '1 day',
            now() + interval '2 days', 'Somewhere')$$,
  'permission denied',
  'coordinator cannot choose a new drive id');
select tests.throws(
  $$update public.drives set created_at = now()$$,
  'permission denied',
  'coordinator cannot change created_at');
select tests.check(
  tests.rows_affected(
    $$delete from public.drives where id = 'd0000000-0000-0000-0000-000000000003'$$) = 0,
  'coordinator cannot delete drives');
select tests.throws(
  $$insert into public.drives (title, activity, starts_at, ends_at, place)
    values ('Backwards', 'other', now(), now() - interval '1 hour', 'Somewhere')$$,
  'drives_ends_after_start',
  'a drive must end after it starts');
rollback;

-- Admin ------------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';

select tests.check(
  tests.rows_affected(
    $$delete from public.drives where id = 'd0000000-0000-0000-0000-000000000001'$$) = 1,
  'admin can delete a drive');
reset role;
select tests.check(
  not exists (select 1 from public.registrations
              where drive_id = 'd0000000-0000-0000-0000-000000000001'),
  'deleting a drive deletes its registrations');
rollback;
