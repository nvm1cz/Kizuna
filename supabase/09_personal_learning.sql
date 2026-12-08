-- Private personal notes and spaced-repetition schedules/history.
-- Run after 02_hustree.sql. No direct frontend table access is granted.
begin;

create table if not exists public.personal_learning_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 160),
  content text not null check (length(btrim(content)) between 1 and 20000),
  course_id text not null references public.courses(id) on delete cascade,
  node_id text references public.nodes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (node_id is null or length(node_id) between 1 and 60)
);
create index if not exists personal_learning_notes_owner on public.personal_learning_notes(user_id, updated_at desc);
alter table public.personal_learning_notes enable row level security;
revoke all on public.personal_learning_notes from public, anon, authenticated;

create table if not exists public.spaced_repetition (
  user_id uuid not null references auth.users(id) on delete cascade,
  node_id text not null references public.nodes(id) on delete cascade,
  last_rating text check (last_rating is null or last_rating in ('again', 'hard', 'good', 'easy')),
  repetition_count int not null default 0 check (repetition_count >= 0),
  interval_seconds bigint not null default 0 check (interval_seconds between 0 and 5184000),
  last_reviewed_at timestamptz,
  next_review_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, node_id)
);
create index if not exists spaced_repetition_due on public.spaced_repetition(user_id, next_review_at);
alter table public.spaced_repetition enable row level security;
revoke all on public.spaced_repetition from public, anon, authenticated;

create table if not exists public.spaced_repetition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  node_id text not null references public.nodes(id) on delete cascade,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  reviewed_at timestamptz not null,
  previous_interval_seconds bigint not null check (previous_interval_seconds >= 0),
  next_interval_seconds bigint not null check (next_interval_seconds between 0 and 5184000),
  next_review_at timestamptz not null
);
create index if not exists spaced_repetition_logs_owner on public.spaced_repetition_logs(user_id, reviewed_at desc);
alter table public.spaced_repetition_logs enable row level security;
revoke all on public.spaced_repetition_logs from public, anon, authenticated;

create or replace function public.personal_notes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', n.id, 'title', n.title, 'content', n.content, 'courseId', n.course_id,
      'nodeId', n.node_id, 'createdAt', n.created_at, 'updatedAt', n.updated_at
    ) order by n.updated_at desc, n.id)
    from public.personal_learning_notes n where n.user_id = uid
  ), '[]'::jsonb);
end $$;

create or replace function public.personal_note_save(
  p_note_id uuid, p_title text, p_content text, p_course_id text, p_node_id text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  admin boolean := public.is_admin();
  saved public.personal_learning_notes%rowtype;
begin
  if length(btrim(coalesce(p_title, ''))) not between 1 and 160 then
    raise exception 'Tiêu đề ghi chú cần từ 1 đến 160 ký tự.';
  end if;
  if length(btrim(coalesce(p_content, ''))) not between 1 and 20000 then
    raise exception 'Nội dung ghi chú cần từ 1 đến 20000 ký tự.';
  end if;
  if not exists (
    select 1 from public.courses c where c.id = p_course_id and (c.published or admin)
  ) then raise exception 'Môn học không tồn tại hoặc bạn không có quyền truy cập.'; end if;
  if p_node_id is not null and not exists (
    select 1 from public.nodes n where n.id = p_node_id and n.course_id = p_course_id
  ) then raise exception 'Chủ đề không thuộc môn học đã chọn.'; end if;

  if p_note_id is null then
    insert into public.personal_learning_notes(user_id, title, content, course_id, node_id)
    values (uid, btrim(p_title), btrim(p_content), p_course_id, nullif(p_node_id, ''))
    returning * into saved;
  else
    update public.personal_learning_notes n
    set title = btrim(p_title), content = btrim(p_content), course_id = p_course_id,
        node_id = nullif(p_node_id, ''), updated_at = now()
    where n.id = p_note_id and n.user_id = uid
    returning * into saved;
    if not found then raise exception 'Không tìm thấy ghi chú thuộc tài khoản này.'; end if;
  end if;

  return jsonb_build_object(
    'id', saved.id, 'title', saved.title, 'content', saved.content, 'courseId', saved.course_id,
    'nodeId', saved.node_id, 'createdAt', saved.created_at, 'updatedAt', saved.updated_at
  );
end $$;

create or replace function public.personal_note_delete(p_note_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  delete from public.personal_learning_notes n where n.id = p_note_id and n.user_id = uid;
  if not found then raise exception 'Không tìm thấy ghi chú thuộc tài khoản này.'; end if;
end $$;

create or replace function public.spaced_repetition_snapshot() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  return jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'nodeId', s.node_id, 'lastRating', s.last_rating, 'repetitionCount', s.repetition_count,
        'intervalSeconds', s.interval_seconds, 'lastReviewedAt', s.last_reviewed_at,
        'nextReviewAt', s.next_review_at, 'createdAt', s.created_at, 'updatedAt', s.updated_at
      ) order by s.next_review_at, s.node_id)
      from public.spaced_repetition s where s.user_id = uid
    ), '[]'::jsonb),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', h.id, 'nodeId', h.node_id, 'rating', h.rating, 'reviewedAt', h.reviewed_at,
        'previousIntervalSeconds', h.previous_interval_seconds,
        'nextIntervalSeconds', h.next_interval_seconds, 'nextReviewAt', h.next_review_at
      ) order by h.reviewed_at desc, h.id desc)
      from (
        select * from public.spaced_repetition_logs
        where user_id = uid order by reviewed_at desc, id desc limit 200
      ) h
    ), '[]'::jsonb)
  );
