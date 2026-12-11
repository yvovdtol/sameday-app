-- SameDay – initial schema (prepared for phase 2; not used by the prototype yet)
--
-- Privacy principles
--  * Every row belongs to one family. Row Level Security (RLS) makes sure a
--    signed-in parent (auth.users) can only read and write their own family.
--  * Children never get an account; parents manage their profiles.
--  * Only first names and birth dates are stored – no surnames, photos or
--    contact details of children.
--  * Deleting a family cascades to all members, entries and answers.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.families (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 80),
  settings    jsonb not null default '{}'::jsonb,
  onboarded   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Adults (auth users) who may access a family.
create table public.family_guardians (
  family_id   uuid not null references public.families(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        text not null default 'owner' check (role in ('owner', 'guardian')),
  created_at  timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table public.members (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families(id) on delete cascade,
  first_name  text not null check (char_length(first_name) between 1 and 40),
  birth_date  date not null,
  avatar      text not null check (avatar in ('rainbow','sun','heart','star','moon','cloud','leaf','flower')),
  role        text not null check (role in ('parent','child')),
  created_at  timestamptz not null default now()
);
create index members_family_idx on public.members(family_id);

create table public.entries (
  id              uuid primary key default gen_random_uuid(),
  family_id       uuid not null references public.families(id) on delete cascade,
  date            date not null,
  question_id     text not null,
  speaking_order  uuid[] not null default '{}',
  created_at      timestamptz not null default now(),
  unique (family_id, date)
);
create index entries_family_date_idx on public.entries(family_id, date desc);
create index entries_family_question_idx on public.entries(family_id, question_id);

create table public.answers (
  id             uuid primary key default gen_random_uuid(),
  entry_id       uuid not null references public.entries(id) on delete cascade,
  family_id      uuid not null references public.families(id) on delete cascade,
  member_id      uuid not null references public.members(id) on delete cascade,
  age_at_answer  smallint not null check (age_at_answer between 0 and 120),
  highlight      text check (char_length(highlight) <= 2000),
  answer         text check (char_length(answer) <= 4000),
  created_at     timestamptz not null default now(),
  unique (entry_id, member_id)
);
create index answers_member_idx on public.answers(member_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

create or replace function public.is_family_guardian(fid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.family_guardians
    where family_id = fid and user_id = auth.uid()
  );
$$;

alter table public.families         enable row level security;
alter table public.family_guardians enable row level security;
alter table public.members          enable row level security;
alter table public.entries          enable row level security;
alter table public.answers          enable row level security;

create policy "guardians read family"   on public.families for select using (public.is_family_guardian(id));
create policy "guardians update family" on public.families for update using (public.is_family_guardian(id));
create policy "owners delete family"    on public.families for delete using (
  exists (select 1 from public.family_guardians g where g.family_id = id and g.user_id = auth.uid() and g.role = 'owner')
);

create policy "see own guardianships" on public.family_guardians for select using (user_id = auth.uid());

create policy "guardians manage members" on public.members for all
  using (public.is_family_guardian(family_id)) with check (public.is_family_guardian(family_id));

create policy "guardians manage entries" on public.entries for all
  using (public.is_family_guardian(family_id)) with check (public.is_family_guardian(family_id));

create policy "guardians manage answers" on public.answers for all
  using (public.is_family_guardian(family_id)) with check (public.is_family_guardian(family_id));

-- Creating a family also makes the caller its owner (atomic, bypasses the
-- chicken-and-egg problem of RLS on a brand-new family).
create or replace function public.create_family(p_family_id uuid, p_name text, p_settings jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  -- Fails on an existing id, so nobody can attach themselves to another family.
  insert into public.families (id, name, settings) values (p_family_id, p_name, p_settings);
  insert into public.family_guardians (family_id, user_id, role) values (p_family_id, auth.uid(), 'owner');
  return p_family_id;
end;
$$;

revoke all on function public.create_family(uuid, text, jsonb) from public;
grant execute on function public.create_family(uuid, text, jsonb) to authenticated;
