/** Team B workspace: use catalog from any subject; sample content is clearly labeled. */
import {courses,nodes,getCourse,getNode,nodesOf} from '../core/catalog.js';
import {local,state,mastered,unlocked} from '../core/store.js';
import {esc,link,options,courseOptions,topicOptions} from './helpers.js';
import {readWorkspace,relatedNodes,workedExamples,matchingPeers,mergeMistakes} from '../core/team-b.js';
import {resetTeamBRemote} from '../core/team-b-remote.js';
import {crossSearchPage} from './vinh-search.js';
import {comparePage} from './vinh-compare.js';
import {glossaryPage} from './vinh-glossary.js';
import {formulasPage} from './vinh-formulas.js';
import {analyticsPage} from './vinh-analytics.js';
import {studyPlanPage} from './study-plan.js';
import {materialsPage} from './materials.js';
import {simulationPage} from './simulations.js';
import {simulations} from '../core/simulations.js';
import {conceptComparisons} from '../core/concept-comparisons.js';
import {conceptComparisonsPage} from './concept-comparisons.js';
import {focusPage} from './focus.js';

const routes = [
  ['search','Tìm kiếm xuyên môn'],
  ['compare','So sánh tài liệu'],
  ['materials','Lọc tài liệu'],
  ['glossary','Từ điển thuật ngữ'],
  ['formulas','Tuyển tập công thức'],
  ['analytics','Phân tích học tập'],
  ['roadmap','Lộ trình cá nhân'],
  ['plan','Kế hoạch học tập'],
  ['simulations','Mô phỏng tương tác'],
  ['concepts','So sánh khái niệm'],
  ['focus','Học tập trung'],
  ['related','Kiến thức liên môn'],
  ['examples','Ví dụ có hướng dẫn'],
  ['mistakes','Nhật ký lỗi sai'],
  ['buddies','Tìm bạn học']
];
const btn=(path,label)=>link(path,'btn btn-soft',esc(label));
const submit=label=>'<button type="submit" class="btn btn-primary">'+esc(label)+'</button>';
const field=(label,html)=>'<div class="field"><label>'+esc(label)+'</label>'+html+'</div>';
const input=(name,value='',extra='')=>'<input name="'+esc(name)+'" value="'+esc(value)+'" '+extra+'>';
const area=(name,value='',extra='')=>'<textarea name="'+esc(name)+'" '+extra+'>'+esc(value)+'</textarea>';
const select=(name,opts,extra='')=>'<select name="'+esc(name)+'" '+extra+'>'+opts+'</select>';
const box=(heading,body)=>'<section class="node-step"><h2>'+esc(heading)+'</h2>'+body+'</section>';
const nodeLabel=n=>n?((getCourse(n.courseId)?.name||'')+' · '+n.title):'Chủ đề không còn tồn tại';
const nodeOpts=(selected)=>options(nodes.map(n=>[n.id,nodeLabel(n)]),selected,'Chọn chủ đề');
const empty=txt=>'<p class="muted">'+esc(txt)+'</p>';
const courseLabel=id=>getCourse(id)?.name||'Môn học';
const work=()=>readWorkspace(state.user?.id);
const remote=()=>resetTeamBRemote(state.user?.id);
const reload='<button type="button" class="btn btn-ghost" data-action="tb-refresh">Tải lại</button>';
const nodeLink=n=>link('node/'+n.id,'text-link',esc(n.title)+(unlocked(n.id)?'':' · Chưa mở khóa'));

