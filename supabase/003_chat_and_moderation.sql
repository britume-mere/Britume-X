create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.user_blocks enable row level security;

create or replace function public.is_conversation_member(p_conversation uuid, p_user uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.conversation_members
    where conversation_id = p_conversation and user_id = p_user);
$$;

drop policy if exists "members can view conversations" on public.conversations;
create policy "members can view conversations" on public.conversations
for select using (public.is_conversation_member(id));
drop policy if exists "members can view membership" on public.conversation_members;
create policy "members can view membership" on public.conversation_members
for select using (public.is_conversation_member(conversation_id));
drop policy if exists "members can view messages" on public.messages;
create policy "members can view messages" on public.messages
for select using (public.is_conversation_member(conversation_id));
drop policy if exists "members can send messages" on public.messages;
create policy "members can send messages" on public.messages
for insert with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));
drop policy if exists "users manage own blocks" on public.user_blocks;
create policy "users manage own blocks" on public.user_blocks
for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

create or replace function public.create_direct_conversation(p_other_user uuid)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_me uuid := auth.uid(); v_conversation uuid;
begin
  if v_me is null then raise exception 'Sign in first.'; end if;
  if p_other_user = v_me then raise exception 'You cannot start a chat with yourself.'; end if;
  if not exists(select 1 from public.profiles where id = p_other_user) then raise exception 'User not found.'; end if;
  if exists(select 1 from public.user_blocks where (blocker_id=v_me and blocked_id=p_other_user) or (blocker_id=p_other_user and blocked_id=v_me)) then
    raise exception 'Messaging is unavailable for this account pair.';
  end if;
  insert into public.conversations(created_by) values(v_me) returning id into v_conversation;
  insert into public.conversation_members(conversation_id,user_id)
  values(v_conversation,v_me),(v_conversation,p_other_user);
  return v_conversation;
end;
$$;
revoke all on function public.create_direct_conversation(uuid) from public;
grant execute on function public.create_direct_conversation(uuid) to authenticated;