end $$;

create or replace function public.spaced_repetition_add(p_node_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  admin boolean := public.is_admin();
begin
  if not exists (
    select 1 from public.nodes n join public.courses c on c.id = n.course_id
    where n.id = p_node_id and (c.published or admin)
  ) then raise exception 'Chủ đề không tồn tại hoặc bạn không có quyền truy cập.'; end if;

  insert into public.spaced_repetition(user_id, node_id)
  values (uid, p_node_id)
  on conflict (user_id, node_id) do nothing;
  return found;
end $$;

create or replace function public.spaced_repetition_rate(
  p_node_id text, p_rating text, p_expected_interval_seconds bigint
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  schedule public.spaced_repetition%rowtype;
  v_reviewed_at timestamptz := clock_timestamp();
  next_interval_seconds bigint;
  next_repetition_count int;
  v_next_review_at timestamptz;
begin
  if p_rating is null or p_rating not in ('again', 'hard', 'good', 'easy') then raise exception 'Mức độ ôn tập không hợp lệ.'; end if;
  select * into schedule from public.spaced_repetition s
  where s.user_id = uid and s.node_id = p_node_id for update;
  if not found then raise exception 'Node này chưa có trong lịch ôn tập.'; end if;

  if p_rating = 'again' then
    next_interval_seconds := 600;
    next_repetition_count := 0;
  elsif schedule.repetition_count = 0 then
    next_interval_seconds := case p_rating when 'hard' then 86400 when 'good' then 259200 else 604800 end;
    next_repetition_count := 1;
  else
    next_interval_seconds := case p_rating
      when 'hard' then greatest(86400, round(schedule.interval_seconds * 1.2)::bigint)
      when 'good' then round(schedule.interval_seconds * 2)::bigint
      else round(schedule.interval_seconds * 2.5)::bigint
    end;
    next_repetition_count := schedule.repetition_count + 1;
  end if;
  next_interval_seconds := least(next_interval_seconds, 5184000);
  if p_expected_interval_seconds is distinct from next_interval_seconds then
    raise exception 'Lịch ôn tập vừa thay đổi. Hãy tải lại trước khi đánh giá.';
  end if;
  v_next_review_at := v_reviewed_at + make_interval(secs => next_interval_seconds::double precision);

  update public.spaced_repetition s
  set last_rating = p_rating, repetition_count = next_repetition_count,
      interval_seconds = next_interval_seconds, last_reviewed_at = v_reviewed_at,
      next_review_at = v_next_review_at, updated_at = v_reviewed_at
  where s.user_id = uid and s.node_id = p_node_id;
  insert into public.spaced_repetition_logs(
    user_id, node_id, rating, reviewed_at, previous_interval_seconds,
    next_interval_seconds, next_review_at
  ) values (uid, p_node_id, p_rating, v_reviewed_at, schedule.interval_seconds, next_interval_seconds, v_next_review_at);

  return jsonb_build_object(
    'nodeId', p_node_id, 'lastRating', p_rating, 'repetitionCount', next_repetition_count,
    'intervalSeconds', next_interval_seconds, 'lastReviewedAt', v_reviewed_at,
    'nextReviewAt', v_next_review_at
  );
end $$;

create or replace function public.spaced_repetition_delete(p_node_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  delete from public.spaced_repetition s where s.user_id = uid and s.node_id = p_node_id;
  if not found then raise exception 'Node này không có trong lịch ôn tập.'; end if;
end $$;

revoke all on function public.personal_notes(),
  public.personal_note_save(uuid, text, text, text, text), public.personal_note_delete(uuid),
  public.spaced_repetition_snapshot(), public.spaced_repetition_add(text),
  public.spaced_repetition_rate(text, text, bigint), public.spaced_repetition_delete(text)
  from public, anon, authenticated;
grant execute on function public.personal_notes(),
  public.personal_note_save(uuid, text, text, text, text), public.personal_note_delete(uuid),
  public.spaced_repetition_snapshot(), public.spaced_repetition_add(text),
  public.spaced_repetition_rate(text, text, bigint), public.spaced_repetition_delete(text)
  to authenticated;

commit;
