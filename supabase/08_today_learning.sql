-- Private completion state for tasks from the existing local study plan.
-- Run after 02_hustree.sql. The plan itself remains in the user's browser.
begin;

create table if not exists public.today_study_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  node_id text not null references public.nodes(id) on delete cascade,
  task_date date not null,
  completed boolean not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id, node_id, task_date)
);
create index if not exists today_study_completions_day on public.today_study_completions(user_id, course_id, task_date);

alter table public.today_study_completions enable row level security;
revoke all on public.today_study_completions from public, anon, authenticated;

create or replace function public.today_study_task_statuses(
  p_course_id text, p_task_date date, p_node_ids text[]
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  admin boolean := public.is_admin();
begin
  if p_task_date is null or p_node_ids is null or cardinality(p_node_ids) > 500 then
    raise exception 'Danh sách nhiệm vụ không hợp lệ.';
  end if;
  if not exists (
    select 1 from public.courses c where c.id = p_course_id and (c.published or admin)
  ) then raise exception 'Môn học không tồn tại hoặc bạn không có quyền truy cập.'; end if;
  if exists (
    select 1 from unnest(p_node_ids) requested(node_id)
    left join public.nodes n on n.id = requested.node_id
    where requested.node_id is null or n.id is null or n.course_id <> p_course_id
  ) then raise exception 'Có nhiệm vụ không thuộc môn học đã chọn.'; end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object('nodeId', c.node_id, 'done', c.completed) order by c.node_id)
    from public.today_study_completions c
    where c.user_id = uid and c.course_id = p_course_id and c.task_date = p_task_date
      and c.node_id = any(p_node_ids)
  ), '[]'::jsonb);
end $$;

create or replace function public.set_today_study_task_done(
  p_course_id text, p_task_date date, p_node_id text, p_completed boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  admin boolean := public.is_admin();
begin
  if p_task_date is null or p_completed is null then raise exception 'Trạng thái nhiệm vụ không hợp lệ.'; end if;
  if not exists (
    select 1 from public.courses c where c.id = p_course_id and (c.published or admin)
  ) then raise exception 'Môn học không tồn tại hoặc bạn không có quyền truy cập.'; end if;
  if not exists (
    select 1 from public.nodes n where n.id = p_node_id and n.course_id = p_course_id
  ) then raise exception 'Chủ đề không thuộc môn học đã chọn.'; end if;

  insert into public.today_study_completions(user_id, course_id, node_id, task_date, completed)
  values (uid, p_course_id, p_node_id, p_task_date, p_completed)
  on conflict (user_id, course_id, node_id, task_date)
  do update set completed = excluded.completed, updated_at = now();
end $$;

revoke all on function public.today_study_task_statuses(text, date, text[]),
  public.set_today_study_task_done(text, date, text, boolean) from public, anon, authenticated;
grant execute on function public.today_study_task_statuses(text, date, text[]),
  public.set_today_study_task_done(text, date, text, boolean) to authenticated;

commit;
