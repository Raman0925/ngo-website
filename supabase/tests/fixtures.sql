insert into auth.users (id, email, email_confirmed_at) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin@example.com', now()),
  ('cccccccc-0000-0000-0000-000000000001', 'coordinator@example.com', now()),
  ('11111111-0000-0000-0000-000000000001', 'vera@example.com', null),
  ('22222222-0000-0000-0000-000000000001', 'victor@example.com', null);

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

insert into auth.users (id, email, email_confirmed_at) values
  ('33333333-0000-0000-0000-000000000001', 'nina@example.com', now()),
  ('44444444-0000-0000-0000-000000000001', 'pat@example.com', null);

insert into public.announcements (id, title, message, published, ends_at) values
  ('f1000000-0000-0000-0000-000000000001', 'Plantation this Sunday', 'Join us at 7 am.', true, null),
  ('f1000000-0000-0000-0000-000000000002', 'Draft notice', 'Not ready yet.', false, null),
  ('f1000000-0000-0000-0000-000000000003', 'Old notice', 'This has ended.', true, now() - interval '1 day');

insert into public.jobs (id, title, location, type, summary, published) values
  ('f2000000-0000-0000-0000-000000000001', 'Field volunteer', 'Rohtak', 'Volunteer',
   'Help us run weekend drives.', true),
  ('f2000000-0000-0000-0000-000000000002', 'Draft opening', 'Rohtak', 'Internship',
   'Not published yet.', false);

insert into public.team_members (id, name, role, team_group, published) values
  ('f3000000-0000-0000-0000-000000000001', 'Amit Kadyan', 'President', 'Founders', true),
  ('f3000000-0000-0000-0000-000000000002', 'Hidden Person', 'Trustee', 'Board of Trustees', false);

insert into public.gallery_photos (id, photo_path, album, caption, published) values
  ('f4000000-0000-0000-0000-000000000001', 'gallery/one.jpg', 'Environment', 'Planting day', true),
  ('f4000000-0000-0000-0000-000000000002', 'gallery/two.jpg', 'Community', 'Not shown', false);
