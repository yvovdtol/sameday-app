-- Minimal stand-in for what a Supabase project provides, so the migrations
-- can be tested against a plain local PostgreSQL. Test use only: never run
-- this against a real Supabase project (it already has these objects).
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
-- Supabase: the signed-in user's id from the JWT claims of the request.
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
