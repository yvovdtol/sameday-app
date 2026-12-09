-- SameDay 0005: align the cloud schema with the app's current data model.
--
-- STATUS: concept. Not yet run against a real project, not yet reviewed
-- technically or legally. Test on a staging project first.
--
-- Safe to run on a live database:
-- * additive only: new nullable/defaulted columns, nothing is dropped;
-- * re-runnable (if not exists / drop constraint if exists);
-- * Row Level Security is unchanged: every table is still only reachable for
--   the guardians of the family (see 0001_init.sql).
--
-- Changes
-- * families.meta: family days (special days) and chosen questions per day.
--   The app already reads and writes this column.
-- * members.archived: members who left the table are archived, never deleted.
-- * answers.favorite, highlights.favorite: hearts in the memories.
-- * entries.absent: members who were not at the table that evening.
-- * entries.feedback: the family's own thumbs up/down (stays private; the
--   anonymous totals live in question_feedback_totals, see 0004).
-- * Memories are protected: deleting a member no longer cascades to answers
--   and highlights. A member with memories must be archived instead; only
--   deleting the whole family removes everything (families cascade stays).

alter table public.families
  add column if not exists meta jsonb not null default '{}'::jsonb;

alter table public.members
  add column if not exists archived boolean not null default false;

alter table public.answers
  add column if not exists favorite boolean not null default false;

alter table public.highlights
  add column if not exists favorite boolean not null default false;

alter table public.entries
  add column if not exists absent uuid[] not null default '{}';

alter table public.entries
  add column if not exists feedback text check (feedback is null or feedback in ('up', 'down'));

-- Members: deleting one must never take memories with it.
alter table public.answers drop constraint if exists answers_member_id_fkey;
alter table public.answers
  add constraint answers_member_id_fkey
  foreign key (member_id) references public.members(id) on delete no action;

alter table public.highlights drop constraint if exists highlights_member_id_fkey;
alter table public.highlights
  add constraint highlights_member_id_fkey
  foreign key (member_id) references public.members(id) on delete no action;

-- Deleting the family still removes everything (account deletion): answers
-- and highlights also reference the family with on delete cascade. "no action"
-- (unlike "restrict") is checked at the end of the statement, so the cascade
-- from families removes members, answers and highlights together without an
-- error, while deleting a single member with memories is refused.
-- Verify both cases on a staging project before going live.

comment on column public.members.birth_date is
  'Reference date estimated from the age a parent entered; not a real date of birth.';
comment on column public.families.meta is
  'App metadata: { specialDays: [...], questionOverrides: { date: questionId } }. Birthdays hold day and month only.';
