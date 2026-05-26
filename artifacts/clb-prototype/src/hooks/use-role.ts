import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAppStore } from './use-app-store';

export type Role = 'guest' | 'member' | 'manager' | 'admin' | 'icpdp' | 'alumni';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  studentId?: string;
  major?: string;
  phone?: string;
  joinedClubs: string[];
  pendingClubs: string[];
  joinDate: string;
  activityHistory?: { date: string; title: string; sub: string }[];
}

interface RoleState {
  currentRole: Role;
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  setRole: (role: Role) => void;
  setCurrentUser: (user: UserAccount | null) => void;
  registerAccount: (user: Omit<UserAccount, 'id' | 'joinDate' | 'joinedClubs' | 'pendingClubs' | 'activityHistory'>) => { ok: boolean; error?: string };
  loginWithCredentials: (email: string, password: string) => { ok: boolean; error?: string };
  updateProfile: (updates: Partial<UserAccount>) => void;
  promoteToManager: (userId: string, clubId: string) => void;
  applyToClub: (clubId: string) => void;
  withdrawFromClub: (clubId: string) => void;
  acceptToClub: (clubId: string) => void;
  acceptUserToClub: (userId: string, clubId: string) => void;
  logout: () => void;
}

const SEED_ACCOUNTS: UserAccount[] = [
  {
    id: 'demo-member', name: 'Nguyễn Văn An', email: 'an@gmail.com', password: '123456',
    role: 'member', studentId: 'SE123456', major: 'Kỹ thuật phần mềm', phone: '0987 654 321',
    joinedClubs: ['1'], pendingClubs: [], joinDate: '2022-09-01',
    activityHistory: [
      { date: 'Tháng 5, 2026', title: 'Tham gia sự kiện "Tech Talk: AI & LLM"', sub: 'Đã check-in' },
      { date: 'Tháng 9, 2022', title: 'Gia nhập FPTU IT Club', sub: 'Vai trò: Thành viên' },
    ],
  },
  {
    id: 'demo-manager', name: 'Trần Thị Mai', email: 'mai@gmail.com', password: '123456',
    role: 'manager', studentId: 'SE234567', major: 'Kỹ thuật phần mềm', phone: '0912 345 678',
    joinedClubs: ['1'], pendingClubs: [], joinDate: '2021-09-01',
    activityHistory: [],
  },
  {
    id: 'demo-admin', name: 'Lê Văn Hùng', email: 'admin@gmail.com', password: '123456',
    role: 'admin', joinedClubs: [], pendingClubs: [], joinDate: '2020-01-01',
    activityHistory: [],
  },
  {
    id: 'demo-icpdp', name: 'Lê Minh Tuấn', email: 'icpdp@gmail.com', password: '123456',
    role: 'icpdp', joinedClubs: [], pendingClubs: [], joinDate: '2020-01-01',
    activityHistory: [],
  },
  {
    id: 'demo-alumni', name: 'Phạm Hồng Anh', email: 'anh@gmail.com', password: '123456',
    role: 'alumni', joinedClubs: [], pendingClubs: [], joinDate: '2018-09-01',
    activityHistory: [],
  },
];

