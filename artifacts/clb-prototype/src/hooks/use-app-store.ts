import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CLUBS, Club,
  MEMBERS, Member,
  EVENT_PROPOSALS, EventProposal, ProposalStatus,
  KNOWLEDGE_DOCS, KnowledgeDocument,
  AI_AUDIT_LOG, AIChatAuditLog,
  ATTENDANCE_BENEFITS, AttendanceBenefit, EventRoleInEvent,
  POINT_CORRECTION_REQUESTS, PointCorrectionRequest,
  CLOSED_EDIT_REQUESTS, ClosedEditRequest,
  SUCCESSION_REQUESTS, SuccessionRequest,
  SEMESTERS, Semester,
  RECRUITMENT_APPLICATIONS, RecruitmentApplication, ApplicationStatus,
  NOTIFICATIONS, Notification,
} from '@/data/mockData';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'event' | 'deadline' | 'recruitment' | 'training' | 'general';
  target: 'all' | 'core' | 'pending' | 'leaders';
  sender: string;
  senderRole: 'manager' | 'icpdp' | 'admin';
  date: string;
}

export type ClubStatus = 'pending_approval' | 'active' | 'suspended' | 'dissolved';

export interface StoreClub extends Club {
  status: ClubStatus;
  foundedDate?: string;
  leaderName?: string;
  leaderId?: string;
  viceLeaderName?: string;
  viceLeaderId?: string;
  dissolvedDate?: string;
  dissolvedReason?: string;
  contactEmail?: string;
  contactPhone?: string;
  socialMedia?: string;
}

export interface LeaderSuccessionCase {
  id: string;
  clubId: string;
  clubName: string;
  reason: 'suspended' | 'expelled' | 'resigned' | 'graduated';
  formerLeaderName: string;
  viceCandidateName: string;
  viceCandidateId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  deadline: string;
  resolvedAt?: string;
}

const INITIAL_CLUBS: StoreClub[] = [
  ...CLUBS.map((c, i) => ({
    ...c,
    status: i === 5 ? 'suspended' : 'active',
  } as StoreClub)),
  {
    id: 'club-pending-1',
    name: 'CLB Robotics FPT',
    category: 'Kỹ thuật',
    description: 'Câu lạc bộ Robotics dành cho sinh viên yêu thích lập trình robot và tự động hóa.',
    memberCount: 0,
    recruiting: false,
    logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=robotics',
    status: 'pending_approval',
    foundedDate: new Date().toISOString().slice(0, 10),
    leaderName: 'Lê Văn Khoa',
  },
];

const INITIAL_LEADER_SUCCESSION: LeaderSuccessionCase[] = [
  {
    id: 'lsc-001',
    clubId: '2',
    clubName: 'FPTU Music Club',
    reason: 'suspended',
    formerLeaderName: 'Ngô Thị Hương',
    viceCandidateName: 'Phạm Minh Tuấn',
    viceCandidateId: 'mem-vl-001',
    status: 'Pending',
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    deadline: new Date(Date.now() + 66 * 3600 * 1000).toISOString(),
  },
];

export interface SystemConfig {
  key: string;
  label: string;
  value: string;
  description: string;
}

export interface ConfigChange {
  id: string;
  key: string;
  label: string;
  oldValue: string;
  newValue: string;
  actor: string;
  justification: string;
  timestamp: string;
}

export interface CheckinRecord {
  eventId: string;
  studentId: string;
  name: string;
  timestamp: string;
}

