begin;
create table public.user_profiles (
  id uuid primary key references public.users(id) on delete cascade,
  date_of_birth date,
  bio text not null default '' check (length(bio) <= 1000)
);
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.posts enable row level security;
revoke all on public.users, public.user_profiles, public.posts from anon, authenticated, public;
grant select(id,first_name,last_name,major,profile_picture_url), insert(id,first_name,last_name,email,major), update(first_name,last_name,major), delete on public.users to authenticated;
grant select(id,bio), insert(id,bio,date_of_birth), update(bio,date_of_birth) on public.user_profiles to authenticated;
grant select, insert(author_id,body), delete on public.posts to authenticated;
create policy directory_read on public.users for select to authenticated using (true);
create policy own_insert on public.users for insert to authenticated with check (id=auth.uid() and lower(email)=lower(auth.jwt()->>'email'));
create policy own_update on public.users for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy own_delete on public.users for delete to authenticated using (id=auth.uid());
create policy profile_read on public.user_profiles for select to authenticated using (true);
create policy profile_create on public.user_profiles for insert to authenticated with check (id=auth.uid());
create policy profile_update on public.user_profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy post_read on public.posts for select to authenticated using (true);
create policy post_create on public.posts for insert to authenticated with check (author_id=auth.uid());
create policy post_delete on public.posts for delete to authenticated using (author_id=auth.uid() or auth.jwt()->'app_metadata'->>'role'='admin');
commit;
