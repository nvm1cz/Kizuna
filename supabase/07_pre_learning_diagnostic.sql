-- Isolated question bank and private results for the pre-learning assessment.
-- Run after 02_hustree.sql. No direct frontend table access is granted.
begin;

create table if not exists public.pre_learning_questions (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses(id) on delete cascade,
  node_id text not null references public.nodes(id) on delete cascade,
  prompt text not null check (length(btrim(prompt)) between 5 and 1000),
  options jsonb not null check (
    case when jsonb_typeof(options) = 'array' then jsonb_array_length(options) = 4 else false end
  ),
  correct_index smallint not null check (correct_index between 0 and 3),
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (course_id ~ '^[a-z0-9-]{2,30}$')
);
create index if not exists pre_learning_questions_course on public.pre_learning_questions(course_id, sort, id);
alter table public.pre_learning_questions enable row level security;
revoke all on public.pre_learning_questions from public, anon, authenticated;

create table if not exists public.pre_learning_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  attempt_key uuid not null,
  total_questions int not null check (total_questions > 0),
  correct_answers int not null check (correct_answers between 0 and total_questions),
  node_results jsonb not null check (jsonb_typeof(node_results) = 'array'),
  created_at timestamptz not null default now(),
  unique (user_id, course_id, attempt_key)
);
create index if not exists pre_learning_attempts_owner on public.pre_learning_attempts(user_id, created_at desc);
alter table public.pre_learning_attempts enable row level security;
revoke all on public.pre_learning_attempts from public, anon, authenticated;

create or replace function public.pre_learning_questions(p_course_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user(); admin boolean := public.is_admin();
begin
  if not exists (select 1 from public.courses c where c.id = p_course_id and (c.published or admin)) then
    raise exception 'Môn học không tồn tại hoặc bạn không có quyền truy cập.';
  end if;
  if exists (
    select 1 from public.pre_learning_questions q
    join public.nodes n on n.id = q.node_id
    where q.course_id = p_course_id and n.course_id <> q.course_id
  ) then raise exception 'Có câu hỏi đang gắn với Node không thuộc môn này.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', q.id, 'nodeId', q.node_id, 'prompt', q.prompt, 'options', q.options) order by q.sort, q.id)
    from public.pre_learning_questions q where q.course_id = p_course_id
  ), '[]'::jsonb);
end $$;

create or replace function public.pre_learning_submit(p_course_id text, p_attempt_key uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  admin boolean := public.is_admin();
  total int;
  correct int;
  attempt_id uuid;
  result_nodes jsonb;
  stored public.pre_learning_attempts%rowtype;
begin
  if p_attempt_key is null then raise exception 'Mã lượt kiểm tra không hợp lệ.'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then raise exception 'Câu trả lời chưa đúng định dạng.'; end if;
  if not exists (select 1 from public.courses c where c.id = p_course_id and (c.published or admin)) then
    raise exception 'Môn học không tồn tại hoặc bạn không có quyền truy cập.';
  end if;
  if exists (
    select 1 from public.pre_learning_questions q
    join public.nodes n on n.id = q.node_id
    where q.course_id = p_course_id and n.course_id <> q.course_id
  ) then raise exception 'Có câu hỏi đang gắn với Node không thuộc môn này.'; end if;

  select count(*) into total from public.pre_learning_questions q where q.course_id = p_course_id;
  if total = 0 then raise exception 'Môn học này chưa có câu hỏi kiểm tra.'; end if;
  if jsonb_array_length(p_answers) <> total
     or exists (
       select 1 from jsonb_array_elements(p_answers) a(value)
       where jsonb_typeof(a.value) <> 'object'
          or jsonb_typeof(a.value -> 'id') <> 'string'
          or not (a.value ? 'selectedIndex')
          or (jsonb_typeof(a.value -> 'selectedIndex') <> 'null'
              and (jsonb_typeof(a.value -> 'selectedIndex') <> 'number'
                   or (a.value ->> 'selectedIndex') !~ '^[0-3]$'))
     )
     or (select count(distinct a.value ->> 'id') from jsonb_array_elements(p_answers) a(value)) <> total
     or exists (
       select 1 from public.pre_learning_questions q
       where q.course_id = p_course_id
         and not exists (select 1 from jsonb_array_elements(p_answers) a(value) where a.value ->> 'id' = q.id::text)
     ) then
    raise exception 'Danh sách câu trả lời không khớp với bài kiểm tra hiện tại.';
  end if;

  select count(*) filter (where (a.value ->> 'selectedIndex')::int = q.correct_index)
    into correct
    from public.pre_learning_questions q
    join jsonb_array_elements(p_answers) a(value) on a.value ->> 'id' = q.id::text
   where q.course_id = p_course_id and jsonb_typeof(a.value -> 'selectedIndex') = 'number';

  select coalesce(jsonb_agg(jsonb_build_object(
      'nodeId', x.node_id, 'total', x.total, 'correct', x.correct,
      'score', round(x.correct::numeric / x.total, 4)
    ) order by x.node_id), '[]'::jsonb)
    into result_nodes
    from (
      select q.node_id, count(*)::int as total,
        count(*) filter (where jsonb_typeof(a.value -> 'selectedIndex') = 'number'
          and (a.value ->> 'selectedIndex')::int = q.correct_index)::int as correct
      from public.pre_learning_questions q
      join jsonb_array_elements(p_answers) a(value) on a.value ->> 'id' = q.id::text
      where q.course_id = p_course_id
      group by q.node_id
    ) x;

  insert into public.pre_learning_attempts (user_id, course_id, attempt_key, total_questions, correct_answers, node_results)
  values (uid, p_course_id, p_attempt_key, total, correct, result_nodes)
  on conflict (user_id, course_id, attempt_key) do nothing
  returning id into attempt_id;

  if attempt_id is null then
    select * into stored from public.pre_learning_attempts a
    where a.user_id = uid and a.course_id = p_course_id and a.attempt_key = p_attempt_key;
  else
    select * into stored from public.pre_learning_attempts a where a.id = attempt_id;
  end if;

  return jsonb_build_object(
    'id', stored.id, 'courseId', stored.course_id, 'total', stored.total_questions,
    'correct', stored.correct_answers, 'incorrect', stored.total_questions - stored.correct_answers,
    'percentage', round(stored.correct_answers::numeric * 100 / stored.total_questions)::int,
    'nodeResults', stored.node_results, 'createdAt', stored.created_at
  );
end $$;

create or replace function public.pre_learning_history() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', a.id, 'courseId', a.course_id, 'total', a.total_questions,
      'correct', a.correct_answers, 'incorrect', a.total_questions - a.correct_answers,
      'percentage', round(a.correct_answers::numeric * 100 / a.total_questions)::int,
      'nodeResults', a.node_results, 'createdAt', a.created_at
    ) order by a.created_at desc)
    from (select * from public.pre_learning_attempts where user_id = uid order by created_at desc limit 20) a
  ), '[]'::jsonb);
