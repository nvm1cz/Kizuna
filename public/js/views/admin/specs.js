/** Mô tả biểu mẫu của từng loại nội dung. editor.js dựa vào đây để dựng và đọc biểu mẫu. */
import {exams, getCourse, getNode, majors, nodesOf, stages} from '../../core/catalog.js';
import {safeUrl, YEARS} from '../helpers.js';

const text = (key, label, extra = {}) => ({key, label, type: 'text', max: 200, ...extra});
const area = (key, label, extra = {}) => ({key, label, type: 'area', max: 4000, ...extra});
const url = (key, label) => ({key, label, type: 'url', max: 1000});
const list = (key, label, add, item) => ({key, label, type: 'list', add, item});
const pick = (key, label, choices, extra = {}) => ({key, label, type: 'select', choices, ...extra});

/** [màu chính, màu nền nhạt, tên] */
const COLORS = [['#5978d8', '#eaf0ff', 'Xanh dương'], ['#de9774', '#fff0e6', 'Cam'], ['#8a77be', '#f0ebff', 'Tím'], ['#4c9a8c', '#e6f5ef', 'Xanh ngọc'], ['#c9607f', '#fdeaf0', 'Hồng'], ['#b58a2a', '#fdf4dc', 'Vàng'], ['#4a8fbd', '#e5f3fb', 'Xanh trời'], ['#6b7294', '#eceef6', 'Xám']];
const ICONS = [['book', 'Sách'], ['network', 'Mạng'], ['globe', 'Web'], ['brain', 'Trí tuệ'], ['cpu', 'Vi xử lý'], ['file', 'Tài liệu'], ['compass', 'La bàn'], ['sprout', 'Cây'], ['trophy', 'Cúp']];
const majorChoices = () => majors.map(m => [m.id, `${m.id} · ${m.name}`]);
const nodeChoices = courseId => () => nodesOf(courseId).map(n => [n.id, n.title]);

export const SPECS = {
  course: {
    title: isNew => isNew ? 'Thêm môn học' : 'Sửa môn học',
    load: key => {
      const c = getCourse(key);
      return c ? {...c, majors: c.majors.map(m => ({...m}))} : {code: '', name: '', short: '', icon: 'book', color: COLORS[0][0], published: true, majors: []};
    },
    fields: () => [
      text('code', 'Mã môn', {required: true, max: 20, hint: 'Ví dụ: IT4062'}), text('name', 'Tên môn', {required: true, max: 120}),
      pick('icon', 'Biểu tượng', () => ICONS), pick('color', 'Màu', () => COLORS.map(([c, , name]) => [c, name])),
      {key: 'published', label: 'Hiển thị cho người dùng', type: 'check'},
      list('majors', 'Ngành học môn này', 'Thêm ngành', [pick('major', 'Ngành', majorChoices, {required: true}), pick('year', 'Năm', () => YEARS, {required: true, number: true})])
    ],
    save: data => ['saveCourse', {...data, soft: (COLORS.find(([c]) => c === data.color) || COLORS[0])[1]}]
  },
  node: {
    title: isNew => isNew ? 'Thêm Node' : 'Sửa Node',
    load: (key, courseId) => {
      const n = getNode(key);
      return n ? structuredClone(n) : {courseId, stage: 0, title: '', deps: [], summary: '', pitfall: '', flash: [], resources: []};
    },
    fields: (courseId, data) => [
      text('title', 'Tên Node', {required: true, max: 120}), pick('stage', 'Chặng', () => stages.map((s, i) => [i, s]), {number: true}),
      {key: 'deps', label: 'Phải thông suốt trước', type: 'checks', choices: () => nodesOf(courseId).filter(n => n.id !== data.id).map(n => [n.id, n.title])},
      area('summary', 'Tóm tắt khái niệm', {required: true}), area('pitfall', 'Cảnh báo bẫy', {max: 2000}),
      list('flash', 'Flash-check', 'Thêm câu hỏi', [area('q', 'Câu hỏi', {required: true, max: 1000}), area('a', 'Giải thích', {required: true, max: 2000})]),
      list('resources', 'Tài liệu (mục đầu tiên là tài liệu nên đọc trước)', 'Thêm tài liệu', [text('title', 'Tên', {required: true, max: 160}), {key: 'source', label: 'Liên kết hoặc tệp', type: 'source'}])
    ],
    save: data => ['saveNode', data]
  },
  exam: {
    title: (isNew, key) => key === 'mid' ? 'Ôn thi giữa kỳ' : 'Ôn thi cuối kỳ',
    load: (key, courseId) => { const e = exams[courseId]?.[key]; return structuredClone({papers: [], note: '', ...e, practice: {title: 'Đề tự luyện', time: '60 phút', questions: [], ...e?.practice}}); },
    fields: courseId => [
      list('papers', 'Đề các năm trước', 'Thêm đề', [text('title', 'Tên đề', {required: true}), text('detail', 'Mô tả ngắn'), text('url', 'Liên kết', {max: 1000, hint: 'Liên kết https://…, hoặc trang trong Hustree bắt đầu bằng / (ví dụ đề minh họa /de-mau.html…).'})]), area('note', 'Lưu ý về các đề', {max: 600}),
      {key: 'practice', label: 'Đề tự luyện', type: 'group', item: [text('title', 'Tên đề'), text('time', 'Thời gian', {max: 40}), list('questions', 'Câu hỏi', 'Thêm câu', [area('q', 'Câu hỏi', {required: true}), area('a', 'Đáp án', {required: true}), pick('node', 'Node liên quan', nodeChoices(courseId), {blank: 'Không gắn Node'})])]}
    ],
    // Ô liên kết là ô chữ để nhận cả đề minh họa /de-mau.html…; kiểm tra lại bằng safeUrl trước khi lưu.
    check: data => {
      const bad = data.papers.find(p => p.url && safeUrl(p.url) === '#');
      if (bad) throw Error(`Liên kết của đề “${bad.title}” phải bắt đầu bằng https:// hoặc /.`);
    },
    save: (data, {key, courseId}) => ['saveItem', 'exam', courseId, key, data]
  }
};
