import { useState } from "react";
import { useRole, Role } from "../hooks/use-role";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle, Loader2, LogIn, Eye, EyeOff } from "lucide-react";

const DEMO_ACCOUNTS = [
  { name: "Nguyễn Văn An",  role: "member"  as Role, email: "an@gmail.com",     description: "Sinh viên · IT Club",   badge: "Thành viên",    color: "bg-blue-50 border-blue-200 hover:bg-blue-100",   badgeClass: "bg-blue-500 text-white",   redirect: "/dashboard" },
  { name: "Trần Thị Mai",   role: "manager" as Role, email: "mai@gmail.com",    description: "Chủ nhiệm CLB IT",     badge: "Quản lý CLB",   color: "bg-orange-50 border-orange-200 hover:bg-orange-100", badgeClass: "bg-orange-100 text-orange-700", redirect: "/manager/dashboard" },
  { name: "Lê Minh Tuấn",   role: "icpdp"   as Role, email: "icpdp@gmail.com",  description: "Cán bộ IC-PDP",        badge: "IC-PDP",        color: "bg-red-50 border-red-200 hover:bg-red-100",      badgeClass: "bg-red-100 text-red-700",     redirect: "/icpdp/dashboard" },
  { name: "Lê Văn Hùng",    role: "admin"   as Role, email: "admin@gmail.com",  description: "Quản trị hệ thống",   badge: "Quản trị viên", color: "bg-zinc-50 border-zinc-200 hover:bg-zinc-100",   badgeClass: "bg-zinc-200 text-zinc-700",   redirect: "/admin/dashboard" },
  { name: "Phạm Hồng Anh",  role: "alumni"  as Role, email: "anh@gmail.com",    description: "Cựu sinh viên K17",   badge: "Cựu sinh viên", color: "bg-green-50 border-green-200 hover:bg-green-100", badgeClass: "bg-green-100 text-green-700", redirect: "/alumni/directory" },
];

const ROLE_REDIRECT: Record<Role, string> = {
  guest:   "/",
  member:  "/dashboard",
  manager: "/manager/dashboard",
  icpdp:   "/icpdp/dashboard",
  admin:   "/admin/dashboard",
  alumni:  "/alumni/directory",
};

interface LoginModalProps { open: boolean; onClose: () => void; }

