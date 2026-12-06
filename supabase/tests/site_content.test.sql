-- Announcements, jobs, team members, gallery photos, staff RPCs and media storage.
-- Fixture ids: announcements f1..., jobs f2..., team f3..., photos f4... (see fixtures.sql).

-- Signed-out visitor -----------------------------------------------------------
begin;
set local role anon;

select tests.check(
  (select array_agg(title) from public.announcements) = array['Plantation this Sunday'],
  'anon sees only the live announcement (no drafts, nothing expired)');
select tests.check(
  (select array_agg(title) from public.jobs) = array['Field volunteer'],
  'anon sees only published jobs');
select tests.check(
  (select array_agg(name) from public.team_members) = array['Amit Kadyan'],
  'anon sees only published team members');
select tests.check(
  (select array_agg(caption) from public.gallery_photos) = array['Planting day'],
  'anon sees only published photos');
select tests.throws(
  $$insert into public.announcements (title, message) values ('Spam', 'Buy now')$$,
  'permission denied',
  'anon cannot post announcements');
select tests.throws(
  $$select public.list_staff()$$,
  'permission denied',
  'anon cannot list staff');
select tests.throws(
  $$select public.add_staff('nina@example.com', 'admin')$$,
  'permission denied',
  'anon cannot add staff');
select tests.throws(
  $$insert into storage.objects (bucket_id, name) values ('media', 'gallery/x.jpg')$$,
  'row-level security',
  'anon cannot upload photos');
rollback;

-- Signed-in volunteer ----------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.announcements) = 1 and (select count(*) from public.jobs) = 1,
  'a volunteer sees only published content');
select tests.throws(
  $$insert into public.announcements (title, message) values ('Fake', 'Not staff')$$,
  'row-level security',
  'a volunteer cannot post announcements');
select tests.check(
  tests.rows_affected($$update public.jobs set title = 'Hacked'$$) = 0,
  'a volunteer cannot edit jobs');
select tests.check(
  tests.rows_affected($$delete from public.team_members$$) = 0,
  'a volunteer cannot remove team members');
select tests.throws(
  $$select public.add_staff('vera@example.com', 'admin')$$,
  'not_admin',
  'a volunteer cannot make themselves staff');
select tests.throws(
  $$insert into storage.objects (bucket_id, name) values ('media', 'team/x.jpg')$$,
  'row-level security',
  'a volunteer cannot upload photos');
rollback;

-- Coordinator ------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000001"}';

select tests.check(
  (select count(*) from public.announcements) = 3
    and (select count(*) from public.jobs) = 2
    and (select count(*) from public.team_members) = 2
    and (select count(*) from public.gallery_photos) = 2,
  'a coordinator sees drafts, hidden and expired content');

insert into public.announcements (title, message, link_url, link_label, published)
values ('Clean-up on Saturday', 'Meet at the park gate.', '/events', 'Register', true);
select tests.check(
  (select created_by from public.announcements where title = 'Clean-up on Saturday')
    = 'cccccccc-0000-0000-0000-000000000001',
  'a coordinator can post an announcement, and it records who posted it');
select tests.check(
  tests.rows_affected($$update public.jobs set published = true
    where id = 'f2000000-0000-0000-0000-000000000002'$$) = 1,
  'a coordinator can publish a job');
select tests.check(
  tests.rows_affected($$update public.team_members set bio = 'Founder of Sahas.'
    where id = 'f3000000-0000-0000-0000-000000000001'$$) = 1,
  'a coordinator can edit the team page');
select tests.check(
  tests.rows_affected($$delete from public.gallery_photos
    where id = 'f4000000-0000-0000-0000-000000000002'$$) = 1,
  'a coordinator can delete a photo');
insert into storage.objects (bucket_id, name) values ('media', 'gallery/new.jpg');
select tests.check(true, 'a coordinator can upload to media/gallery');
select tests.check(
  tests.rows_affected($$delete from storage.objects where name = 'gallery/new.jpg'$$) = 1,
  'a coordinator can delete an uploaded photo file');
select tests.throws(
  $$insert into storage.objects (bucket_id, name) values ('media', 'private/x.jpg')$$,
  'row-level security',
  'uploads are limited to the team and gallery folders');
select tests.throws(
  $$update public.announcements set created_by = null$$,
  'permission denied',
  'nobody can rewrite who posted an announcement');
select tests.throws(
  $$select public.add_staff('nina@example.com', 'coordinator')$$,
  'not_admin',
  'a coordinator cannot add staff');
select tests.throws(
  $$select public.list_staff()$$,
  'not_admin',
  'a coordinator cannot list staff');
rollback;

-- Admin: staff management -------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';

select tests.check(
  (select array_agg(email order by email) from public.list_staff())
    = array['admin@example.com', 'coordinator@example.com'],
  'an admin can list staff with their emails');

