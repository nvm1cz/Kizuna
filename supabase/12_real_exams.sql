-- ĐỀ THI THẬT cho 10 môn đại cương (Giải tích 1/2/3, Đại số, XSTK, Vật lý 1/2, Hóa, Triết, Tin học đại cương).
-- Tùy chọn. Chạy sau 03_seed.sql (và 04_demo.sql, 10_all_schools.sql, 11_demo_exams.sql nếu có). Chạy lại nhiều lần vẫn an toàn.
-- Chỉ dẫn liên kết, không sao chép nội dung đề. Nguồn: tailieuhust.com → Google Drive công khai, đối chiếu ngày 2026-12-17.
-- Nhiều đề là ảnh chụp do sinh viên chia sẻ nên liên kết là thư mục theo học kỳ. Đề thi thử, đề minh họa ghi rõ trong tên.
-- Chỉ ghi vào kỳ đang trống hoặc chỉ có đề minh họa (/de-mau.html…). Đề admin đã nhập và phần Đề tự luyện giữ nguyên.

begin;

-- 1. Danh sách đề thật, gom theo môn và kỳ (bảng tạm, tự xóa khi commit).
create temp table real_exam on commit drop as
with paper (course_id, term, ord, title, detail, kind, drive_id) as (values
  -- MI1111 · Giải tích 1
  ('mi1111', 'mid',   1, 'Giữa kỳ 20251',                       'Ảnh chụp đề',                         'folder', '1QJ_hoQHW96MS6O8BAfMvZ96gu8BPCxjD'),
  ('mi1111', 'mid',   2, 'Giữa kỳ 20241',                       'Ảnh chụp đề',                         'folder', '10Kk1N-BuArDY5X0n1mtDWrgfOS314gXM'),
  ('mi1111', 'mid',   3, 'Giữa kỳ 20221 · cấu trúc cũ',         'Ảnh chụp đề',                         'folder', '1SZdYL7HC8C0ajMV5wO2WtexpAliOsyki'),
  ('mi1111', 'mid',   4, 'Đề thi thử giữa kỳ 20241 · CLB HTHT', 'PDF · đề thi thử, không phải đề thật', 'file',   '142SUv2kr-T0w0S478IYWhVFtBguBalsI'),
  ('mi1111', 'final', 1, 'Cuối kỳ 20241',                       'Ảnh chụp nhiều đề',                   'folder', '1G7jxpjWMlXyOuEgiAsnTmWIOQYD17vV5'),
  ('mi1111', 'final', 2, 'Cuối kỳ 20231 · đề 1 đến 8',          'Ảnh chụp đề, có lời giải một số đề',  'folder', '12E-i5F8ApQ80S4IyqPSHvmzwc9L8-Yd-'),
  ('mi1111', 'final', 3, 'Cuối kỳ 20221 · đề 2 và đề 4',        'Ảnh chụp đề, video chữa đề 2',        'folder', '1SfogWB8ZW8nQESwXoApCBsqVidD1W6g3'),
  ('mi1111', 'final', 4, 'Cuối kỳ 20201 · đề 1 đến 10',         'Ảnh chụp đề, có lời giải',            'folder', '1S_d9pvhjXlgvsYfBBgYdtI3WgvhTKtkH'),
  ('mi1111', 'final', 5, 'Tập đề cuối kỳ các năm và đáp án',    'PDF',                                 'file',   '10ro5jyX2r1F6nAw3g9tD6yUfxvUCj7gZ'),
  -- MI1121 · Giải tích 2
  ('mi1121', 'mid',   1, 'Giữa kỳ 2022',                        'Ảnh chụp đề',                         'folder', '1UEp0XFGl6F4-tOAVVRnso4UO8JoUe16U'),
  ('mi1121', 'mid',   2, 'Giữa kỳ 2022 · CTTT',                 'Ảnh chụp đề',                         'folder', '1LaBGwS_zjw6nJvOweaa1vawwX44bQLXW'),
  ('mi1121', 'mid',   3, 'Tập đề giữa kỳ các năm và đáp án',    'PDF',                                 'file',   '1Wwdu69S25ffmafplTNBbHNV0qJJslkJw'),
  ('mi1121', 'mid',   4, 'Tổng hợp đề MI1121',                  'PDF',                                 'file',   '1jbo2WgVycYw5HTgp149jlh1olWBuog8j'),
  ('mi1121', 'final', 1, 'Cuối kỳ 20222',                       'Ảnh chụp đề',                         'folder', '1cDd-11lx7nw_bqGK76p1HsfTUaPn8vg_'),
  ('mi1121', 'final', 2, 'Tuyển tập 36 đề cuối kỳ',             'PDF',                                 'file',   '1oE6M9DxVhXkjuL4luiiXoBjRON419ggJ'),
  ('mi1121', 'final', 3, 'Tổng hợp đề cuối kỳ các năm',         'PDF',                                 'file',   '1YaMGawz8FGcsHUnGYRkCCHR8yJdQA8yK'),
  -- MI1131 · Giải tích 3
  ('mi1131', 'mid',   1, 'Giữa kỳ 2022',                        'Ảnh chụp đề',                         'folder', '1yNgX8C13BCyoDtXDUgmL6ePJ8GbQln1J'),
  ('mi1131', 'mid',   2, 'Đề giữa kỳ các năm và đáp án',        'Thư mục PDF và ảnh',                  'folder', '11SACCvKvrry5r-l8iM7li8rOZcC-NUDW'),
  ('mi1131', 'mid',   3, 'Lời giải đề giữa kỳ',                 'PDF',                                 'file',   '1eUfUKIfJLU6kubumt44krHWXqcw2H9NG'),
  ('mi1131', 'final', 1, 'Cuối kỳ 20222',                       'Ảnh chụp đề',                         'folder', '1iNAkaDdo-b8icK7ldrOZiqtCMrBVShKX'),
  ('mi1131', 'final', 2, 'Cuối kỳ 2021',                        'Ảnh chụp đề',                         'folder', '1aZvGn3cdLixUwW7RdOsL6CaTjR6RAe3c'),
  ('mi1131', 'final', 3, 'Đề cuối kỳ các năm và đáp án',        'Thư mục ảnh',                         'folder', '1PmO5fu5K1GYB4drlT5Usv8FP3GRQpAgf'),
  -- MI1141 · Đại số
  ('mi1141', 'mid',   1, 'Giữa kỳ 20241 · đề 1, 2, 3',          'Ảnh chụp đề theo nhóm ngành',         'folder', '14xI2jMFom-MBKaOocgYiRls8n00A4Hvw'),
  ('mi1141', 'mid',   2, 'Giữa kỳ 20221',                       'Trắc nghiệm và tự luận',              'folder', '155UjmvEF979-397mm1JGkJT5hos2r2lF'),
  ('mi1141', 'mid',   3, 'Giữa kỳ 20211',                       'Trắc nghiệm và tự luận',              'folder', '155Dwp_DGDYsxuwBMcYcOImGdFtW-aG0R'),
  ('mi1141', 'mid',   4, 'Đề minh họa 20251 · FAMI',            'Đề minh họa của viện, cấu trúc mới',  'folder', '1mF4l2qCCpmE2UtJ_fpMwYCtHP4p5emLo'),
  ('mi1141', 'final', 1, 'Cuối kỳ 20241',                       'Ảnh chụp đề, có đề tiếng Anh',        'folder', '1GLL5NcCTVOuk8M5toR9CuMNJ4HbxK1f_'),
  ('mi1141', 'final', 2, 'Cuối kỳ 20221 · nhóm ngành 1',        'PDF, đề và lời giải chi tiết',        'file',   '11n1yCQWJaxAqQl7qNhoZHK-VKZSfkk-P'),
  ('mi1141', 'final', 3, 'Cuối kỳ 20221 · nhóm ngành 2',        'PDF, đề và lời giải chi tiết',        'file',   '11kq-RZG7qlGHO-O-wpAlvrv04p9PEy24'),
  ('mi1141', 'final', 4, 'Tập đề cuối kỳ các năm',              'PDF',                                 'file',   '1pUgjXgB4SlFe9iO_u6B1hIswYrwuYrsH'),
  -- MI2020 · Xác suất thống kê
  ('mi2020', 'mid',   1, 'Giữa kỳ 20241',                       'Ảnh chụp đề',                         'folder', '19ZevyBkrk-9AHrk4Gawwsn_q9hekiDjU'),
  ('mi2020', 'mid',   2, 'Tổng hợp đề giữa kỳ 2018 – 2019',     'PDF',                                 'file',   '1XQPqiR6PS8cthZ_lJm5zvi7YlOp7Jw0v'),
  ('mi2020', 'mid',   3, 'Lời giải đề giữa kỳ 2018 – 2020',     'PDF · CLB HTHT',                      'file',   '1BhzTbpq2g8WgHcYAkmdJZUSLcd9FDYT4'),
  ('mi2020', 'final', 1, 'Cuối kỳ 20252',                       'Ảnh chụp đề',                         'folder', '1jtvB38CdnXPMpHT3Ae9Wepbxe1HLPzZQ'),
  ('mi2020', 'final', 2, 'Cuối kỳ 20242',                       'Ảnh chụp đề',                         'folder', '13Zg0H6fVlD6M6lcZYFZQZl-qaXwPPUqE'),
  ('mi2020', 'final', 3, 'Cuối kỳ 2017 – 20191',                'PDF',                                 'file',   '1D2dnTuOWNpPVw2BwGUcNkWYAlu0wUxTb'),
  ('mi2020', 'final', 4, 'Cuối kỳ 20152 · 2 đề',                'PDF, có đáp án',                      'file',   '1TDffgRy-3bPlx3LWGWmgrzYqohyhOrMc'),
  -- PH1110 · Vật lý đại cương 1
  ('ph1110', 'mid',   1, 'Đề mẫu giữa kỳ Vật lý 1',             'PDF',                                 'file',   '1r0nSedpXdmJufENtDP5paaEaflwn9c4W'),
  ('ph1110', 'mid',   2, 'Câu hỏi trắc nghiệm giữa kỳ (sưu tầm)', 'Thư mục, có đáp án',                'folder', '1jPakT-IqJGjpZxZ0R1wTV0nJlbPMpU3v'),
  ('ph1110', 'final', 1, 'Cuối kỳ 20222 · PH1111',              'Đề và đáp án',                        'folder', '1i-Fp5tEsHa3RQS9ozorLmWA76uuzGUcw'),
  ('ph1110', 'final', 2, 'Bộ đề trắc nghiệm ôn cuối kỳ',        'PDF · bộ ôn tập, không phải đề thật', 'file',   '1dFnLZjOWsR7KpQiUhPn2WaPhR6M5zF4y'),
  -- PH1120 · Vật lý đại cương 2
  ('ph1120', 'mid',   1, 'Đề tham khảo giữa kỳ 20251',          'PDF',                                 'file',   '1GgDPhY_5zzYg7EXUIl068rQY2MllfPh_'),
  ('ph1120', 'mid',   2, 'Đề giữa kỳ các năm',                  'PDF',                                 'file',   '1q68te7Qnz8sWLZsrv8EwTgOqTrgGkHce'),
  ('ph1120', 'mid',   3, 'Đề giữa kỳ sưu tầm khác',             'Thư mục',                             'folder', '1N0QU-aomm_zsalQOFYZZLHKOKUOHlgJU'),
  ('ph1120', 'final', 1, 'Cuối kỳ 20221',                       'Đề và lời giải phần trắc nghiệm',     'folder', '1qc8k-sFjDT_ZnsQz4FDIyDvRCHMVFx4P'),
  ('ph1120', 'final', 2, 'Bộ trắc nghiệm ôn cuối kỳ',           'Có đáp án và video chữa, không phải đề thật', 'folder', '1gBPGYYXIgHogrBHDGmLKO6VYg32ToqEi'),
  -- CH1012 · Hóa học đại cương
  ('ch1012', 'mid',   1, 'Tổng hợp đề giữa kỳ',                 'PDF',                                 'file',   '1waBEGkcNwwHA1Be5T6o3nmPX2qVJZ89Q'),
  ('ch1012', 'mid',   2, 'Đề giữa kỳ các năm',                  'PDF',                                 'file',   '1v5MXV0ML43tm5EJ1aJk5OF-rH4y7-IsS'),
  ('ch1012', 'mid',   3, 'Ảnh chụp đề giữa kỳ',                 'Thư mục ảnh',                         'folder', '1tCqGsG9mU0U5diUxJhoTFcSbOX4OQtw5'),
  ('ch1012', 'final', 1, 'Cuối kỳ 20182',                       'Ảnh chụp đề, có lời giải',            'folder', '1cO0H57k9Iu4iH6Vthz6CutvPopfebMH3'),
  ('ch1012', 'final', 2, 'Tổng hợp đề cuối kỳ',                 'PDF',                                 'file',   '1TKOZDBR-23vDV0smboa0XXBynqIZfGic'),
  ('ch1012', 'final', 3, 'Đề cuối kỳ các năm',                  'PDF',                                 'file',   '1f71NrSYJ1VS88QmCB26pQFz7uCxu_ALJ'),
  ('ch1012', 'final', 4, 'Đề và lời giải CH1017 (môn gần)',     'Thư mục',                             'folder', '1lfQ1Y8a_BM6K5yiA2mTT-vPXb1j3U1he'),
  -- SSH1111 · Triết học Mác – Lênin (chưa tìm thấy đề thật, chỉ có tài liệu ôn)
  ('ssh1111', 'mid',   1, 'Bộ câu hỏi trắc nghiệm (sưu tầm)',   'Thư mục PDF, không phải đề thật',      'folder', '1u7tQJJksVSci_CKDAO71uYNaQPQxYUpG'),
  ('ssh1111', 'final', 1, 'Đề cương câu hỏi ôn tập cuối kỳ',    'PDF, không phải đề thật',              'file',   '14p9hFnAlE5OUtqu3iRm7jx0BHYlsFhrm'),
  ('ssh1111', 'final', 2, 'Câu hỏi trắc nghiệm Triết học',      'PDF, không phải đề thật',              'file',   '1g51hnnuaJz55P6TcEsdjYmj_WyseBwBU'),
  ('ssh1111', 'final', 3, 'Trắc nghiệm Triết học (sưu tầm)',    'PDF, không phải đề thật',              'file',   '10uFxNvKaJZoTrQ-SwxQVtXuvtjpDoLOT'),
  -- IT1110 · Tin học đại cương
  ('it1110', 'mid',   1, 'Thi giữa kỳ thực hành · phần 1',      'Đề và code C',                        'folder', '1bWzBYWPYWa7u6FKSDH20CwxsnZ6nVPGw'),
  ('it1110', 'mid',   2, 'Thi giữa kỳ thực hành · phần 2',      'Đề và code C',                        'folder', '1AnSTIMGYqX7VBAt4ncB1P4YRRADtKITW'),
  ('it1110', 'mid',   3, 'Thi giữa kỳ thực hành · phần 3',      'Đề và code C',                        'folder', '1QJqKWVFMQ-mYh1-dstv40buTfUnVZip1'),
  ('it1110', 'final', 1, 'Cuối kỳ 20192',                       'PDF',                                 'file',   '1TBR32_zHk0ls6ONhC45jMZ3lJGipPlIj'),
  ('it1110', 'final', 2, 'Cuối kỳ 20182',                       'PDF',                                 'file',   '1h5lQcpCwrxnzZqYwmhSxnlB_zRVNyrV-'),
  ('it1110', 'final', 3, 'Cuối kỳ 20171',                       'Ảnh chụp đề',                         'folder', '1vV3f0cdOo1QjEcyUbFOOwX1ouLgz2h8e')
)
select p.course_id, p.term,
  jsonb_agg(jsonb_build_object(
    'title', p.title,
    'detail', p.detail,
    'url', case p.kind when 'file' then format('https://drive.google.com/file/d/%s/view', p.drive_id)
                       else format('https://drive.google.com/drive/folders/%s', p.drive_id) end
  ) order by p.ord) as papers
