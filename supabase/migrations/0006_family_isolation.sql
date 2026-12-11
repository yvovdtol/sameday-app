-- SameDay 0006: stricter separation between families, and account deletion.
--
-- STATUS: concept. Not yet run against a real project, not yet reviewed
-- technically or legally. Test on a staging project first (see
-- docs/PRIVACY-EN-JURIDISCH.md → "Controle database").
--
-- 1. Family isolation inside rows
--    RLS already makes sure a parent only reads and writes rows whose
--    family_id belongs to their own family. A row could still *point* at an
--    entry or member of another family (a plain foreign key only checks that
--    the id exists). Composite foreign keys close that gap: an answer's
--    entry and member, and a highlight's member, must belong to the same
--    family as the row itself.
--    Before adding them, the check below fails loudly if existing data breaks
--    the rule, so nothing is changed silently.
--
-- 2. delete_my_account(): one call that removes the families the caller owns
--    (cascading to members, evenings, answers and highlights), their
--    guardianships and the auth account itself. Required by Apple (in-app
--    account deletion) and Google Play, and part of the right to erasure.

do $$
begin
  if exists (
    select 1 from public.answers a join public.entries e on e.id = a.entry_id where e.family_id <> a.family_id
  ) or exists (
    select 1 from public.answers a join public.members m on m.id = a.member_id where m.family_id <> a.family_id
  ) or exists (
    select 1 from public.highlights h join public.members m on m.id = h.member_id where m.family_id <> h.family_id
  ) then
    raise exception 'Rows that point at another family exist; investigate before running 0006.';
  end if;
end;
$$;

-- Drop in dependency order first, so this migration can safely run again.
alter table public.answers drop constraint if exists answers_entry_same_family;
alter table public.answers drop constraint if exists answers_member_same_family;
alter table public.highlights drop constraint if exists highlights_member_same_family;
alter table public.entries drop constraint if exists entries_id_family_key;
alter table public.entries add constraint entries_id_family_key unique (id, family_id);
alter table public.members drop constraint if exists members_id_family_key;
alter table public.members add constraint members_id_family_key unique (id, family_id);

alter table public.answers
  add constraint answers_entry_same_family
  foreign key (entry_id, family_id) references public.entries(id, family_id) on delete cascade;

alter table public.answers
  add constraint answers_member_same_family
  foreign key (member_id, family_id) references public.members(id, family_id) on delete no action;

alter table public.highlights
  add constraint highlights_member_same_family
  foreign key (member_id, family_id) references public.members(id, family_id) on delete no action;

-- A family's update may never move it to another id; guardians can only
-- change their own family (with check mirrors using).
drop policy if exists "guardians update family" on public.families;
create policy "guardians update family" on public.families for update
  using (public.is_family_guardian(id)) with check (public.is_family_guardian(id));

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  -- Families this user owns, with everything in them.
  delete from public.families f
  where exists (select 1 from public.family_guardians g where g.family_id = f.id and g.user_id = uid and g.role = 'owner');
  -- Remaining guardianships (families owned by someone else) end; their data stays with the owner.
  delete from public.family_guardians where user_id = uid;
  -- The sign-in account itself.
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
