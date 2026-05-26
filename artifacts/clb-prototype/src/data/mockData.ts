export interface Club {
  id: string; name: string; category: string; description: string;
  memberCount: number; recruiting: boolean; logo: string;
}
export interface Event {
  id: string; title: string; clubId: string; date: string; location: string;
  capacity: number; registered: number; description: string; image: string;
  status: 'upcoming' | 'ongoing' | 'past';
}
export interface Member {
  id: string; name: string; email: string;
  role: 'Leader' | 'Vice Leader' | 'Core Team' | 'Member';
  status: 'Active' | 'Pending' | 'Alumni' | 'PendingRenewal';
  joinDate: string; graduationYear?: number;
}
export interface Notification {
  id: string; title: string; content: string;
  type: 'event' | 'deadline' | 'recruitment' | 'training';
  read: boolean; date: string;
}
export interface KnowledgeArchive {
  id: string; title: string; author: string; date: string;
  type: 'document' | 'lesson' | 'template';
}
export interface AlumniProfile {
  id: string; name: string; graduationYear: number; company: string;
  position: string; expertise: string[]; mentorshipAvailable: boolean;
  email: string; phone?: string; linkedIn?: string;
  history: { club: string; role: string; semester: string; contributions: string[] }[];
}
export interface Semester {
  id: string; code: string; name: string; startDate: string; endDate: string;
  status: 'active' | 'frozen' | 'upcoming';
  memberStats: { total: number; active: number; pendingRenewal: number; transitionedToAlumnus: number };
}
export interface ClubMembership {
  id: string; memberId: string; memberName: string; clubId: string; semesterId: string;
  role: 'Leader' | 'Vice Leader' | 'Core Team' | 'Member';
  membershipStatus: 'active' | 'pending_renewal' | 'alumnus' | 'inactive';
  joinDate: string; contributions: string[];
}

export type ProposalStatus = 'Draft' | 'Pending PDP Approval' | 'Approved' | 'Rejected' | 'Post-Event Reported' | 'Closed' | 'Cancelled';

export interface EventProposal {
  id: string;
  title: string;
  clubId: string;
  clubName: string;
  description: string;
  budget: number;
  location: string;
  startDate: string;
  endDate?: string;
  submittedDate?: string;
  status: ProposalStatus;
  rejectionFeedback?: string;
  cancellationReason?: string;
  reportUrl?: string;
  lessonsLearnedId?: string;
  activityPointsReleased: boolean;
  attendees: number;
  capacity: number;
  attachments?: string[];
  financeAttachment?: string;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  author: string;
  clubId: string;
  clubName: string;
  semesterId: string;
  eventId?: string;
  isPublic: boolean;
  aiStatus?: 'pending' | 'indexed' | 'rejected' | 'internal';
  aiRejectionReason?: string;
  type: 'report' | 'lessons_learned' | 'guide' | 'regulation' | 'template';
  content: string;
  createdAt: string;
  tags: string[];
}

export interface AIChatAuditLog {
  id: string;
  question: string;
  answered: boolean;
  confidence: number;
  sourceDocs: string[];
  timestamp: string;
}

export type EventRoleInEvent = 'Organizer' | 'Volunteer' | 'Participant';

export interface AttendanceBenefit {
  id: string;
  userId: string;
  userName: string;
  eventId: string;
  eventName: string;
  semesterId: string;
  roleInEvent: EventRoleInEvent;
  basePoints: number;
  multiplier: number;
  finalPoints: number;
  status: 'pending' | 'committed' | 'rolled_back';
  evidenceUrl?: string;
  createdAt: string;
}

export interface PointCorrectionRequest {
  id: string;
  eventId: string;
  eventName: string;
  userId: string;
  userName: string;
  requestedBy: string;
  reason: string;
  currentPoints: number;
  correctedPoints: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejectionReason?: string;
  createdAt: string;
  slaDeadline: string;
}

export interface ClosedEditRequest {
  id: string;
  eventId: string;
  eventName: string;
  requestedBy: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  overrideToken?: string;
  tokenExpiresAt?: string;
  createdAt: string;
  slaDeadline: string;
}

export interface SuccessionRequest {
  id: string;
  clubId: string;
  clubName: string;
  type: 'vice_leader';
  candidateId: string;
  candidateName: string;
  nominatedBy: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  deadline: string;
}

export type ApplicationStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';

