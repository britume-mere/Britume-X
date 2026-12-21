-- Enforce the six-post daily limit at the database boundary.
-- Direct inserts are deliberately denied; clients must call the RPC.
drop policy if exists "post owner insert" on public.posts;
drop policy if exists "posts insert own" on public.posts;

create or replace function public.create_post_with_daily_limit(p_body text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_day date := (now() at time zone 'utc')::date;
begin
  if v_user is null then raise exception 'Sign in before posting.'; end if;
  if p_body is null or char_length(trim(p_body)) = 0 or char_length(trim(p_body)) > 2000 then
    raise exception 'Post must contain 1 to 2000 characters.';
  end if;

  insert into public.daily_post_counts(user_id, post_day, post_count)
  values (v_user, v_day, 0)
  on conflict (user_id, post_day) do nothing;

  update public.daily_post_counts
    set post_count = post_count + 1
    where user_id = v_user and post_day = v_day and post_count < 6;

  if not found then raise exception 'Daily posting limit reached (6 posts per UTC day).'; end if;

  insert into public.posts(author_id, body, visibility)
  values (v_user, trim(p_body), 'public')
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.create_post_with_daily_limit(text) from public;
grant execute on function public.create_post_with_daily_limit(text) to authenticated;

-- Users cannot change daily counters directly.
revoke insert, update, delete on public.daily_post_counts from anon, authenticated;
