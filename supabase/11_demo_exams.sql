-- ĐỀ THI MINH HỌA để xem thử giao diện mục "Đề các năm trước" trong tab Ôn thi. Viết tay, không sinh từ seed.
-- Tùy chọn. Chạy sau 03_seed.sql (và 10_all_schools.sql nếu có). Chạy lại nhiều lần vẫn an toàn.
-- Chỉ điền vào môn đang CHƯA có đề nào; môn đã có đề thật (ví dụ 4 môn trong 03_seed.sql) giữ nguyên.
-- Mỗi kỳ (giữa kỳ, cuối kỳ) có 3 đề hư cấu, bấm vào mở trang /de-mau.html ghi rõ đây là đề minh họa.

begin;

-- 1. Môn nào chưa có dòng đề cho giữa kỳ hoặc cuối kỳ thì tạo dòng trống.
insert into public.exams (course_id, term, data)
select c.id, t.term, '{}'::jsonb
from public.courses c cross join (values ('mid'), ('final')) as t (term)
on conflict (course_id, term) do nothing;

-- 2. Thêm 3 đề minh họa cho các kỳ chưa có đề.
with paper (term, label, detail, sem, code, ord) as (values
  ('mid',   'giữa kỳ', '60 phút · Tự luận · Không dùng tài liệu',               '20241', '101', 1),
  ('mid',   'giữa kỳ', '60 phút · Tự luận · Không dùng tài liệu',               '20232', '215', 2),
  ('mid',   'giữa kỳ', '60 phút · Tự luận · Không dùng tài liệu',               '20231', '307', 3),
  ('final', 'cuối kỳ', '90 phút · Trắc nghiệm và tự luận · Không dùng tài liệu', '20241', '402', 1),
  ('final', 'cuối kỳ', '90 phút · Trắc nghiệm và tự luận · Không dùng tài liệu', '20232', '516', 2),
  ('final', 'cuối kỳ', '90 phút · Trắc nghiệm và tự luận · Không dùng tài liệu', '20231', '628', 3)
), fake as (
  select e.course_id, e.term,
    jsonb_agg(jsonb_build_object(
      'title', format('Đề %s %s · Mã đề %s (minh họa)', p.label, p.sem, p.code),
      'detail', p.detail,
      'url', format('/de-mau.html?ma=%s&ky=%s&nam=%s&de=%s', c.code, p.term, p.sem, p.code)
    ) order by p.ord) as papers
  from public.exams e
  join public.courses c on c.id = e.course_id
  join paper p on p.term = e.term
  where jsonb_array_length(coalesce(e.data -> 'papers', '[]'::jsonb)) = 0
  group by e.course_id, e.term
)
update public.exams e
set data = jsonb_set(
  jsonb_set(e.data, '{papers}', f.papers),
  '{note}',
  to_jsonb(coalesce(nullif(btrim(e.data ->> 'note'), ''), 'Đề minh họa do Hustree tạo để xem thử giao diện, không phải đề thật.'))
)
from fake f
where e.course_id = f.course_id and e.term = f.term;

commit;

-- KIỂM TRA: số đề minh họa theo môn
-- select course_id, term, jsonb_array_length(data -> 'papers') as so_de from public.exams order by course_id, term;

-- XÓA ĐỀ MINH HỌA (khi đã có đề thật): bỏ dấu -- ở các dòng dưới rồi chạy.
-- update public.exams e
-- set data = jsonb_set(e.data, '{papers}', coalesce((
--     select jsonb_agg(p order by i) from jsonb_array_elements(e.data -> 'papers') with ordinality as x (p, i)
--     where coalesce(p ->> 'url', '') not like '/de-mau.html%'), '[]'::jsonb))
--   || case when e.data ->> 'note' = 'Đề minh họa do Hustree tạo để xem thử giao diện, không phải đề thật.' then '{"note": ""}'::jsonb else '{}'::jsonb end
-- where exists (select 1 from jsonb_array_elements(e.data -> 'papers') p where p ->> 'url' like '/de-mau.html%');
