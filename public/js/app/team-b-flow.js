/** Luồng riêng của Team B, không ghi vào Supabase production. */
import {courses,nodes,getNode,getCourse} from '../core/catalog.js';
import {local,state} from '../core/store.js';
import {planLearning,readWorkspace,saveWorkspace,upsertMistake} from '../core/team-b.js';
import {notify,render} from './render.js';
const uid=()=>state.user?.id;
const get=()=>readWorkspace(uid());
const save=w=>saveWorkspace(uid(),w);
const value=(data,name)=>String(data.get(name)||'').trim();
const ok=(v,msg)=>{if(!v)throw new Error(msg)};
const redraw=msg=>{render();notify(msg)};
export const teamBSubmits={
  'tb-plan':data=>{
    const courseId=value(data,'course'), goal=value(data,'goal'), minutes=Number(data.get('minutes'));
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(['foundation','exam','practice'].includes(goal),'Mục tiêu không hợp lệ.');ok(Number.isFinite(minutes)&&minutes>=5&&minutes<=1440,'Thời gian từ 5 đến 1440 phút.');
    const weak=data.getAll('weak').map(String).filter(id=>getNode(id)?.courseId===courseId);
    // Keep all known nodes for dependency checks; restrict suggested nodes to course + prerequisite closure.
    const pool=new Map(), add=id=>{if(pool.has(id))return;const n=getNode(id);if(!n)return;pool.set(id,n);(n.deps||[]).forEach(add)};
    nodes.filter(n=>n.courseId===courseId).forEach(n=>add(n.id));
    const w=get();w.plan={courseId,goal,minutes,weak,result:planLearning([...pool.values()],local.progress,weak,goal,minutes)};
    save(w);redraw('Đã tạo lộ trình.');
  },
  'tb-mistake':data=>{
    const w=get(),old=value(data,'id'),nodeId=value(data,'node'),error=value(data,'error'),cause=value(data,'cause'),fix=value(data,'fix');
    ok(getNode(nodeId),'Hãy chọn chủ đề hợp lệ.');ok([error,cause,fix].every(s=>s&&s.length<=500),'Hãy nhập đầy đủ thông tin, tối đa 500 ký tự mỗi mục.');
    ok(!old||w.mistakes.some(x=>x.id===old),'Không tìm thấy lỗi sai cần sửa.');
    w.mistakes=upsertMistake(w.mistakes,{id:old||crypto.randomUUID(),nodeId,error,cause,fix,updatedAt:new Date().toISOString()});
    save(w);if(state.segments[2]==='edit')location.hash='#/team-b/mistakes';else redraw('Đã lưu lỗi sai.');
  },
  'tb-buddy':data=>{
    const courseId=value(data,'course'),nodeId=value(data,'node'),goal=value(data,'goal');
    ok(getCourse(courseId),'Hãy chọn môn học.');ok(!nodeId||getNode(nodeId)?.courseId===courseId,'Chủ đề không thuộc môn học.');ok(goal&&goal.length<=200,'Nhập mục tiêu tối đa 200 ký tự.');
    const w=get();w.buddy={courseId,nodeId,goal};save(w);redraw('Đã lưu nhu cầu thử trên thiết bị.');
  }
};
export const teamBActions={
  'tb-mistake-delete':el=>{try{if(!window.confirm('Xóa lỗi sai này?'))return;const w=get();w.mistakes=w.mistakes.filter(e=>e.id!==el.dataset.id);save(w);redraw('Đã xóa lỗi sai.')}catch(e){notify(e.message,true)}},
  'tb-request':el=>{try{const w=get();if(!w.requests.includes(el.dataset.id))w.requests.push(el.dataset.id);save(w);redraw('Đã lưu yêu cầu thử. Chưa gửi đến người thật.')}catch(e){notify(e.message,true)}}
};
