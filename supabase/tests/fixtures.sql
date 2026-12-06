-- Shared test data, loaded once after the migration. Every test file runs in
-- transactions that roll back, so each file starts from exactly this data.
--
-- Users
--   aaaaaaaa-...-000000000001  admin
--   cccccccc-...-000000000001  coordinator
--   11111111-...-000000000001  Vera, volunteer
--   22222222-...-000000000001  Victor, volunteer
--
-- Drives (d0000000-0000-0000-0000-00000000000N)
--   1  published, next week, capacity 5 (3 people registered)
--   2  draft, next week
--   3  cancelled, next week
--   4  completed, last week
--   5  published, but started an hour ago
--   6  published, next week, unlimited capacity
--
-- Registrations (e0000000-0000-0000-0000-00000000000N)
--   1  Vera on drive 1, party of 2
--   2  Victor on drive 1, party of 1
--   3  Vera on drive 4 (past), party of 1
--   4  anonymous on drive 6, party of 4
--   5  anonymous on drive 2 (draft), party of 2

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin@example.com'),
  ('cccccccc-0000-0000-0000-000000000001', 'coordinator@example.com'),
  ('11111111-0000-0000-0000-000000000001', 'vera@example.com'),
  ('22222222-0000-0000-0000-000000000001', 'victor@example.com');

insert into public.staff (user_id, role) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin'),
  ('cccccccc-0000-0000-0000-000000000001', 'coordinator');

insert into public.drives (id, title, activity, status, starts_at, ends_at, place, capacity) values
  ('d0000000-0000-0000-0000-000000000001', 'Open plantation', 'plantation', 'published',
   now() + interval '7 days', now() + interval '7 days 3 hours', 'City park', 5),
  ('d0000000-0000-0000-0000-000000000002', 'Draft clean-up', 'cleanup', 'draft',
   now() + interval '7 days', now() + interval '7 days 3 hours', 'River bank', null),
  ('d0000000-0000-0000-0000-000000000003', 'Cancelled health camp', 'health_camp', 'cancelled',
   now() + interval '7 days', now() + interval '7 days 3 hours', 'School hall', 50),
  ('d0000000-0000-0000-0000-000000000004', 'Completed plantation', 'plantation', 'completed',
   now() - interval '7 days', now() - interval '7 days' + interval '3 hours', 'Old park', 20),
  ('d0000000-0000-0000-0000-000000000005', 'Already started', 'road_safety', 'published',
   now() - interval '1 hour', now() + interval '2 hours', 'Main road', 20),
  ('d0000000-0000-0000-0000-000000000006', 'Unlimited animal care', 'animal_care', 'published',
   now() + interval '7 days', now() + interval '7 days 3 hours', 'Shelter', null);

insert into public.registrations (id, drive_id, user_id, name, phone, party_size) values
  ('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001',
   '11111111-0000-0000-0000-000000000001', 'Vera', '9000000001', 2),
  ('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001',
   '22222222-0000-0000-0000-000000000001', 'Victor', '9000000002', 1),
  ('e0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000004',
   '11111111-0000-0000-0000-000000000001', 'Vera', '9000000001', 1),
  ('e0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000006',
   null, 'Walk-in group', '9000000003', 4),
  ('e0000000-0000-0000-0000-000000000005', 'd0000000-0000-0000-0000-000000000002',
   null, 'Early bird', '9000000004', 2);
