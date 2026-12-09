-- SameDay 0004: anonymous, aggregated feedback on questions.
--
-- Only totals per question id are stored: no user, family, device, answer or
-- date. The app sends a change of at most +1/-1 per count (a changed vote
-- moves one count from up to down). Nobody can read or write the table
-- directly; the only way in is record_question_feedback().
--
-- STATUS: concept. Not yet reviewed for abuse (rate limiting) or legally.
-- Read the totals with the service role (dashboard / SQL editor) only.

create table if not exists public.question_feedback_totals (
  question_id text primary key check (question_id ~ '^[a-z]-[a-z0-9-]{1,60}$'),
  up          bigint not null default 0 check (up >= 0),
  down        bigint not null default 0 check (down >= 0),
  updated_at  timestamptz not null default now()
);

alter table public.question_feedback_totals enable row level security;
-- No policies: no direct select/insert/update/delete for anon or users.

create or replace function public.record_question_feedback(p_question_id text, p_up int, p_down int)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_question_id !~ '^[a-z]-[a-z0-9-]{1,60}$' then
    raise exception 'invalid question id';
  end if;
  if p_up not between -1 and 1 or p_down not between -1 and 1 then
    raise exception 'invalid delta';
  end if;
  insert into public.question_feedback_totals as t (question_id, up, down)
  values (p_question_id, greatest(p_up, 0), greatest(p_down, 0))
  on conflict (question_id) do update
    set up = greatest(t.up + p_up, 0),
        down = greatest(t.down + p_down, 0),
        updated_at = date_trunc('day', now());
end;
$$;

revoke all on function public.record_question_feedback(text, int, int) from public;
grant execute on function public.record_question_feedback(text, int, int) to anon, authenticated;
