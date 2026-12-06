-- public.drive_spots_taken(): people registered per drive, without personal data.
-- Drive 1: 2 + 1 people. Drive 2 (draft): 2. Drive 3: none. Drive 4: 1. Drive 6: 4.

begin;
set local role anon;

create temp table spots on commit drop as
  select * from public.drive_spots_taken(array[
    'd0000000-0000-0000-0000-000000000001',
    'd0000000-0000-0000-0000-000000000002',
    'd0000000-0000-0000-0000-000000000003',
    'd0000000-0000-0000-0000-000000000004',
    'd0000000-0000-0000-0000-000000000006'
  ]::uuid[]);

select tests.check(
  (select taken from spots where drive_id = 'd0000000-0000-0000-0000-000000000001') = 3,
  'drive 1 has 3 places taken (party sizes 2 + 1)');
select tests.check(
  (select taken from spots where drive_id = 'd0000000-0000-0000-0000-000000000004') = 1,
  'a completed drive still reports its count');
select tests.check(
  (select taken from spots where drive_id = 'd0000000-0000-0000-0000-000000000006') = 4,
  'drive 6 has 4 places taken by one anonymous group');
select tests.check(
  not exists (select 1 from spots where drive_id = 'd0000000-0000-0000-0000-000000000002'),
  'nothing is returned for a draft drive');
select tests.check(
  not exists (select 1 from spots where drive_id = 'd0000000-0000-0000-0000-000000000003'),
  'nothing is returned for a drive without registrations');
select tests.check(
  (select count(*) from spots) = 3,
  'only the requested non-draft drives with registrations are returned');
select tests.check(
  (select count(*) from public.drive_spots_taken(array[]::uuid[])) = 0,
  'an empty list returns nothing');
rollback;