export const useRole = create<RoleState>()(
  persist(
    (set, get) => ({
      currentRole: 'guest',
      currentUser: null,
      accounts: SEED_ACCOUNTS,

      setRole: (role) => set({ currentRole: role }),
      setCurrentUser: (user) => set({ currentUser: user, currentRole: user?.role ?? 'guest' }),

      registerAccount: (userData) => {
        const { accounts } = get();
        if (accounts.find(a => a.email.toLowerCase() === userData.email.toLowerCase())) {
          return { ok: false, error: 'Email này đã được đăng ký.' };
        }
        const today = new Date().toISOString().slice(0, 10);
        const newUser: UserAccount = {
          ...userData,
          id: `user-${Date.now()}`,
          joinDate: today,
          joinedClubs: ['1'],
          pendingClubs: [],
          activityHistory: [
            { date: 'Hôm nay', title: 'Tạo tài khoản thành công', sub: 'Chào mừng bạn đến với hệ thống CLB FPTU' },
            { date: 'Hôm nay', title: 'Tham gia FPTU IT Club', sub: 'Vai trò: Thành viên mới' },
            { date: 'Tháng 5, 2026', title: 'Tham dự Tech Talk: AI & LLM', sub: 'Check-in thành công — 10 điểm phong trào' },
            { date: 'Tháng 4, 2026', title: 'Tham dự Code War 2026', sub: 'Vai trò: Người tham dự — 10 điểm phong trào' },
          ],
        };
        set(s => ({ accounts: [...s.accounts, newUser] }));

        // Seed sample activity points for the new user
        const store = useAppStore.getState();
        store.addAttendanceBenefit({
          userId: newUser.id,
          userName: newUser.name,
          eventId: 'ep3',
          eventName: 'Tech Talk: AI & LLM',
          semesterId: 'su26',
          roleInEvent: 'Participant',
          basePoints: 10,
          multiplier: 1.0,
          finalPoints: 10,
          status: 'committed',
        });
        store.addAttendanceBenefit({
          userId: newUser.id,
          userName: newUser.name,
          eventId: 'ep1',
          eventName: 'Code War 2026',
          semesterId: 'su26',
          roleInEvent: 'Participant',
          basePoints: 10,
          multiplier: 1.0,
          finalPoints: 10,
          status: 'pending',
        });

        // Add a welcome notification specific to the new user
        useAppStore.setState(s => ({
          notifications: [
            {
              id: `notif-welcome-${newUser.id}`,
              title: 'Chào mừng bạn đến với FPTU Clubs!',
              content: `Tài khoản ${newUser.email} đã được tạo thành công. Bạn đã được thêm vào FPTU IT Club. Hãy khám phá các sự kiện và tài liệu nhé!`,
              type: 'recruitment' as const,
              read: false,
              date: new Date().toISOString(),
            },
            ...s.notifications,
          ],
        }));

        return { ok: true };
      },

      loginWithCredentials: (email, password) => {
        const { accounts } = get();
        const found = accounts.find(
          a => a.email.toLowerCase() === email.toLowerCase() && a.password === password
        );
        if (!found) return { ok: false, error: 'Email hoặc mật khẩu không đúng.' };
        set({ currentUser: found, currentRole: found.role });
        return { ok: true };
      },

      updateProfile: (updates) => {
        const { currentUser, accounts } = get();
        if (!currentUser) return;
        const updated = { ...currentUser, ...updates };
        set({
          currentUser: updated,
          accounts: accounts.map(a => a.id === updated.id ? updated : a),
        });
      },

      promoteToManager: (userId, clubId) => set(s => ({
        accounts: s.accounts.map(a =>
          a.id === userId
            ? { ...a, role: 'manager' as Role, joinedClubs: [...a.joinedClubs, clubId] }
            : a
        ),
        currentUser: s.currentUser?.id === userId
          ? { ...s.currentUser, role: 'manager' as Role, joinedClubs: [...s.currentUser.joinedClubs, clubId] }
          : s.currentUser,
      })),

      applyToClub: (clubId) => {
        const { currentUser } = get();
        if (!currentUser) return;
        if (currentUser.joinedClubs.includes(clubId) || currentUser.pendingClubs.includes(clubId)) return;
        get().updateProfile({ pendingClubs: [...currentUser.pendingClubs, clubId] });
      },

      withdrawFromClub: (clubId) => {
        const { currentUser } = get();
        if (!currentUser) return;
        get().updateProfile({ pendingClubs: currentUser.pendingClubs.filter(id => id !== clubId) });
      },

      acceptToClub: (clubId) => {
        const { currentUser } = get();
        if (!currentUser) return;
        get().updateProfile({
          joinedClubs: [...currentUser.joinedClubs, clubId],
          pendingClubs: currentUser.pendingClubs.filter(id => id !== clubId),
        });
      },

      acceptUserToClub: (userId, clubId) => {
        const { accounts, currentUser } = get();
        const target = accounts.find(a => a.id === userId);
        if (!target) return;
        if (target.joinedClubs.includes(clubId)) return;
        const updated = {
          ...target,
          joinedClubs: [...target.joinedClubs, clubId],
          pendingClubs: target.pendingClubs.filter(id => id !== clubId),
        };
        set(s => ({
          accounts: s.accounts.map(a => a.id === userId ? updated : a),
          currentUser: currentUser?.id === userId ? updated : currentUser,
        }));
      },

      logout: () => set({ currentUser: null, currentRole: 'guest' }),
    }),
    {
      name: 'clb-role-store',
      partialize: (state) => ({
        currentRole: state.currentRole,
        currentUser: state.currentUser,
        accounts: state.accounts,
      }),
    }
  )
);
