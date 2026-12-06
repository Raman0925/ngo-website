-- public.registrations: direct table access (registering goes through the RPC).
-- Registrations: 1 Vera/drive 1 (future), 2 Victor/drive 1 (future), 3 Vera/drive 4 (past),
-- 4 anonymous/drive 6, 5 anonymous/drive 2 (draft).

-- Signed-out visitor -----------------------------------------------------------
begin;
set local role anon;

select tests.throws(
  $$select * from public.registrations$$,
  'permission denied',
  'anon cannot read registrations');
select tests.throws(
  $$insert into public.registrations (drive_id, name, phone)
    values ('d0000000-0000-0000-0000-000000000006', 'Asha', '9876543210')$$,
  'permission denied',
  'anon cannot insert registrations directly');
select tests.throws(
  $$update public.registrations set attended = true$$,
  'permission denied',
  'anon cannot update registrations');
select tests.throws(
  $$delete from public.registrations$$,
  'permission denied',
  'anon cannot delete registrations');
rollback;

-- Signed-in volunteer (Vera) -------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-0000-0000-0000-000000000001"}';

select tests.check(
  (select array_agg(id order by id) from public.registrations)
    = array['e0000000-0000-0000-0000-000000000001',
            'e0000000-0000-0000-0000-000000000003']::uuid[],
  'volunteer sees only her own 2 registrations');
select tests.throws(
  $$insert into public.registrations (drive_id, name, phone)
    values ('d0000000-0000-0000-0000-000000000006', 'Vera', '9876543210')$$,
  'permission denied',
  'volunteer cannot insert registrations directly');
select tests.throws(
  $$update public.registrations set party_size = 5
    where id = 'e0000000-0000-0000-0000-000000000001'$$,
  'permission denied',
  'volunteer cannot change her party size directly');
select tests.check(
  tests.rows_affected(
    $$update public.registrations set attended = true
      where id = 'e0000000-0000-0000-0000-000000000001'$$) = 0,
  'volunteer cannot mark her own attendance');
select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000003'$$) = 0,
  'volunteer cannot delete her registration for a past drive');
select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000002'$$) = 0,
  'volunteer cannot delete someone else''s registration');
select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000001'$$) = 1,
  'volunteer can delete her registration for a future drive');
rollback;

-- Coordinator ------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.registrations) = 5,
  'coordinator sees all 5 registrations');
select tests.check(
  tests.rows_affected(
    $$update public.registrations set attended = true
      where id = 'e0000000-0000-0000-0000-000000000003'$$) = 1,
  'coordinator can mark attendance');
select tests.throws(
  $$update public.registrations set name = 'Renamed'
    where id = 'e0000000-0000-0000-0000-000000000003'$$,
  'permission denied',
  'coordinator cannot change a registration''s name');
select tests.throws(
  $$update public.registrations set party_size = 1
    where id = 'e0000000-0000-0000-0000-000000000001'$$,
  'permission denied',
  'coordinator cannot change a registration''s party size');
select tests.throws(
  $$insert into public.registrations (drive_id, name, phone)
    values ('d0000000-0000-0000-0000-000000000006', 'Walk-in', '9876543210')$$,
  'permission denied',
  'coordinator cannot insert registrations directly');
select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000002'$$) = 0,
  'coordinator cannot delete registrations');
rollback;

-- Admin ------------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';

select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000002'$$) = 1,
  'admin can delete someone else''s registration');
select tests.check(
  tests.rows_affected(
    $$delete from public.registrations where id = 'e0000000-0000-0000-0000-000000000003'$$) = 1,
  'admin can delete a registration for a past drive');
rollback;
