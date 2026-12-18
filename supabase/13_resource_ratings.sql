-- ĐÁNH GIÁ TÀI LIỆU CỦA NGƯỜI ĐÃ HỌC.
-- Chạy sau 02_hustree.sql. Chạy lại vẫn an toàn.
-- Chỉ người đã chọn "Đã thông suốt" ở chủ đề mới chấm được tài liệu của chủ đề đó (1–5 sao, chấm lại thì ghi đè).
-- Mọi người đã đăng nhập đều xem được điểm trung bình và số người chấm; không ai thấy ai đã chấm.

-- 1. Bảng và hàm

create table if not exists public.resource_ratings (
  resource_id uuid not null references public.resources (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  stars       smallint not null check (stars between 1 and 5),
  updated_at  timestamptz not null default now(),
  primary key (resource_id, user_id)
);
alter table public.resource_ratings enable row level security;
-- Không có policy: chỉ đọc, ghi qua hai hàm bên dưới.
revoke all on public.resource_ratings from public, anon, authenticated;

/** Điểm của mọi tài liệu: {resourceId: {avg, count, mine}}. */
create or replace function public.resource_ratings() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := kizuna.require_user();
begin
  return coalesce((
    select jsonb_object_agg(x.resource_id, jsonb_build_object('avg', x.avg, 'count', x.total, 'mine', x.mine))
    from (
      select r.resource_id, round(avg(r.stars)::numeric, 1) as avg, count(*) as total,
             max(r.stars) filter (where r.user_id = uid) as mine
      from public.resource_ratings r group by r.resource_id
    ) x
  ), '{}'::jsonb);
end $$;

create or replace function public.rate_resource(p_resource_id uuid, p_stars int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := kizuna.require_user();
  v_node text;
begin
  if p_stars is null or p_stars not between 1 and 5 then raise exception 'Hãy chọn từ 1 đến 5 sao.'; end if;
  select r.node_id into v_node from public.resources r where r.id = p_resource_id;
  if v_node is null then raise exception 'Không tìm thấy tài liệu này.'; end if;
  if not exists (select 1 from public.node_progress p where p.user_id = uid and p.node_id = v_node and p.status = 'clear') then
    raise exception 'Hãy học xong chủ đề (chọn “Đã thông suốt”) rồi mới đánh giá tài liệu.';
  end if;
  insert into public.resource_ratings (resource_id, user_id, stars) values (p_resource_id, uid, p_stars)
  on conflict (resource_id, user_id) do update set stars = excluded.stars, updated_at = now();
  return (
    select jsonb_build_object('avg', round(avg(r.stars)::numeric, 1), 'count', count(*), 'mine', p_stars)
    from public.resource_ratings r where r.resource_id = p_resource_id
  );
end $$;

revoke all on function public.resource_ratings(), public.rate_resource(uuid, int) from public, anon, authenticated;
grant execute on function public.resource_ratings(), public.rate_resource(uuid, int) to authenticated;

-- 2. Đánh giá mẫu (chỉ chạy khi đã có người dùng mẫu của 04_demo.sql; không thì không thêm gì)
--    Mỗi người mẫu chấm khoảng 2/3 số tài liệu, từ 3 đến 5 sao. Xóa người mẫu bằng 05_demo_cleanup.sql thì đánh giá mẫu tự mất theo.
insert into public.resource_ratings (resource_id, user_id, stars)
select r.id, u.id, 3 + abs(hashtext(r.id::text || u.id::text || 'sao')) % 3
from public.resources r
cross join auth.users u
where u.email like '%@demo.hustree.invalid'
  and abs(hashtext(r.id::text || u.id::text)) % 3 <> 0
on conflict (resource_id, user_id) do nothing;
