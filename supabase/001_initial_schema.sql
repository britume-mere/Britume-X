create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  bio text,
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  visibility text not null default 'public' check (visibility in ('public','followers','private')),
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('product','service','deal','opportunity','event','business')),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '',
  price_amount numeric(12,2),
  currency text not null default 'USD',
  location_text text,
  status text not null default 'active' check (status in ('draft','active','paused','removed')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists public.daily_post_counts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_day date not null,
  post_count integer not null default 0 check (post_count between 0 and 6),
  primary key (user_id, post_day)
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.listings enable row level security;
alter table public.reports enable row level security;
alter table public.daily_post_counts enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select using (true);
drop policy if exists "profile owner update" on public.profiles;
create policy "profile owner update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "public posts readable" on public.posts;
create policy "public posts readable" on public.posts for select using (visibility = 'public' or author_id = auth.uid());

drop policy if exists "active listings readable" on public.listings;
create policy "active listings readable" on public.listings for select using (status = 'active' or owner_id = auth.uid());
drop policy if exists "listing owner insert" on public.listings;
create policy "listing owner insert" on public.listings for insert with check (owner_id = auth.uid());
drop policy if exists "listing owner update" on public.listings;
create policy "listing owner update" on public.listings for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "reporter can create report" on public.reports;
create policy "reporter can create report" on public.reports for insert with check (reporter_id = auth.uid());
drop policy if exists "reporter can read own reports" on public.reports;
create policy "reporter can read own reports" on public.reports for select using (reporter_id = auth.uid());

drop policy if exists "own post counts readable" on public.daily_post_counts;
create policy "own post counts readable" on public.daily_post_counts for select using (user_id = auth.uid());
