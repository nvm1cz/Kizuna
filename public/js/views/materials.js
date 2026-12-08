import {courses, getCourse, getNode, nodes} from '../core/catalog.js';
import {MATERIAL_PURPOSES, matchingMaterials} from '../core/materials.js';
import {state} from '../core/store.js';
import {documentLink, empty, esc, link, options} from './helpers.js';

const durationOptions = [20, 30, 60, 120].map(minutes => [minutes, `Tối đa ${minutes} phút`]);
const purposeLabels = new Map(MATERIAL_PURPOSES);

function facetOptions(materials, key, selected) {
  const values = new Set(materials.map(({material}) => material[key]));
  values.add(selected);
  return [...values].filter(Boolean).sort((a, b) => a.localeCompare(b, 'vi')).map(value => [value, value]);
}

function filterSelect(name, label, choices, current, placeholder) {
  return `<div class="field">
    <label for="tb-material-${name}">${label}</label>
    <select id="tb-material-${name}" name="${name}">${options(choices, current, placeholder)}</select>
  </div>`;
}

function materialCard({node, material}) {
  const course = getCourse(node.courseId);
  const nodeTitle = course ? `${course.code} · ${node.title}` : node.title;
  const attributes = [
    ['Độ khó', material.level],
    ['Ngôn ngữ', material.language],
    ['Thời lượng học', material.duration],
    ['Mục đích học', purposeLabels.get(material.purpose)]
  ];
  return `<li class="tb-material-card">
    <div class="tb-material-source">
      ${link('node/' + node.id, 'text-link', esc(nodeTitle))}
      ${material.fromNode ? '' : '<span class="muted">Tham khảo bổ sung</span>'}
    </div>
    <h3>${esc(material.title)}</h3>
    ${material.by ? `<p class="muted">${esc(material.by)}</p>` : ''}
    <dl class="tb-material-facts">
      ${attributes.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value || 'Chưa rõ')}</dd></div>`).join('')}
    </dl>
    ${material.focus ? `<p>${esc(material.focus)}</p>` : ''}
    <div class="tb-material-foot">
      ${material.url || material.filePath ? documentLink(material, 'btn btn-soft', `Mở tài liệu<span class="sr-only"> ${esc(material.title)}</span>`) : ''}
      ${material.estimated ? '<span class="muted">Có thông tin phân loại ước tính</span>' : ''}
    </div>
  </li>`;
}

export function materialsPage(routeNodeId) {
  const scopedNode = getNode(routeNodeId);
  const current = state.materialFilters || {};
  const nodeId = scopedNode?.id;
  const all = matchingMaterials(nodes, {nodeId});
  const results = matchingMaterials(nodes, {...current, nodeId, course: scopedNode?.courseId || current.course});

  return `<section class="node-step tb-materials">
    <header class="tb-material-head">
      <div>
        <h2>Lọc tài liệu học tập</h2>
        ${scopedNode ? `<p class="muted">Tài liệu của chủ đề ${esc(scopedNode.title)}</p>` : ''}
      </div>
      ${scopedNode ? link('team-b/materials', 'btn btn-soft', 'Xem tất cả chủ đề') : ''}
    </header>
    <form class="tb-material-form" data-form="tb-material-filters">
      <div class="tb-material-fields">
        ${scopedNode ? '' : filterSelect('course', 'Môn học', courses.map(course => [course.id, `${course.code} · ${course.name}`]), current.course, 'Tất cả môn học')}
        ${filterSelect('level', 'Độ khó', facetOptions(all, 'level', current.level), current.level, 'Mọi độ khó')}
        ${filterSelect('language', 'Ngôn ngữ', facetOptions(all, 'language', current.language), current.language, 'Mọi ngôn ngữ')}
        ${filterSelect('maxMinutes', 'Thời lượng học', durationOptions, current.maxMinutes, 'Mọi thời lượng')}
        ${filterSelect('purpose', 'Mục đích học', MATERIAL_PURPOSES, current.purpose, 'Mọi mục đích')}
      </div>
      <div class="row">
        <button type="submit" class="btn btn-primary">Lọc tài liệu</button>
        <button type="button" class="btn btn-ghost" data-action="tb-material-reset">Đặt lại bộ lọc</button>
      </div>
    </form>
  </section>
  <section class="node-step tb-materials">
    <h2 id="tb-material-results" tabindex="-1">Kết quả lọc</h2>
    ${results.length ? `
      <p class="muted">${results.length} tài liệu</p>
      <ul class="tb-material-results">${results.map(materialCard).join('')}</ul>
    ` : all.length
    ? empty('book', 'Không có tài liệu phù hợp', 'Chọn ít tiêu chí hơn hoặc đặt lại bộ lọc.')
    : empty('book', 'Chưa có tài liệu trong danh sách')}
  </section>`;
}
