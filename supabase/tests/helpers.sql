-- Tiny assertion helpers for the DB tests (no pgTAP needed).
-- Each helper returns 'ok - <description>' on success and raises an exception
-- starting with 'FAIL:' otherwise, which stops the test file.

create schema tests;
grant usage on schema tests to anon, authenticated, service_role;

-- Passes when `ok` is true (null counts as a failure).
create function tests.check(ok boolean, description text)
returns text
language plpgsql
as $$
begin
  if ok is not true then
    raise exception 'FAIL: %', description;
  end if;
  return 'ok - ' || description;
end;
$$;

-- Runs `statement` as the current role and passes when it fails with an error
-- message containing `expected_error`.
create function tests.throws(statement text, expected_error text, description text)
returns text
language plpgsql
as $$
declare
  actual_error text;
begin
  begin
    execute statement;
  exception when others then
    actual_error := sqlerrm;
  end;

  if actual_error is null then
    raise exception 'FAIL: % (expected error "%", but it succeeded)', description, expected_error;
  elsif strpos(actual_error, expected_error) = 0 then
    raise exception 'FAIL: % (expected error "%", got "%")', description, expected_error, actual_error;
  end if;
  return 'ok - ' || description;
end;
$$;

-- Runs `statement` as the current role and returns how many rows it changed.
-- Useful because RLS silently skips rows instead of raising an error.
create function tests.rows_affected(statement text)
returns int
language plpgsql
as $$
declare
  affected int;
begin
  execute statement;
  get diagnostics affected = row_count;
  return affected;
end;
$$;
