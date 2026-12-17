/** Nhóm ngành dùng để gắn môn. Việc gắn môn vào ngành và năm học là DỮ LIỆU TẠM, admin cần sửa theo khung chương trình thật. */
import {majors} from '../programs.js';

const of = (...schools) => majors.filter(m => schools.includes(m.schoolId)).map(m => m.id);
const only = (...ids) => ids.filter(id => majors.some(m => m.id === id));

export const groups = {
  ALL: majors.map(m => m.id),
  TECH: of('soict', 'seee', 'sme', 'scls', 'smse', 'fami', 'fep'),
  TECH_ECON: of('soict', 'seee', 'sme', 'scls', 'smse', 'fami', 'fep', 'sem'),
  CHEM: of('scls', 'smse'),
  SEEE: of('seee'),
  ELECTRIC: only('EE1', 'EE2', 'EE-E8', 'EE-E18', 'EE-EP'),
  ELECTRONIC: only('ET1', 'ET2', 'ET-E4', 'ET-E5', 'ET-E9', 'ET-E16', 'ET-LUH'),
  SME: of('sme'),
  SCLS: of('scls'),
  CHEMISTRY: only('CH1', 'CH2', 'CH-E11', 'CH-E20', 'BF1', 'BF2', 'BF-E12', 'BF-E19', 'EV1'),
  BIO: only('BF1', 'BF2', 'BF-E12', 'BF-E19', 'CH-E11'),
  SMSE: of('smse'),
  SEM: of('sem'),
  FAMI: of('fami'),
  FEP: of('fep'),
  FOFL: of('fofl'),
  ENGLISH: only('FL1', 'FL2'),
  FED: of('fed')
};
