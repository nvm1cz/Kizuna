import {materialsForNode} from './vinh-compare.js';

export const MATERIAL_PURPOSES = [
  ['foundation', 'Nắm kiến thức nền'],
  ['practice', 'Thực hành'],
  ['review', 'Ôn tập'],
  ['reference', 'Tra cứu chuyên sâu']
];

function learningPurpose({level, format, focus, audience}) {
  if (/đặc tả|man-page|tra cứu/i.test(format)) return 'reference';
  if (/ôn thi|ôn tập|ôn câu hỏi|câu hỏi tự kiểm tra/i.test(`${focus} ${audience}`)) return 'review';
  if (/thực hành|cài đặt|thiết kế|dựng|gọi |triển khai|lập trình/i.test(focus)
    || /bài tập lớn|đồ án|bài thực hành|chạy mô hình|ví dụ chạy được/i.test(audience)) return 'practice';
  return level === 'Nâng cao' ? 'reference' : 'foundation';
}

function knownLanguage(url) {
  const locale = /\/(vi|en|ja)(?:-[a-z]{2})?(?:\/|$)/i.exec(url || '')?.[1]?.toLowerCase();
  const languages = {vi: 'Tiếng Việt', en: 'Tiếng Anh', ja: 'Tiếng Nhật'};
  if (locale) return languages[locale];
  if (/^https?:\/\/(?:www\.)?(?:rfc-editor\.org|man7\.org|docs\.python\.org)\//i.test(url || '')) return 'Tiếng Anh';
  return 'Chưa xác định';
}

function durationLimit(text) {
  const time = /^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?(\+)?\s*(phút|giờ)/i.exec(text);
  if (!time || time[3]) return null;
  return Number(time[2] || time[1]) * (time[4] === 'giờ' ? 60 : 1);
}

export function materialProfile(material) {
  return {
    ...material,
    language: material.metadataEstimated ? knownLanguage(material.url) : material.language,
    maxMinutes: durationLimit(material.duration),
    purpose: learningPurpose(material),
    estimated: Boolean(material.metadataEstimated)
  };
}

export function matchingMaterials(nodes, {course, nodeId, level, language, maxMinutes, purpose} = {}) {
  return nodes.flatMap(node => {
    if (course && node.courseId !== course || nodeId && node.id !== nodeId) return [];
    return materialsForNode(node).map(materialProfile)
      .filter(material => (!level || material.level === level)
        && (!language || material.language === language)
        && (!maxMinutes || material.maxMinutes !== null && material.maxMinutes <= Number(maxMinutes))
        && (!purpose || material.purpose === purpose))
      .map(material => ({node, material}));
  });
}