export interface RecruitmentApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  clubId: string;
  clubName: string;
  semesterId: string;
  status: ApplicationStatus;
  fullName: string;
  studentId?: string;
  major?: string;
  phone?: string;
  skills: string;
  reason: string;
  experience?: string;
  createdAt: string;
  submittedAt?: string;
  rejectionReason?: string;
}

export const RECRUITMENT_APPLICATIONS: RecruitmentApplication[] = [
  {
    id: 'ra1',
    userId: 'user-sample-1',
    userName: 'Đinh Văn Nam',
    userEmail: 'nam.dv@fpt.edu.vn',
    clubId: '1',
    clubName: 'FPTU IT Club',
    semesterId: 'su26',
    status: 'Submitted',
    fullName: 'Đinh Văn Nam',
    studentId: 'SE199001',
    major: 'Kỹ thuật phần mềm',
    phone: '0971 234 567',
    skills: 'Python, React, Git — đã làm 2 dự án cá nhân về web scraping và todo app',
    reason: 'Em muốn học hỏi thêm từ cộng đồng IT và mở rộng network. Tham gia Code War là mục tiêu lớn của em trong kỳ này.',
    experience: 'Từng tham gia CLB học thuật ở cấp THPT, có kinh nghiệm tổ chức sự kiện nhỏ.',
    createdAt: '2026-06-10',
    submittedAt: '2026-06-12',
  },
];

/* ─── DATA ─────────────────────────────────────────────────────────────────── */