export function LoginModal({ open, onClose }: LoginModalProps) {
  const { loginWithCredentials, registerAccount, setCurrentUser, accounts } = useRole();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass,  setLoginPass]  = useState("");
  const [loginError, setLoginError] = useState("");
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);

  // Register state
  const [regName,  setRegName]  = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass,  setRegPass]  = useState("");
  const [regPass2, setRegPass2] = useState("");
  const [regError, setRegError] = useState("");
  const [regDone,  setRegDone]  = useState(false);

  function handleClose() {
    setLoginEmail(""); setLoginPass(""); setLoginError("");
    setRegName(""); setRegEmail(""); setRegPass(""); setRegPass2(""); setRegError(""); setRegDone(false);
    setTab('login'); setLoading(false); onClose();
  }

  function handleDemoLogin(account: typeof DEMO_ACCOUNTS[number]) {
    const found = accounts.find(a => a.email === account.email);
    if (found) setCurrentUser(found);
    setLocation(account.redirect);
    handleClose();
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(""); setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = loginWithCredentials(loginEmail.trim(), loginPass);
    setLoading(false);
    if (!result.ok) { setLoginError(result.error ?? "Đăng nhập thất bại."); return; }
    const user = accounts.find(a => a.email.toLowerCase() === loginEmail.trim().toLowerCase());
    if (user) setLocation(ROLE_REDIRECT[user.role]);
    handleClose();
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    if (!regName.trim())  { setRegError("Vui lòng nhập họ và tên."); return; }
    if (!regEmail.includes('@')) { setRegError("Email không hợp lệ."); return; }
    if (regPass.length < 6)     { setRegError("Mật khẩu phải có ít nhất 6 ký tự."); return; }
    if (regPass !== regPass2)   { setRegError("Mật khẩu xác nhận không khớp."); return; }
    const result = registerAccount({ name: regName.trim(), email: regEmail.trim().toLowerCase(), password: regPass, role: 'member' });
    if (!result.ok) { setRegError(result.error ?? "Đăng ký thất bại."); return; }
    setRegDone(true);
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">FPTU Clubs</DialogTitle>
        </DialogHeader>

        {/* Tab switcher */}
        <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl">
          {(['login', 'register'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-white shadow' : 'text-zinc-500 hover:text-zinc-700'}`}>
              {t === 'login' ? 'Đăng nhập' : 'Đăng ký'}
            </button>
          ))}
        </div>

        {/* LOGIN TAB */}
        {tab === 'login' && (
          <div className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input data-testid="input-login-email" type="email" placeholder="email@gmail.com"
                  value={loginEmail} onChange={e => { setLoginEmail(e.target.value); setLoginError(""); }} required />
              </div>
              <div className="space-y-1.5">
                <Label>Mật khẩu</Label>
                <div className="relative">
                  <Input data-testid="input-login-password" type={showPass ? "text" : "password"} placeholder="••••••"
                    value={loginPass} onChange={e => { setLoginPass(e.target.value); setLoginError(""); }} required />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                    {showPass
                      ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    }
                  </button>
                </div>
              </div>
              {loginError && (
                <p className="text-xs text-destructive flex items-start gap-1">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />{loginError}
                </p>
              )}
              <Button type="submit" className="w-full gap-2" disabled={loading} data-testid="button-login-submit">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                Đăng nhập
              </Button>
            </form>

            <div className="relative my-1">
              <Separator />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-muted-foreground whitespace-nowrap">
                Đăng nhập nhanh (demo)
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {DEMO_ACCOUNTS.map((account) => (
                <button key={account.role} data-testid={`button-demo-${account.role}`}
                  onClick={() => handleDemoLogin(account)}
                  className={`w-full flex items-center justify-between border rounded-lg px-4 py-2.5 transition-colors cursor-pointer ${account.color}`}>
                  <div className="text-left">
                    <p className="font-semibold text-sm">{account.name}</p>
                    <p className="text-xs text-muted-foreground">{account.description} · {account.email}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ml-2 ${account.badgeClass}`}>
                    {account.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* REGISTER TAB */}
        {tab === 'register' && !regDone && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="space-y-1.5">
              <Label>Họ và tên</Label>
              <Input data-testid="input-reg-name" placeholder="Nguyễn Văn A"
                value={regName} onChange={e => { setRegName(e.target.value); setRegError(""); }} required />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input data-testid="input-reg-email" type="email" placeholder="email@gmail.com"
                value={regEmail} onChange={e => { setRegEmail(e.target.value); setRegError(""); }} required />
            </div>
            <div className="space-y-1.5">
              <Label>Mật khẩu</Label>
              <Input data-testid="input-reg-pass" type="password" placeholder="Tối thiểu 6 ký tự"
                value={regPass} onChange={e => { setRegPass(e.target.value); setRegError(""); }} required />
            </div>
            <div className="space-y-1.5">
              <Label>Xác nhận mật khẩu</Label>
              <Input data-testid="input-reg-pass2" type="password" placeholder="Nhập lại mật khẩu"
                value={regPass2} onChange={e => { setRegPass2(e.target.value); setRegError(""); }} required />
            </div>
            {regError && (
              <p className="text-xs text-destructive flex items-start gap-1">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />{regError}
              </p>
            )}
            <Button type="submit" className="w-full" data-testid="button-register-submit">Tạo tài khoản</Button>
            <p className="text-xs text-center text-muted-foreground">
              Đã có tài khoản?{" "}
              <button type="button" onClick={() => setTab('login')} className="text-primary font-semibold hover:underline">Đăng nhập</button>
            </p>
          </form>
        )}

        {tab === 'register' && regDone && (
          <div className="py-6 text-center space-y-3">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <p className="font-bold text-lg">Đăng ký thành công!</p>
            <p className="text-sm text-muted-foreground">Tài khoản <strong>{regEmail}</strong> đã được tạo.<br/>Đăng nhập để tiếp tục.</p>
            <Button onClick={() => { setRegDone(false); setTab('login'); setLoginEmail(regEmail); }} className="w-full gap-2">
              <LogIn className="w-4 h-4" /> Chuyển sang đăng nhập
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
