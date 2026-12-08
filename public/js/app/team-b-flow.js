/** Luồng riêng của Team B, không ghi vào Supabase production. */
import {courses,nodes,getNode,getCourse} from '../core/catalog.js';
import {local,state} from '../core/store.js';
import {planLearning,readWorkspace,saveWorkspace,upsertMistake,diagnosticWeakNodes,readDiagnostic,recordDiagnosticResult,mergeMistakes} from '../core/team-b.js';
import {resetTeamBRemote} from '../core/team-b-remote.js';
import {runtime} from './runtime.js';
import {notify,render} from './render.js';
const uid=()=>state.user?.id;
const get=()=>readWorkspace(uid());
const save=w=>saveWorkspace(uid(),w);
const value=(data,name)=>String(data.get(name)||'').trim();
const ok=(v,msg)=>{if(!v)throw new Error(msg)};
const redraw=msg=>{render();notify(msg)};
const remote=()=>resetTeamBRemote(uid());
export async function refreshTeamB(){
  const owner=uid();if(!owner)return;const r=remote(),token=++r.token;
  r.status='loading';r.error='';
  if(state.route==='team-b')render();
  try{
    const [mistakes,buddy]=await Promise.all([runtime.backend.tbMistakes(owner),runtime.backend.tbBuddySnapshot(owner)]);
    if(uid()!==owner||r.token!==token)return;
    Object.assign(r,{status:'ready',mistakes,...buddy});
  }catch(e){if(uid()!==owner||r.token!==token)return;Object.assign(r,{status:'unavailable',error:e.message||'Chưa kết nối được backend Team B.'});}
  if(state.route==='team-b')render();
}
const requireRemote=()=>ok(remote().status==='ready','Backend Team B chưa sẵn sàng. Hãy thử tải lại.');
const finish=async msg=>{await refreshTeamB();notify(msg)};
const guarded=fn=>async el=>{if(state.busy)return;state.busy=true;try{await fn(el)}catch(e){notify(e.message,true)}finally{state.busy=false}};
export const teamBSubmits={
  'tb-plan':data=>{
    const courseId=value(data,'course'), goal=value(data,'goal'), minutes=Number(data.get('minutes'));
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(['foundation','exam','practice'].includes(goal),'Mục tiêu không hợp lệ.');ok(Number.isFinite(minutes)&&minutes>=5&&minutes<=1440,'Thời gian từ 5 đến 1440 phút.');
    const imported=value(data,'diagnostic');
    if(imported){let result;try{result=JSON.parse(imported)}catch{throw Error('JSON chẩn đoán không hợp lệ.')}ok(result.courseId===courseId,'Kết quả chẩn đoán không thuộc môn đã chọn.');recordDiagnosticResult(uid(),result,nodes);}
    const assessed=diagnosticWeakNodes(readDiagnostic(uid(),courseId),courseId,nodes);
    const weak=[...new Set([...data.getAll('weak').map(String).filter(id=>getNode(id)?.courseId===courseId),...assessed])];
    // Keep all known nodes for dependency checks; restrict suggested nodes to course + prerequisite closure.
    const pool=new Map(), add=id=>{if(pool.has(id))return;const n=getNode(id);if(!n)return;pool.set(id,n);(n.deps||[]).forEach(add)};
    nodes.filter(n=>n.courseId===courseId).forEach(n=>add(n.id));
    const w=get();w.plan={courseId,goal,minutes,weak,diagnosticCount:assessed.length,result:planLearning([...pool.values()],local.progress,weak,goal,minutes)};
    save(w);redraw('Đã tạo lộ trình.');
  },
  'tb-mistake':async data=>{
    const w=get(),old=value(data,'id'),nodeId=value(data,'node'),error=value(data,'error'),cause=value(data,'cause'),fix=value(data,'fix');
    ok(getNode(nodeId),'Hãy chọn chủ đề hợp lệ.');ok([error,cause,fix].every(s=>s&&s.length<=500),'Hãy nhập đầy đủ thông tin, tối đa 500 ký tự mỗi mục.');
    const r=remote(),existing=mergeMistakes(w.mistakes,r.mistakes).find(x=>x.id===old);
    ok(!old||existing,'Không tìm thấy lỗi sai cần sửa.');
    const entry={id:old||crypto.randomUUID(),nodeId,error,cause,fix,updatedAt:new Date().toISOString()};
    if(r.status==='ready'){
      await runtime.backend.tbSaveMistake(uid(),entry);
      w.mistakes=w.mistakes.filter(x=>x.id!==entry.id);save(w);
      await refreshTeamB();
    }else{
      ok(!existing?.cloud,'Lỗi sai đã lưu trên máy chủ; cần kết nối để chỉnh sửa.');
      w.mistakes=upsertMistake(w.mistakes,entry);save(w);
    }
    if(state.segments[2]==='edit')location.hash='#/team-b/mistakes';else redraw(r.status==='ready'?'Đã lưu lỗi sai trên máy chủ.':'Đã lưu lỗi sai trên thiết bị.');
  },
  'tb-buddy':async data=>{
    const courseId=value(data,'course'),nodeId=value(data,'node'),goal=value(data,'goal'),name=value(data,'nickname');
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(!nodeId||getNode(nodeId)?.courseId===courseId,'Chủ đề không thuộc môn học.');ok(goal&&goal.length<=200,'Nhập mục tiêu tối đa 200 ký tự.');ok(name&&name.length<=60,'Nhập biệt danh tối đa 60 ký tự.');
    requireRemote();
    await runtime.backend.tbPublishBuddy(uid(),{courseId,nodeId,goal,name});
    await finish('Đã đăng nhu cầu tìm bạn học.');
  }
};
export const teamBActions={
  'tb-refresh':guarded(()=>refreshTeamB()),
  'tb-mistake-delete':guarded(async el=>{
    if(!window.confirm('Xóa lỗi sai này?'))return;
    const r=remote(),w=get(),id=el.dataset.id;
    if(r.mistakes.some(e=>e.id===id)){requireRemote();await runtime.backend.tbDeleteMistake(uid(),id);}
    w.mistakes=w.mistakes.filter(e=>e.id!==id);save(w);
    if(r.status==='ready')await refreshTeamB();redraw('Đã xóa lỗi sai.');
  }),
  'tb-sync-mistakes':guarded(async ()=>{
    requireRemote();const w=get(),known=new Set(remote().mistakes.map(e=>e.id));
    for(const e of [...w.mistakes]){
      if(!known.has(e.id))await runtime.backend.tbSaveMistake(uid(),e);
      w.mistakes=w.mistakes.filter(x=>x.id!==e.id);save(w);
    }
    await finish('Đã đồng bộ ghi chú lỗi sai.');
  }),
  'tb-request':guarded(async el=>{requireRemote();ok(remote().peers.some(p=>p.id===el.dataset.id),'Hồ sơ không còn khả dụng.');await runtime.backend.tbSendRequest(uid(),el.dataset.id);await finish('Đã gửi yêu cầu kết nối.');}),
  'tb-respond':guarded(async el=>{requireRemote();ok(['accepted','declined'].includes(el.dataset.status),'Trạng thái không hợp lệ.');await runtime.backend.tbRespondRequest(uid(),el.dataset.id,el.dataset.status);await finish('Đã cập nhật yêu cầu.');}),
  'tb-cancel':guarded(async el=>{requireRemote();await runtime.backend.tbCancelRequest(uid(),el.dataset.id);await finish('Đã hủy yêu cầu.');}),
  'tb-unpublish':guarded(async ()=>{requireRemote();if(!window.confirm('Gỡ hồ sơ tìm bạn học? Các yêu cầu liên quan cũng sẽ được xóa.'))return;await runtime.backend.tbRemoveBuddy(uid());await finish('Đã gỡ hồ sơ tìm bạn học.');})
};
