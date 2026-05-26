import { ReactNode, useState } from "react";
import { useRole, Role } from "../hooks/use-role";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { LoginModal } from "./login-modal";

const ROLE_META: Record<Role, { defaultName: string; email: string; color: string }> = {
  guest:   { defaultName: "Khách",          email: "",                      color: "" },
  member:  { defaultName: "Nguyễn Văn An",  email: "an@gmail.com",          color: "bg-blue-100 text-blue-700" },
  manager: { defaultName: "Trần Thị Mai",   email: "mai@gmail.com",         color: "bg-orange-100 text-orange-700" },
  icpdp:   { defaultName: "Lê Minh Tuấn",  email: "icpdp@gmail.com",       color: "bg-red-100 text-red-700" },
  admin:   { defaultName: "Lê Văn Hùng",   email: "admin@gmail.com",       color: "bg-zinc-200 text-zinc-700" },
  alumni:  { defaultName: "Phạm Hồng Anh", email: "anh@gmail.com",         color: "bg-green-100 text-green-700" },
};

const ROLE_BADGE: Record<Role, string> = {
  guest:   "",
  member:  "Sinh Viên",
  manager: "Quản Lý CLB",
  icpdp:   "Cán bộ IC-PDP",
  admin:   "Quản Trị Viên",
  alumni:  "Cựu Sinh Viên",
};

const PROFILE_PATH: Record<Role, string> = {
  guest:   "/",
  member:  "/profile",
  manager: "/profile",
  icpdp:   "/profile",
  admin:   "/profile",
  alumni:  "/alumni/profile",
};

const IcoHome     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const IcoUsers    = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IcoCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IcoBell     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
const IcoBook     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
const IcoChart    = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
const IcoGrad     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
const IcoUser     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IcoMsg      = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const IcoLogout   = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const IcoSettings = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
const IcoMenu     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const IcoClose    = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcoShield   = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const IcoStar     = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IcoShield2  = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>;
const IcoBrain    = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>;

const navItems: Record<Role, { path: string; label: string; icon: () => JSX.Element }[]> = {
  guest: [
    { path: "/",       label: "Trang Chủ",   icon: IcoHome },
    { path: "/clubs",  label: "Câu Lạc Bộ",  icon: IcoUsers },
    { path: "/events", label: "Sự Kiện",      icon: IcoCalendar },
  ],
  member: [
    { path: "/dashboard",     label: "Bảng Điều Khiển", icon: IcoHome },
    { path: "/clubs",         label: "Câu Lạc Bộ",      icon: IcoUsers },
    { path: "/events",        label: "Sự Kiện",          icon: IcoCalendar },
    { path: "/member/points", label: "Điểm Phong Trào",  icon: IcoStar },
    { path: "/notifications", label: "Thông Báo",        icon: IcoBell },
    { path: "/ai-assistant",  label: "Trợ Lý AI",        icon: IcoMsg },
    { path: "/profile",       label: "Hồ Sơ",            icon: IcoUser },
  ],
  manager: [
    { path: "/manager/dashboard",     label: "Tổng Quan",        icon: IcoHome },
    { path: "/manager/members",       label: "Thành Viên",        icon: IcoUsers },
    { path: "/manager/proposals",     label: "Đề Xuất Sự Kiện",  icon: IcoCalendar },
    { path: "/manager/points",        label: "Điểm Phong Trào",  icon: IcoStar },
    { path: "/manager/checkin",       label: "Điểm Danh",         icon: IcoCalendar },
    { path: "/manager/knowledge",     label: "Kho Tri Thức",      icon: IcoBook },
    { path: "/manager/announcements", label: "Thông Báo",         icon: IcoBell },
  ],
  icpdp: [
    { path: "/icpdp/dashboard",     label: "Tổng Quan",         icon: IcoHome },
    { path: "/icpdp/events",        label: "Phê Duyệt Sự Kiện", icon: IcoCalendar },
    { path: "/icpdp/clubs",         label: "Quản Lý CLB",       icon: IcoShield },
    { path: "/icpdp/governance",    label: "Quản Trị Ngoại Lệ", icon: IcoShield2 },
    { path: "/icpdp/knowledge",     label: "Tri Thức AI",        icon: IcoBook },
    { path: "/icpdp/announcements", label: "Thông Báo",          icon: IcoBell },
  ],
  admin: [
    { path: "/admin/dashboard",  label: "Tổng Quan Hệ Thống", icon: IcoHome },
    { path: "/admin/semesters",  label: "Quản Lý Học Kỳ",     icon: IcoCalendar },
    { path: "/admin/reports",    label: "Báo Cáo",             icon: IcoChart },
    { path: "/admin/config",     label: "Cấu Hình",            icon: IcoSettings },
  ],
  alumni: [
    { path: "/alumni/directory", label: "Danh Bạ Cựu SV",  icon: IcoGrad },
    { path: "/alumni/profile",   label: "Hồ Sơ Của Tôi",   icon: IcoUser },
    { path: "/alumni/mentorship",label: "Mentorship",        icon: IcoUsers },
    { path: "/alumni/ai-chat",   label: "Trợ Lý AI",        icon: IcoBrain },
  ],
};

