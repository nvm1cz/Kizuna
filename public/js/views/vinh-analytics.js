/** Giao diện No.19 — Phân tích học tập (Nguyễn Quang Vinh, Team B). */
import {courses, getCourse, nodes} from '../core/catalog.js';
import {local, state} from '../core/store.js';
import {mergeMistakes, readWorkspace} from '../core/team-b.js';
import {resetTeamBRemote} from '../core/team-b-remote.js';
import {computeAnalytics, readStudyLogs, toDayKey} from '../core/vinh-analytics.js';
import {courseOptions, esc, link} from './helpers.js';
import {ico} from './icons.js';

/** Vẽ biểu đồ cột SVG thời gian học (phút) theo ngày hoặc tuần. */
function studyTimeChart(buckets) {
  const maxVal = Math.max(30, ...buckets.map(b => b.minutes));
  const width = 640, height = 210, padX = 36, padTop = 26, padBottom = 38;
  const chartW = width - padX * 2, chartH = height - padTop - padBottom;
  const slot = chartW / Math.max(1, buckets.length);
  const barW = Math.min(46, slot * 0.56);

  const grid = [0, 0.5, 1].map(r => {
    const y = padTop + chartH * (1 - r);
    const val = Math.round(maxVal * r);
    return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#e6eaf4" stroke-dasharray="${r === 0 ? '' : '4 4'}"/>
      <text x="${padX - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b748f">${val}</text>`;
  }).join('');

  const bars = buckets.map((b, i) => {
    const h = b.minutes > 0 ? Math.max(4, (b.minutes / maxVal) * chartH) : 0;
    const x = padX + i * slot + (slot - barW) / 2;
    const y = padTop + chartH - h;
    const cx = x + barW / 2;
    return `<g>
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="#5978d8"><title>${esc(b.label)}: ${b.minutes} phút</title></rect>
      ${b.minutes > 0 ? `<text x="${cx}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="600" fill="#273162">${b.minutes}p</text>` : ''}
      <text x="${cx}" y="${height - 14}" text-anchor="middle" font-size="11" fill="#5c647d">${esc(b.label)}</text>
    </g>`;
  }).join('');

  return `<svg class="tb-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Biểu đồ thời gian học theo phút">${grid}${bars}</svg>`;
}

/** Vẽ biểu đồ cột đôi SVG so sánh số lượt ôn tập và số lỗi sai. */
function reviewMistakeChart(buckets) {
  const maxVal = Math.max(4, ...buckets.flatMap(b => [b.reviews, b.mistakes]));
  const width = 640, height = 200, padX = 36, padTop = 24, padBottom = 38;
  const chartW = width - padX * 2, chartH = height - padTop - padBottom;
  const slot = chartW / Math.max(1, buckets.length);
  const pairW = Math.min(44, slot * 0.62);
  const barW = Math.max(8, (pairW - 4) / 2);

  const grid = [0, 0.5, 1].map(r => {
    const y = padTop + chartH * (1 - r);
    const val = Math.round(maxVal * r);
    return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="#e6eaf4" stroke-dasharray="${r === 0 ? '' : '4 4'}"/>
      <text x="${padX - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b748f">${val}</text>`;
  }).join('');

  const bars = buckets.map((b, i) => {
    const startX = padX + i * slot + (slot - pairW) / 2;
    const hRev = b.reviews > 0 ? Math.max(4, (b.reviews / maxVal) * chartH) : 0;
    const hMis = b.mistakes > 0 ? Math.max(4, (b.mistakes / maxVal) * chartH) : 0;
    const yRev = padTop + chartH - hRev;
    const yMis = padTop + chartH - hMis;
    const cx = startX + pairW / 2;
    return `<g>
      <rect x="${startX}" y="${yRev}" width="${barW}" height="${hRev}" rx="4" fill="#2c9c74"><title>${esc(b.label)} — Ôn tập: ${b.reviews}</title></rect>
      <rect x="${startX + barW + 4}" y="${yMis}" width="${barW}" height="${hMis}" rx="4" fill="#e06c65"><title>${esc(b.label)} — Lỗi sai: ${b.mistakes}</title></rect>
      <text x="${cx}" y="${height - 14}" text-anchor="middle" font-size="11" fill="#5c647d">${esc(b.label)}</text>
    </g>`;
  }).join('');

  return `<svg class="tb-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Biểu đồ ôn tập và lỗi sai">${grid}${bars}</svg>`;
}