const INITIAL_CONFIGS: SystemConfig[] = [
  { key: 'max_event_budget', label: 'Ngân sách sự kiện tối đa (VND)', value: '10000000', description: 'BR-C05: Sự kiện vượt ngưỡng này bắt buộc phải đính kèm tài liệu kế hoạch tài chính chi tiết.' },
  { key: 'proposal_lead_days', label: 'Số ngày nộp đề xuất tối thiểu', value: '14', description: 'BR-C01: Mọi sự kiện phải nộp đề xuất trước ngày tổ chức ít nhất N ngày.' },
  { key: 'min_members_club', label: 'Số thành viên tối thiểu để công nhận CLB', value: '20', description: 'CLB được công nhận chính thức khi có ít nhất N thành viên đăng ký.' },
  { key: 'ai_confidence_threshold', label: 'Ngưỡng tin cậy AI (%)', value: '70', description: 'BR-E06: Câu trả lời AI dưới ngưỡng này sẽ được gắn cờ cần kiểm tra.' },
  { key: 'renewal_reminder_days', label: 'Số ngày nhắc gia hạn trước khi hết hạn', value: '14', description: 'BR-B01: Hệ thống nhắc thành viên gia hạn trước N ngày kết thúc học kỳ.' },
  { key: 'post_event_report_days', label: 'Thời hạn nộp báo cáo sau sự kiện (ngày)', value: '7', description: 'BR-C08: BĐH phải upload báo cáo tổng kết trong vòng N ngày sau khi sự kiện kết thúc.' },
  { key: 'point_multiplier_organizer', label: 'Hệ số điểm — Organizer', value: '2.0', description: 'BR-D03: Hệ số nhân điểm phong trào cho vai trò Ban tổ chức.' },
  { key: 'point_multiplier_volunteer', label: 'Hệ số điểm — Volunteer', value: '1.5', description: 'BR-D03: Hệ số nhân điểm phong trào cho vai trò Tình nguyện viên.' },
  { key: 'point_multiplier_participant', label: 'Hệ số điểm — Participant', value: '1.0', description: 'BR-D03: Hệ số nhân điểm phong trào cho vai trò Người tham dự.' },
  { key: 'min_points_benefit', label: 'Điểm tối thiểu để nhận quyền lợi cuối kỳ', value: '30', description: 'BR-D08: Thành viên cần đạt tối thiểu N điểm trong học kỳ để được nhận quyền lợi.' },
  { key: 'sla_escalation_days', label: 'SLA leo thang IC-PDP (ngày làm việc)', value: '5', description: 'BR-G02: Yêu cầu chưa được IC-PDP xử lý sau N ngày sẽ tự động leo thang lên Admin.' },
];

interface AppState {
  clubs: StoreClub[];
  members: Member[];
  proposals: EventProposal[];
  knowledgeDocs: KnowledgeDocument[];
  systemConfigs: SystemConfig[];
  configHistory: ConfigChange[];
  aiAuditLogs: AIChatAuditLog[];
  checkinRecords: CheckinRecord[];
  attendanceBenefits: AttendanceBenefit[];
  pointCorrectionRequests: PointCorrectionRequest[];
  closedEditRequests: ClosedEditRequest[];
  successionRequests: SuccessionRequest[];
  leaderSuccessionCases: LeaderSuccessionCase[];
  semesters: Semester[];

  addClub: (club: Omit<StoreClub, 'status' | 'memberCount'>) => void;
  approveClub: (id: string) => void;
  suspendClub: (id: string) => void;
  activateClub: (id: string) => void;
  dissolveClub: (id: string, reason: string) => void;

  addLeaderSuccessionCase: (c: Omit<LeaderSuccessionCase, 'id' | 'status' | 'createdAt' | 'deadline'>) => void;
  resolveLeaderSuccession: (id: string, action: 'approve' | 'reject') => void;
  icpdpDesignateViceLeader: (caseId: string, candidateName: string, candidateId: string) => void;

  approveMember: (id: string) => void;
  rejectMember: (id: string, reason: string) => void;
  archiveMembers: (ids: string[]) => void;
  renewMember: (id: string) => void;

  addProposal: (p: EventProposal) => void;
  addAttachmentToProposal: (proposalId: string, filename: string) => void;
  addFinanceAttachment: (proposalId: string, filename: string) => void;
  submitProposal: (id: string) => void;
  approveProposal: (id: string) => void;
  rejectProposal: (id: string, reason: string) => void;
  cancelProposal: (id: string, reason: string) => void;
  closeProposal: (id: string) => void;
  submitProposalReport: (id: string, reportUrl: string) => void;

  indexKnowledge: (id: string) => void;
  rejectKnowledge: (id: string, reason: string) => void;