export const CLUBS: Club[] = [
  { id: '1', name: 'FPTU IT Club', category: 'IT', description: 'Câu lạc bộ Công nghệ thông tin', memberCount: 150, recruiting: true, logo: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150&h=150&fit=crop' },
  { id: '2', name: 'Melody Club', category: 'Music', description: 'Câu lạc bộ Âm nhạc FPTU', memberCount: 85, recruiting: false, logo: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&h=150&fit=crop' },
  { id: '3', name: 'FPTU FC', category: 'Sports', description: 'Câu lạc bộ Bóng đá', memberCount: 120, recruiting: true, logo: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=150&h=150&fit=crop' },
  { id: '4', name: 'Art Club', category: 'Art', description: 'Câu lạc bộ Mỹ thuật', memberCount: 45, recruiting: true, logo: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=150&h=150&fit=crop' },
  { id: '5', name: 'Debate Club', category: 'Culture', description: 'Câu lạc bộ Tranh biện', memberCount: 60, recruiting: false, logo: 'https://images.unsplash.com/photo-1541560052-5e137f229371?w=150&h=150&fit=crop' },
  { id: '6', name: 'Photography Club', category: 'Art', description: 'Câu lạc bộ Nhiếp ảnh', memberCount: 95, recruiting: true, logo: 'https://images.unsplash.com/photo-1516801708821-2e6396e95ce2?w=150&h=150&fit=crop' },
];

export const EVENTS: Event[] = [
  { id: '1', title: 'Code War 2026', clubId: '1', date: '2026-07-15T08:00:00Z', location: 'Hall A', capacity: 200, registered: 150, description: 'Cuộc thi lập trình thường niên', image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=400&fit=crop', status: 'upcoming' },
  { id: '2', title: 'Acoustic Night', clubId: '2', date: '2026-05-20T19:00:00Z', location: 'Campus Yard', capacity: 500, registered: 480, description: 'Đêm nhạc acoustic ngoài trời', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=400&fit=crop', status: 'past' },
  { id: '3', title: 'FPTU Cup Final', clubId: '3', date: '2026-07-20T15:00:00Z', location: 'Stadium', capacity: 1000, registered: 800, description: 'Chung kết giải bóng đá sinh viên', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=400&fit=crop', status: 'upcoming' },
  { id: '4', title: 'Art Exhibition', clubId: '4', date: '2026-08-01T09:00:00Z', location: 'Library', capacity: 300, registered: 120, description: 'Triển lãm nghệ thuật sinh viên', image: 'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=800&h=400&fit=crop', status: 'upcoming' },
  { id: '5', title: 'Tech Talk: AI in 2026', clubId: '1', date: '2026-04-10T14:00:00Z', location: 'Room 202', capacity: 100, registered: 100, description: 'Hội thảo về trí tuệ nhân tạo', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop', status: 'past' },
  { id: '6', title: 'Debate Tournament', clubId: '5', date: '2026-07-25T08:00:00Z', location: 'Hall B', capacity: 150, registered: 90, description: 'Giải đấu tranh biện sinh viên', image: 'https://images.unsplash.com/photo-1565022536102-f7645c84354a?w=800&h=400&fit=crop', status: 'upcoming' },
  { id: '7', title: 'Photo Walk', clubId: '6', date: '2026-07-05T07:00:00Z', location: 'City Center', capacity: 30, registered: 30, description: 'Chuyến đi chụp ảnh dã ngoại', image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&h=400&fit=crop', status: 'upcoming' },
  { id: '8', title: 'Spring Concert', clubId: '2', date: '2026-02-14T19:00:00Z', location: 'Main Stage', capacity: 1000, registered: 200, description: 'Chương trình ca nhạc chào xuân', image: 'https://images.unsplash.com/photo-1470229722913-7c092bbbcfae?w=800&h=400&fit=crop', status: 'past' },
];

export const MEMBERS: Member[] = [
  { id: '1', name: 'Nguyễn Văn A', email: 'a.nv@fpt.edu.vn', role: 'Leader', status: 'Active', joinDate: '2022-09-01' },
  { id: '2', name: 'Trần Thị B', email: 'b.tt@fpt.edu.vn', role: 'Vice Leader', status: 'Active', joinDate: '2022-09-01' },
  { id: '3', name: 'Lê Văn C', email: 'c.lv@fpt.edu.vn', role: 'Core Team', status: 'Active', joinDate: '2023-01-15' },
  { id: '4', name: 'Phạm Thị D', email: 'd.pt@fpt.edu.vn', role: 'Core Team', status: 'Active', joinDate: '2023-01-15' },
  { id: '5', name: 'Hoàng Văn E', email: 'e.hv@fpt.edu.vn', role: 'Member', status: 'Active', joinDate: '2023-09-10' },
  { id: '6', name: 'Vũ Thị F', email: 'f.vt@fpt.edu.vn', role: 'Member', status: 'PendingRenewal', joinDate: '2023-09-10' },
  { id: '7', name: 'Đặng Văn G', email: 'g.dv@fpt.edu.vn', role: 'Member', status: 'PendingRenewal', joinDate: '2023-09-10' },
  { id: '8', name: 'Bùi Thị H', email: 'h.bt@fpt.edu.vn', role: 'Member', status: 'Active', joinDate: '2024-01-20' },
  { id: '9', name: 'Đỗ Văn I', email: 'i.dv@fpt.edu.vn', role: 'Member', status: 'Pending', joinDate: '2026-05-01' },
  { id: '10', name: 'Hồ Thị K', email: 'k.ht@fpt.edu.vn', role: 'Member', status: 'Pending', joinDate: '2026-05-02' },
  { id: '11', name: 'Phạm Văn L', email: 'l.pv@fpt.edu.vn', role: 'Member', status: 'Alumni', joinDate: '2021-09-01', graduationYear: 2025 },
  { id: '12', name: 'Ngô Thị M', email: 'm.nt@fpt.edu.vn', role: 'Core Team', status: 'Alumni', joinDate: '2020-09-01', graduationYear: 2024 },
];

export const NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Đề xuất sự kiện được phê duyệt', content: 'IC-PDP đã phê duyệt đề xuất "Code War 2026". Sự kiện chính thức được tổ chức.', type: 'event', read: false, date: '2026-06-28T10:00:00Z' },
  { id: '2', title: 'Deadline nộp báo cáo', content: 'Vui lòng nộp báo cáo tổng kết "Acoustic Night" trước 27/05.', type: 'deadline', read: false, date: '2026-05-24T08:00:00Z' },
  { id: '3', title: 'Đề xuất bị từ chối — cần chỉnh sửa', content: 'IC-PDP từ chối đề xuất "Gen Z Hackathon". Xem phản hồi và chỉnh sửa lại.', type: 'event', read: false, date: '2026-06-10T09:00:00Z' },
  { id: '4', title: 'Mở đơn tuyển thành viên', content: 'IT Club chính thức mở đơn tuyển gen 13.', type: 'recruitment', read: true, date: '2026-06-01T09:00:00Z' },
  { id: '5', title: 'Gia hạn thành viên kỳ SU26', content: 'Vui lòng xác nhận tham gia tiếp kỳ Summer 2026 trước ngày 31/05.', type: 'deadline', read: false, date: '2026-05-20T08:00:00Z' },
];

export const ARCHIVES: KnowledgeArchive[] = [
  { id: '1', title: 'Quy trình tổ chức sự kiện', author: 'Nguyễn Văn A', date: '2023-12-01', type: 'document' },
  { id: '2', title: 'Kinh nghiệm xin tài trợ', author: 'Trần Thị B', date: '2024-01-15', type: 'lesson' },
  { id: '3', title: 'Mẫu kế hoạch truyền thông', author: 'Lê Văn C', date: '2024-02-20', type: 'template' },
];

export const ALUMNI: AlumniProfile[] = [
  { id: '1', name: 'Phạm Minh', graduationYear: 2023, company: 'Google', position: 'Software Engineer', expertise: ['Frontend', 'Career Advice'], mentorshipAvailable: true, email: 'minh.ph@alumni.fpt.edu.vn', phone: '0901 234 567', linkedIn: 'linkedin.com/in/phamminh', history: [{ club: 'FPTU IT Club', role: 'Leader', semester: 'SU23', contributions: ['Tổ chức Code War 2023', 'Tuyển 45 thành viên mới', 'Xây dựng quy trình đào tạo nội bộ'] }, { club: 'FPTU IT Club', role: 'Core Team', semester: 'SP23', contributions: ['Phụ trách Ban Kỹ thuật', 'Hỗ trợ sự kiện Tech Talk'] }] },
  { id: '2', name: 'Lê Lan', graduationYear: 2024, company: 'Shopee', position: 'Product Manager', expertise: ['Product Management', 'Leadership'], mentorshipAvailable: true, email: 'lan.le@alumni.fpt.edu.vn', phone: '0912 345 678', history: [{ club: 'Debate Club', role: 'Vice Leader', semester: 'FA24', contributions: ['Tổ chức Debate Tournament 2024', 'Huấn luyện 20 thành viên mới'] }] },
  { id: '3', name: 'Trần Khoa', graduationYear: 2022, company: 'VNG', position: 'Data Scientist', expertise: ['Data Science', 'Machine Learning'], mentorshipAvailable: false, email: 'khoa.tr@alumni.fpt.edu.vn', history: [{ club: 'FPTU IT Club', role: 'Member', semester: 'FA22', contributions: ['Tham gia Hackathon', 'Đóng góp tài liệu ML'] }] },
  { id: '4', name: 'Nguyễn Hương', graduationYear: 2025, company: 'FPT Software', position: 'UX Designer', expertise: ['UI/UX', 'Design Thinking'], mentorshipAvailable: true, email: 'huong.ng@alumni.fpt.edu.vn', phone: '0934 567 890', linkedIn: 'linkedin.com/in/nguyenhuong', history: [{ club: 'Art Club', role: 'Leader', semester: 'SP25', contributions: ['Dẫn dắt Art Exhibition 2025', 'Xây dựng bộ nhận diện visual cho CLB'] }, { club: 'Art Club', role: 'Vice Leader', semester: 'FA24', contributions: ['Tổ chức workshop thiết kế', 'Quản lý fanpage CLB'] }] },
];

export const SEMESTERS: Semester[] = [
  { id: 'su26', code: 'SU26', name: 'Summer 2026', startDate: '2026-05-01', endDate: '2026-08-31', status: 'active', memberStats: { total: 510, active: 420, pendingRenewal: 65, transitionedToAlumnus: 25 } },
  { id: 'sp26', code: 'SP26', name: 'Spring 2026', startDate: '2026-01-01', endDate: '2026-04-30', status: 'frozen', memberStats: { total: 488, active: 0, pendingRenewal: 0, transitionedToAlumnus: 32 } },
  { id: 'fa25', code: 'FA25', name: 'Fall 2025', startDate: '2025-09-01', endDate: '2025-12-31', status: 'frozen', memberStats: { total: 462, active: 0, pendingRenewal: 0, transitionedToAlumnus: 28 } },
  { id: 'su25', code: 'SU25', name: 'Summer 2025', startDate: '2025-05-01', endDate: '2025-08-31', status: 'frozen', memberStats: { total: 430, active: 0, pendingRenewal: 0, transitionedToAlumnus: 19 } },
];

export const CLUB_MEMBERSHIPS: ClubMembership[] = [
  { id: 'cm1', memberId: '1', memberName: 'Nguyễn Văn A', clubId: '1', semesterId: 'su26', role: 'Leader', membershipStatus: 'active', joinDate: '2022-09-01', contributions: ['Tổ chức Code War 2026'] },
  { id: 'cm2', memberId: '2', memberName: 'Trần Thị B', clubId: '1', semesterId: 'su26', role: 'Vice Leader', membershipStatus: 'active', joinDate: '2022-09-01', contributions: ['Quản lý tuyển dụng Gen 13'] },
  { id: 'cm3', memberId: '3', memberName: 'Lê Văn C', clubId: '1', semesterId: 'su26', role: 'Core Team', membershipStatus: 'active', joinDate: '2023-01-15', contributions: ['Phụ trách kỹ thuật sự kiện'] },
  { id: 'cm4', memberId: '6', memberName: 'Vũ Thị F', clubId: '1', semesterId: 'su26', role: 'Member', membershipStatus: 'pending_renewal', joinDate: '2023-09-10', contributions: [] },
  { id: 'cm5', memberId: '7', memberName: 'Đặng Văn G', clubId: '1', semesterId: 'su26', role: 'Member', membershipStatus: 'pending_renewal', joinDate: '2023-09-10', contributions: [] },
  { id: 'cm6', memberId: '11', memberName: 'Phạm Văn L', clubId: '1', semesterId: 'sp26', role: 'Member', membershipStatus: 'alumnus', joinDate: '2021-09-01', contributions: ['Tham gia 8 sự kiện kỳ SP26'] },
  { id: 'cm7', memberId: '12', memberName: 'Ngô Thị M', clubId: '1', semesterId: 'sp26', role: 'Core Team', membershipStatus: 'alumnus', joinDate: '2020-09-01', contributions: ['Phụ trách truyền thông SP26', 'Xây dựng bộ nhận diện mới'] },
];

export const EVENT_PROPOSALS: EventProposal[] = [
  {
    id: 'ep1', title: 'Code War 2026', clubId: '1', clubName: 'FPTU IT Club',
    description: 'Cuộc thi lập trình thường niên với quy mô 200 thí sinh. Nội dung: Thuật toán, Web, AI.',
    budget: 15000000, location: 'Hall A — Tòa nhà F', startDate: '2026-07-15T08:00:00Z',
    submittedDate: '2026-06-28', status: 'Approved',
    activityPointsReleased: false, attendees: 0, capacity: 200,
    attachments: ['ke-hoach-code-war-2026.pdf'],
  },
  {
    id: 'ep2', title: 'Gen Z Hackathon', clubId: '1', clubName: 'FPTU IT Club',
    description: 'Hackathon 24h dành cho sinh viên năm 1-2 với chủ đề "EdTech for Future".',
    budget: 20000000, location: 'Khu B — Lab 3', startDate: '2026-08-10T08:00:00Z',
    submittedDate: '2026-06-10', status: 'Draft',
    rejectionFeedback: 'Ngân sách dự kiến quá cao so với quy mô. Vui lòng xem xét lại mục chi phí trang thiết bị và giải thưởng. Ngoài ra cần bổ sung danh sách diễn giả/mentor cụ thể.',
    activityPointsReleased: false, attendees: 0, capacity: 120,
    attachments: [],
  },
  {
    id: 'ep3', title: 'Tech Talk: AI & LLM', clubId: '1', clubName: 'FPTU IT Club',
    description: 'Buổi hội thảo chuyên sâu về Large Language Models và ứng dụng trong doanh nghiệp.',
    budget: 5000000, location: 'Phòng 202 — Tòa nhà A', startDate: '2026-07-28T14:00:00Z',
    submittedDate: '2026-07-05', status: 'Pending PDP Approval',
    activityPointsReleased: false, attendees: 0, capacity: 80,
    attachments: ['ke-hoach-tech-talk-llm.pdf'],
  },
  {
    id: 'ep4', title: 'Acoustic Night SU26', clubId: '2', clubName: 'Melody Club',
    description: 'Đêm nhạc acoustic dưới trời sao với 15 tiết mục biểu diễn từ thành viên CLB.',
    budget: 8000000, location: 'Sân campus — khu vực B', startDate: '2026-05-20T19:00:00Z',
    submittedDate: '2026-04-28', status: 'Post-Event Reported',
    reportUrl: 'bao-cao-acoustic-night-su26.pdf',
    activityPointsReleased: false, attendees: 478, capacity: 500,
    attachments: ['ke-hoach-acoustic-night.pdf'],
  },
  {
    id: 'ep5', title: 'Spring Concert 2026', clubId: '2', clubName: 'Melody Club',
    description: 'Chương trình âm nhạc chào xuân với 20+ tiết mục.',
    budget: 12000000, location: 'Main Stage', startDate: '2026-02-14T19:00:00Z',
    submittedDate: '2026-01-15', status: 'Closed',
    reportUrl: 'bao-cao-spring-concert-2026.pdf', lessonsLearnedId: 'kd3',
    activityPointsReleased: true, attendees: 198, capacity: 1000,
    attachments: ['ke-hoach-spring-concert.pdf', 'du-toan-tai-chinh.xlsx'],
    financeAttachment: 'du-toan-tai-chinh.xlsx',
  },
];

export const KNOWLEDGE_DOCS: KnowledgeDocument[] = [
  {
    id: 'kd1', title: 'Quy trình tổ chức sự kiện IT Club', author: 'Nguyễn Văn A',
    clubId: '1', clubName: 'FPTU IT Club', semesterId: 'sp26', eventId: 'ep5',
    isPublic: false, aiStatus: 'pending', type: 'guide', createdAt: '2026-04-30',
    tags: ['sự kiện', 'quy trình', 'checklist'],
    content: `# Quy trình tổ chức sự kiện — FPTU IT Club\n\n## 1. Giai đoạn lên ý tưởng (T-30)\n- Brainstorm chủ đề với Ban Điều Hành\n- Xác định mục tiêu, đối tượng tham dự\n- Ước tính ngân sách sơ bộ\n\n## 2. Nộp đề xuất IC-PDP (T-21 đến T-14)\n- Điền đầy đủ form ProposalRequest\n- **Lưu ý BR-C01:** Phải nộp trước ngày tổ chức ít nhất 14 ngày\n\n## 3. Chuẩn bị (sau Approved)\n- Phân công ban tổ chức\n- Liên hệ nhà tài trợ\n- Thiết kế truyền thông\n\n## 4. Ngày tổ chức\n- Check-in QR code cho từng thành viên\n- Ghi nhận attendance\n\n## 5. Post-Event (T+7)\n- Upload báo cáo tổng kết\n- Viết Lessons Learned vào KnowledgeArchive`,
  },
  {
    id: 'kd2', title: 'Bài học: Code War 2025 — Những điều cần cải thiện', author: 'Trần Thị B',
    clubId: '1', clubName: 'FPTU IT Club', semesterId: 'fa25', eventId: 'ep1',
    isPublic: false, aiStatus: 'pending', type: 'lessons_learned', createdAt: '2025-12-10',
    tags: ['code war', 'lessons learned', 'hackathon'],
    content: `# Lessons Learned — Code War 2025\n\n## Những gì hoạt động tốt\n- Hệ thống chấm điểm tự động giảm tải cho BTC\n- Phòng chờ có wifi riêng giúp thí sinh không bị gián đoạn\n\n## Bài học xương máu\n> **Vấn đề:** Server chấm điểm bị quá tải lúc 10:30 sáng do 80 team submit cùng lúc.\n> **Giải pháp:** Kỳ sau cần dùng queue-based submission, rate limit theo team.\n\n## Mẹo tổ chức hiệu quả\n- Chuẩn bị 2 máy backup cho hệ thống chấm\n- Assign 1 người kỹ thuật trực 100% trong giờ thi\n- Thông báo lịch thi trước 3 tuần thay vì 2 tuần`,
  },
  {
    id: 'kd3', title: 'Lessons Learned — Spring Concert 2026', author: 'Melody Club BĐH',
    clubId: '2', clubName: 'Melody Club', semesterId: 'su26', eventId: 'ep5',
    isPublic: false, aiStatus: 'pending', type: 'lessons_learned', createdAt: '2026-02-20',
    tags: ['âm nhạc', 'concert', 'âm thanh ánh sáng'],
    content: `# Lessons Learned — Spring Concert 2026\n\n## Điểm mạnh\n- Khâu soundcheck được thực hiện đầy đủ 2 ngày trước\n- Volunteer đông, phân công rõ ràng\n\n## Điểm cần cải thiện\n- Quảng bá fanpage bắt đầu quá muộn (chỉ 7 ngày trước)\n- Thiếu người dẫn chương trình dự phòng\n\n## Checklist cho kỳ sau\n- [ ] Booking sân khấu trước 6 tuần\n- [ ] Poster design xong trước 3 tuần\n- [ ] Rehearsal tổng duyệt 1 ngày trước`,
  },
  {
    id: 'kd4', title: 'Quy chế hoạt động CLB — IC-PDP 2026', author: 'Lê Minh Tuấn (IC-PDP Admin)',
    clubId: 'ic-pdp', clubName: 'IC-PDP', semesterId: 'su26',
    isPublic: true, aiStatus: 'indexed', type: 'regulation', createdAt: '2026-05-01',
    tags: ['quy chế', 'ic-pdp', 'điều lệ', 'quy định'],
    content: `# Quy chế Hoạt động Câu Lạc Bộ — IC-PDP 2026\n\n## Điều 1: Thành lập và công nhận CLB\nCLB được công nhận chính thức khi có ít nhất 20 thành viên đăng ký và có BĐH gồm 3 người trở lên.\n\n## Điều 2: Quy định sự kiện\n- Mọi sự kiện phải nộp đề xuất lên IC-PDP **trước ít nhất 14 ngày** (BR-C01)\n- Ngân sách tổ chức không vượt quá 30 triệu VND/sự kiện nếu không có phê duyệt đặc biệt\n\n## Điều 3: Điểm phong trào\nĐiểm phong trào được cộng vào hồ sơ thành viên sau khi IC-PDP đóng sự kiện (BR-C09).\n\n## Điều 4: Chuyển giao học kỳ\nBĐH kỳ cũ có trách nhiệm bàn giao tài liệu KnowledgeArchive trước ngày kết thúc học kỳ.`,
  },
  {
    id: 'kd5', title: 'Hướng dẫn xin tài trợ sự kiện', author: 'IC-PDP',
    clubId: 'ic-pdp', clubName: 'IC-PDP', semesterId: 'su26',
    isPublic: true, aiStatus: 'indexed', type: 'guide', createdAt: '2026-05-15',
    tags: ['tài trợ', 'sponsor', 'hướng dẫn'],
    content: `# Hướng dẫn xin tài trợ sự kiện CLB\n\n## Bước 1: Chuẩn bị hồ sơ\n- Thư ngỏ hợp tác (có dấu IC-PDP)\n- Proposal sự kiện đã được IC-PDP phê duyệt\n- Media kit CLB (logo, số liệu thành viên, reach mạng xã hội)\n\n## Bước 2: Xác định đối tượng tài trợ\nƯu tiên doanh nghiệp trong ngành IT, ngân hàng số, và startup Fintech.\n\n## Bước 3: Đàm phán\n- Tối thiểu 2 tuần trước sự kiện\n- Các gói tài trợ: Kim cương (5M+), Vàng (2-5M), Bạc (1-2M)\n\n## Lưu ý quan trọng\nMọi hợp đồng tài trợ cần được IC-PDP xét duyệt trước khi ký kết.`,
  },
];

export const AI_AUDIT_LOG: AIChatAuditLog[] = [
  { id: 'log1', question: 'Làm sao để được cấp giấy chứng nhận hoạt động?', answered: true, confidence: 85, sourceDocs: ['kd4'], timestamp: '2026-07-14T09:30:00Z' },
  { id: 'log2', question: 'Quy định ngân sách tổ chức sự kiện tối đa là bao nhiêu?', answered: true, confidence: 92, sourceDocs: ['kd4'], timestamp: '2026-07-14T10:15:00Z' },
  { id: 'log3', question: 'Code War năm ngoái dùng công nghệ gì để chấm điểm?', answered: false, confidence: 42, sourceDocs: [], timestamp: '2026-07-13T14:20:00Z' },
  { id: 'log4', question: 'Workshop UI/UX của Art Club tổ chức ở đâu?', answered: false, confidence: 30, sourceDocs: [], timestamp: '2026-07-12T16:05:00Z' },
  { id: 'log5', question: 'Cách liên hệ nhà tài trợ cho sự kiện CLB?', answered: true, confidence: 88, sourceDocs: ['kd5'], timestamp: '2026-07-11T11:00:00Z' },
];

export const ATTENDANCE_BENEFITS: AttendanceBenefit[] = [
  { id: 'ab1', userId: '1', userName: 'Nguyễn Văn A', eventId: 'ep5', eventName: 'Spring Concert 2026', semesterId: 'su26', roleInEvent: 'Organizer', basePoints: 10, multiplier: 2.0, finalPoints: 20, status: 'committed', evidenceUrl: 'attendance-spring-concert.jpg', createdAt: '2026-02-20' },
  { id: 'ab2', userId: '2', userName: 'Trần Thị B', eventId: 'ep5', eventName: 'Spring Concert 2026', semesterId: 'su26', roleInEvent: 'Organizer', basePoints: 10, multiplier: 2.0, finalPoints: 20, status: 'committed', evidenceUrl: 'attendance-spring-concert.jpg', createdAt: '2026-02-20' },
  { id: 'ab3', userId: '3', userName: 'Lê Văn C', eventId: 'ep5', eventName: 'Spring Concert 2026', semesterId: 'su26', roleInEvent: 'Volunteer', basePoints: 10, multiplier: 1.5, finalPoints: 15, status: 'committed', evidenceUrl: 'attendance-spring-concert.jpg', createdAt: '2026-02-20' },
  { id: 'ab4', userId: '5', userName: 'Hoàng Văn E', eventId: 'ep5', eventName: 'Spring Concert 2026', semesterId: 'su26', roleInEvent: 'Participant', basePoints: 10, multiplier: 1.0, finalPoints: 10, status: 'committed', evidenceUrl: 'attendance-spring-concert.jpg', createdAt: '2026-02-20' },
  { id: 'ab5', userId: '1', userName: 'Nguyễn Văn A', eventId: 'ep1', eventName: 'Code War 2026', semesterId: 'su26', roleInEvent: 'Organizer', basePoints: 10, multiplier: 2.0, finalPoints: 20, status: 'pending', createdAt: '2026-07-15' },
  { id: 'ab6', userId: '2', userName: 'Trần Thị B', eventId: 'ep1', eventName: 'Code War 2026', semesterId: 'su26', roleInEvent: 'Organizer', basePoints: 10, multiplier: 2.0, finalPoints: 20, status: 'pending', createdAt: '2026-07-15' },
  { id: 'ab7', userId: '3', userName: 'Lê Văn C', eventId: 'ep1', eventName: 'Code War 2026', semesterId: 'su26', roleInEvent: 'Volunteer', basePoints: 10, multiplier: 1.5, finalPoints: 15, status: 'pending', createdAt: '2026-07-15' },
  { id: 'ab8', userId: '5', userName: 'Hoàng Văn E', eventId: 'ep1', eventName: 'Code War 2026', semesterId: 'su26', roleInEvent: 'Participant', basePoints: 10, multiplier: 1.0, finalPoints: 10, status: 'pending', createdAt: '2026-07-15' },
];

export const POINT_CORRECTION_REQUESTS: PointCorrectionRequest[] = [
  {
    id: 'pcr1', eventId: 'ep5', eventName: 'Spring Concert 2026',
    userId: '3', userName: 'Lê Văn C', requestedBy: 'Trần Thị B',
    reason: 'Vai trò của Lê Văn C trong sự kiện thực tế là Organizer, không phải Volunteer. Có biên bản phân công ban tổ chức đính kèm.',
    currentPoints: 15, correctedPoints: 20, status: 'Pending',
    createdAt: '2026-07-10', slaDeadline: '2026-07-17',
  },
];

export const CLOSED_EDIT_REQUESTS: ClosedEditRequest[] = [
  {
    id: 'cer1', eventId: 'ep5', eventName: 'Spring Concert 2026',
    requestedBy: 'Nguyễn Văn A',
    reason: 'Số người tham dự thực tế ghi nhận sai trong báo cáo. Thực tế là 210 người thay vì 198 người như ghi trong form. Cần sửa để điểm phong trào tính chính xác cho kỳ sau.',
    status: 'Pending', createdAt: '2026-07-12', slaDeadline: '2026-07-19',
  },
];

export const SUCCESSION_REQUESTS: SuccessionRequest[] = [
  {
    id: 'sr1', clubId: '2', clubName: 'Melody Club', type: 'vice_leader',
    candidateId: '5', candidateName: 'Hoàng Văn E', nominatedBy: 'Leader Melody Club',
    reason: 'Vice Leader cũ (Lê Thị C) đã bị đình chỉ học vì vi phạm quy chế sinh viên. Đề xuất thành viên Hoàng Văn E lên làm Vice Leader mới vì có kinh nghiệm tổ chức sự kiện tốt và được BĐH tin tưởng.',
    status: 'Pending', createdAt: '2026-07-13', deadline: '2026-07-15T12:00:00Z',
  },
];
