-- SameDay: family-isolation check with FICTIONAL families and accounts.
--
-- Runs on the local test database (npm run test:db) and, unchanged, in the
-- SQL Editor of the STAGING project. Everything happens inside one block that
-- is rolled back at the end: no test account or test row is left behind.
-- The last statement shows the result, one line per check.

create temp table if not exists sameday_check (nr serial, line text);
truncate sameday_check;

do $test$
declare
  log text[] := '{}';
  fa constant uuid := 'aaaa0000-0000-4000-8000-00000000000f';
  fb constant uuid := 'bbbb0000-0000-4000-8000-00000000000f';
begin
  begin
    -- Helpers (temporary; disappear with the rollback).
    create function pg_temp.act_as(uid text) returns void language plpgsql as $f$
    begin
      perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', uid, true);
    end $f$;
    create function pg_temp.expect_fail(label text, stmt text) returns text language plpgsql as $f$
    begin
      begin
        execute stmt;
      exception when others then
        return 'ok (geweigerd): ' || label;
      end;
      raise exception 'MISLUKT: % werd toegestaan', label;
    end $f$;
    create function pg_temp.expect_rows(label text, stmt text, expected int) returns text language plpgsql as $f$
    declare n int;
    begin
      execute stmt into n;
      if n is distinct from expected then raise exception 'MISLUKT: % gaf %, verwacht %', label, n, expected; end if;
      return 'ok: ' || label || ' = ' || n;
    end $f$;
    grant execute on all functions in schema pg_temp to anon, authenticated;

    -- Structure: Row Level Security on every table in public.
    log := log || pg_temp.expect_rows('tabellen zonder Row Level Security',
      $q$select count(*) from pg_tables where schemaname = 'public' and not rowsecurity$q$, 0);

    -- Fictional accounts.
    insert into auth.users (id, email) values
      ('aaaaaaaa-0000-4000-8000-000000000001', 'ouder.a@example.test'),
      ('bbbbbbbb-0000-4000-8000-000000000001', 'ouder.b@example.test'),
      ('cccccccc-0000-4000-8000-000000000001', 'buitenstaander@example.test');

    -- Family A (as parent A).
    set local role authenticated;
    perform pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
    perform public.create_family(fa, 'Familie A', '{}'::jsonb);
    insert into public.members (id, family_id, first_name, birth_date, avatar, role) values
      ('aaaa0000-0000-4000-8000-0000000000a1', fa, 'Anna', '1986-01-01', 'sun', 'parent'),
      ('aaaa0000-0000-4000-8000-0000000000a2', fa, 'Bram', '2016-01-01', 'rainbow', 'child');
    insert into public.entries (id, family_id, date, question_id, speaking_order) values
      ('aaaa0000-0000-4000-8000-0000000000e1', fa, '2026-12-01', 'q-test', '{}');
    insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values
      ('aaaa0000-0000-4000-8000-0000000000e1', fa, 'aaaa0000-0000-4000-8000-0000000000a2', 10, 'Fictief antwoord A');
    insert into public.highlights (family_id, member_id, date, text) values
      (fa, 'aaaa0000-0000-4000-8000-0000000000a1', '2026-12-01', 'Fictief hoogtepunt A');

    -- Family B (as parent B).
    perform pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000001');
    perform public.create_family(fb, 'Familie B', '{}'::jsonb);
    insert into public.members (id, family_id, first_name, birth_date, avatar, role) values
      ('bbbb0000-0000-4000-8000-0000000000b1', fb, 'Bo', '1980-01-01', 'moon', 'parent');
    insert into public.entries (id, family_id, date, question_id, speaking_order) values
      ('bbbb0000-0000-4000-8000-0000000000e1', fb, '2026-12-01', 'q-test', '{}');
    insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values
      ('bbbb0000-0000-4000-8000-0000000000e1', fb, 'bbbb0000-0000-4000-8000-0000000000b1', 46, 'Fictief antwoord B');

    -- Parent A tries to reach family B.
    perform pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
    log := log || pg_temp.expect_rows('A ziet gezinnen', 'select count(*) from public.families', 1);
    log := log || pg_temp.expect_rows('A ziet gezinsleden', 'select count(*) from public.members', 2);
    log := log || pg_temp.expect_rows('A ziet antwoorden', 'select count(*) from public.answers', 1);
    log := log || pg_temp.expect_rows('A ziet antwoord van B', $q$select count(*) from public.answers where answer like '%B'$q$, 0);
    log := log || pg_temp.expect_rows('A ziet beheerders', 'select count(*) from public.family_guardians', 1);
    log := log || pg_temp.expect_rows('A wijzigt naam van gezin B',
      $q$with u as (update public.families set name = 'gekaapt' where id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from u$q$, 0);
    log := log || pg_temp.expect_rows('A verwijdert gezinslid van B',
      $q$with d as (delete from public.members where family_id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 0);
    log := log || pg_temp.expect_rows('A verwijdert gezin B',
      $q$with d as (delete from public.families where id = 'bbbb0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 0);
    log := log || pg_temp.expect_fail('A voegt gezinslid toe aan gezin B',
      $q$insert into public.members (family_id, first_name, birth_date, avatar, role) values ('bbbb0000-0000-4000-8000-00000000000f', 'Indringer', '2000-01-01', 'star', 'child')$q$);
    log := log || pg_temp.expect_fail('A maakt zichzelf beheerder van gezin B',
      $q$insert into public.family_guardians (family_id, user_id) values ('bbbb0000-0000-4000-8000-00000000000f', 'aaaaaaaa-0000-4000-8000-000000000001')$q$);
    log := log || pg_temp.expect_fail('A neemt gezin B over via create_family',
      $q$select public.create_family('bbbb0000-0000-4000-8000-00000000000f', 'Overname', '{}'::jsonb)$q$);
    log := log || pg_temp.expect_fail('A koppelt antwoord aan avond van B',
      $q$insert into public.answers (entry_id, family_id, member_id, age_at_answer, answer) values ('bbbb0000-0000-4000-8000-0000000000e1', 'aaaa0000-0000-4000-8000-00000000000f', 'aaaa0000-0000-4000-8000-0000000000a1', 40, 'x')$q$);
    log := log || pg_temp.expect_fail('A schrijft hoogtepunt voor gezinslid van B',
      $q$insert into public.highlights (family_id, member_id, date, text) values ('aaaa0000-0000-4000-8000-00000000000f', 'bbbb0000-0000-4000-8000-0000000000b1', '2026-12-02', 'x')$q$);
    log := log || pg_temp.expect_fail('A verplaatst eigen avond naar gezin B',
      $q$update public.entries set family_id = 'bbbb0000-0000-4000-8000-00000000000f' where id = 'aaaa0000-0000-4000-8000-0000000000e1'$q$);
    log := log || pg_temp.expect_fail('A geeft eigen gezin een ander id',
      $q$update public.families set id = gen_random_uuid() where id = 'aaaa0000-0000-4000-8000-00000000000f'$q$);

    -- Outsider (signed in, no family).
    perform pg_temp.act_as('cccccccc-0000-4000-8000-000000000001');
    log := log || pg_temp.expect_rows('buitenstaander ziet gezinnen', 'select count(*) from public.families', 0);
    log := log || pg_temp.expect_rows('buitenstaander ziet antwoorden', 'select count(*) from public.answers', 0);

    -- Not signed in.
    reset role;
    set local role anon;
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    perform set_config('request.jwt.claim.sub', '', true);
    log := log || pg_temp.expect_rows('niet ingelogd ziet gezinsleden', 'select count(*) from public.members', 0);
    log := log || pg_temp.expect_rows('niet ingelogd ziet hoogtepunten', 'select count(*) from public.highlights', 0);
    log := log || pg_temp.expect_fail('niet ingelogd maakt gezin', $q$select public.create_family(gen_random_uuid(), 'x', '{}'::jsonb)$q$);
    log := log || pg_temp.expect_fail('niet ingelogd verwijdert account', 'select public.delete_my_account()');
    perform public.record_question_feedback('q-sameday-test', 1, 0);  -- allowed: anonymous totals only
    log := log || pg_temp.expect_rows('niet ingelogd leest feedbacktotalen', 'select count(*) from public.question_feedback_totals', 0);
    log := log || pg_temp.expect_fail('niet ingelogd schrijft feedbacktotalen direct',
      $q$insert into public.question_feedback_totals (question_id, up) values ('q-x', 999)$q$);
    reset role;
    log := log || pg_temp.expect_rows('feedbacktotaal vastgelegd (als eigenaar)',
      $q$select count(*) from public.question_feedback_totals where question_id = 'q-sameday-test'$q$, 1);
    set local role authenticated;
    perform pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
    log := log || pg_temp.expect_rows('A leest feedbacktotalen', 'select count(*) from public.question_feedback_totals', 0);

    -- Memories are protected; erasure works.
    log := log || pg_temp.expect_fail('A verwijdert gezinslid met herinneringen',
      $q$delete from public.members where id = 'aaaa0000-0000-4000-8000-0000000000a2'$q$);
    perform pg_temp.act_as('bbbbbbbb-0000-4000-8000-000000000001');
    perform public.delete_my_account();
    reset role;
    log := log || pg_temp.expect_rows('rijen van gezin B na accountverwijdering',
      $q$select ((select count(*) from public.families where id = 'bbbb0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.members where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.entries where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.answers where family_id = 'bbbb0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.family_guardians where family_id = 'bbbb0000-0000-4000-8000-00000000000f'))::int$q$, 0);
    log := log || pg_temp.expect_rows('account B na verwijdering',
      $q$select count(*) from auth.users where id = 'bbbbbbbb-0000-4000-8000-000000000001'$q$, 0);
    log := log || pg_temp.expect_rows('gezin A onaangetast',
      $q$select count(*) from public.answers where family_id = 'aaaa0000-0000-4000-8000-00000000000f'$q$, 1);
    set local role authenticated;
    perform pg_temp.act_as('aaaaaaaa-0000-4000-8000-000000000001');
    log := log || pg_temp.expect_rows('A verwijdert eigen gezin',
      $q$with d as (delete from public.families where id = 'aaaa0000-0000-4000-8000-00000000000f' returning 1) select count(*) from d$q$, 1);
    reset role;
    log := log || pg_temp.expect_rows('rijen van gezin A na verwijderen',
      $q$select ((select count(*) from public.members where family_id = 'aaaa0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.entries where family_id = 'aaaa0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.answers where family_id = 'aaaa0000-0000-4000-8000-00000000000f')
              + (select count(*) from public.highlights where family_id = 'aaaa0000-0000-4000-8000-00000000000f'))::int$q$, 0);

    log := log || 'ALLE CONTROLES GESLAAGD'::text;
    raise exception 'sameday-test-rollback';
  exception when others then
    -- Undo every test row and account; keep only the log.
    if sqlerrm <> 'sameday-test-rollback' then
      log := log || ('NIET GESLAAGD: ' || sqlerrm);
    end if;
  end;
  insert into sameday_check (line) select unnest(log);
  insert into sameday_check (line) values ('testgegevens teruggedraaid: niets achtergelaten');
end $test$;

select line as resultaat from sameday_check order by nr;
