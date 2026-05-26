import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRole } from "@/hooks/use-role";
import { useLocation, Link } from "wouter";
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react";

export default function Register() {
  const { registerAccount, loginWithCredentials } = useRole();
  const [, setLocation] = useLocation();

  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [phone,   setPhone]   = useState("");
  const [stuId,   setStuId]   = useState("");
  const [major,   setMajor]   = useState("");
  const [pass,    setPass]    = useState("");
  const [pass2,   setPass2]   = useState("");
  const [showPw,  setShowPw]  = useState(false);
  const [error,   setError]   = useState("");
  const [done,    setDone]    = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim())         { setError("Vui lòng nhập họ và tên."); return; }
    if (!email.includes('@')) { setError("Email không hợp lệ."); return; }
    if (pass.length < 6)      { setError("Mật khẩu phải có ít nhất 6 ký tự."); return; }
    if (pass !== pass2)       { setError("Mật khẩu xác nhận không khớp."); return; }

    const result = registerAccount({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: pass,
      role: 'member',
      studentId: stuId.trim(),
      major: major.trim(),
      phone: phone.trim(),
    });
    if (!result.ok) { setError(result.error ?? "Đăng ký thất bại."); return; }
    setDone(true);
  }

  function handleGoLogin() {
    loginWithCredentials(email, pass);
    setLocation("/dashboard");
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md shadow-lg border-0 bg-white/80 backdrop-blur-xl">
        <CardHeader className="text-center pb-2">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl mx-auto flex items-center justify-center mb-3">
            <span className="text-2xl font-bold text-primary">F</span>
          </div>
          <CardTitle className="text-2xl">Tạo tài khoản</CardTitle>
          <CardDescription>Tham gia cộng đồng sinh viên FPTU</CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label>Họ và tên <span className="text-red-500">*</span></Label>
                <Input placeholder="Nguyễn Văn A" value={name} onChange={e => { setName(e.target.value); setError(""); }} required />
              </div>
              <div className="space-y-1.5">
                <Label>Email <span className="text-red-500">*</span></Label>
                <Input type="email" placeholder="example@gmail.com" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} required />
              </div>
              <div className="space-y-1.5">
                <Label>Số điện thoại</Label>
                <Input type="tel" placeholder="0987 654 321" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Mã sinh viên</Label>
                  <Input placeholder="SE123456" value={stuId} onChange={e => setStuId(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Chuyên ngành</Label>
                  <Input placeholder="SE / AI / IA..." value={major} onChange={e => setMajor(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Mật khẩu <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Input type={showPw ? "text" : "password"} placeholder="Tối thiểu 6 ký tự"
                    value={pass} onChange={e => { setPass(e.target.value); setError(""); }} required />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Xác nhận mật khẩu <span className="text-red-500">*</span></Label>
                <Input type="password" placeholder="Nhập lại mật khẩu"
                  value={pass2} onChange={e => { setPass2(e.target.value); setError(""); }} required />
              </div>

              {error && (
                <p className="text-sm text-destructive flex items-start gap-1.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
                </p>
              )}

              <Button type="submit" className="w-full mt-2" size="lg">Tạo tài khoản</Button>

              <p className="text-sm text-center text-muted-foreground">
                Đã có tài khoản?{" "}
                <Link href="/" className="text-primary font-semibold hover:underline">Về trang chủ</Link>
              </p>
            </form>
          ) : (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-xl font-bold">Đăng ký thành công!</p>
                <p className="text-muted-foreground text-sm mt-1">
                  Tài khoản <strong>{email}</strong> đã được tạo.
                </p>
              </div>
              <Button onClick={handleGoLogin} className="w-full" size="lg">Đăng nhập ngay</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