function roadmapPage(w){
  const p=w.plan, course=getCourse(p?.courseId), result=p?.result;
  let out=box('Tạo lộ trình', '<p class="muted">Dùng tiến độ hiện tại, kết quả chẩn đoán đã lưu (nếu có) và kiến thức bạn tự chọn còn yếu.</p><form data-form="tb-plan">'+
    field('Môn học',select('course',courseOptions(p?.courseId),'required'))+
    field('Mục tiêu',select('goal',options([['foundation','Nắm nền tảng'],['exam','Ôn thi'],['practice','Vận dụng']],p?.goal||'foundation')))+
    field('Tổng thời gian có thể học (phút)',input('minutes',p?.minutes||60,'type="number" min="5" max="1440" required'))+
    field('Kiến thức còn yếu (chọn nhiều nếu cần)', '<select name="weak" multiple size="5">'+options(nodes.map(n=>[n.id,nodeLabel(n)]),null)+'</select><small class="muted">Giữ Ctrl hoặc Command để chọn nhiều. Chỉ tính các chủ đề của môn đã chọn.</small>')+
    '<details class="tb-step"><summary>Nhập kết quả chẩn đoán (tùy chọn)</summary>'+field('JSON kết quả từ bài kiểm tra',area('diagnostic','','placeholder="{&quot;courseId&quot;:&quot;web&quot;,&quot;nodes&quot;:[{&quot;nodeId&quot;:&quot;web-html&quot;,&quot;score&quot;:0.4}]}"'))+'<small class="muted">Điểm từ 0 đến 1; Node có điểm dưới 0,7 được ưu tiên. Thành viên phụ trách bài kiểm tra có thể lưu cùng định dạng qua hàm recordDiagnosticResult.</small></details>'+submit('Tạo lộ trình')+'</form>');
  if(result&&course){
    const list=result.planned.map((item,i)=>{const n=getNode(item.id);return n?'<li><strong>'+esc(i+1)+'. '+nodeLink(n)+'</strong><p class="muted">'+esc(item.minutes)+' phút · '+esc(item.reason)+'</p></li>':''}).join('');
    out+=box('Lộ trình '+course.name,'<p>'+esc(result.used)+' / '+esc(p.minutes)+' phút · '+esc(result.planned.length)+' chủ đề · '+esc(p.diagnosticCount||0)+' Node yếu từ chẩn đoán</p>'+
      (list?'<ol class="tb-list">'+list+'</ol>':empty('Không có chủ đề phù hợp với thời gian; thử tăng ngân sách hoặc kiểm tra tiến độ.'))+
      '<p class="muted">Chưa xếp: '+esc(result.deferred.length)+' · Không thể xếp do dữ liệu tiên quyết: '+esc(result.blocked.length)+'</p><p class="muted">Đây là đề xuất; quy tắc mở khóa Node vẫn được giữ nguyên. Tạo lại khi tiến độ thay đổi.</p>');
  }
  return out;
}

function relatedPage(id){
  const selected=getNode(id);
  const all=selected?[selected]:nodes.filter(n=>relatedNodes(n.id,nodes).length);
  const content=all.map(n=>{const list=relatedNodes(n.id,nodes);return box(nodeLabel(n),list.length?list.map(r=>'<p><strong>'+esc(courseLabel(r.node.courseId))+' · '+nodeLink(r.node)+'</strong><br>'+esc(r.reason)+'</p>').join(''):empty('Chưa có liên kết liên môn cho chủ đề này.'))}).join('');
  return '<p class="muted">Liên kết nội dung giữa các môn; không thay đổi điều kiện mở khóa. Dữ liệu minh họa hiện có cho các môn đã nhập.</p>'+ (selected?btn('team-b/related','Xem tất cả liên kết'):'')+(content||empty('Chưa có liên kết phù hợp.'));
}

function examplesPage(id){
  const chosen=getNode(id), list=workedExamples.filter(e=>getNode(e.nodeId)&&(!chosen||e.nodeId===id));
  return '<p class="muted">Ví dụ minh họa do nhóm biên soạn. Mỗi bước có thể mở hoặc ẩn độc lập.</p>'+ (chosen?btn('team-b/examples','Xem tất cả ví dụ'):'')+
    (list.length?list.map(e=>box(e.title,'<p>'+esc(nodeLabel(getNode(e.nodeId)))+'</p><p><strong>Đề bài:</strong> '+esc(e.problem)+'</p>'+
      e.steps.map(([title,body],i)=>'<details class="tb-step"><summary>Bước '+(i+1)+' · '+esc(title)+'</summary><p>'+esc(body)+'</p></details>').join('')+
      '<p>'+nodeLink(getNode(e.nodeId))+'</p>')).join(''):empty('Chưa có ví dụ cho chủ đề này.'));
}

