export function validateNoteDraft({title, content, courseId, nodeId = ''}) {
  const cleanTitle = String(title || '').trim();
  const cleanContent = String(content || '').trim();
  if (!cleanTitle || cleanTitle.length > 160) throw new Error('Tiêu đề ghi chú cần từ 1 đến 160 ký tự.');
  if (!cleanContent || cleanContent.length > 20000) throw new Error('Nội dung ghi chú cần từ 1 đến 20000 ký tự.');
  if (!courseId) throw new Error('Hãy chọn môn học.');
  return {title: cleanTitle, content: cleanContent, courseId: String(courseId), nodeId: String(nodeId || '')};
}

export function filterNotes(items, {query = '', courseId = 'all', nodeId = 'all'} = {}, catalog = {}) {
  const text = String(query).trim().toLocaleLowerCase('vi');
  const courseNames = new Map((catalog.courses || []).map(course => [course.id, course.name]));
  const nodeNames = new Map((catalog.nodes || []).map(node => [node.id, node.title]));
  return (items || []).filter(note => {
    if (courseId !== 'all' && note.courseId !== courseId) return false;
    if (nodeId !== 'all' && (note.nodeId || '') !== nodeId) return false;
    if (!text) return true;
    return [note.title, note.content, courseNames.get(note.courseId), nodeNames.get(note.nodeId)]
      .some(value => String(value || '').toLocaleLowerCase('vi').includes(text));
  });
}
