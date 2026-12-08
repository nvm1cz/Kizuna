-- Team B optional migration. Apply only to an authorized development/test database.
-- It creates new tables; no existing schema or user data is modified.
begin;
create table if not exists public.tb_mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  node_id text not null check (length(node_id) between 1 and 160),
  error text not null check (length(trim(error)) between 1 and 500),
  cause text not null check (length(trim(cause)) between 1 and 500),
  fix text not null check (length(trim(fix)) between 1 and 500),
  updated_at timestamptz not null default now()
);
create index if not exists tb_mistakes_owner_idx on public.tb_mistakes(user_id,updated_at desc);
alter table public.tb_mistakes enable row level security;
revoke all on public.tb_mistakes from public, anon, authenticated;
grant select,insert,update,delete on public.tb_mistakes to authenticated;
drop policy if exists tb_mistakes_own on public.tb_mistakes;
create policy tb_mistakes_own on public.tb_mistakes for all to authenticated
using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

-- Opt-in discovery: only a chosen nickname, subject, topic and learning goal.
-- No email, phone number or full profile is copied here.
create table if not exists public.tb_buddy_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check(length(trim(nickname)) between 1 and 60),
  course_id text not null check(length(course_id) between 1 and 160),
  node_id text check(node_id is null or length(node_id) between 1 and 160),
  goal text not null check(length(trim(goal)) between 1 and 200),
  updated_at timestamptz not null default now()
);
create index if not exists tb_buddy_course_idx on public.tb_buddy_profiles(course_id,node_id);
alter table public.tb_buddy_profiles enable row level security;
revoke all on public.tb_buddy_profiles from public,anon,authenticated;
grant select,insert,update,delete on public.tb_buddy_profiles to authenticated;
drop policy if exists tb_buddy_read on public.tb_buddy_profiles;
drop policy if exists tb_buddy_insert on public.tb_buddy_profiles;
drop policy if exists tb_buddy_update on public.tb_buddy_profiles;
drop policy if exists tb_buddy_delete on public.tb_buddy_profiles;
create policy tb_buddy_read on public.tb_buddy_profiles for select to authenticated using ((select auth.uid()) is not null);
create policy tb_buddy_insert on public.tb_buddy_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy tb_buddy_update on public.tb_buddy_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy tb_buddy_delete on public.tb_buddy_profiles for delete to authenticated using ((select auth.uid())=user_id);

create table if not exists public.tb_buddy_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.tb_buddy_profiles(user_id) on delete cascade,
  recipient_id uuid not null references public.tb_buddy_profiles(user_id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique(sender_id,recipient_id),
  check(sender_id<>recipient_id)
);
create index if not exists tb_buddy_requests_recipient_idx on public.tb_buddy_requests(recipient_id,created_at desc);
alter table public.tb_buddy_requests enable row level security;
revoke all on public.tb_buddy_requests from public,anon,authenticated;
grant select,insert,delete on public.tb_buddy_requests to authenticated;
grant update(status) on public.tb_buddy_requests to authenticated;
drop policy if exists tb_request_read on public.tb_buddy_requests;
drop policy if exists tb_request_send on public.tb_buddy_requests;
drop policy if exists tb_request_respond on public.tb_buddy_requests;
drop policy if exists tb_request_cancel on public.tb_buddy_requests;
create policy tb_request_read on public.tb_buddy_requests for select to authenticated
using ((select auth.uid()) in (sender_id,recipient_id));
create policy tb_request_send on public.tb_buddy_requests for insert to authenticated
with check ((select auth.uid())=sender_id and status='pending');
create policy tb_request_respond on public.tb_buddy_requests for update to authenticated
using ((select auth.uid())=recipient_id and status='pending')
with check ((select auth.uid())=recipient_id and status in ('accepted','declined'));
create policy tb_request_cancel on public.tb_buddy_requests for delete to authenticated
using ((select auth.uid())=sender_id and status='pending');
commit;