function mistakesPage(w,id,entryId){
  const r=remote(),entries=mergeMistakes(w.mistakes,r.mistakes);
  const entry=id==='edit'?entries.find(x=>x.id===entryId):null;
  const pre=entry?.nodeId||(getNode(id)?id:'');
  return box(entry?'Sửa lỗi sai':'Ghi lại lỗi sai','<p class="muted">'+esc(r.status==='ready'?'Đã kết nối lưu trữ riêng theo tài khoản.':r.status==='loading'?'Đang kiểm tra backend...':'Backend Team B chưa sẵn sàng. Lỗi mới lưu riêng trên trình duyệt; không mất khi tải lại.')+'</p>'+reload+(r.status==='ready'&&w.mistakes.length?'<button class="btn btn-soft" type="button" data-action="tb-sync-mistakes">Đồng bộ lỗi trên máy</button>':'')+'<form data-form="tb-mistake">'+
    '<input type="hidden" name="id" value="'+esc(entry?.id||'')+'">'+
    field('Chủ đề liên quan',select('node',nodeOpts(pre),'required'))+
    field('Lỗi đã mắc',area('error',entry?.error,'required maxlength="500"'))+
    field('Nguyên nhân',area('cause',entry?.cause,'required maxlength="500"'))+
    field('Cách khắc phục',area('fix',entry?.fix,'required maxlength="500"'))+
    submit('Lưu lỗi sai')+(entry?btn('team-b/mistakes','Hủy chỉnh sửa'):'')+'</form>')+
    box('Lỗi sai của tôi',entries.length?entries.map(e=>'<article class="tb-entry"><strong>'+esc(e.error)+'</strong><p class="muted">'+esc(nodeLabel(getNode(e.nodeId)))+' · '+(e.cloud?'Máy chủ':'Thiết bị')+'</p><p>Nguyên nhân: '+esc(e.cause)+'</p><p>Cách sửa: '+esc(e.fix)+'</p>'+
      '<div class="row">'+(getNode(e.nodeId)?btn('node/'+e.nodeId,'Ôn lại Node'):'')+btn('team-b/mistakes/edit/'+e.id,'Sửa')+
      '<button type="button" class="btn btn-ghost" data-action="tb-mistake-delete" data-id="'+esc(e.id)+'">Xóa</button></div></article>').join(''):empty('Chưa ghi lại lỗi sai nào.'));
}

function buddiesPage(){
  const r=remote(),b=r.profile;
  if(r.status!=='ready')return box('Tìm bạn học',
    '<p class="muted">'+esc(r.status==='loading'||r.status==='idle'?'Đang kiểm tra kết nối...':'Chưa thể kết nối dữ liệu thật. Cần quản trị viên kích hoạt SQL Team B. Không có yêu cầu nào được gửi.')+'</p>'+reload);
  const matches=b?matchingPeers(r.peers,b.courseId,b.nodeId,b.goal):[];
  const sent=p=>r.requests.some(q=>q.senderId===state.user?.id&&q.recipientId===p.id||q.recipientId===state.user?.id&&q.senderId===p.id);
  const requests=r.requests.length?r.requests.map(q=>'<article class="tb-entry"><strong>'+esc(q.otherName)+'</strong><p>'+ (q.incoming?'Đã gửi đến bạn':'Bạn đã gửi')+' · '+esc({pending:'Chờ phản hồi',accepted:'Đã chấp nhận',declined:'Đã từ chối'}[q.status]||q.status)+'</p>'+
    (q.status==='pending'?(q.incoming?'<div class="row"><button type="button" class="btn btn-primary" data-action="tb-respond" data-status="accepted" data-id="'+esc(q.id)+'">Chấp nhận</button><button type="button" class="btn btn-soft" data-action="tb-respond" data-status="declined" data-id="'+esc(q.id)+'">Từ chối</button></div>':'<button type="button" class="btn btn-ghost" data-action="tb-cancel" data-id="'+esc(q.id)+'">Hủy yêu cầu</button>'):'')+'</article>').join(''):empty('Chưa có yêu cầu kết nối.');
  return box('Đăng nhu cầu tìm bạn học','<p class="muted">Khi đăng, biệt danh, môn, chủ đề và mục tiêu sẽ hiển thị cho người dùng đã đăng nhập. Không nhập email, số điện thoại hoặc dữ liệu riêng tư.</p><form data-form="tb-buddy">'+
    field('Biệt danh công khai',input('nickname',b?.name||'','required maxlength="60"'))+
    field('Môn học',select('course',courseOptions(b?.courseId),'required data-topics="tb-buddy-node"'))+
    field('Chủ đề (không bắt buộc)',select('node',topicOptions(b?.courseId,b?.nodeId),'id="tb-buddy-node" '+(!b?.courseId?'disabled':'')))+
    field('Mục tiêu',input('goal',b?.goal,'required maxlength="200" placeholder="Ví dụ: ôn thi"'))+submit(b?'Cập nhật nhu cầu':'Đăng nhu cầu')+'</form>'+
    (b?'<button type="button" class="btn btn-ghost" data-action="tb-unpublish">Gỡ hồ sơ</button>':'')+reload)+
    (b?box('Bạn học phù hợp',matches.length?matches.map(p=>'<article class="tb-entry"><strong>'+esc(p.name)+'</strong><p>'+esc(p.nodeId?nodeLabel(getNode(p.nodeId)):courseLabel(p.courseId))+'</p><p>'+esc(p.goal)+'</p>'+
      '<button type="button" class="btn btn-soft" data-action="tb-request" data-id="'+esc(p.id)+'" '+(sent(p)?'disabled':'')+'>'+ (sent(p)?'Đã có yêu cầu':'Gửi yêu cầu kết nối')+'</button></article>').join(''):empty('Chưa có bạn học khớp. Thử bỏ lọc chủ đề.')):'')+
    box('Yêu cầu kết nối',requests);
}

