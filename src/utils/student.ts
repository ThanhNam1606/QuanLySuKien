import { SCHOOL_EMAIL_DOMAIN } from '@/api/config';
import { User } from '@/types';

/**
 * Quy tắc hồ sơ sinh viên. Dùng chung cho màn hình (kiểm tra trước khi gửi)
 * và mock API (kiểm tra lại như server thật), để hai nơi luôn khớp nhau.
 */

/** Mã sinh viên: 6 đến 12 chữ cái hoặc chữ số, ví dụ BIT240201. */
export const STUDENT_ID_RE = /^[A-Z0-9]{6,12}$/;
/** Phần trước @ của email trường. */
const LOCAL_PART_RE = /^[a-z0-9._-]+$/;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const isSchoolEmail = (email: string) => {
  const e = normalizeEmail(email);
  if (!e.endsWith(SCHOOL_EMAIL_DOMAIN)) return false;
  return LOCAL_PART_RE.test(e.slice(0, e.length - SCHOOL_EMAIL_DOMAIN.length));
};

export const normalizeStudentId = (id: string) => id.trim().toUpperCase();

/** "24", "k24", "K24" đều thành "K24". Trả về chuỗi rỗng nếu không hợp lệ. */
export const normalizeCohort = (value: string) => {
  const m = /^k?\s*(\d{1,2})$/i.exec(value.trim());
  return m ? `K${m[1]}` : '';
};

export const normalizeClassName = (value: string) => value.trim().toUpperCase().replace(/\s+/g, '');

/** Lớp: 2 đến 20 ký tự chữ, số, gạch nối, ví dụ 24IT2. */
export const isValidClassName = (value: string) => /^[A-Z0-9-]{2,20}$/.test(normalizeClassName(value));

/** Hồ sơ sinh viên đã đủ mã, khoa, lớp, khóa chưa. */
export const isProfileComplete = (u: Pick<User, 'studentId' | 'facultyId' | 'className' | 'cohort'>) =>
  !!(u.studentId && u.facultyId && u.className && u.cohort);

/** Một dòng tóm tắt, ví dụ "BIT240101 · Công nghệ thông tin · 24IT2 · K24". */
export const studentSummary = (u: Pick<User, 'studentId' | 'facultyName' | 'className' | 'cohort'>) =>
  [u.studentId, u.facultyName, u.className, u.cohort].filter(Boolean).join(' · ');

/** Các khóa cho Ban tổ chức chọn khi đặt đối tượng sự kiện. */
export const COHORT_OPTIONS = ['K22', 'K23', 'K24', 'K25', 'K26'];

/** Hồ sơ có thuộc đối tượng của sự kiện không. Rỗng = không giới hạn. */
export function isEligible(
  u: Pick<User, 'facultyId' | 'cohort'>,
  e: { targetFacultyIds?: string[]; targetCohorts?: string[] },
): boolean {
  const facs = e.targetFacultyIds ?? [];
  const cohorts = e.targetCohorts ?? [];
  if (facs.length && !(u.facultyId && facs.includes(u.facultyId))) return false;
  if (cohorts.length && !(u.cohort && cohorts.includes(u.cohort))) return false;
  return true;
}

/** Bản không dịch của describeAudience, dùng ở mock API (thông báo lỗi tiếng Việt). */
export const audienceText = (e: { targetFacultyNames?: string[]; targetCohorts?: string[] }) =>
  describeAudience(e, (text, p) => text.replace(/\{(\w+)\}/g, (_, k) => String(p?.[k] ?? '')));

type Translate = (text: string, params?: Record<string, string | number>) => string;

/** Mô tả đối tượng của sự kiện: "Cả trường", "Khoa: CNTT · Mọi khóa"... */
export function describeAudience(
  e: { targetFacultyNames?: string[]; targetCohorts?: string[] },
  t: Translate,
): string {
  const facs = e.targetFacultyNames ?? [];
  const cohorts = e.targetCohorts ?? [];
  if (!facs.length && !cohorts.length) return t('Cả trường');
  return [
    facs.length ? t('Khoa: {list}', { list: facs.join(', ') }) : t('Mọi khoa'),
    cohorts.length ? t('Khóa: {list}', { list: cohorts.join(', ') }) : t('Mọi khóa'),
  ].join(' · ');
}
