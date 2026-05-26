import { useState } from "react";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/hooks/use-app-store";

export default function MemberProfile() {
  const { currentUser, updateProfile } = useRole();
  const { clubs } = useAppStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);

  const [name,   setName]   = useState(currentUser?.name ?? "");
  const [phone,  setPhone]  = useState(currentUser?.phone ?? "");
  const [major,  setMajor]  = useState(currentUser?.major ?? "");
  const [stuId,  setStuId]  = useState(currentUser?.studentId ?? "");

  const joinedClubs = clubs.filter(c => currentUser?.joinedClubs?.includes(c.id));
  const activityHistory = currentUser?.activityHistory ?? [];

  function handleSave() {
    updateProfile({ name, phone, major, studentId: stuId });
    setEditing(false);
    toast({ title: "Hồ sơ đã được cập nhật" });
  }

  function handleCancel() {
    setName(currentUser?.name ?? "");
    setPhone(currentUser?.phone ?? "");
    setMajor(currentUser?.major ?? "");
    setStuId(currentUser?.studentId ?? "");
    setEditing(false);
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Left — Identity */}
        <div className="md:col-span-1 space-y-6">
          <Card className="overflow-hidden border-none shadow-lg">
            <div className="h-32 bg-gradient-to-br from-primary/80 to-primary" />
            <CardContent className="pt-0 relative text-center pb-6">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-primary/20 mx-auto -mt-12 mb-4 flex items-center justify-center text-primary font-bold text-3xl shadow">
                {name.charAt(0) || currentUser?.name?.charAt(0) || '?'}
              </div>
              <h1 className="text-xl font-bold">{name || currentUser?.name}</h1>
              <p className="text-muted-foreground text-sm mb-3">{stuId || '—'} · {major || '—'}</p>
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {joinedClubs.map(c => (
                  <Badge key={c.id} className="bg-blue-500 text-white border-blue-500">{c.name}</Badge>
                ))}
                {joinedClubs.length === 0 && <p className="text-xs text-muted-foreground">Chưa tham gia CLB nào</p>}
              </div>
              {!editing && (
                <Button className="w-full" variant="outline" onClick={() => setEditing(true)}>
                  Chỉnh sửa hồ sơ
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Thông tin cá nhân</CardTitle>
              {!editing && (
                <Button variant="ghost" size="sm" onClick={() => setEditing(true)} className="h-7 text-xs px-2">Sửa</Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {editing ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Họ và tên</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Mã sinh viên</Label>
                    <Input value={stuId} onChange={e => setStuId(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Chuyên ngành</Label>
                    <Input value={major} onChange={e => setMajor(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Số điện thoại</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Chưa cập nhật" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Email</Label>
                    <Input value={currentUser?.email ?? ""} disabled className="bg-zinc-50 text-zinc-400" />
                    <p className="text-[10px] text-muted-foreground">Email không thể thay đổi</p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" onClick={handleSave} className="flex-1">Lưu</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel} className="flex-1">Hủy</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { label: "Email",        val: currentUser?.email || "—" },
                    { label: "Điện thoại",   val: phone || "Chưa cập nhật" },
                    { label: "Chuyên ngành", val: major || "Chưa cập nhật" },
                    { label: "Mã sinh viên", val: stuId || "Chưa cập nhật" },
                    { label: "Ngày tham gia",val: currentUser?.joinDate || "—" },
                  ].map(r => (
                    <div key={r.label} className="flex items-start gap-2">
                      <p className="text-xs text-muted-foreground w-28 shrink-0 pt-0.5">{r.label}</p>
                      <p className="font-medium text-sm break-all">{r.val}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — Activity */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>CLB đang tham gia</CardTitle></CardHeader>
            <CardContent>
              {joinedClubs.length === 0 ? (
                <p className="text-sm text-muted-foreground">Bạn chưa tham gia câu lạc bộ nào.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {joinedClubs.map(c => (
                    <div key={c.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <img src={c.logo} alt={c.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Lịch sử hoạt động</CardTitle></CardHeader>
            <CardContent>
              {activityHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground">Chưa có lịch sử hoạt động.</p>
              ) : (
                <div className="relative border-l-2 border-muted ml-3 space-y-6">
                  {[
                    { date: 'Hôm nay', title: 'Đăng nhập hệ thống', sub: 'Xem thông tin CLB' },
                    ...activityHistory,
                  ].map((ev, i) => (
                    <div key={i} className="relative pl-6">
                      <div className={`absolute w-3.5 h-3.5 rounded-full -left-[7px] top-1 border-2 border-white ${i === 0 ? 'bg-primary' : 'bg-zinc-300'}`} />
                      <p className={`text-xs font-bold mb-0.5 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{ev.date}</p>
                      <p className="font-medium text-sm">{ev.title}</p>
                      <p className="text-xs text-muted-foreground">{ev.sub}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
