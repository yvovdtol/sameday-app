-- Supabase grants table privileges in public to anon and authenticated by
-- default; Row Level Security is what actually protects the rows. Grant the
-- same here so the test is at least as strict as the real project.
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
