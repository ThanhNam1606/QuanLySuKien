export type Role = 'attendee' | 'organizer' | 'admin';
export type OrganizerRequest = 'none' | 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  locked: boolean;
  organizerRequest: OrganizerRequest;
  orgName?: string;
  /** Hồ sơ sinh viên (chỉ có ở tài khoản Người tham gia). */
  studentId?: string;
  facultyId?: string;
  /** Tên khoa, server ghép từ facultyId để màn hình hiển thị. */
  facultyName?: string;
  className?: string;
  /** Khóa, dạng K24. */
  cohort?: string;
  notifyReminder: boolean;
  notifyUpdates: boolean;
  createdAt: string;
}

/** Thông tin gửi lên khi sinh viên tự đăng ký tài khoản. */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  studentId: string;
  facultyId: string;
  className: string;
  cohort: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
  active: boolean;
}

/** Khoa/viện của sinh viên. code là mã viết tắt, ví dụ CNTT. */
export interface Faculty {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

/** Loại đơn vị tổ chức sự kiện: CLB, Đoàn, Hội, Khoa/Viện hoặc đơn vị khác. */
export type OrgType = 'club' | 'union' | 'association' | 'faculty' | 'other';

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  active: boolean;
}

export type EventStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'ongoing'
  | 'ended'
  | 'hidden'
  | 'cancelled';

export interface MyRegistration {
  id: string;
  code: string;
  status: 'registered' | 'cancelled';
  checkedIn: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  image: string;
  categoryId: string;
  categoryName: string;
  location: string;
  latitude?: number;
  longitude?: number;
  startTime: string;
  endTime: string;
  capacity: number;
  audience: string;
  rules: string;
  contact: string;
  organizerId: string;
  organizerName: string;
  /** Đơn vị tổ chức chọn từ danh mục cố định (Admin quản lý). */
  organizationId: string;
  organizationName?: string;
  /** Đối tượng: danh sách trống nghĩa là không giới hạn. Cả hai trống = cả trường. */
  targetFacultyIds: string[];
  targetFacultyNames?: string[];
  targetCohorts: string[];
  /** Hồ sơ của người xem có thuộc đối tượng không. Không có khi chưa đăng nhập hoặc hồ sơ chưa đủ. */
  eligible?: boolean;
  status: EventStatus;
  rejectReason?: string;
  registeredCount: number;
  checkedInCount: number;
  myRegistration?: MyRegistration | null;
  isFavorite?: boolean;
}

export type EventInput = Pick<
  EventItem,
  | 'title'
  | 'description'
  | 'image'
  | 'categoryId'
  | 'location'
  | 'startTime'
  | 'endTime'
  | 'capacity'
  | 'audience'
  | 'organizationId'
  | 'targetFacultyIds'
  | 'targetCohorts'
  | 'rules'
  | 'contact'
>;

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  code: string;
  status: 'registered' | 'cancelled';
  checkedIn: boolean;
  checkedInAt?: string;
  createdAt: string;
}

export interface RegistrationDto extends Registration {
  event?: EventItem;
  userName?: string;
  userEmail?: string;
  /** Tóm tắt hồ sơ sinh viên, ví dụ "BIT240101 · Công nghệ thông tin · 24IT2 · K24". */
  studentInfo?: string;
}

/** Dòng trong danh sách "Sinh viên tham gia" của Admin. */
export interface StudentRow extends User {
  joinedCount: number;
  checkedInCount: number;
}

/** Một lần đăng ký của sinh viên, dùng cho lịch sử tham gia. */
export interface StudentHistoryItem {
  id: string;
  code: string;
  status: 'registered' | 'cancelled';
  checkedIn: boolean;
  checkedInAt?: string;
  createdAt: string;
  eventId: string;
  eventTitle: string;
  eventStatus: EventStatus;
  startTime: string;
  location: string;
  organizationName?: string;
}

export interface StudentDetail {
  student: User;
  joinedCount: number;
  checkedInCount: number;
  history: StudentHistoryItem[];
}

export type ReportSeverity = 'low' | 'medium' | 'high';
export type ReportStatus = 'pending' | 'accepted' | 'rejected';

export interface Report {
  id: string;
  eventId: string;
  eventTitle: string;
  reporterName: string;
  reason: string;
  severity: ReportSeverity;
  status: ReportStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface Broadcast {
  id: string;
  title: string;
  body: string;
  target: 'all' | 'attendee' | 'organizer';
  recipients: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  text: string;
  createdAt: string;
}

export interface AdminStats {
  events: { total: number; pending: number; upcoming: number; ongoing: number; ended: number };
  users: { total: number; newThisWeek: number; organizers: number };
  registrations: number;
  pendingReports: number;
  topCategories: { name: string; count: number }[];
  recent: ActivityLog[];
}

export interface OrganizerStats {
  totalEvents: number;
  totalRegistrations: number;
  totalCheckedIn: number;
  rows: {
    id: string;
    title: string;
    status: EventStatus;
    registered: number;
    capacity: number;
    checkedIn: number;
  }[];
}

export interface CheckinResult {
  userName: string;
  eventTitle: string;
  code: string;
  checkedInAt: string;
}