export function teamBPage(){
  const [,tab='roadmap',id,entryId]=state.segments,w=work();
  const bodies={
    search:()=>crossSearchPage(),
    compare:()=>comparePage(id),
    materials:()=>materialsPage(id),
    glossary:()=>glossaryPage(id),
    formulas:()=>formulasPage(id),
    analytics:()=>analyticsPage(),
    roadmap:()=>roadmapPage(w),
    plan:()=>studyPlanPage(w.schedule,id==='today',id==='node'?entryId:undefined,state.todayLearning),
    simulations:()=>simulationPage(id),
    concepts:()=>conceptComparisonsPage(id),
    focus:()=>focusPage(),
    related:()=>relatedPage(id),
    examples:()=>examplesPage(id),
    mistakes:()=>mistakesPage(w,id,entryId),
    buddies:()=>buddiesPage(w)
  };
  return '<section class="stack tb-workspace"><header><span class="tag">Team B · thử nghiệm</span><h1>Không gian học tập</h1></header><nav class="tabs" aria-label="Công cụ học tập">'+routes.map(([key,label])=>link('team-b/'+key,'tab',esc(label),key===tab?'aria-current="page"':'')).join('')+'</nav>'+
    (bodies[tab]||bodies.roadmap)()+'</section>';
}

export function teamBPlanLink(id){
  const schedule=work().schedule;
  return schedule&&(schedule.tasks.some(task=>task.nodeId===id)||schedule.unplanned.includes(id))
    ? btn('team-b/plan/node/'+id,'Xem lịch học') : '';
}

export function teamBNodeTools(id){
  const simulation=simulations.find(item=>item.nodeId===id);
  const hasComparison=conceptComparisons.some(item=>item.nodeIds.includes(id));
  return '<div class="tb-node-tools"><strong>Công cụ học tập</strong><div class="row">'+
    btn('team-b/compare/'+id,'So sánh tài liệu')+btn('team-b/materials/'+id,'Lọc tài liệu')+btn('team-b/related/'+id,'Kiến thức liên môn')+btn('team-b/examples/'+id,'Ví dụ có hướng dẫn')+btn('team-b/mistakes/'+id,'Ghi lỗi sai')+
    (simulation?btn('team-b/simulations/'+simulation.id,'Mô phỏng tương tác'):'')+
    (hasComparison?btn('team-b/concepts/'+id,'So sánh khái niệm'):'')+
    teamBPlanLink(id)+'</div></div>';
}
