create table if not exists public.profile_views (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (profile_id, viewer_id),
  check (profile_id <> viewer_id)
);

alter table public.profile_views enable row level security;

create policy "Profile visitor counts are readable"
  for select using (true);
create policy "Users record profile visits"
  for insert with check (auth.uid() = viewer_id and auth.uid() <> profile_id);