from paper p
join public.courses c on c.id = p.course_id
group by p.course_id, p.term;

-- 2. Môn có trong danh mục mà chưa có dòng đề cho kỳ đó thì tạo dòng trống.
insert into public.exams (course_id, term, data)
select course_id, term, '{}'::jsonb from real_exam
on conflict (course_id, term) do nothing;

-- 3. Ghi đề thật vào kỳ đang trống hoặc chỉ có đề minh họa. Giữ phần Đề tự luyện và ghi chú admin đã viết.
update public.exams e
set data = e.data
  || jsonb_build_object('papers', r.papers)
  || jsonb_build_object('note', case
       when coalesce(btrim(e.data ->> 'note'), '') in ('', 'Đề minh họa do Hustree tạo để xem thử giao diện, không phải đề thật.')
       then 'Đề do sinh viên chia sẻ công khai trên Google Drive (nguồn tailieuhust.com). Nhiều đề là ảnh chụp, bấm vào để mở thư mục theo học kỳ.'
       else e.data ->> 'note' end)
from real_exam r
where e.course_id = r.course_id and e.term = r.term
  and not exists (
    select 1 from jsonb_array_elements(coalesce(e.data -> 'papers', '[]'::jsonb)) p
    where coalesce(p ->> 'url', '') not like '/de-mau.html%'
  );

commit;

-- KIỂM TRA: số đề theo môn
-- select course_id, term, jsonb_array_length(data -> 'papers') as so_de from public.exams
-- where course_id in ('mi1111','mi1121','mi1131','mi1141','mi2020','ph1110','ph1120','ch1012','ssh1111','it1110') order by 1, 2;
