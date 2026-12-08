-- SameDay 0002: personal avatars and international families.
--
-- * members.avatar: any SameDay pictogram name or 'initial' (was 8 fixed kinds).
--   The format check keeps it a short identifier; the app validates the list.
-- * members.avatar_tone: optional colour of the avatar.
-- * entries.locale: language the answers were written in. Answers are stored
--   verbatim and never translated; old rows keep NULL ("unknown").
-- * entries.question_id stays a language-independent catalog id, so a question
--   can return months later even after the family switched language.
-- * families.settings (jsonb) now holds `country` instead of `region`; the app
--   migrates it on load, the update below does the same server-side.
--
-- Row Level Security is unchanged: every table is still only reachable for the
-- guardians of the family (see 0001_init.sql).

alter table public.members drop constraint if exists members_avatar_check;
alter table public.members
  add constraint members_avatar_check check (avatar ~ '^[a-zA-Z]{1,32}$');

alter table public.members
  add column if not exists avatar_tone text
  check (avatar_tone is null or avatar_tone in ('terracotta','ochre','sage','sky','rose','plum'));

alter table public.entries
  add column if not exists locale text
  check (locale is null or locale in ('nl','en','de','fr','es','it','pt','tr'));

update public.families
set settings = (settings - 'region') || jsonb_build_object('country', coalesce(settings->>'region', 'INT'))
where settings ? 'region' and not settings ? 'country';
