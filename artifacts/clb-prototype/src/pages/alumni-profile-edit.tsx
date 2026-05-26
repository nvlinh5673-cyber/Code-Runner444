import { useState } from "react";
import { ALUMNI } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Lock,
  Edit,
  Save,
  Mail,
  Phone,
  Linkedin,
  Briefcase,
  GraduationCap,
  Star,
  Clock,
} from "lucide-react";

// Phạm Hồng Anh — demo alumni account
const CURRENT_ALUMNI = ALUMNI[3];

export default function AlumniProfileEdit() {
  const { toast } = useToast();

  const [company, setCompany] = useState(CURRENT_ALUMNI.company);
  const [position, setPosition] = useState(CURRENT_ALUMNI.position);
  const [phone, setPhone] = useState(CURRENT_ALUMNI.phone ?? "");
  const [linkedIn, setLinkedIn] = useState(CURRENT_ALUMNI.linkedIn ?? "");
  const [mentorship, setMentorship] = useState(CURRENT_ALUMNI.mentorshipAvailable);
  const [editing, setEditing] = useState(false);

  function handleSave() {
    setEditing(false);
    toast({
      title: "Hồ sơ đã được cập nhật",
      description: "Thông tin hiện tại của bạn đã được lưu thành công.",
    });
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hồ Sơ Cựu Sinh Viên</h1>
          <p className="text-muted-foreground mt-1">Cập nhật thông tin hiện tại · Lịch sử cống hiến được bảo vệ bởi BR-04</p>
        </div>
        {!editing ? (
          <Button data-testid="button-edit-profile" onClick={() => setEditing(true)} className="gap-2">
            <Edit className="w-4 h-4" /> Chỉnh sửa
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(false)}>Hủy</Button>
            <Button data-testid="button-save-profile" onClick={handleSave} className="gap-2">
              <Save className="w-4 h-4" /> Lưu
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Identity */}
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-3xl mb-4">
                {CURRENT_ALUMNI.name.charAt(0)}
              </div>
              <h2 className="font-bold text-xl">{CURRENT_ALUMNI.name}</h2>
              <p className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
                <GraduationCap className="w-4 h-4" /> Khóa {CURRENT_ALUMNI.graduationYear}
              </p>
              <div className="flex flex-wrap justify-center gap-1 mt-3">
                {CURRENT_ALUMNI.expertise.map(e => (
                  <Badge key={e} className="bg-blue-500 text-white border-blue-500 text-xs hover:bg-blue-600">{e}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Mentorship Toggle */}
          <Card>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Nhận Mentorship</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Cho phép sinh viên đặt lịch mentor</p>
                </div>
                <Switch
                  data-testid="switch-mentorship"
                  checked={mentorship}
                  onCheckedChange={v => { if (editing) setMentorship(v); }}
                  disabled={!editing}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Editable Info + Read-Only History */}
        <div className="md:col-span-2 space-y-6">
          {/* Editable Current Info */}
          <Card className={editing ? "border-primary/50 shadow-sm" : ""}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Edit className="w-4 h-4 text-primary" />
                Thông tin hiện tại
                {editing && <Badge className="bg-primary/10 text-primary border-primary/20 text-xs ml-1">Đang chỉnh sửa</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" /> Công ty hiện tại
                  </Label>
                  {editing ? (
                    <Input data-testid="input-company" value={company} onChange={e => setCompany(e.target.value)} />
                  ) : (
                    <p className="text-sm font-medium">{company}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="w-3.5 h-3.5" /> Vị trí
                  </Label>
                  {editing ? (
                    <Input data-testid="input-position" value={position} onChange={e => setPosition(e.target.value)} />
                  ) : (
                    <p className="text-sm font-medium">{position}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </Label>
                  <p className="text-sm font-medium text-muted-foreground">{CURRENT_ALUMNI.email}</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> Số điện thoại
                  </Label>
                  {editing ? (
                    <Input data-testid="input-phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="09xx xxx xxx" />
                  ) : (
                    <p className="text-sm font-medium">{phone || <span className="text-muted-foreground">Chưa cập nhật</span>}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                  </Label>
                  {editing ? (
                    <Input data-testid="input-linkedin" value={linkedIn} onChange={e => setLinkedIn(e.target.value)} placeholder="linkedin.com/in/..." />
                  ) : (
                    <p className="text-sm font-medium">{linkedIn || <span className="text-muted-foreground">Chưa cập nhật</span>}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Read-Only History (BR-04) */}
          <Card className="border-purple-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-purple-500" />
                  Lịch sử cống hiến
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">BR-04</Badge>
                  <Badge variant="outline" className="text-xs bg-zinc-50 text-zinc-500">Chỉ đọc</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-3 bg-purple-50 border border-purple-100 rounded-lg mb-4 text-xs text-purple-700">
                <p className="flex items-start gap-1.5">
                  <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  Dữ liệu bất biến (BR-04) — Hồ sơ cống hiến lịch sử là Read-Only. BĐH đương nhiệm chỉ có quyền tra cứu, không được sửa hoặc xóa.
                </p>
              </div>

              <div className="space-y-4">
                {CURRENT_ALUMNI.history.map((h, idx) => (
                  <div
                    key={idx}
                    className="border border-purple-100 rounded-xl p-4 bg-white relative overflow-hidden"
                    data-testid={`history-record-${idx}`}
                  >
                    {/* Frozen watermark strip */}
                    <div className="absolute top-0 right-0 bg-purple-100 text-purple-500 text-[9px] font-bold px-2 py-0.5 rounded-bl-lg flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> FROZEN
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="w-4 h-4 text-purple-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm">{h.club}</p>
                          <Badge variant="outline" className="text-xs">{h.role}</Badge>
                          <Badge variant="outline" className="text-xs bg-zinc-50">{h.semester}</Badge>
                        </div>
                        <ul className="mt-2 space-y-1">
                          {h.contributions.map((c, ci) => (
                            <li key={ci} className="text-xs text-zinc-500 flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-purple-300 shrink-0" />
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