end $$;

create or replace function public.admin_pre_learning_questions(p_course_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform kizuna.require_admin();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', q.id, 'courseId', q.course_id, 'nodeId', q.node_id, 'prompt', q.prompt,
      'options', q.options, 'correctIndex', q.correct_index, 'sort', q.sort
    ) order by q.sort, q.id)
    from public.pre_learning_questions q where q.course_id = p_course_id
  ), '[]'::jsonb);
end $$;

create or replace function public.admin_save_pre_learning_question(
  p_question_id uuid, p_course_id text, p_node_id text, p_prompt text, p_options jsonb, p_correct_index int
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
  option_value jsonb;
begin
  perform kizuna.require_admin();
  if not exists (select 1 from public.nodes n where n.id = p_node_id and n.course_id = p_course_id) then
    raise exception 'Hãy chọn một Node thuộc đúng môn học.';
  end if;
  if length(btrim(coalesce(p_prompt, ''))) not between 5 and 1000 then raise exception 'Câu hỏi cần từ 5 đến 1000 ký tự.'; end if;
  if p_options is null or jsonb_typeof(p_options) <> 'array' then raise exception 'Hãy nhập đủ bốn phương án.'; end if;
  if jsonb_array_length(p_options) <> 4 then raise exception 'Hãy nhập đủ bốn phương án.'; end if;
  for option_value in select value from jsonb_array_elements(p_options) loop
    if jsonb_typeof(option_value) <> 'string' or length(btrim(option_value #>> '{}')) not between 1 and 500 then
      raise exception 'Mỗi phương án cần từ 1 đến 500 ký tự.';
    end if;
  end loop;
  if (select count(distinct lower(btrim(value #>> '{}'))) from jsonb_array_elements(p_options)) <> 4 then
    raise exception 'Các phương án cần khác nhau.';
  end if;
  if p_correct_index is null or p_correct_index not between 0 and 3 then raise exception 'Hãy chọn đáp án đúng.'; end if;

  if p_question_id is null then
    insert into public.pre_learning_questions (course_id, node_id, prompt, options, correct_index, sort)
    values (p_course_id, p_node_id, btrim(p_prompt), p_options, p_correct_index,
      coalesce((select max(q.sort) + 1 from public.pre_learning_questions q where q.course_id = p_course_id), 0))
    returning id into new_id;
  else
    update public.pre_learning_questions q
       set node_id = p_node_id, prompt = btrim(p_prompt), options = p_options,
           correct_index = p_correct_index, updated_at = now()
     where q.id = p_question_id and q.course_id = p_course_id
     returning q.id into new_id;
    if new_id is null then raise exception 'Không tìm thấy câu hỏi của môn này.'; end if;
  end if;
  return new_id;
end $$;

create or replace function public.admin_delete_pre_learning_question(p_course_id text, p_question_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform kizuna.require_admin();
  delete from public.pre_learning_questions q where q.id = p_question_id and q.course_id = p_course_id;
  if not found then raise exception 'Không tìm thấy câu hỏi của môn này.'; end if;
end $$;

revoke all on function public.pre_learning_questions(text), public.pre_learning_submit(text, uuid, jsonb),
  public.pre_learning_history(), public.admin_pre_learning_questions(text),
  public.admin_save_pre_learning_question(uuid, text, text, text, jsonb, int),
  public.admin_delete_pre_learning_question(text, uuid) from public, anon, authenticated;
grant execute on function public.pre_learning_questions(text), public.pre_learning_submit(text, uuid, jsonb),
  public.pre_learning_history() to authenticated;
grant execute on function public.admin_pre_learning_questions(text),
  public.admin_save_pre_learning_question(uuid, text, text, text, jsonb, int),
  public.admin_delete_pre_learning_question(text, uuid) to authenticated;

commit;