  updateConfig: (key: string, newValue: string, actor: string, justification: string) => void;

  addCheckin: (record: CheckinRecord) => void;

  forcedLeaderExit: (clubId: string, actor: string) => void;

  addAttendanceBenefit: (benefit: Omit<AttendanceBenefit, 'id' | 'createdAt'>) => void;
  commitEventPoints: (eventId: string) => void;
  rollbackEventPoints: (eventId: string) => void;

  addPointCorrection: (req: Omit<PointCorrectionRequest, 'id' | 'status' | 'createdAt' | 'slaDeadline'>) => void;
  approvePointCorrection: (id: string) => void;
  rejectPointCorrection: (id: string, reason: string) => void;

  addClosedEditRequest: (req: Omit<ClosedEditRequest, 'id' | 'status' | 'createdAt' | 'slaDeadline'>) => void;
  approveClosedEditRequest: (id: string) => void;
  rejectClosedEditRequest: (id: string) => void;

  addSuccessionRequest: (req: Omit<SuccessionRequest, 'id' | 'status' | 'createdAt'>) => void;
  approveSuccessionRequest: (id: string) => void;
  rejectSuccessionRequest: (id: string) => void;

  updateProposal: (id: string, updates: Partial<Pick<EventProposal, 'title' | 'description' | 'budget' | 'location' | 'startDate' | 'endDate' | 'capacity'>>) => void;
  promoteMember: (id: string, newRole: Member['role']) => void;
  removeMember: (id: string) => void;

  addSemester: (sem: Omit<Semester, 'id' | 'memberStats'>) => void;
  closeSemester: (id: string) => void;

  addAiAuditLog: (log: Omit<AIChatAuditLog, 'id'>) => void;

