/** No.5 — Tìm kiếm xuyên môn (Nguyễn Quang Vinh, Team B): khái niệm, công thức, thuật ngữ, tài liệu và nội dung Node. */
import {glossaryTerms} from './vinh-glossary.js';
import {formulaList} from './vinh-formulas.js';

export const SEARCH_TYPES = [
  ['all', 'Tất cả'],
  ['node', 'Khái niệm & Node'],
  ['term', 'Thuật ngữ'],
  ['formula', 'Công thức'],
  ['resource', 'Tài liệu']
];

export const QUICK_TERMS = ['TCP', 'HTTP', 'Precision', 'Ridge', 'MQTT', 'ADC', 'Overfitting', 'DNS'];

/** Tái sử dụng chung danh mục thuật ngữ (No.13) và công thức (No.14) để đồng bộ dữ liệu tìm kiếm. */
export const searchGlossary = glossaryTerms;
export const searchFormulas = formulaList;

/** Chuẩn hóa chuỗi: chữ thường, bỏ dấu tiếng Việt (kể cả đ/Đ), gom khoảng trắng. */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(query) {
  const norm = normalizeText(query);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

/** Tính điểm khớp giữa từ khóa tìm kiếm và danh sách các trường có trọng số. */
function scoreFields(fields, rawNorm, tokens) {
  let score = 0;
  let matchedIn = '';
  let matchedText = '';
  const combined = fields.map(f => normalizeText(f.text)).join(' ');
  if (!tokens.every(t => combined.includes(t))) return null;

  for (const field of fields) {
    const norm = normalizeText(field.text);
    if (!norm) continue;
    let fieldScore = 0;
    if (norm === rawNorm) fieldScore += field.weight * 5;
    else if (norm.startsWith(rawNorm)) fieldScore += field.weight * 3.5;
    else if (norm.includes(rawNorm)) fieldScore += field.weight * 2.5;
    for (const token of tokens) {
      if (norm.includes(token)) fieldScore += field.weight;
    }
    if (fieldScore > 0 && !matchedIn) {
      matchedIn = field.label;
      matchedText = field.text;
    }
    score += fieldScore;
  }
  return score > 0 ? {score, matchedIn, matchedText} : null;
}

/** Cắt đoạn trích ngắn xung quanh từ khóa khớp đầu tiên. */
export function makeSnippet(text, query, maxLen = 155) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length <= maxLen) return clean;
  const tokens = tokensOf(query);
  const normClean = normalizeText(clean);
  let pos = normClean.indexOf(normalizeText(query));
  if (pos < 0) pos = tokens.map(t => normClean.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, pos - 40);
  const end = Math.min(clean.length, start + maxLen);
  return (start > 0 ? '…' : '') + clean.slice(start, end).trim() + (end < clean.length ? '…' : '');
}

function courseInfo(courseMap, courseId) {
  const c = courseMap.get(courseId);
  return {
    courseId: c?.id || courseId || '',
    courseCode: c?.code || '',
    courseName: c?.name || 'Môn học khác',
    courseColor: c?.color || '#5978d8',
    courseSoft: c?.soft || '#eaf0ff'
  };
}

function formatVariables(vars) {
  if (Array.isArray(vars)) return vars.map(([sym, mean]) => `${sym}: ${mean}`).join('; ');
  return String(vars ?? '');
}

/**
 * Tìm kiếm xuyên môn theo khái niệm, công thức, thuật ngữ, tài liệu và nội dung Node.
 * Mỗi kết quả đều gắn tên môn học và đường dẫn chuyển tới nội dung tương ứng.
 */
