/** Team B: tính năng học cá nhân, dữ liệu minh họa; không sửa schema production. */
export function planLearning(list,progress,weak,goal,budget) {
  const map=new Map(list.map(n=>[n.id,n])), chosen=new Set(), ordered=[], visiting=new Set(), blocked=new Set();
  const weakSet=new Set(weak||[]);
  const priority=n=>(weakSet.has(n.id)?100:0)+(progress[n.id]==='stuck'?40:0)+(goal==='practice'?Number(n.stage||0)*5:goal==='exam'?Number(n.stage||0)*3:Math.max(0,4-Number(n.stage||0))*5);
  const mastered=(id,path=new Set())=>{
    if(path.has(id)||!map.has(id)||progress[id]!=='clear')return false;
    const next=new Set(path);next.add(id);
    return (map.get(id).deps||[]).every(dep=>mastered(dep,next));
  };
  function visit(id) {
    if(chosen.has(id)||mastered(id))return true;
    if(!map.has(id)||visiting.has(id)||blocked.has(id))return false;
    visiting.add(id);
    const n=map.get(id), ok=(n.deps||[]).every(visit);
    visiting.delete(id);
    if(!ok){blocked.add(id);return false}
    chosen.add(id);ordered.push(n);return true;
  }
  [...list].sort((a,b)=>priority(b)-priority(a)||String(a.id).localeCompare(String(b.id))).forEach(n=>visit(n.id));
  const minutes=n=>{const v=parseInt(n.duration,10);return Number.isFinite(v)&&v>0?v:15};
  let used=0;const planned=[],deferred=[];
  for(const n of ordered){
    const cost=minutes(n);
    if((n.deps||[]).every(d=>mastered(d)||planned.some(p=>p.id===d))&&used+cost<=budget){
      planned.push({id:n.id,minutes:cost,reason:weakSet.has(n.id)?'Kiến thức tự khai báo còn yếu':progress[n.id]==='stuck'?'Đang cần gỡ rối':'Theo thứ tự tiên quyết'});used+=cost;
    } else deferred.push(n.id);
  }
  return {planned,deferred,blocked:[...blocked],used};
}
export function matchingPeers(items,courseId,nodeId,goal){
  const q=String(goal||'').trim().toLocaleLowerCase('vi');
  return items.filter(p=>p.courseId===courseId&&(!nodeId||!p.nodeId||p.nodeId===nodeId))
    .map(p=>({...p,score:(p.nodeId&&p.nodeId===nodeId?2:0)+(q&&p.goal.toLocaleLowerCase('vi').includes(q)?1:0)}))
    .sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
}

export const crossLinks = [
  ['net-http','web-http','HTTP là giao thức mà cả server mạng và ứng dụng web sử dụng.'],
  ['net-foundation','iot-network','Thiết bị IoT dùng địa chỉ và giao thức mạng để trao đổi dữ liệu.'],
  ['web-async','iot-dashboard','Dashboard nhận dữ liệu từ dịch vụ theo luồng bất đồng bộ.'],
  ['iot-hardware','ml-data','Chất lượng và tiền xử lý dữ liệu cảm biến ảnh hưởng đến mô hình học máy.'],
  ['web-backend','iot-dashboard','Dữ liệu đo cần được lưu và cung cấp qua API.']
];

export function relatedNodes(id, catalog, links = crossLinks) {
  const byId = new Map(catalog.map(n => [n.id, n]));
  const source = byId.get(id);
  if (!source) return [];
  return links.flatMap(([a,b,reason]) => {
    const target = byId.get(a === id ? b : b === id ? a : '');
    return target && target.courseId !== source.courseId ? [{node:target,reason}] : [];
  });
}

export const workedExamples = [
  {id:'net-ex',nodeId:'net-foundation',title:'Xác định điểm cuối của dịch vụ',problem:'Máy chủ có địa chỉ 192.0.2.5 và dịch vụ TCP lắng nghe cổng 8080. Client cần thông tin nào để kết nối?',steps:[
    ['Xác định máy đích','Địa chỉ IP xác định giao diện mạng đích.'],
    ['Xác định dịch vụ','Cổng 8080 xác định điểm cuối TCP trên máy chủ.'],
    ['Xác định giao thức','Client dùng TCP, kết nối đến 192.0.2.5:8080. Đây là địa chỉ minh họa.']]},
  {id:'web-ex',nodeId:'web-html',title:'Thiết kế nút gửi biểu mẫu',problem:'Một form đăng ký có phần tử để gửi dữ liệu. Chọn thẻ HTML phù hợp và giải thích.',steps:[
    ['Xác định hành vi','Gửi biểu mẫu là hành động, không phải điều hướng đến một địa chỉ khác.'],
    ['Chọn phần tử','Dùng thẻ button với type="submit" bên trong form.'],
    ['Kiểm tra','Có nhãn dễ hiểu và có thể thao tác bằng bàn phím.']]},
  {id:'ml-ex',nodeId:'ml-basics',title:'Phân loại bài toán dự đoán',problem:'Dựa trên diện tích và vị trí, dự đoán giá thuê một căn hộ.',steps:[
    ['Xác định đầu ra','Đầu ra là giá thuê, một đại lượng số.'],
    ['Chọn dạng bài toán','Đây là hồi quy có giám sát nếu có dữ liệu giá thuê thật để huấn luyện.'],
    ['Kiểm chứng','Tách dữ liệu kiểm tra; có thể dùng MAE để đánh giá sai số dự đoán.']]},
  {id:'iot-ex',nodeId:'iot-intro',title:'Thiết kế hệ thống theo dõi nhiệt độ',problem:'Muốn hiển thị nhiệt độ phòng trên một trang web, cần những thành phần nào?',steps:[
    ['Đo lường','Cảm biến đo nhiệt độ, thiết bị đọc giá trị và gắn thời điểm đo.'],
    ['Truyền và lưu','Thiết bị gửi dữ liệu tới dịch vụ lưu trữ qua kết nối mạng.'],
    ['Hiển thị','Dashboard hiện giá trị, đơn vị và thời điểm cập nhật; báo nếu dữ liệu đã cũ.']]}
];

/** Dùng không gian lưu riêng theo UID; chưa đồng bộ liên thiết bị. */
function key(uid) {
  if (!uid) throw new Error('Bạn cần đăng nhập.');
  return 'hustree-team-b-v1:' + uid;
}
export function readWorkspace(uid, storage=globalThis.localStorage) {
  if (!uid) return {mistakes:[], requests:[], buddy:null, plan:null};
  try {
    const v=JSON.parse(storage.getItem(key(uid))||'null')||{};
    return {mistakes:Array.isArray(v.mistakes)?v.mistakes:[],requests:Array.isArray(v.requests)?v.requests:[],buddy:v.buddy||null,plan:v.plan||null};
  } catch { return {mistakes:[],requests:[],buddy:null,plan:null}; }
}
export function saveWorkspace(uid, workspace, storage=globalThis.localStorage) {
  storage.setItem(key(uid),JSON.stringify(workspace));
}
export function upsertMistake(list, entry) {
  const next=list.filter(x=>x.id!==entry.id);
  return [entry,...next];
}
