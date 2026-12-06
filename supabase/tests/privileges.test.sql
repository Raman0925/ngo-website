-- Grants and RLS settings, checked directly. Complements the behaviour tests.

begin;

select tests.check(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.drives'::regclass, 'public.registrations'::regclass,
                 'public.staff'::regclass)),
  'RLS is enabled on drives, registrations and staff');
select tests.check(
  not has_table_privilege('anon', 'public.drives', 'truncate')
    and not has_table_privilege('authenticated', 'public.drives', 'truncate')
    and not has_table_privilege('authenticated', 'public.registrations', 'truncate'),
  'API roles cannot truncate tables');
select tests.check(
  not has_table_privilege('anon', 'public.registrations', 'select,insert,update,delete'),
  'anon has no privileges on registrations');
select tests.check(
  has_column_privilege('authenticated', 'public.registrations', 'attended', 'update')
    and not has_column_privilege('authenticated', 'public.registrations', 'name', 'update'),
  'authenticated can update registrations.attended and nothing else');
select tests.check(
  has_function_privilege('anon', 'public.register_for_drive(uuid, text, text, text, int)',
                         'execute')
    and has_function_privilege('anon', 'public.drive_spots_taken(uuid[])', 'execute'),
  'anon can call the two public RPCs');
select tests.check(
  not has_function_privilege('anon', 'private.is_staff()', 'execute')
    and not has_function_privilege('anon', 'private.is_admin()', 'execute'),
  'anon cannot call the private helpers');
select tests.check(
  not has_function_privilege('authenticated', 'private.set_updated_at()', 'execute'),
  'nobody but the owner can call the updated_at trigger function');
rollback;

-- Calling a helper directly as anon fails at the schema.
begin;
set local role anon;
select tests.throws(
  $$select private.is_admin()$$,
  'permission denied for schema private',
  'anon cannot reach the private schema');
rollback;

-- The helpers answer for the signed-in user.
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000001"}';
select tests.check(
  private.is_staff() and not private.is_admin(),
  'a coordinator is staff but not admin');
rollback;