/** Vòng tròn SVG hiển thị tỷ lệ hoàn thành kế hoạch học tập. */
function planRing(rate) {
  const r = 42, c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, rate)) / 100);
  return `<svg class="tb-ring" viewBox="0 0 104 104" width="104" height="104" role="img" aria-label="Hoàn thành ${rate}%">
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="#e6eaf4" stroke-width="10"/>
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="#2c9c74" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 52 52)"/>
    <text x="52" y="57" text-anchor="middle" font-size="20" font-weight="700" fill="#1e2438">${rate}%</text>
  </svg>`;
}

export function analyticsPage() {
  const uid = state.user?.id;
  const period = state.analyticsPeriod === 'week' ? 'week' : 'day';
  const logs = readStudyLogs(uid);
  const w = readWorkspace(uid);
  const remote = resetTeamBRemote(uid);
  const mistakes = mergeMistakes(w.mistakes, remote.mistakes);

  const data = computeAnalytics({
    logs,
    mistakes,
    progress: local.progress,
    answers: local.answers,
    guideChecks: local.guideChecks,
    plan: w.plan,
    schedule: w.schedule,
    courses,
    nodes,
    period
  });

  const periodLabel = period === 'week' ? '4 tuần gần nhất' : '7 ngày gần nhất';
  const planCourse = data.plan.courseId ? getCourse(data.plan.courseId) : null;
  const planDetail = data.plan.isScheduled
    ? `${data.plan.done}/${data.plan.total} nhiệm vụ đã hoàn thành`
    : `${data.plan.done}/${data.plan.total} chủ đề đã thông suốt`;

  return `<section class="node-step">
    <div class="tb-analytics-head">
      <div>
        <h2>Phân tích học tập</h2>
        <p class="muted">Tổng hợp thời gian học, lượt ôn tập, lỗi sai và tỷ lệ hoàn thành kế hoạch học tập của riêng tài khoản bạn.</p>
      </div>
      <div class="segmented" role="group" aria-label="Chu kỳ thống kê">
        <button type="button" data-action="tb-analytics-period" data-period="day" aria-pressed="${period === 'day'}">Theo ngày (7 ngày)</button>
        <button type="button" data-action="tb-analytics-period" data-period="week" aria-pressed="${period === 'week'}">Theo tuần (4 tuần)</button>
      </div>
    </div>

    <div class="tb-stat-grid">
      <article class="tb-stat-card">
        <span class="muted">Thời gian học (${esc(periodLabel)})</span>
        <strong>${data.totals.periodMinutes} phút</strong>
        <small class="muted">Tổng tích lũy: ${data.totals.minutes} phút</small>
      </article>
      <article class="tb-stat-card">
        <span class="muted">Lượt ôn tập &amp; Flash-check</span>
        <strong>${data.totals.reviews} lượt</strong>
        <small class="muted">${data.totals.periodReviews} lượt trong kỳ · ${data.totals.flashOpened} câu Flash-check</small>
      </article>
      <article class="tb-stat-card">
        <span class="muted">Lỗi sai đã ghi nhận</span>
        <strong>${data.totals.mistakes} lỗi</strong>
        <small class="muted">${data.totals.periodMistakes} lỗi phát sinh trong kỳ</small>
      </article>
      <article class="tb-stat-card">
        <span class="muted">Hoàn thành kế hoạch</span>
        <strong>${data.plan.rate}%</strong>
        <small class="muted">${planDetail}</small>
      </article>
    </div>

    <div class="row" style="margin-top:14px">
      ${data.totals.hasSample
        ? '<span class="tag tag-sample">Đang hiển thị kèm dữ liệu mẫu 14 ngày</span><button type="button" class="btn btn-ghost" data-action="tb-analytics-clear-sample">Xóa dữ liệu mẫu</button>'
        : '<button type="button" class="btn btn-soft" data-action="tb-analytics-seed">Nạp dữ liệu mẫu 14 ngày để xem biểu đồ</button>'}
    </div>
  </section>

  <section class="node-step">
    <h2>Tỷ lệ hoàn thành kế hoạch học tập</h2>
    <div class="tb-plan-box">
      ${planRing(data.plan.rate)}
      <div class="tb-plan-info">
        <strong>${data.plan.isScheduled ? `Kế hoạch học tập — ${esc(planCourse?.name || 'Môn đã chọn')}` : data.plan.hasPersonalPlan
          ? `Lộ trình cá nhân — ${esc(planCourse?.name || 'Môn đã chọn')}`
          : 'Tiến độ tổng thể trên bản đồ kiến thức'}</strong>
        <p class="muted">${data.plan.isScheduled ? `${planDetail} trong lịch đã xếp.` : data.plan.hasPersonalPlan
          ? `Đã thông suốt ${data.plan.done}/${data.plan.total} chủ đề trong kế hoạch (${data.plan.budgetMinutes} phút dự kiến).`
          : `Bạn chưa tạo lộ trình riêng nên hệ thống đang tính theo ${data.plan.done}/${data.plan.total} Node của toàn bộ môn học.`}</p>
        <div class="row">
          ${link('team-b/plan', 'btn btn-soft', data.plan.isScheduled ? 'Xem kế hoạch học tập' : 'Tạo kế hoạch học tập')}
          ${!data.plan.isScheduled && data.plan.hasPersonalPlan ? link('team-b/roadmap', 'btn btn-ghost', 'Cập nhật lộ trình cá nhân') : ''}
          ${link('team-b/mistakes', 'btn btn-ghost', 'Xem nhật ký lỗi sai')}
        </div>
      </div>
    </div>
    <div class="tb-course-progress-list">
      ${data.byCourse.map(c => `<div class="tb-course-stat">
        <div class="tb-course-stat-head">
          <strong>${esc(c.code)} · ${esc(c.name)}</strong>
          <span>${c.done}/${c.total} Node (${c.rate}%) · ${c.minutes} phút · ${c.mistakes} lỗi sai</span>
        </div>
        <span class="bar"><i style="width:${c.rate}%"></i></span>
      </div>`).join('')}
    </div>
    ${data.stuckNodes.length ? `<div class="tb-stuck-box"><strong>Chủ đề đang "Cần gỡ rối" nên ưu tiên ôn lại:</strong><div class="chips">${data.stuckNodes.map(n => link(`node/${n.id}`, 'chip', `${esc(n.title)} ${ico('arrow', 14)}`)).join('')}</div></div>` : ''}
  </section>

  <section class="node-step">
    <h2>Biểu đồ thời gian học (${esc(periodLabel)})</h2>
    <p class="muted">Đơn vị: phút học tập ghi nhận theo từng ${period === 'week' ? 'tuần' : 'ngày'}.</p>
    ${studyTimeChart(data.buckets)}
  </section>

  <section class="node-step">
    <h2>Biểu đồ ôn tập và lỗi sai (${esc(periodLabel)})</h2>
    <div class="tb-legend">
      <span><i style="background:#2c9c74"></i> Lượt ôn tập</span>
      <span><i style="background:#e06c65"></i> Lỗi sai ghi nhận</span>
    </div>
    ${reviewMistakeChart(data.buckets)}
  </section>

  <section class="node-step">
    <h2>Ghi nhận phiên học &amp; ôn tập</h2>
    <p class="muted">Lưu nhanh thời gian học và số lượt ôn tập mới; biểu đồ sẽ tự động cập nhật ngay lập tức.</p>
    <form data-form="tb-study-log" class="tb-log-form">
      <div class="tb-log-grid">
        <div class="field"><label for="tb-log-course">Môn học</label><select id="tb-log-course" name="course" required>${courseOptions()}</select></div>
        <div class="field"><label for="tb-log-date">Ngày học</label><input id="tb-log-date" name="date" type="date" value="${esc(toDayKey())}" required></div>
        <div class="field"><label for="tb-log-minutes">Thời gian học (phút)</label><input id="tb-log-minutes" name="minutes" type="number" min="5" max="600" value="45" required></div>
        <div class="field"><label for="tb-log-reviews">Số lượt ôn tập</label><input id="tb-log-reviews" name="reviews" type="number" min="0" max="100" value="3" required></div>
      </div>
      <div class="field"><label for="tb-log-note">Ghi chú (không bắt buộc)</label><input id="tb-log-note" name="note" maxlength="160" placeholder="Ví dụ: Ôn Flash-check và giải lại lỗi sai tuần trước"></div>
      <button type="submit" class="btn btn-primary">Lưu phiên học</button>
    </form>
    ${logs.length ? `<div class="tb-log-history">
      <h3>Nhật ký gần đây (${logs.length} phiên)</h3>
      ${logs.slice(0, 8).map(l => {
        const c = getCourse(l.courseId);
        return `<article class="tb-entry">
          <div class="tb-search-meta">
            <strong>${esc(l.date)}</strong>
            <span class="tag">${esc(c ? `${c.code} · ${c.name}` : l.courseId)}</span>
            ${l.sample ? '<span class="tag tag-sample">Dữ liệu mẫu</span>' : ''}
          </div>
          <p>${l.minutes} phút học · ${l.reviews} lượt ôn tập${l.note ? ` — ${esc(l.note)}` : ''}</p>
          <button type="button" class="text-link" data-action="tb-study-log-delete" data-id="${esc(l.id)}">Xóa mục này</button>
        </article>`;
      }).join('')}
    </div>` : ''}
  </section>`;
}
