/**
 * Môn đại cương và môn cơ sở của các trường, khoa ngoài CNTT. Sinh ra supabase/10_all_schools.sql bằng "npm run seed".
 * Nội dung học do AI soạn; mã môn là mã tham khảo; việc gắn môn vào ngành và năm học là tạm. Nhóm cần kiểm tra trước khi dùng thật.
 */
import {demoCourses} from '../demo.js';
import {engineering} from './engineering.js';
import {general} from './general.js';
import {science} from './science.js';
import {social} from './social.js';

/** Ba môn đại cương đã có trong dữ liệu mẫu, đưa vào đây để có sẵn kể cả khi không chạy 04_demo.sql. */
const sharedFromDemo = demoCourses.filter(c => ['mi1111', 'mi1141', 'it1110'].includes(c.id));

export const moreCourses = [...sharedFromDemo, ...general, ...engineering, ...science, ...social];