export function crossSearch({
  query = '',
  type = 'all',
  courseId = 'all',
  courses = [],
  nodes = [],
  glossary = searchGlossary,
  formulas = searchFormulas
} = {}) {
  const rawNorm = normalizeText(query);
  const tokens = tokensOf(query);
  if (!tokens.length) return [];

  const courseMap = new Map(courses.map(c => [c.id, c]));
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const results = [];

  for (const n of nodes) {
    if (courseId !== 'all' && n.courseId !== courseId) continue;
    const course = courseInfo(courseMap, n.courseId);

    // 1. Khái niệm & nội dung Node
    const flashText = (n.flash || []).map(f => `${f.q || ''} ${f.a || ''}`).join(' · ');
    const nodeHit = scoreFields([
      {label: 'Tiêu đề Node', text: n.title, weight: 6},
      {label: 'Tóm tắt khái niệm', text: n.summary, weight: 3},
      {label: 'Cảnh báo bẫy', text: n.pitfall, weight: 2},
      {label: 'Flash-check', text: flashText, weight: 1.5},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (nodeHit) {
      const previewSource = nodeHit.matchedIn === 'Tiêu đề Node' || nodeHit.matchedIn === 'Môn học'
        ? (n.summary || n.pitfall || flashText)
        : nodeHit.matchedText;
      results.push({
        id: `node:${n.id}`,
        type: 'node',
        typeLabel: 'Khái niệm & Node',
        title: n.title,
        subtitle: nodeHit.matchedIn === 'Tiêu đề Node' ? 'Nội dung Node' : `Khớp trong ${nodeHit.matchedIn}`,
        snippet: makeSnippet(previewSource, query),
        nodeId: n.id,
        nodeTitle: n.title,
        href: `node/${n.id}`,
        ...course,
        score: nodeHit.score
      });
    }

    // 2. Tài liệu học tập gắn với Node
    for (let i = 0; i < (n.resources || []).length; i++) {
      const r = n.resources[i];
      const resHit = scoreFields([
        {label: 'Tên tài liệu', text: r.title, weight: 5},
        {label: 'Chủ đề liên quan', text: n.title, weight: 2},
        {label: 'Người đóng góp', text: r.by || '', weight: 1},
        {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
      ], rawNorm, tokens);
      if (resHit) {
        results.push({
          id: `resource:${n.id}:${i}`,
          type: 'resource',
          typeLabel: 'Tài liệu',
          title: r.title,
          subtitle: `Thuộc chủ đề: ${n.title}${r.by ? ` · ${r.by} đóng góp` : ''}`,
          snippet: makeSnippet(n.summary || `Tài liệu thuộc Node ${n.title}`, query),
          nodeId: n.id,
          nodeTitle: n.title,
          href: `node/${n.id}`,
          url: r.url || null,
          filePath: r.filePath || null,
          ...course,
          score: resHit.score
        });
      }
    }
  }

  // 3. Thuật ngữ chuyên ngành
  for (const item of glossary) {
    if (courseId !== 'all' && item.courseId !== courseId) continue;
    const node = nodeMap.get(item.nodeId);
    const course = courseInfo(courseMap, item.courseId);
    const termHit = scoreFields([
      {label: 'Thuật ngữ', text: item.term, weight: 6},
      {label: 'Bản dịch', text: `${item.translation} ${item.jpTerm || ''}`, weight: 4},
      {label: 'Định nghĩa', text: item.definition, weight: 3},
      {label: 'Ví dụ', text: item.example, weight: 2},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (termHit) {
      results.push({
        id: `term:${item.id}`,
        type: 'term',
        typeLabel: 'Thuật ngữ',
        title: item.term,
        subtitle: item.translation,
        snippet: makeSnippet(`${item.definition} Ví dụ: ${item.example}`, query),
        nodeId: node ? node.id : '',
        nodeTitle: node?.title || '',
        href: node ? `node/${node.id}` : `team-b/glossary/${item.id}`,
        ...course,
        score: termHit.score
      });
    }
  }

  // 4. Công thức theo môn
  for (const item of formulas) {
    if (courseId !== 'all' && item.courseId !== courseId) continue;
    const node = nodeMap.get(item.nodeId);
    const course = courseInfo(courseMap, item.courseId);
    const varsText = formatVariables(item.variables);
    const formulaHit = scoreFields([
      {label: 'Tên công thức', text: item.name, weight: 6},
      {label: 'Công thức', text: item.expression, weight: 5},
      {label: 'Chủ đề', text: item.topic, weight: 3},
      {label: 'Biến số', text: varsText, weight: 2.5},
      {label: 'Điều kiện áp dụng', text: item.conditions, weight: 2},
      {label: 'Môn học', text: `${course.courseCode} ${course.courseName}`, weight: 1}
    ], rawNorm, tokens);

    if (formulaHit) {
      results.push({
        id: `formula:${item.id}`,
        type: 'formula',
        typeLabel: 'Công thức',
        title: item.name,
        subtitle: item.topic,
        expression: item.expression,
        snippet: makeSnippet(`${varsText}. ${item.conditions}`, query),
        nodeId: node ? node.id : '',
        nodeTitle: node?.title || '',
        href: node ? `node/${node.id}` : `team-b/formulas/${item.id}`,
        ...course,
        score: formulaHit.score
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'vi'));
  return type === 'all' ? results : results.filter(item => item.type === type);
}

/** Đếm số kết quả theo từng loại để hiển thị trên bộ lọc. */
export function countByType(allResults) {
  const counts = {all: allResults.length, node: 0, term: 0, formula: 0, resource: 0};
  for (const item of allResults) if (Object.hasOwn(counts, item.type)) counts[item.type]++;
  return counts;
}
