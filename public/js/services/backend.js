/** Lớp duy nhất nói chuyện với Supabase. Phần còn lại của app không biết tới thư viện này. */

const jwtRole = key => {
  try { return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch { return null; }
};

/** Trả về mã lỗi cấu hình, hoặc null nếu dùng được. */
export function configProblem(url, key, library) {
  if (!url || !key) return 'missing';
  if (key.startsWith('sb_secret_') || jwtRole(key) === 'service_role') return 'secret';
  if (!/^https?:\/\/[^/\s]+\/?$/.test(url)) return 'url';
  if (!library?.createClient) return 'library';
  return null;
}

const AUTH_MESSAGES = {
  invalid_credentials: 'Email hoặc mật khẩu không đúng.',
  email_not_confirmed: 'Bạn chưa xác nhận email. Hãy mở thư xác nhận đã gửi.',
  user_already_exists: 'Email này đã được đăng ký. Hãy đăng nhập.',
  email_exists: 'Email này đã được đăng ký. Hãy đăng nhập.',
  email_address_invalid: 'Địa chỉ email không hợp lệ.',
  validation_failed: 'Thông tin chưa hợp lệ. Hãy kiểm tra lại.',
  weak_password: 'Mật khẩu quá yếu. Hãy dùng ít nhất 8 ký tự, có cả chữ và số.',
  same_password: 'Mật khẩu mới phải khác mật khẩu cũ.',
  signup_disabled: 'Hiện chưa mở đăng ký tài khoản mới.',
  email_provider_disabled: 'Đăng nhập bằng email đang tắt.',
  email_address_not_authorized: 'Hệ thống chưa gửi được thư tới địa chỉ này. Hãy báo cho nhóm Hustree.',
  over_email_send_rate_limit: 'Đã gửi quá nhiều thư. Hãy thử lại sau khoảng một giờ.',
  over_request_rate_limit: 'Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.',
  session_expired: 'Phiên đã hết hạn. Hãy đăng nhập lại.',
  session_not_found: 'Phiên đã hết hạn. Hãy đăng nhập lại.',
  user_banned: 'Tài khoản này đang bị khóa.',
  otp_expired: 'Liên kết đã hết hạn hoặc đã được dùng. Hãy yêu cầu thư mới.'
};
export const authMessage = code => AUTH_MESSAGES[code] || 'Không thực hiện được. Hãy kiểm tra kết nối và thử lại.';

const authError = error => Object.assign(new Error(authMessage(error.code)), {code: error.code});
/** P0001 = lỗi do các hàm SQL của Hustree chủ động báo, nội dung viết sẵn cho người dùng. */
const dataError = error => new Error(
  error.code === 'P0001' ? error.message
    : error.code === 'PGRST202' ? 'Máy chủ chưa được cập nhật. Quản trị viên cần chạy các file trong thư mục supabase/ (xem docs/SUPABASE.md).'
      : error.code === '23514' ? 'Có ô nhập chưa hợp lệ hoặc quá dài. Hãy kiểm tra lại.'
        : 'Chưa kết nối được máy chủ. Hãy thử lại.');

export const FILE_TYPES = {'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg'};
export const MAX_FILE = 10 * 1024 * 1024;

const unwrap = (result, toError) => {
  if (result.error) throw toError(result.error);
  return result.data;
};

export function createBackend(client, home) {
  const auth = async promise => unwrap(await promise, authError);
  const data = async promise => unwrap(await promise, dataError);
  const rpc = (name, args) => data(client.rpc(name, args));
  return {
    onAuth: handler => client.auth.onAuthStateChange((event, session) => {
      // Supabase không cho gọi lại chính nó trong callback này, nên phải lùi sang lượt sau.
      setTimeout(() => handler(event, session?.user ? {id: session.user.id, email: session.user.email} : null), 0);
    }),
    /** 'ready' = vào được ngay, 'confirm' = cần mở email, 'exists' = email đã có tài khoản. */
    async signUp(email, password) {
      const {user, session} = await auth(client.auth.signUp({email, password, options: {emailRedirectTo: home}}));
      if (session) return 'ready';
      return user?.identities?.length === 0 ? 'exists' : 'confirm';
    },
    signIn: (email, password) => auth(client.auth.signInWithPassword({email, password})),
    signOut: () => auth(client.auth.signOut({scope: 'local'})),
    sendReset: email => auth(client.auth.resetPasswordForEmail(email, {redirectTo: home})),
    resendConfirm: email => auth(client.auth.resend({type: 'signup', email, options: {emailRedirectTo: home}})),
    setPassword: password => auth(client.auth.updateUser({password})),

    async loadStudy() {
      const [rows, extra] = await Promise.all([
        data(client.from('node_progress').select('node_id,status')),
        data(client.from('study_state').select('answers,guide_checks').maybeSingle())
      ]);
      return {
        progress: Object.fromEntries(rows.map(r => [r.node_id, r.status])),
        answers: extra?.answers || {},
        guideChecks: extra?.guide_checks || {}
      };
    },
    // Gửi kèm user_id để RLS từ chối nếu phiên đã đổi sang người khác giữa chừng.
    saveProgress: (uid, entries) => data(client.from('node_progress')
      .upsert(entries.map(([node_id, status]) => ({user_id: uid, node_id, status})), {onConflict: 'user_id,node_id'})),
    saveState: (uid, {answers, guideChecks}) => data(client.from('study_state')
      .upsert({user_id: uid, answers, guide_checks: guideChecks}, {onConflict: 'user_id'})),

    // Team B: requires supabase/06_team_b.sql. All access controlled by RLS.
    async tbMistakes(uid) {
      const rows=await data(client.from('tb_mistakes').select('id,node_id,error,cause,fix,updated_at').eq('user_id',uid).order('updated_at',{ascending:false}).limit(500));
      return rows.map(r=>({id:r.id,nodeId:r.node_id,error:r.error,cause:r.cause,fix:r.fix,updatedAt:r.updated_at,cloud:true}));
    },
    tbSaveMistake: (uid,e)=>data(client.from('tb_mistakes').upsert({id:e.id,user_id:uid,node_id:e.nodeId,error:e.error,cause:e.cause,fix:e.fix,updated_at:e.updatedAt},{onConflict:'id'}).select('id').single()),
    tbDeleteMistake: (uid,id)=>data(client.from('tb_mistakes').delete().eq('id',id).eq('user_id',uid).select('id').single()),
    async tbBuddySnapshot(uid) {
      const [profile,requests]=await Promise.all([
        data(client.from('tb_buddy_profiles').select('user_id,nickname,course_id,node_id,goal').eq('user_id',uid).maybeSingle()),
        data(client.from('tb_buddy_requests').select('id,sender_id,recipient_id,status,created_at').order('created_at',{ascending:false}).limit(200))
      ]);
      const peers=profile?await data(client.from('tb_buddy_profiles').select('user_id,nickname,course_id,node_id,goal').eq('course_id',profile.course_id).neq('user_id',uid).limit(200)):[];
      const ids=[...new Set(requests.flatMap(r=>[r.sender_id,r.recipient_id]).filter(x=>x!==uid))];
      const names=ids.length?await data(client.from('tb_buddy_profiles').select('user_id,nickname').in('user_id',ids)):[];
      const byId=new Map(names.map(x=>[x.user_id,x.nickname]));
      const convert=r=>({id:r.user_id,name:r.nickname,courseId:r.course_id,nodeId:r.node_id||'',goal:r.goal});
      return {profile:profile?convert(profile):null,peers:peers.map(convert),requests:requests.map(r=>({id:r.id,senderId:r.sender_id,recipientId:r.recipient_id,status:r.status,otherName:byId.get(r.sender_id===uid?r.recipient_id:r.sender_id)||'Người dùng',incoming:r.recipient_id===uid}))};
    },
    tbPublishBuddy: (uid,p)=>data(client.from('tb_buddy_profiles').upsert({user_id:uid,nickname:p.name,course_id:p.courseId,node_id:p.nodeId||null,goal:p.goal,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('user_id').single()),
    tbRemoveBuddy: uid=>data(client.from('tb_buddy_profiles').delete().eq('user_id',uid)),
    tbSendRequest: (uid,to)=>data(client.from('tb_buddy_requests').insert({sender_id:uid,recipient_id:to}).select('id').single()),
    tbRespondRequest: (uid,id,status)=>data(client.from('tb_buddy_requests').update({status}).eq('id',id).eq('recipient_id',uid).eq('status','pending').select('id').single()),
    tbCancelRequest: (uid,id)=>data(client.from('tb_buddy_requests').delete().eq('id',id).eq('sender_id',uid).eq('status','pending').select('id').single()),

    todayStudyStatuses: (courseId, date, nodeIds) => rpc('today_study_task_statuses', {
      p_course_id: courseId, p_task_date: date, p_node_ids: nodeIds
    }),
    setTodayStudyDone: (courseId, date, nodeId, done) => rpc('set_today_study_task_done', {
      p_course_id: courseId, p_task_date: date, p_node_id: nodeId, p_completed: done
    }),

    personalNotes: () => rpc('personal_notes'),
    savePersonalNote: (note, noteId = null) => rpc('personal_note_save', {
      p_note_id: noteId, p_title: note.title, p_content: note.content,
      p_course_id: note.courseId, p_node_id: note.nodeId || null
    }),
    deletePersonalNote: noteId => rpc('personal_note_delete', {p_note_id: noteId}),
    spacedReviewSnapshot: () => rpc('spaced_repetition_snapshot'),
    addSpacedReviewNode: nodeId => rpc('spaced_repetition_add', {p_node_id: nodeId}),
    rateSpacedReviewNode: (nodeId, rating, expectedIntervalSeconds) => rpc('spaced_repetition_rate', {
      p_node_id: nodeId, p_rating: rating, p_expected_interval_seconds: expectedIntervalSeconds
    }),
    deleteSpacedReviewNode: nodeId => rpc('spaced_repetition_delete', {p_node_id: nodeId}),

    community: () => rpc('community_snapshot'),
    ask: q => rpc('ask_question', {p_node_id: q.nodeId, p_course_id: q.courseId, p_title: q.title, p_body: q.body}),
    reply: (questionId, body) => rpc('reply_question', {p_question_id: questionId, p_body: body}),
    empathize: (type, id) => rpc('add_empathy', {p_target_type: type, p_target_id: id}),
    report: (questionId, reason) => rpc('report_question', {p_question_id: questionId, p_reason: reason}),
    feedback: (rating, body) => rpc('send_feedback', {p_rating: rating, p_body: body}),

    me: () => rpc('get_me'),
    content: () => rpc('load_content'),
    saveProfile: p => rpc('save_profile', {p_display_name: p.name, p_major_id: p.major, p_study_year: p.year}),
    preLearningQuestions: courseId => rpc('pre_learning_questions', {p_course_id: courseId}),
    submitPreLearning: (courseId, attemptKey, answers) => rpc('pre_learning_submit', {
      p_course_id: courseId, p_attempt_key: attemptKey, p_answers: answers
    }),
    preLearningHistory: () => rpc('pre_learning_history'),
    adminPreLearningQuestions: courseId => rpc('admin_pre_learning_questions', {p_course_id: courseId}),
    savePreLearningQuestion: (question, draft) => rpc('admin_save_pre_learning_question', {
      p_question_id: draft.key || null, p_course_id: draft.courseId, p_node_id: question.nodeId,
      p_prompt: question.prompt, p_options: question.options, p_correct_index: question.correctIndex
    }),
    deletePreLearningQuestion: (courseId, questionId) => rpc('admin_delete_pre_learning_question', {
      p_course_id: courseId, p_question_id: questionId
    }),
    notifications: () => rpc('my_notifications'),
    readNotifications: (ids = null) => rpc('read_notifications', {p_ids: ids}),

    /** Tải tệp vào thư mục riêng của người dùng, trả về đường dẫn trong kho. */
    async upload(uid, file) {
      const type = FILE_TYPES[file.type];
      if (!type) throw Error('Chỉ nhận tệp PDF, PNG hoặc JPG.');
      if (file.size > MAX_FILE) throw Error('Tệp lớn hơn 10 MB.');
      const path = `${uid}/${crypto.randomUUID()}.${type}`;
      const {error} = await client.storage.from('contributions').upload(path, file, {contentType: file.type});
      if (error) throw Error('Chưa tải được tệp lên. Hãy thử lại, hoặc chờ nếu hôm nay bạn đã gửi nhiều tệp.');
      return path;
    },
    /** Đường dẫn tạm, hết hạn sau 10 phút. */
    async fileUrl(path) {
      const {data: signed, error} = await client.storage.from('contributions').createSignedUrl(path, 600);
      if (error) throw Error('Không mở được tệp này.');
      return signed.signedUrl;
    },
    submitContribution: c => rpc('submit_contribution', {p_node_id: c.nodeId, p_title: c.title, p_note: c.note, p_url: c.url || null, p_file_path: c.filePath || null}),
    myContributions: () => rpc('my_contributions'),
    leaderboard: period => rpc('leaderboard', {p_period: period}),

    pending: () => rpc('admin_pending'),
    reports: () => rpc('admin_reports'),
    users: () => rpc('admin_users'),
    review: r => rpc('admin_review', {p_id: r.id, p_approve: r.approve, p_node_id: r.nodeId || null, p_title: r.title || null, p_reason: r.reason || null}),
    saveCourse: course => rpc('admin_save_course', {p: course}),
    saveNode: node => rpc('admin_save_node', {p: node}),
    saveItem: (kind, courseId, key, item) => rpc('admin_save_item', {p_kind: kind, p_course_id: courseId, p_key: key, p_data: item}),
    remove: (kind, id) => rpc('admin_delete', {p_kind: kind, p_id: id}),
    hide: (kind, id) => rpc('admin_hide', {p_kind: kind, p_id: id}),
    setRole: (userId, role) => rpc('admin_set_role', {p_user: userId, p_role: role})
  };
}
