/** Team B: tính năng học cá nhân, dữ liệu minh họa; không sửa schema production. */
export function planLearning(list,progress,weak,goal,budget) {
  const map=new Map(list.map(n=>[n.id,n])), chosen=new Set(), ordered=[], visiting=new Set(), blocked=new Set();
  const weakSet=new Set(weak||[]);
  const priority=n=>(weakSet.has(n.id)?100:0)+(progress[n.id]==='stuck'?40:0)+(goal==='practice'?Number(n.stage||0)*5:goal==='exam'?Number(n.stage||0)*3:Math.max(0,4-Number(n.stage||0))*5);
  const mastered=(id,path=new Set())=>{
    if(path.has(id)||!map.has(id)||progress[id]!=='clear'||weakSet.has(id))return false;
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
      planned.push({id:n.id,minutes:cost,reason:weakSet.has(n.id)?'Kiến thức được xác định còn yếu':progress[n.id]==='stuck'?'Đang cần gỡ rối':'Theo thứ tự tiên quyết'});used+=cost;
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
  ['web-backend','iot-dashboard','Dữ liệu đo cần được lưu và cung cấp qua API.'],
  ['net-tcp','web-http','HTTP/1.1 thường trao đổi thông điệp trên một kết nối TCP.'],
  ['net-dns','web-async','Lời gọi fetch tới tên miền thường cần phân giải DNS trước khi kết nối.'],
  ['net-framing','iot-mqtt','Giao thức tầng ứng dụng cần xác định cấu trúc và ranh giới thông điệp.'],
  ['net-udp','iot-network','UDP hữu ích cho một số luồng dữ liệu thiết bị không cần bảo đảm giao nhận ở tầng vận chuyển.'],
  ['web-js','iot-dashboard','DOM và sự kiện giúp cập nhật giao diện số đo.'],
  ['ml-evaluation','iot-project','Mô hình phát hiện nhiệt độ bất thường cần đánh giá lỗi bỏ sót và báo động nhầm.'],
  ['ml-data','web-backend','Quy trình xử lý dữ liệu cần kiểm tra định dạng và chất lượng khi nhập qua API.'],
  ['net-concurrency','web-backend','Dịch vụ xử lý nhiều yêu cầu đồng thời phải bảo vệ trạng thái dùng chung.']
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
  const empty = {mistakes:[], requests:[], buddy:null, plan:null, schedule:null};
  if (!uid) return empty;
  try {
    const v=JSON.parse(storage.getItem(key(uid))||'null')||{};
    const schedule = Array.isArray(v.schedule?.tasks) ? {...v.schedule, unplanned:Array.isArray(v.schedule.unplanned)?v.schedule.unplanned:[]} : null;
    return {mistakes:Array.isArray(v.mistakes)?v.mistakes:[],requests:Array.isArray(v.requests)?v.requests:[],buddy:v.buddy||null,plan:v.plan||null,schedule};
  } catch { return empty; }
}
export function saveWorkspace(uid, workspace, storage=globalThis.localStorage) {
  storage.setItem(key(uid),JSON.stringify(workspace));
}
export function upsertMistake(list, entry) {
  const next=list.filter(x=>x.id!==entry.id);
  return [entry,...next];
}

/** Contract for task 1: scores are fractions 0..1, one result per course. */
export function diagnosticWeakNodes(result, courseId, catalog) {
  if (!result || result.courseId !== courseId || !Array.isArray(result.nodes)) return [];
  const valid=new Set(catalog.filter(n=>n.courseId===courseId).map(n=>n.id));
  return [...new Set(result.nodes.filter(n=>n&&valid.has(n.nodeId)&&typeof n.score==='number'&&Number.isFinite(n.score)&&n.score>=0&&n.score<=1&&n.score<0.7).map(n=>n.nodeId))];
}
export function mergeMistakes(localEntries, cloudEntries) {
  const byId=new Map(localEntries.map(x=>[x.id,x]));
  for(const x of cloudEntries)byId.set(x.id,x);
  return [...byId.values()].sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
}
export function diagnosticKey(uid,courseId){return 'hustree-team-b-diagnostic-v1:'+uid+':'+courseId}
export function readDiagnostic(uid,courseId,storage=globalThis.localStorage){
  if(!uid||!courseId)return null;
  try{return JSON.parse(storage.getItem(diagnosticKey(uid,courseId))||'null')}catch{return null}
}
export function recordDiagnosticResult(uid,result,catalog,storage=globalThis.localStorage){
  if(!uid||!result||typeof result.courseId!=='string'||!Array.isArray(result.nodes))throw Error('Kết quả chẩn đoán chưa đúng định dạng.');
  const allowed=new Set(catalog.filter(n=>n.courseId===result.courseId).map(n=>n.id));
  if(!allowed.size||!result.nodes.length||result.nodes.length>allowed.size||new Set(result.nodes.map(n=>n?.nodeId)).size!==result.nodes.length||!result.nodes.every(n=>n&&allowed.has(n.nodeId)&&typeof n.score==='number'&&Number.isFinite(n.score)&&n.score>=0&&n.score<=1))throw Error('Node hoặc điểm chẩn đoán không hợp lệ.');
  storage.setItem(diagnosticKey(uid,result.courseId),JSON.stringify({courseId:result.courseId,nodes:result.nodes.map(n=>({nodeId:n.nodeId,score:n.score}))}));
}

workedExamples.push(...[
  {
    "id": "tb-extra-0",
    "nodeId": "net-tcp",
    "title": "Đọc đủ dữ liệu TCP",
    "problem": "Client cần đọc 100 byte, lần recv đầu trả 40 byte. Có thể kết luận đã nhận đủ thông điệp không?",
    "steps": [
      [
        "Đếm số byte",
        "Đã nhận 40/100 byte."
      ],
      [
        "Tiếp tục",
        "Gọi recv trong vòng lặp để nhận phần còn lại; kiểm tra lỗi hoặc kết nối đóng."
      ],
      [
        "Kết luận",
        "Chỉ xử lý khi đủ 100 byte theo giao thức."
      ]
    ]
  },
  {
    "id": "tb-extra-1",
    "nodeId": "web-http",
    "title": "Chọn phương thức và mã trạng thái",
    "problem": "Ứng dụng tạo một ghi chú mới qua API. Chọn phương thức HTTP và mã phản hồi phù hợp khi tạo thành công.",
    "steps": [
      [
        "Xác định thao tác",
        "Tạo tài nguyên mới."
      ],
      [
        "Chọn method",
        "POST tới collection ghi chú."
      ],
      [
        "Phản hồi",
        "201 Created là mã phù hợp khi tạo thành công."
      ]
    ]
  },
  {
    "id": "tb-extra-2",
    "nodeId": "ml-data",
    "title": "Tránh rò rỉ dữ liệu khi chuẩn hóa",
    "problem": "Có 1000 mẫu, chia 800 train và 200 test. Scaler được fit trên dữ liệu nào?",
    "steps": [
      [
        "Tách dữ liệu",
        "Chia trước khi ước lượng tham số."
      ],
      [
        "Fit",
        "Fit scaler chỉ trên 800 mẫu train."
      ],
      [
        "Áp dụng",
        "Dùng cùng tham số để transform train và test; không fit lại trên test."
      ]
    ]
  },
  {
    "id": "tb-extra-3",
    "nodeId": "iot-hardware",
    "title": "Tính trung bình số đo",
    "problem": "Cảm biến ghi 24, 26, 25 °C. Tính trung bình và nêu giới hạn.",
    "steps": [
      [
        "Cộng",
        "24 + 26 + 25 = 75 °C."
      ],
      [
        "Chia",
        "75 / 3 = 25 °C."
      ],
      [
        "Giải thích",
        "Trung bình giảm dao động, nhưng không thay thế hiệu chuẩn cảm biến."
      ]
    ]
  },
  {
    "id": "tb-extra-4",
    "nodeId": "ml-evaluation",
    "title": "Tính recall",
    "problem": "Trong 40 trường hợp dương tính thật, mô hình phát hiện 30. Recall bằng bao nhiêu?",
    "steps": [
      [
        "Xác định",
        "TP = 30, FN = 10."
      ],
      [
        "Công thức",
        "Recall = TP / (TP + FN)."
      ],
      [
        "Kết quả",
        "30 / 40 = 75%."
      ]
    ]
  },
  {
    "id": "tb-extra-5",
    "nodeId": "net-dns",
    "title": "Phân giải và kết nối",
    "problem": "Ứng dụng có hostname và cổng 443. DNS có tự mở kết nối TCP không?",
    "steps": [
      [
        "Phân giải",
        "DNS tìm địa chỉ ứng với hostname."
      ],
      [
        "Kết nối",
        "Ứng dụng chọn địa chỉ, tạo socket và kết nối tới cổng 443."
      ],
      [
        "Phân biệt",
        "DNS và thiết lập kết nối là hai thao tác riêng."
      ]
    ]
  },
  {
    "id": "tb-extra-6",
    "nodeId": "web-async",
    "title": "Xử lý phản hồi HTTP lỗi",
    "problem": "fetch trả về response.status = 404. Có phải Promise chắc chắn bị reject không?",
    "steps": [
      [
        "Phân biệt lỗi",
        "404 là phản hồi HTTP, không nhất thiết là lỗi mạng."
      ],
      [
        "Kiểm tra",
        "Đọc response.ok hoặc status."
      ],
      [
        "Hiển thị",
        "Báo không tìm thấy tài nguyên; bắt lỗi mạng riêng."
      ]
    ]
  },
  {
    "id": "tb-extra-7",
    "nodeId": "iot-mqtt",
    "title": "Chọn topic MQTT",
    "problem": "Cảm biến phòng 1 gửi nhiệt độ tới broker. Dashboard cần nhận dữ liệu của phòng này.",
    "steps": [
      [
        "Đặt topic",
        "Ví dụ home/room1/temp."
      ],
      [
        "Publish",
        "Thiết bị gửi giá trị kèm đơn vị và thời điểm."
      ],
      [
        "Subscribe",
        "Dashboard đăng ký topic tương ứng và cập nhật khi nhận tin."
      ]
    ]
  }
]);