  announcements: Announcement[];
  notifications: Notification[];
  addAnnouncement: (a: Omit<Announcement, 'id' | 'date'>) => void;
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'date'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  recruitmentApplications: RecruitmentApplication[];
  saveApplicationDraft: (data: Omit<RecruitmentApplication, 'id' | 'createdAt' | 'status' | 'submittedAt'> & { existingId?: string }) => string;
  submitRecruitmentApplication: (id: string) => void;
  withdrawRecruitmentApplication: (id: string) => void;
  approveRecruitmentApplication: (id: string) => void;
  rejectRecruitmentApplication: (id: string, reason: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      clubs: INITIAL_CLUBS,
      members: MEMBERS,
      recruitmentApplications: RECRUITMENT_APPLICATIONS,
      proposals: EVENT_PROPOSALS,
      knowledgeDocs: KNOWLEDGE_DOCS,
      systemConfigs: INITIAL_CONFIGS,
      configHistory: [],
      aiAuditLogs: AI_AUDIT_LOG,
      checkinRecords: [],
      attendanceBenefits: ATTENDANCE_BENEFITS,
      pointCorrectionRequests: POINT_CORRECTION_REQUESTS,
      closedEditRequests: CLOSED_EDIT_REQUESTS,
      successionRequests: SUCCESSION_REQUESTS,
      leaderSuccessionCases: INITIAL_LEADER_SUCCESSION,
      semesters: SEMESTERS,
      announcements: [],
      notifications: NOTIFICATIONS,

      addClub: (club) => set(s => ({
        clubs: [...s.clubs, {
          ...club,
          id: club.id ?? `club-${Date.now()}`,
          status: 'active' as ClubStatus,
          memberCount: 2,
        }],
      })),

      approveClub: (id) => set(s => ({
        clubs: s.clubs.map(c => c.id === id ? { ...c, status: 'active' as ClubStatus } : c),
      })),

      suspendClub: (id) => set(s => ({
        clubs: s.clubs.map(c => c.id === id ? { ...c, status: 'suspended' as ClubStatus } : c),
      })),

      activateClub: (id) => set(s => ({
        clubs: s.clubs.map(c => c.id === id ? { ...c, status: 'active' as ClubStatus } : c),
      })),

      dissolveClub: (id, reason) => set(s => {
        const club = s.clubs.find(c => c.id === id);
        if (!club) return s;
        return {
          clubs: s.clubs.map(c => c.id === id
            ? { ...c, status: 'dissolved' as ClubStatus, dissolvedDate: new Date().toISOString().slice(0, 10), dissolvedReason: reason }
            : c),
          knowledgeDocs: s.knowledgeDocs.map(d => d.clubId === id ? { ...d, aiStatus: 'internal' as const, isPublic: false } : d),
          members: s.members.map(m => ({ ...m, status: 'Alumni' as const })),
          proposals: s.proposals.map(p =>
            p.clubId === id && ['Pending PDP Approval', 'Draft', 'Approved'].includes(p.status)
              ? { ...p, status: 'Cancelled' as ProposalStatus, cancellationReason: `CLB giải thể: ${reason}` }
              : p
          ),
        };
      }),

      addLeaderSuccessionCase: (c) => set(s => ({
        leaderSuccessionCases: [{
          ...c,
          id: `lsc-${Date.now()}`,
          status: 'Pending' as const,
          createdAt: new Date().toISOString(),
          deadline: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
        }, ...s.leaderSuccessionCases],
      })),

      resolveLeaderSuccession: (id, action) => set(s => ({
        leaderSuccessionCases: s.leaderSuccessionCases.map(c =>
          c.id === id
            ? { ...c, status: action === 'approve' ? 'Approved' as const : 'Rejected' as const, resolvedAt: new Date().toISOString() }
            : c
        ),
        members: action === 'approve'
          ? s.members.map(m => {
            const cas = s.leaderSuccessionCases.find(c => c.id === id);
            if (!cas) return m;
            if (m.role === 'Leader') return { ...m, role: 'Member' as const };
            if (m.id === cas.viceCandidateId) return { ...m, role: 'Leader' as const };
            return m;
          })
          : s.members,
      })),

      icpdpDesignateViceLeader: (caseId, candidateName, candidateId) => set(s => ({
        leaderSuccessionCases: s.leaderSuccessionCases.map(c =>
          c.id === caseId
            ? { ...c, viceCandidateName: candidateName, viceCandidateId: candidateId }
            : c
        ),
        successionRequests: [...s.successionRequests, {
          id: `sr-${Date.now()}`,
          clubId: s.leaderSuccessionCases.find(c => c.id === caseId)?.clubId ?? '',
          clubName: s.leaderSuccessionCases.find(c => c.id === caseId)?.clubName ?? '',
          type: 'vice_leader' as const,
          candidateId,
          candidateName,
          nominatedBy: 'IC-PDP (chủ động chỉ định)',
          reason: 'Leader không đề xuất trong 24h — IC-PDP chủ động chỉ định theo BR-G04',
          status: 'Approved' as const,
          createdAt: new Date().toISOString(),
          deadline: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        }],
      })),

      approveMember: (id) => set(s => ({
        members: s.members.map(m => m.id === id ? { ...m, status: 'Active' as const } : m),
      })),

      rejectMember: (id, _reason) => set(s => ({
        members: s.members.filter(m => m.id !== id),
      })),

      archiveMembers: (ids) => set(s => ({
        members: s.members.map(m => ids.includes(m.id) ? { ...m, status: 'Alumni' as const } : m),
      })),

      renewMember: (id) => set(s => ({
        members: s.members.map(m => m.id === id ? { ...m, status: 'Active' as const } : m),
      })),

      addProposal: (p) => set(s => ({ proposals: [p, ...s.proposals] })),

      addAttachmentToProposal: (proposalId, filename) => set(s => ({
        proposals: s.proposals.map(p => p.id === proposalId
          ? { ...p, attachments: [...(p.attachments ?? []), filename] }
          : p),
      })),

      addFinanceAttachment: (proposalId, filename) => set(s => ({
        proposals: s.proposals.map(p => p.id === proposalId
          ? { ...p, financeAttachment: filename, attachments: [...(p.attachments ?? []), filename] }
          : p),
      })),

      submitProposal: (id) => set(s => ({
        proposals: s.proposals.map(p => p.id === id
          ? { ...p, status: 'Pending PDP Approval' as ProposalStatus, submittedDate: new Date().toISOString().slice(0, 10) }
          : p),
      })),

      approveProposal: (id) => set(s => ({
        proposals: s.proposals.map(p => p.id === id ? { ...p, status: 'Approved' as ProposalStatus } : p),
      })),

      rejectProposal: (id, reason) => set(s => ({
        proposals: s.proposals.map(p => p.id === id ? { ...p, status: 'Draft' as ProposalStatus, rejectionFeedback: reason } : p),
      })),

      cancelProposal: (id, reason) => set(s => ({
        proposals: s.proposals.map(p => p.id === id
          ? { ...p, status: 'Cancelled' as ProposalStatus, cancellationReason: reason, activityPointsReleased: false }
          : p),
      })),

      closeProposal: (id) => set(s => ({
        proposals: s.proposals.map(p => p.id === id ? { ...p, status: 'Closed' as ProposalStatus, activityPointsReleased: true } : p),
      })),

      submitProposalReport: (id, reportUrl) => set(s => ({
        proposals: s.proposals.map(p => p.id === id ? { ...p, status: 'Post-Event Reported' as ProposalStatus, reportUrl } : p),
      })),

      indexKnowledge: (id) => set(s => ({
        knowledgeDocs: s.knowledgeDocs.map(d => d.id === id ? { ...d, aiStatus: 'indexed' as const, isPublic: true } : d),
      })),

      rejectKnowledge: (id, reason) => set(s => ({
        knowledgeDocs: s.knowledgeDocs.map(d => d.id === id ? { ...d, aiStatus: 'rejected' as const, aiRejectionReason: reason } : d),
      })),

      updateConfig: (key, newValue, actor, justification) => {
        const { systemConfigs, configHistory } = get();
        const cfg = systemConfigs.find(c => c.key === key);
        if (!cfg) return;
        const change: ConfigChange = {
          id: `ch-${Date.now()}`,
          key,
          label: cfg.label,
          oldValue: cfg.value,
          newValue,
          actor,
          justification,
          timestamp: new Date().toISOString(),
        };
        set({
          systemConfigs: systemConfigs.map(c => c.key === key ? { ...c, value: newValue } : c),
          configHistory: [change, ...configHistory],
        });
      },

      addCheckin: (record) => set(s => ({
        checkinRecords: [...s.checkinRecords, record],
      })),

      forcedLeaderExit: (_clubId, actor) => {
        const change: ConfigChange = {
          id: `forced-${Date.now()}`,
          key: 'leader_succession',
          label: 'Emergency Leader Exit',
          oldValue: 'Leader: Nguyễn Văn A',
          newValue: 'Acting Leader: Trần Thị B (Vice → Leader)',
          actor,
          justification: 'Emergency forced exit triggered by Admin',
          timestamp: new Date().toISOString(),
        };
        set(s => ({
          members: s.members.map(m => {
            if (m.role === 'Leader') return { ...m, role: 'Member' as const };
            if (m.role === 'Vice Leader') return { ...m, role: 'Leader' as const };
            return m;
          }),
          configHistory: [change, ...s.configHistory],
        }));
      },

      addAttendanceBenefit: (benefit) => {
        const { systemConfigs, attendanceBenefits } = get();
        const duplicate = attendanceBenefits.find(b => b.userId === benefit.userId && b.eventId === benefit.eventId && b.status !== 'rolled_back');
        if (duplicate) return;
        const multiplierKey = `point_multiplier_${benefit.roleInEvent.toLowerCase()}` as string;
        const configMultiplier = systemConfigs.find(c => c.key === multiplierKey);
        const multiplier = configMultiplier ? parseFloat(configMultiplier.value) : benefit.multiplier;
        const newBenefit: AttendanceBenefit = {
          ...benefit,
          id: `ab-${Date.now()}`,
          multiplier,
          finalPoints: Math.round(benefit.basePoints * multiplier),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set(s => ({ attendanceBenefits: [...s.attendanceBenefits, newBenefit] }));
      },

      commitEventPoints: (eventId) => set(s => ({
        attendanceBenefits: s.attendanceBenefits.map(b =>
          b.eventId === eventId && b.status === 'pending' ? { ...b, status: 'committed' as const } : b
        ),
      })),

      rollbackEventPoints: (eventId) => set(s => ({
        attendanceBenefits: s.attendanceBenefits.map(b =>
          b.eventId === eventId && b.status === 'pending' ? { ...b, status: 'rolled_back' as const } : b
        ),
      })),

      addPointCorrection: (req) => {
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + 5);
        const newReq: PointCorrectionRequest = {
          ...req,
          id: `pcr-${Date.now()}`,
          status: 'Pending',
          createdAt: new Date().toISOString().slice(0, 10),
          slaDeadline: deadline.toISOString().slice(0, 10),
        };
        set(s => ({ pointCorrectionRequests: [newReq, ...s.pointCorrectionRequests] }));
      },

      approvePointCorrection: (id) => set(s => ({
        pointCorrectionRequests: s.pointCorrectionRequests.map(r => r.id === id ? { ...r, status: 'Approved' as const } : r),
        attendanceBenefits: s.attendanceBenefits.map(b => {
          const req = s.pointCorrectionRequests.find(r => r.id === id);
          if (!req) return b;
          if (b.userId === req.userId && b.eventId === req.eventId) {
            return { ...b, finalPoints: req.correctedPoints };
          }
          return b;
        }),
      })),

      rejectPointCorrection: (id, reason) => set(s => ({
        pointCorrectionRequests: s.pointCorrectionRequests.map(r => r.id === id ? { ...r, status: 'Rejected' as const, rejectionReason: reason } : r),
      })),

      addClosedEditRequest: (req) => {
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + 5);
        const newReq: ClosedEditRequest = {
          ...req,
          id: `cer-${Date.now()}`,
          status: 'Pending',
          createdAt: new Date().toISOString().slice(0, 10),
          slaDeadline: deadline.toISOString().slice(0, 10),
        };
        set(s => ({ closedEditRequests: [newReq, ...s.closedEditRequests] }));
      },

