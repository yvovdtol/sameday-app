-- SameDay 0003: highlights of the day become independent of the daily question.
--
-- Safe to run on a live database:
-- * additive only: a new table, nothing is dropped or rewritten;
-- * existing answers keep their text; the old answers.highlight column stays
--   (read-only from the app from now on) so older app versions keep working;
-- * existing highlights are copied once; re-running the migration copies
--   nothing twice (unique key + on conflict do nothing).

create table if not exists public.highlights (
  id                uuid primary key default gen_random_uuid(),
  family_id         uuid not null references public.families(id) on delete cascade,
  member_id         uuid not null references public.members(id) on delete cascade,
  date              date not null,
  text              text not null check (char_length(text) between 1 and 2000),
  age_at_highlight  smallint check (age_at_highlight between 0 and 120),
  locale            text check (locale in ('nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr')),
  created_at        timestamptz not null default now(),
  unique (family_id, member_id, date)
);
create index if not exists highlights_family_date_idx on public.highlights(family_id, date);

alter table public.highlights enable row level security;

drop policy if exists "guardians manage highlights" on public.highlights;
create policy "guardians manage highlights" on public.highlights for all
  using (public.is_family_guardian(family_id)) with check (public.is_family_guardian(family_id));

-- Copy highlights that were written inside answers (v1.0–v1.1).
insert into public.highlights (family_id, member_id, date, text, age_at_highlight, locale, created_at)
select a.family_id, a.member_id, e.date, btrim(a.highlight), a.age_at_answer, e.locale, a.created_at
from public.answers a
join public.entries e on e.id = a.entry_id
where a.highlight is not null and btrim(a.highlight) <> ''
on conflict (family_id, member_id, date) do nothing;

comment on column public.answers.highlight is
  'Deprecated since 0003: highlights live in public.highlights. Kept for older app versions; not written anymore.';
