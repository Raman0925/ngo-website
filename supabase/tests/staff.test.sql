-- public.staff: read-only through the API.
-- Staff rows: admin, coordinator.

-- Signed-out visitor -----------------------------------------------------------
begin;
set local role anon;

select tests.throws(
  $$select * from public.staff$$,
  'permission denied',
  'anon cannot read staff');
rollback;

-- Signed-in volunteer --------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.staff) = 0,
  'a non-staff user sees no staff rows');
select tests.throws(
  $$insert into public.staff (user_id, role)
    values ('11111111-0000-0000-0000-000000000001', 'admin')$$,
  'permission denied',
  'a non-staff user cannot make themselves admin');
rollback;

-- Coordinator ------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000001"}';

select tests.check(
  (select array_agg(role) from public.staff) = array['coordinator']::public.staff_role[],
  'coordinator reads only their own staff row');
select tests.throws(
  $$update public.staff set role = 'admin'$$,
  'permission denied',
  'coordinator cannot promote themselves');
rollback;

-- Admin ------------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.staff) = 2,
  'admin reads all staff rows');
select tests.throws(
  $$insert into public.staff (user_id, role)
    values ('11111111-0000-0000-0000-000000000001', 'coordinator')$$,
  'permission denied',
  'admin cannot add staff through the API');
select tests.throws(
  $$delete from public.staff where user_id = 'cccccccc-0000-0000-0000-000000000001'$$,
  'permission denied',
  'admin cannot remove staff through the API');
rollback;