export function Layout({ children }: { children: ReactNode }) {
  const { currentRole, currentUser, setRole, setCurrentUser } = useRole();
  const [location, setLocation] = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isGuest = currentRole === "guest";
  const currentNav = navItems[currentRole] || navItems.guest;
  const meta = ROLE_META[currentRole];
  const displayName = currentUser?.name ?? meta.defaultName;

  function handleLogout() {
    setRole("guest");
    setCurrentUser(null);
    setLocation("/");
  }

  function handleProfileClick() {
    setLocation(PROFILE_PATH[currentRole]);
  }

  if (isGuest) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" data-testid="link-logo">
              <span className="text-xl font-bold text-primary cursor-pointer select-none">FPTU Clubs</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {currentNav.map((item) => (
                <Link key={item.path} href={item.path}>
                  <span className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${location === item.path ? "bg-primary/10 text-primary" : "text-zinc-600 hover:text-primary hover:bg-primary/5"}`}>
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
            <div className="hidden md:flex items-center gap-2">
              <Link href="/register">
                <Button data-testid="button-register" variant="ghost" size="sm">Đăng ký</Button>
              </Link>
              <Button data-testid="button-open-login" size="sm" onClick={() => setLoginOpen(true)}>Đăng nhập</Button>
            </div>
            <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <IcoClose /> : <IcoMenu />}
            </button>
          </div>
          {mobileMenuOpen && (
            <div className="md:hidden border-t bg-white px-4 py-4 space-y-2">
              {currentNav.map((item) => (
                <Link key={item.path} href={item.path}>
                  <span className="block px-3 py-2 rounded-md text-sm font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}>{item.label}</span>
                </Link>
              ))}
              <div className="flex gap-2 pt-2 border-t">
                <Link href="/register" className="flex-1"><Button variant="outline" size="sm" className="w-full">Đăng ký</Button></Link>
                <Button size="sm" className="flex-1" onClick={() => { setLoginOpen(true); setMobileMenuOpen(false); }}>Đăng nhập</Button>
              </div>
            </div>
          )}
        </header>
        <main className="flex-1">{children}</main>
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-r flex flex-col shrink-0 sticky top-0 md:h-screen z-10">
        <div className="p-4 border-b">
          <Link href="/" data-testid="link-logo-sidebar">
            <span className="text-xl font-bold text-primary cursor-pointer">FPTU Clubs</span>
          </Link>
        </div>

        <button
          onClick={handleProfileClick}
          className="px-4 py-3 border-b bg-zinc-50 hover:bg-zinc-100 transition-colors text-left w-full"
          title="Xem hồ sơ cá nhân"
        >
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${meta.color}`}>
              {displayName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground">{ROLE_BADGE[currentRole]}</p>
            </div>
          </div>
        </button>

        <div className="p-4 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {currentNav.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? "bg-primary/10 text-primary font-medium" : "text-zinc-600 hover:bg-zinc-100"}`}>
                  <Icon />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t">
          <Button data-testid="button-logout" variant="outline" size="sm"
            className="w-full justify-start gap-2 text-zinc-600" onClick={handleLogout}>
            <IcoLogout />
            Đăng xuất
          </Button>
        </div>
      </aside>
      <main className="flex-1 w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