select tests.check(
  public.add_staff('  Nina@Example.com ', 'coordinator') = '33333333-0000-0000-0000-000000000001',
  'add_staff returns the new staff member''s user id');
select tests.check(
  (select role from public.list_staff() where email = 'nina@example.com') = 'coordinator',
  'an admin can add a coordinator by email (case and spaces ignored)');

select tests.check(public.add_staff('nina@example.com', 'admin') is not null, 'add_staff again');
select tests.check(
  (select role from public.list_staff() where email = 'nina@example.com') = 'admin',
  'adding someone again changes their role');

select tests.throws(
  $$select public.add_staff('nobody@example.com', 'coordinator')$$,
  'user_not_found',
  'adding someone who never signed in fails clearly');
select tests.throws(
  $$select public.add_staff('pat@example.com', 'coordinator')$$,
  'user_not_found',
  'an unconfirmed email cannot be made staff');
select tests.throws(
  $$select public.add_staff('admin@example.com', 'coordinator')$$,
  'cannot_change_self',
  'an admin cannot demote themselves');

select tests.check(
  tests.rows_affected($$select public.remove_staff('cccccccc-0000-0000-0000-000000000001')$$) = 1,
  'remove_staff runs');
select tests.check(
  not exists (select 1 from public.list_staff() where email = 'coordinator@example.com'),
  'an admin can remove a coordinator');
select tests.throws(
  $$select public.remove_staff('aaaaaaaa-0000-0000-0000-000000000001')$$,
  'cannot_change_self',
  'an admin cannot remove themselves');
rollback;

-- Data checks ------------------------------------------------------------------
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';

select tests.throws(
  $$insert into public.announcements (title, message, link_url) values ('Bad', 'Link', 'javascript:alert(1)')$$,
  'announcements_link_url_check',
  'announcement links must be a site path or https');
select tests.throws(
  $$insert into public.announcements (title, message, link_url) values ('Bad', 'Link', '//evil.example')$$,
  'announcements_link_url_check',
  'protocol-relative links are rejected');
select tests.throws(
  $$insert into public.announcements (title, message, link_url) values ('Bad', 'Link', '/\evil.example')$$,
  'announcements_link_url_check',
  'backslash links that browsers treat as another site are rejected');
select tests.throws(
  $$insert into public.announcements (title, message, link_label) values ('Bad', 'Label', 'Go')$$,
  'announcements_label_needs_link',
  'a button label needs a link');
select tests.throws(
  $$insert into public.team_members (name, role, team_group, photo_path)
    values ('X Y', 'Role', 'Founders', '../secret.jpg')$$,
  'team_members_photo_path_check',
  'team photos must be inside the team folder');
select tests.throws(
  $$insert into public.jobs (title, location, type, summary, apply_url)
    values ('Job', 'Here', 'Volunteer', 'A useful summary.', 'http://insecure.example')$$,
  'jobs_apply_url_check',
  'apply links must be https or mailto');
rollback;

-- Never leave the site without an admin -------------------------------------------
begin;
select tests.throws(
  $$select private.keep_one_admin('aaaaaaaa-0000-0000-0000-000000000001')$$,
  'last_admin',
  'the only admin cannot lose their admin role');
select tests.check(
  tests.rows_affected($$select private.keep_one_admin('cccccccc-0000-0000-0000-000000000001')$$) = 1,
  'changing a coordinator is always fine');
insert into storage.objects (bucket_id, name) values ('media', 'other/keep.jpg');
set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000001"}';
select tests.check(
  public.add_staff('nina@example.com', 'admin') is not null,
  'with a second admin');
select tests.check(
  tests.rows_affected($$select public.add_staff('nina@example.com', 'coordinator')$$) = 1,
  'an admin can demote another admin while one admin remains');
select tests.check(
  tests.rows_affected($$delete from storage.objects where name = 'other/keep.jpg'$$) = 0,
  'staff cannot delete files outside the team and gallery folders');
rollback;

-- Storage bucket ---------------------------------------------------------------
select tests.check(
  (select public and file_size_limit = 5242880 from storage.buckets where id = 'media'),
  'the media bucket is public with a 5 MB limit');

-- Privileges -------------------------------------------------------------------
select tests.check(
  not has_function_privilege('anon', 'public.add_staff(text, public.staff_role)', 'execute')
    and not has_function_privilege('anon', 'public.remove_staff(uuid)', 'execute')
    and not has_function_privilege('anon', 'public.list_staff()', 'execute'),
  'anon cannot call the staff RPCs');
select tests.check(
  not has_table_privilege('anon', 'public.announcements', 'insert')
    and not has_table_privilege('anon', 'public.jobs', 'update')
    and not has_table_privilege('anon', 'public.gallery_photos', 'delete'),
  'anon has read-only access to site content');
