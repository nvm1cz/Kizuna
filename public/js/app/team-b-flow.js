/** Luồng Team B, bao gồm đồng bộ trạng thái nhiệm vụ hôm nay qua RPC. */
import {nodes,getNode,getCourse} from '../core/catalog.js';
import {local,state} from '../core/store.js';
import {planLearning,readWorkspace,saveWorkspace,upsertMistake,diagnosticWeakNodes,readDiagnostic,recordDiagnosticResult,mergeMistakes} from '../core/team-b.js';
import {resetTeamBRemote} from '../core/team-b-remote.js';
import {editStudyTask,hoChiMinhTodayKey,makeStudySchedule} from '../core/study-plan.js';
import {runtime} from './runtime.js';
import {notify,render} from './render.js';
const uid=()=>state.user?.id;
const get=()=>readWorkspace(uid());
const save=w=>saveWorkspace(uid(),w);
const stillOwner=owner=>ok(uid()===owner,'Phiên đăng nhập đã thay đổi. Hãy thử lại.');
const value=(data,name)=>String(data.get(name)||'').trim();
const ok=(v,msg)=>{if(!v)throw new Error(msg)};
const redraw=msg=>{render();notify(msg)};
const remote=()=>resetTeamBRemote(uid());
let todayRequest=0;
const isTodayPlan=()=>state.phase==='in'&&state.route==='team-b'&&state.segments[1]==='plan'&&state.segments[2]==='today';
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
export async function loadTodayLearning(){
  const owner=uid();if(!owner)return;
  const token=++todayRequest,date=hoChiMinhTodayKey(),schedule=readWorkspace(owner).schedule;
  const tasks=(schedule?.tasks||[]).filter(task=>task.date===date);
  Object.assign(state.todayLearning,{
    owner,date,status:tasks.length?'loading':'ready',
    completion:Object.fromEntries(tasks.map(task=>[task.nodeId,task.done===true])),
    savingNodes:[],error:''
  });
  render();
  if(!tasks.length)return;
  try{
    const statuses=await runtime.backend.todayStudyStatuses(schedule.courseId,date,tasks.map(task=>task.nodeId));
    if(uid()!==owner||token!==todayRequest||!isTodayPlan())return;
    if(!Array.isArray(statuses))throw Error('Máy chủ trả về trạng thái nhiệm vụ không hợp lệ.');
    const taskIds=new Set(tasks.map(task=>task.nodeId)),completion={...state.todayLearning.completion};
    for(const entry of statuses){
      if(!entry||!taskIds.has(entry.nodeId)||typeof entry.done!=='boolean')throw Error('Máy chủ trả về trạng thái nhiệm vụ không hợp lệ.');
      completion[entry.nodeId]=entry.done;
    }
    Object.assign(state.todayLearning,{status:'ready',completion,error:''});
    const workspace=readWorkspace(owner);
    let changed=false;
    for(const task of workspace.schedule?.tasks||[]){
      if(task.date===date&&Object.hasOwn(completion,task.nodeId)&&task.done!==completion[task.nodeId]){
        task.done=completion[task.nodeId];changed=true;
      }
    }
    if(changed){
      try{saveWorkspace(owner,workspace);}
      catch{notify('Đã tải trạng thái từ máy chủ nhưng không cập nhật được bản kế hoạch trên thiết bị.',true);}
    }
  }catch(error){
    if(uid()!==owner||token!==todayRequest||!isTodayPlan())return;
    Object.assign(state.todayLearning,{status:'error',error:error.message||'Không tải được trạng thái nhiệm vụ.'});
  }
  if(isTodayPlan())render();
}
const requireRemote=()=>ok(remote().status==='ready','Backend Team B chưa sẵn sàng. Hãy thử tải lại.');
const finish=async (msg,owner=uid())=>{stillOwner(owner);await refreshTeamB();if(uid()===owner)notify(msg)};
const guarded=fn=>async el=>{if(state.busy)return;state.busy=true;try{await fn(el)}catch(e){notify(e.message,true)}finally{state.busy=false}};
function courseNodePool(courseId){
  const pool=new Map();
  const add=id=>{if(pool.has(id))return;const n=getNode(id);if(!n)return;pool.set(id,n);(n.deps||[]).forEach(add)};
  nodes.filter(n=>n.courseId===courseId).forEach(n=>add(n.id));
  return [...pool.values()];
}
export const teamBSubmits={
  'tb-material-filters':data=>{
    state.materialFilters=Object.fromEntries(['course','level','language','maxMinutes','purpose'].map(name=>[name,value(data,name)]));
    render();
    requestAnimationFrame(()=>document.getElementById('tb-material-results')?.focus());
  },
  'tb-plan':data=>{
    const courseId=value(data,'course'), goal=value(data,'goal'), minutes=Number(data.get('minutes'));
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(['foundation','exam','practice'].includes(goal),'Mục tiêu không hợp lệ.');ok(Number.isFinite(minutes)&&minutes>=5&&minutes<=1440,'Thời gian từ 5 đến 1440 phút.');
    const imported=value(data,'diagnostic');
    if(imported){let result;try{result=JSON.parse(imported)}catch{throw Error('JSON chẩn đoán không hợp lệ.')}ok(result.courseId===courseId,'Kết quả chẩn đoán không thuộc môn đã chọn.');recordDiagnosticResult(uid(),result,nodes);}
    const assessed=diagnosticWeakNodes(readDiagnostic(uid(),courseId),courseId,nodes);
    const weak=[...new Set([...data.getAll('weak').map(String).filter(id=>getNode(id)?.courseId===courseId),...assessed])];
    const w=get();w.plan={courseId,goal,minutes,weak,diagnosticCount:assessed.length,result:planLearning(courseNodePool(courseId),local.progress,weak,goal,minutes)};
    save(w);redraw('Đã tạo lộ trình.');
  },
  'tb-schedule':data=>{
    const courseId=value(data,'course');
    ok(getCourse(courseId),'Hãy chọn môn học.');
    const w=get();
    const weak=diagnosticWeakNodes(readDiagnostic(uid(),courseId),courseId,nodes);
    w.schedule=makeStudySchedule({
      courseId, examDate:value(data,'examDate'), deadline:value(data,'deadline'), dailyMinutes:Number(data.get('dailyMinutes'))
    },courseNodePool(courseId),local.progress,weak);
    save(w);redraw('Đã tạo kế hoạch học tập.');
  },
  'tb-schedule-edit':data=>{
    const w=get();
    w.schedule=editStudyTask(w.schedule,{nodeId:value(data,'node'),date:value(data,'date'),minutes:Number(data.get('minutes'))},nodes);
    save(w);redraw('Đã lưu thay đổi nhiệm vụ.');
  },
  'tb-mistake':async data=>{
    const owner=uid(),w=get(),old=value(data,'id'),nodeId=value(data,'node'),error=value(data,'error'),cause=value(data,'cause'),fix=value(data,'fix');
    ok(getNode(nodeId),'Hãy chọn chủ đề hợp lệ.');ok([error,cause,fix].every(s=>s&&s.length<=500),'Hãy nhập đầy đủ thông tin, tối đa 500 ký tự mỗi mục.');
    const r=remote(),existing=mergeMistakes(w.mistakes,r.mistakes).find(x=>x.id===old);
    ok(!old||existing,'Không tìm thấy lỗi sai cần sửa.');
    const entry={id:old||crypto.randomUUID(),nodeId,error,cause,fix,updatedAt:new Date().toISOString()};
    const online=r.status==='ready';
    if(online){
      await runtime.backend.tbSaveMistake(owner,entry);
      stillOwner(owner);w.mistakes=w.mistakes.filter(x=>x.id!==entry.id);saveWorkspace(owner,w);
      await refreshTeamB();stillOwner(owner);
    }else{
      ok(!existing?.cloud,'Lỗi sai đã lưu trên máy chủ; cần kết nối để chỉnh sửa.');
      w.mistakes=upsertMistake(w.mistakes,entry);save(w);
    }
    if(state.segments[2]==='edit')location.hash='#/team-b/mistakes';else redraw(online?'Đã lưu lỗi sai trên máy chủ.':'Đã lưu lỗi sai trên thiết bị.');
  },
  'tb-buddy':async data=>{
    const courseId=value(data,'course'),nodeId=value(data,'node'),goal=value(data,'goal'),name=value(data,'nickname');
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(!nodeId||getNode(nodeId)?.courseId===courseId,'Chủ đề không thuộc môn học.');ok(goal&&goal.length<=200,'Nhập mục tiêu tối đa 200 ký tự.');ok(name&&name.length<=60,'Nhập biệt danh tối đa 60 ký tự.');
    requireRemote();
    const owner=uid();await runtime.backend.tbPublishBuddy(owner,{courseId,nodeId,goal,name});
    await finish('Đã đăng nhu cầu tìm bạn học.',owner);
  }
};
export const teamBActions={
  'today-refresh':guarded(()=>loadTodayLearning()),
  'today-task-toggle':guarded(async el=>{
    const owner=uid(),model=state.todayLearning,nodeId=String(el.dataset.id||''),courseId=String(el.dataset.course||''),date=String(el.dataset.date||'');
    ok(owner&&model.owner===owner&&model.date===date&&model.status==='ready','Trạng thái nhiệm vụ chưa sẵn sàng. Hãy thử tải lại.');
    const workspace=get(),task=workspace.schedule?.tasks.find(item=>item.nodeId===nodeId&&item.date===date);
    ok(task&&workspace.schedule.courseId===courseId,'Không tìm thấy nhiệm vụ hôm nay.');
    ok(!model.savingNodes.includes(nodeId),'Đang lưu trạng thái nhiệm vụ này.');
    const done=model.completion[nodeId]!==true;
    model.savingNodes=[...model.savingNodes,nodeId];render();
    try{
      await runtime.backend.setTodayStudyDone(courseId,date,nodeId,done);
      stillOwner(owner);
      model.completion={...model.completion,[nodeId]:done};
      let cacheFailed=false;
      try{
        const latest=readWorkspace(owner),current=latest.schedule?.tasks.find(item=>item.nodeId===nodeId&&item.date===date);
        if(latest.schedule?.courseId===courseId&&current&&current.done!==done){current.done=done;saveWorkspace(owner,latest);}
      }catch{cacheFailed=true;}
      if(isTodayPlan())render();
      notify(cacheFailed?'Đã lưu trạng thái trên máy chủ nhưng không cập nhật được bản kế hoạch trên thiết bị.':done?'Đã đánh dấu hoàn thành.':'Đã đánh dấu chưa hoàn thành.',cacheFailed);
    }finally{
      model.savingNodes=model.savingNodes.filter(id=>id!==nodeId);
      if(isTodayPlan())render();
    }
  }),
  'tb-material-reset':()=>{
    state.materialFilters={};
    render();
    requestAnimationFrame(()=>document.getElementById('tb-material-results')?.focus());
  },
  'tb-schedule-toggle':guarded(el=>{
    const w=get(), task=w.schedule?.tasks.find(item=>item.nodeId===el.dataset.id);
    ok(task,'Không tìm thấy nhiệm vụ.');
    const hasFocus=document.activeElement===el;
    task.done=!task.done;
    save(w);redraw(task.done?'Đã đánh dấu hoàn thành.':'Đã đánh dấu chưa hoàn thành.');
    if(hasFocus)requestAnimationFrame(()=>{
      const replacement=[...document.querySelectorAll('[data-action="tb-schedule-toggle"]')].find(button=>button.dataset.id===task.nodeId);
      replacement?.focus({preventScroll:true});
    });
  }),
  'tb-refresh':guarded(()=>refreshTeamB()),
  'tb-mistake-delete':guarded(async el=>{
    if(!window.confirm('Xóa lỗi sai này?'))return;
    const owner=uid(),r=remote(),w=get(),id=el.dataset.id;
    if(r.mistakes.some(e=>e.id===id)){requireRemote();await runtime.backend.tbDeleteMistake(owner,id);}
    stillOwner(owner);w.mistakes=w.mistakes.filter(e=>e.id!==id);saveWorkspace(owner,w);
    if(r.status==='ready')await refreshTeamB();stillOwner(owner);redraw('Đã xóa lỗi sai.');
  }),
  'tb-sync-mistakes':guarded(async ()=>{
    requireRemote();const owner=uid(),w=get(),known=new Set(remote().mistakes.map(e=>e.id));
    for(const e of [...w.mistakes]){
      stillOwner(owner);if(!known.has(e.id))await runtime.backend.tbSaveMistake(owner,e);
      stillOwner(owner);w.mistakes=w.mistakes.filter(x=>x.id!==e.id);saveWorkspace(owner,w);
    }
    await finish('Đã đồng bộ ghi chú lỗi sai.',owner);
  }),
  'tb-request':guarded(async el=>{requireRemote();ok(remote().peers.some(p=>p.id===el.dataset.id),'Hồ sơ không còn khả dụng.');const owner=uid();await runtime.backend.tbSendRequest(owner,el.dataset.id);await finish('Đã gửi yêu cầu kết nối.',owner);}),
  'tb-respond':guarded(async el=>{requireRemote();ok(['accepted','declined'].includes(el.dataset.status),'Trạng thái không hợp lệ.');const owner=uid();await runtime.backend.tbRespondRequest(owner,el.dataset.id,el.dataset.status);await finish('Đã cập nhật yêu cầu.',owner);}),
  'tb-cancel':guarded(async el=>{requireRemote();const owner=uid();await runtime.backend.tbCancelRequest(owner,el.dataset.id);await finish('Đã hủy yêu cầu.',owner);}),
  'tb-unpublish':guarded(async ()=>{requireRemote();if(!window.confirm('Gỡ hồ sơ tìm bạn học? Các yêu cầu liên quan cũng sẽ được xóa.'))return;const owner=uid();await runtime.backend.tbRemoveBuddy(owner);await finish('Đã gỡ hồ sơ tìm bạn học.',owner);})
};
