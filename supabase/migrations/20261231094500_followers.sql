create table if not exists public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

alter table public.follows enable row level security;

drop policy if exists "Follows are public" on public.follows;
drop policy if exists "Users manage their follows" on public.follows;
drop policy if exists "Users can read follows" on public.follows;
drop policy if exists "Users can follow writers" on public.follows;
drop policy if exists "Users can unfollow writers" on public.follows;

create policy "Users can read follows"
  on public.follows for select
  using (true);

create policy "Users can follow writers"
  on public.follows for insert
  with check (auth.uid() = follower_id and auth.uid() <> following_id);

create policy "Users can unfollow writers"
  on public.follows for delete
  using (auth.uid() = follower_id);
