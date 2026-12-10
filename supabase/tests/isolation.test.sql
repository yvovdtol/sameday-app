-- Family isolation test with fictional families and accounts.
-- Every check raises an exception when it fails; the run stops at the first one.
\set ON_ERROR_STOP 1
set client_min_messages = notice;

-- Fictional accounts: two families, plus a co-parent of family A and an outsider.
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'ouder.a@example.test'),
  ('bbbbbbbb-0000-4000-8000-000000000001', 'ouder.b@example.test'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'tweede.ouder.a@example.test'),
  ('cccccccc-0000-4000-8000-000000000001', 'buitenstaander@example.test');

create function pg_temp.act_as(uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
end $$;
create function pg_temp.expect_fail(label text, stmt text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'ok (refused): % – %', label, sqlerrm;
    return;
  end;
  raise exception 'FAIL: % was allowed', label;
end $$;
create function pg_temp.expect_rows(label text, stmt text, expected int) returns void language plpgsql as $$
declare n int;
begin
  execute stmt into n;
  if n is distinct from expected then raise exception 'FAIL: % gave %, expected %', label, n, expected; end if;
  raise notice 'ok: % = %', label, n;
end $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

-- ── Family A (as parent A) ───────────────────────────────────────────────────
set role authenticated;
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select public.create_family('aaaa0000-0000-4000-8000-00000000000f', 'Familie A', '{}'::jsonb);
insert into public.members (id, family_id, first_name, birth_date, avatar, role) values
  ('aaaa0000-0000-4000-8000-0000000000a1', 'aaaa0000-0000-4000-8000-00000000000f', 'Anna', '1986-01-01', 'sun', 'parent'),
  ('aaaa0000-0000-4000-8000-0000000000a2', 'aaaa0000-0000-4000-8000-00000000000f', 'Bram', '2016-01-01', 'rainbow', 'child');
insert into public.entries (id, family_id, date, question_id, speaking_order) values
  ('aaaa0000-0000-4000-8000-0000000000e1', 'aaaa0000-0000-4000-8000-00000000000f', '2026-12-01', 'q-test', '{}');
insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values
  ('aaaa0000-0000-4000-8000-0000000000e1', 'aaaa0000-0000-4000-8000-00000000000f', 'aaaa0000-0000-4000-8000-0000000000a2', 10, 'Fictief antwoord A');
insert into public.highlights (family_id, member_id, date, text) values
  ('aaaa0000-0000-4000-8000-00000000000f', 'aaaa0000-0000-4000-8000-0000000000a1', '2026-12-01', 'Fictief hoogtepunt A');

-- ── Family B (as parent B) ───────────────────────────────────────────────────
select pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000001');
select public.create_family('bbbb0000-0000-4000-8000-00000000000f', 'Familie B', '{}'::jsonb);
insert into public.members (id, family_id, first_name, birth_date, avatar, role) values
  ('bbbb0000-0000-4000-8000-0000000000b1', 'bbbb0000-0000-4000-8000-00000000000f', 'Bo', '1980-01-01', 'moon', 'parent');
insert into public.entries (id, family_id, date, question_id, speaking_order) values
  ('bbbb0000-0000-4000-8000-0000000000e1', 'bbbb0000-0000-4000-8000-00000000000f', '2026-12-01', 'q-test', '{}');
insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values
  ('bbbb0000-0000-4000-8000-0000000000e1', 'bbbb0000-0000-4000-8000-00000000000f', 'bbbb0000-0000-4000-8000-0000000000b1', 46, 'Fictief antwoord B');

-- ── Parent A tries to reach family B ──────────────────────────────────────────
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select pg_temp.expect_rows('A sees families', 'select count(*) from public.families', 1);
select pg_temp.expect_rows('A sees members', 'select count(*) from public.members', 2);
select pg_temp.expect_rows('A sees answers', 'select count(*) from public.answers', 1);
select pg_temp.expect_rows('A sees B''s answer text', $q$select count(*) from public.answers where answer like '%B'$q$, 0);
select pg_temp.expect_rows('A sees guardianships', 'select count(*) from public.family_guardians', 1);
select pg_temp.expect_rows('A updates B''s family name',
  $q$with u as (update public.families set name = 'gekaapt' where id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from u$q$, 0);
select pg_temp.expect_rows('A deletes B''s member',
  $q$with d as (delete from public.members where family_id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 0);
select pg_temp.expect_rows('A deletes B''s family',
  $q$with d as (delete from public.families where id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 0);
select pg_temp.expect_fail('A adds a member to family B',
  $q$insert into public.members (family_id, first_name, birth_date, avatar, role) values ('bbbb0000-0000-4000-8000-00000000000f', 'Indringer', '2000-01-01', 'star', 'child')$q$);
select pg_temp.expect_fail('A becomes guardian of family B',
  $q$insert into public.family_guardians (family_id, user_id) values ('bbbb0000-0000-4000-8000-00000000000f', 'aaaaaaaa-0000-4000-8000-000000000001')$q$);
select pg_temp.expect_fail('A re-creates family B''s id to take it over',
  $q$select public.create_family('bbbb0000-0000-4000-8000-00000000000f', 'Overname', '{}'::jsonb)$q$);
select pg_temp.expect_fail('A attaches an answer to B''s evening',
  $q$insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values ('bbbb0000-0000-4000-8000-0000000000e1', 'aaaa0000-0000-4000-8000-00000000000f', 'aaaa0000-0000-4000-8000-0000000000a1', 40, 'x')$q$);
select pg_temp.expect_fail('A writes a highlight for B''s member',
  $q$insert into public.highlights (family_id, member_id, date, text) values ('aaaa0000-0000-4000-8000-00000000000f', 'bbbb0000-0000-4000-8000-0000000000b1', '2026-12-02', 'x')$q$);
select pg_temp.expect_fail('A moves own entry into family B',
  $q$update public.entries set family_id = 'bbbb0000-0000-4000-8000-00000000000f' where id = 'aaaa0000-0000-4000-8000-0000000000e1'$q$);
select pg_temp.expect_fail('A moves own family to a new id (policy with check)',
  $q$update public.families set id = gen_random_uuid() where id = 'aaaa0000-0000-4000-8000-00000000000f'$q$);

-- ── Outsider (signed in, no family) and anonymous visitors ───────────────────
select pg_temp.act_as('cccccccc-0000-4000-8000-000000000001');
select pg_temp.expect_rows('outsider sees families', 'select count(*) from public.families', 0);
select pg_temp.expect_rows('outsider sees answers', 'select count(*) from public.answers', 0);
reset role;
set role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', false);
select pg_temp.expect_rows('anon sees members', 'select count(*) from public.members', 0);
select pg_temp.expect_rows('anon sees highlights', 'select count(*) from public.highlights', 0);
select pg_temp.expect_fail('anon creates a family', $q$select public.create_family(gen_random_uuid(), 'x', '{}'::jsonb)$q$);
select pg_temp.expect_fail('anon deletes an account', 'select public.delete_my_account()');
select public.record_question_feedback('q-test', 1, 0);  -- allowed: anonymous totals only
select pg_temp.expect_rows('anon reads feedback totals', 'select count(*) from public.question_feedback_totals', 0);
select pg_temp.expect_fail('anon writes feedback totals directly', $q$insert into public.question_feedback_totals (question_id, up) values ('q-x', 999)$q$);
reset role;
select pg_temp.expect_rows('feedback total recorded (as owner)', 'select count(*) from public.question_feedback_totals', 1);
set role authenticated;
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select pg_temp.expect_rows('A reads feedback totals', 'select count(*) from public.question_feedback_totals', 0);
reset role;

-- ── Memories are protected; erasure works ────────────────────────────────────
set role authenticated;
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select pg_temp.expect_fail('A deletes a member who has memories',
  $q$delete from public.members where id = 'aaaa0000-0000-4000-8000-0000000000a2'$q$);

-- Parent B erases their account: family B and everything in it disappear.
select pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000001');
select public.delete_my_account();
reset role;
select pg_temp.expect_rows('family B rows left (all tables)',
  $q$select (select count(*) from families where id = 'bbbb0000-0000-4000-8000-00000000000f')
          + (select count(*) from members where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
          + (select count(*) from entries where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
          + (select count(*) from answers where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
          + (select count(*) from family_guardians where family_id = 'bbbb0000-0000-4000-8000-00000000000f')$q$::text, 0);
select pg_temp.expect_rows('account B left', $q$select count(*) from auth.users where id = 'bbbbbbbb-0000-4000-8000-000000000001'$q$, 0);
select pg_temp.expect_rows('family A untouched', $q$select count(*) from answers where family_id = 'aaaa0000-0000-4000-8000-00000000000f'$q$, 1);

-- Owner A deletes the whole family (cascade, no blocking by protected memories).
set role authenticated;
select pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
select pg_temp.expect_rows('A deletes own family',
  $q$with d as (delete from public.families where id = 'aaaa0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 1);
reset role;
select pg_temp.expect_rows('rows left in all family tables',
  'select (select count(*) from families) + (select count(*) from members) + (select count(*) from entries) + (select count(*) from answers) + (select count(*) from highlights)', 0);

