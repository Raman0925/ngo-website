-- public.register_for_drive(): the only way to create a registration.
-- Drive 1: published, capacity 5, 3 taken. Drive 6: published, unlimited.

-- Happy path, signed out ---------------------------------------------------------
begin;
set local role anon;

create temp table result on commit drop as
  select public.register_for_drive(
    'd0000000-0000-0000-0000-000000000006', '  Asha Verma ', '+91 98765 43210', '', 2) as id;

select tests.check(
  (select id from result) is not null,
  'anon can register and gets the registration id back');

reset role;
select tests.check(
  (select phone from public.registrations where id = (select id from result)) = '9876543210',
  'phone +91 98765 43210 is stored as 9876543210');
select tests.check(
  (select name from public.registrations where id = (select id from result)) = 'Asha Verma',
  'name is trimmed');
select tests.check(
  (select area is null from public.registrations where id = (select id from result)),
  'an empty area is stored as null');
select tests.check(
  (select user_id is null from public.registrations where id = (select id from result)),
  'an anonymous registration has no user_id');
rollback;

-- Happy path, signed in ----------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"22222222-0000-0000-0000-000000000001"}';

create temp table result on commit drop as
  select public.register_for_drive(
    'd0000000-0000-0000-0000-000000000006', 'Victor', '09123456789', 'Sector 5', 1) as id;

reset role;
select tests.check(
  (select user_id from public.registrations where id = (select id from result))
    = '22222222-0000-0000-0000-000000000001',
  'a signed-in registration stores the user id');
select tests.check(
  (select phone from public.registrations where id = (select id from result)) = '9123456789',
  'phone 09123456789 is stored as 9123456789');
rollback;

-- Drive not open -----------------------------------------------------------------
begin;
set local role anon;

select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000002', 'Asha', '9876543210', null, 1)$$,
  'drive_not_open',
  'cannot register for a draft drive');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000003', 'Asha', '9876543210', null, 1)$$,
  'drive_not_open',
  'cannot register for a cancelled drive');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000004', 'Asha', '9876543210', null, 1)$$,
  'drive_not_open',
  'cannot register for a completed (past) drive');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000005', 'Asha', '9876543210', null, 1)$$,
  'drive_not_open',
  'cannot register for a published drive that has already started');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000099', 'Asha', '9876543210', null, 1)$$,
  'drive_not_open',
  'cannot register for a drive that does not exist');
rollback;

-- Capacity (drive 1: 5 places, 3 taken) -------------------------------------------
begin;
set local role anon;

select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000001', 'Big group', '9876543210', null, 3)$$,
  'drive_full',
  'a party of 3 does not fit in the 2 remaining places');
select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000001', 'Pair', '9876543210', null, 2) is not null,
  'a party of 2 fills the 2 remaining places');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000001', 'Solo', '9876543211', null, 1)$$,
  'drive_full',
  'nobody else fits once the drive is full');
rollback;

-- Repeat sign-ups ------------------------------------------------------------------
-- Not an error (that would reveal who is registered): the existing id comes back.
begin;
set local role anon;

select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000001', 'Someone else', '+91 90000 00001', null, 1)
    = 'e0000000-0000-0000-0000-000000000001',
  'a repeat sign-up (same phone, written differently) returns the existing registration id');

reset role;
select tests.check(
  (select count(*) from public.registrations
   where drive_id = 'd0000000-0000-0000-0000-000000000001') = 2,
  'a repeat sign-up adds no row');
select tests.check(
  (select name = 'Vera' and party_size = 2 from public.registrations
   where id = 'e0000000-0000-0000-0000-000000000001'),
  'a repeat sign-up changes nothing on the existing registration');

set local role anon;
select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000006', 'Vera', '9000000001', null, 1) is not null,
  'the same phone can register for a different drive');
rollback;

begin;
set local role anon;

select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000001', 'Pair', '9876543210', null, 2) is not null,
  'setup: a party of 2 fills drive 1 (5 of 5)');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000001', 'Vera', '9000000001', null, 1)$$,
  'drive_full',
  'on a full drive a registered phone also gets drive_full (no way to probe)');
rollback;

-- Spam brake: at most 30 sign-ups per drive in 10 minutes ---------------------------
begin;
-- As the table owner: make drive 6's fixture registration old, then add 40 sign-ups
-- from 11 minutes ago (do not count) and 29 from a minute ago (do count).
update public.registrations set created_at = now() - interval '1 hour'
  where drive_id = 'd0000000-0000-0000-0000-000000000006';
insert into public.registrations (drive_id, name, phone, created_at)
  select 'd0000000-0000-0000-0000-000000000006', 'Older', (7000000000 + i)::text,
         now() - interval '11 minutes'
  from generate_series(1, 40) as i;
insert into public.registrations (drive_id, name, phone, created_at)
  select 'd0000000-0000-0000-0000-000000000006', 'Recent', (8000000000 + i)::text,
         now() - interval '1 minute'
  from generate_series(1, 29) as i;

set local role anon;
select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000006', 'Thirtieth', '9876543210', null, 1) is not null,
  'the 30th sign-up in 10 minutes is accepted (older ones do not count)');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Thirty-first', '9876543211', null, 1)$$,
  'try_later',
  'the 31st sign-up in 10 minutes gets try_later');
select tests.check(
  public.register_for_drive(
    'd0000000-0000-0000-0000-000000000001', 'Other drive', '9876543211', null, 1) is not null,
  'the brake is per drive: other drives still take sign-ups');
rollback;

-- Invalid input --------------------------------------------------------------------
begin;
set local role anon;

select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', '12345', null, 1)$$,
  'invalid_input',
  'a phone number that is too short is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', '5876543210', null, 1)$$,
  'invalid_input',
  'a phone number starting with 5 is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', null, null, 1)$$,
  'invalid_input',
  'a missing phone number is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', '9876543210', null, 0)$$,
  'invalid_input',
  'a party size of 0 is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', '9876543210', null, 11)$$,
  'invalid_input',
  'a party size of 11 is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'A', '9876543210', null, 1)$$,
  'invalid_input',
  'a one-letter name is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', '   A   ', '9876543210', null, 1)$$,
  'invalid_input',
  'a name that is one letter after trimming is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', repeat('a', 81), '9876543210', null, 1)$$,
  'invalid_input',
  'a name longer than 80 characters is rejected');
select tests.throws(
  $$select public.register_for_drive(
      'd0000000-0000-0000-0000-000000000006', 'Asha', '9876543210', repeat('a', 81), 1)$$,
  'invalid_input',
  'an area longer than 80 characters is rejected');
rollback;