      approveClosedEditRequest: (id) => {
        const token = `OVERRIDE-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
        set(s => ({
          closedEditRequests: s.closedEditRequests.map(r =>
            r.id === id ? { ...r, status: 'Approved' as const, overrideToken: token, tokenExpiresAt: expiresAt } : r
          ),
        }));
      },

      rejectClosedEditRequest: (id) => set(s => ({
        closedEditRequests: s.closedEditRequests.map(r => r.id === id ? { ...r, status: 'Rejected' as const } : r),
      })),

      addSuccessionRequest: (req) => {
        const newReq: SuccessionRequest = {
          ...req,
          id: `sr-${Date.now()}`,
          status: 'Pending',
          createdAt: new Date().toISOString(),
        };
        set(s => ({ successionRequests: [newReq, ...s.successionRequests] }));
      },

      approveSuccessionRequest: (id) => set(s => ({
        successionRequests: s.successionRequests.map(r => r.id === id ? { ...r, status: 'Approved' as const } : r),
      })),

      rejectSuccessionRequest: (id) => set(s => ({
        successionRequests: s.successionRequests.map(r => r.id === id ? { ...r, status: 'Rejected' as const } : r),
      })),

      updateProposal: (id, updates) => set(s => ({
        proposals: s.proposals.map(p => p.id === id ? { ...p, ...updates } : p),
      })),

      promoteMember: (id, newRole) => set(s => ({
        members: s.members.map(m => m.id === id ? { ...m, role: newRole } : m),
      })),

      removeMember: (id) => set(s => ({
        members: s.members.filter(m => m.id !== id),
      })),

      addSemester: (sem) => {
        const newSem: Semester = {
          ...sem,
          id: sem.code.toLowerCase(),
          memberStats: { total: 0, active: 0, pendingRenewal: 0, transitionedToAlumnus: 0 },
        };
        set(s => ({ semesters: [newSem, ...s.semesters] }));
      },

      closeSemester: (id) => set(s => ({
        semesters: s.semesters.map(sem => sem.id === id ? { ...sem, status: 'frozen' as const } : sem),
      })),

      addAiAuditLog: (log) => set(s => ({
        aiAuditLogs: [{ ...log, id: `al-${Date.now()}` }, ...s.aiAuditLogs],
      })),

      addAnnouncement: (a) => {
        const newAnnouncement: Announcement = {
          ...a,
          id: `ann-${Date.now()}`,
          date: new Date().toISOString(),
        };
        const newNotification: Notification = {
          id: `notif-ann-${Date.now()}`,
          title: newAnnouncement.title,
          content: newAnnouncement.content,
          type: newAnnouncement.type === 'general' ? 'event' : newAnnouncement.type as Notification['type'],
          read: false,
          date: newAnnouncement.date,
        };
        set(s => ({
          announcements: [newAnnouncement, ...s.announcements],
          notifications: [newNotification, ...s.notifications],
        }));
      },

      addNotification: (n) => set(s => ({
        notifications: [{
          ...n,
          id: `notif-${Date.now()}`,
          read: false,
          date: new Date().toISOString(),
        }, ...s.notifications],
      })),

      markNotificationRead: (id) => set(s => ({
        notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n),
      })),

      markAllNotificationsRead: () => set(s => ({
        notifications: s.notifications.map(n => ({ ...n, read: true })),
      })),

      saveApplicationDraft: (data) => {
        const { recruitmentApplications } = get();
        if (data.existingId) {
          set(s => ({
            recruitmentApplications: s.recruitmentApplications.map(a =>
              a.id === data.existingId
                ? { ...a, ...data, status: 'Draft' as ApplicationStatus }
                : a
            ),
          }));
          return data.existingId;
        }
        const existing = recruitmentApplications.find(
          a => a.userId === data.userId && a.clubId === data.clubId && a.semesterId === data.semesterId
        );
        if (existing) {
          set(s => ({
            recruitmentApplications: s.recruitmentApplications.map(a =>
              a.id === existing.id
                ? { ...a, ...data, status: 'Draft' as ApplicationStatus }
                : a
            ),
          }));
          return existing.id;
        }
        const newId = `ra-${Date.now()}`;
        const newApp: RecruitmentApplication = {
          ...data,
          id: newId,
          status: 'Draft',
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set(s => ({ recruitmentApplications: [newApp, ...s.recruitmentApplications] }));
        return newId;
      },

      submitRecruitmentApplication: (id) => set(s => ({
        recruitmentApplications: s.recruitmentApplications.map(a =>
          a.id === id
            ? { ...a, status: 'Submitted' as ApplicationStatus, submittedAt: new Date().toISOString().slice(0, 10) }
            : a
        ),
      })),

      withdrawRecruitmentApplication: (id) => set(s => ({
        recruitmentApplications: s.recruitmentApplications.filter(a => a.id !== id),
      })),

      approveRecruitmentApplication: (id) => {
        const { recruitmentApplications, members } = get();
        const app = recruitmentApplications.find(a => a.id === id);
        if (!app) return;
        const alreadyMember = members.find(m => m.email === app.userEmail);
        if (!alreadyMember) {
          const newMember: Member = {
            id: `m-${Date.now()}`,
            name: app.fullName,
            email: app.userEmail,
            role: 'Member',
            status: 'Active',
            joinDate: new Date().toISOString().slice(0, 10),
          };
          set(s => ({
            members: [...s.members, newMember],
            recruitmentApplications: s.recruitmentApplications.map(a =>
              a.id === id ? { ...a, status: 'Approved' as ApplicationStatus } : a
            ),
          }));
        } else {
          set(s => ({
            recruitmentApplications: s.recruitmentApplications.map(a =>
              a.id === id ? { ...a, status: 'Approved' as ApplicationStatus } : a
            ),
          }));
        }
      },

      rejectRecruitmentApplication: (id, reason) => set(s => ({
        recruitmentApplications: s.recruitmentApplications.map(a =>
          a.id === id
            ? { ...a, status: 'Rejected' as ApplicationStatus, rejectionReason: reason }
            : a
        ),
      })),
    }),
    {
      name: 'clb-app-store',
      version: 2,
    }
  )
);
