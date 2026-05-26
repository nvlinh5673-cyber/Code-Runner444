import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { MEMBERS, AttendanceBenefit, EventRoleInEvent } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart2, Plus, CheckCircle, Clock, Users, Upload,
  Zap, AlertTriangle, Lock, FileEdit,
} from "lucide-react";

const ROLE_META: Record<EventRoleInEvent, { label: string; color: string; key: string }> = {
  'Organizer':   { label: 'Ban tổ chức', color: 'bg-purple-100 text-purple-700 border-purple-200', key: 'point_multiplier_organizer' },
  'Volunteer':   { label: 'Tình nguyện viên', color: 'bg-blue-500 text-white border-blue-500', key: 'point_multiplier_volunteer' },
  'Participant': { label: 'Người tham dự', color: 'bg-zinc-100 text-zinc-700 border-zinc-200', key: 'point_multiplier_participant' },
};

const STATUS_META: Record<AttendanceBenefit['status'], { label: string; cls: string; icon: React.ReactNode }> = {
  'pending':     { label: 'Chờ giải ngân', cls: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock className="w-3 h-3" /> },
  'committed':   { label: 'Đã giải ngân',  cls: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle className="w-3 h-3" /> },
  'rolled_back': { label: 'Đã thu hồi',    cls: 'bg-red-100 text-red-700 border-red-200',       icon: <AlertTriangle className="w-3 h-3" /> },
};

export default function ManagerPoints() {
  const { toast } = useToast();
  const { proposals, attendanceBenefits, systemConfigs, addAttendanceBenefit, addPointCorrection } = useAppStore();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [addDialog, setAddDialog] = useState(false);
  const [correctionDialog, setCorrectionDialog] = useState(false);
  const [correctionTarget, setCorrectionTarget] = useState<AttendanceBenefit | null>(null);

  const [formMemberId, setFormMemberId] = useState("");
  const [formRole, setFormRole] = useState<EventRoleInEvent>("Participant");
  const [formBasePoints, setFormBasePoints] = useState("10");
  const [formEvidence, setFormEvidence] = useState("");
  const [correctionPoints, setCorrectionPoints] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");

  const myProposals = proposals.filter(p => p.clubId === '1' && ['Approved', 'Post-Event Reported', 'Closed'].includes(p.status));
  const selectedProposal = myProposals.find(p => p.id === selectedEventId);
  const eventBenefits = selectedEventId ? attendanceBenefits.filter(b => b.eventId === selectedEventId) : [];
  const isClosed = selectedProposal?.status === 'Closed';

  function getMultiplier(role: EventRoleInEvent) {
    const key = ROLE_META[role].key;
    return parseFloat(systemConfigs.find(c => c.key === key)?.value ?? '1.0');
  }

  function handleAddRecord() {
    if (!formMemberId || !selectedEventId || !formEvidence.trim()) {
      toast({ title: "Thiếu thông tin", description: "Chọn thành viên, vai trò và nhập minh chứng điểm danh.", variant: "destructive" });
      return;
    }
    const member = MEMBERS.find(m => m.id === formMemberId);
    if (!member) return;
    const base = parseInt(formBasePoints || '10');
    const multiplier = getMultiplier(formRole);
    const existing = attendanceBenefits.find(b => b.userId === formMemberId && b.eventId === selectedEventId && b.status !== 'rolled_back');
    if (existing) {
      toast({ title: "BR-D04: Điểm đã tồn tại", description: `${member.name} đã được ghi nhận điểm cho sự kiện này. Không được tính 2 lần.`, variant: "destructive" });
      return;
    }
    addAttendanceBenefit({
      userId: formMemberId, userName: member.name,
      eventId: selectedEventId, eventName: selectedProposal?.title ?? '',
      semesterId: 'su26', roleInEvent: formRole,
      basePoints: base, multiplier, finalPoints: Math.round(base * multiplier),
      status: 'pending', evidenceUrl: formEvidence,
    });
    toast({ title: "Đã ghi nhận điểm danh", description: `${member.name} — ${formRole} — ${Math.round(base * multiplier)} điểm (pending đến khi IC-PDP đóng sổ).` });
    setAddDialog(false);
    setFormMemberId(""); setFormRole("Participant"); setFormBasePoints("10"); setFormEvidence("");
  }

  function handleRequestCorrection() {
    if (!correctionTarget || !correctionReason.trim() || !correctionPoints) return;
    addPointCorrection({
      eventId: correctionTarget.eventId, eventName: correctionTarget.eventName,
      userId: correctionTarget.userId, userName: correctionTarget.userName,
      requestedBy: 'Trần Thị B (Vice Leader)',
      reason: correctionReason,
      currentPoints: correctionTarget.finalPoints,
      correctedPoints: parseInt(correctionPoints),
    });
    toast({ title: "Đã gửi PointCorrectionRequest", description: "IC-PDP sẽ xét duyệt trong vòng 5 ngày làm việc (BR-G02 SLA)." });
    setCorrectionDialog(false); setCorrectionTarget(null); setCorrectionReason(""); setCorrectionPoints("");
  }

  const multiplierConfig = (['Organizer', 'Volunteer', 'Participant'] as EventRoleInEvent[]).map(r => ({
    role: r, multiplier: getMultiplier(r),
  }));

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Điểm Phong Trào</h1>
        <p className="text-muted-foreground mt-1">Ghi nhận điểm danh, hệ số vai trò và yêu cầu sửa điểm (BR-D01–D08)</p>
      </div>

      {/* BR-D03: Multiplier table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> BR-D03: Hệ số điểm theo vai trò (từ SystemConfig)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {multiplierConfig.map(({ role, multiplier }) => (
              <div key={role} className={`rounded-xl border p-4 text-center ${ROLE_META[role as EventRoleInEvent].color}`}>
                <p className="text-2xl font-bold">{multiplier}x</p>
                <p className="text-sm font-medium mt-1">{ROLE_META[role as EventRoleInEvent].label}</p>
                <p className="text-xs opacity-70 mt-0.5">{role}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">Điểm cuối = BasePoints × Hệ số. Admin có thể thay đổi hệ số trong trang Cấu Hình (BR-F10 versioned).</p>
        </CardContent>
      </Card>

      {/* Event selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chọn sự kiện để quản lý điểm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myProposals.map(p => (
              <button key={p.id}
                className={`text-left p-3 rounded-xl border transition-all ${selectedEventId === p.id ? 'border-primary bg-primary/5' : 'hover:border-zinc-400'}`}
                onClick={() => setSelectedEventId(p.id)}>
                <p className="font-semibold text-sm truncate">{p.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${p.status === 'Closed' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                    {p.status === 'Closed' ? 'Đã đóng' : 'Đã duyệt'}
                  </span>
                  <span className="text-xs text-muted-foreground">{attendanceBenefits.filter(b => b.eventId === p.id).length} bản ghi</span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Benefits table */}
      {selectedProposal && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart2 className="w-4 h-4" /> {selectedProposal.title}
                {isClosed && <span className="text-xs flex items-center gap-1 text-purple-600"><Lock className="w-3 h-3" /> Đã đóng sổ — điểm committed</span>}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                BR-D07: Chỉ thành viên Active mới được ghi nhận điểm · BR-D04: Chống double-counting
              </p>
            </div>
            {!isClosed && (
              <Button size="sm" onClick={() => setAddDialog(true)} className="gap-2">
                <Plus className="w-3 h-3" /> Thêm điểm danh
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {eventBenefits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Chưa có bản ghi điểm danh nào</p>
                {!isClosed && <p className="text-xs mt-1">Nhấn "Thêm điểm danh" để bắt đầu ghi nhận (BR-D02: cần minh chứng)</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-5 text-xs text-muted-foreground font-medium px-3 py-1">
                  <span>Thành viên</span><span>Vai trò</span><span className="text-center">Base</span>
                  <span className="text-center">× Hệ số</span><span className="text-right">Trạng thái</span>
                </div>
                {eventBenefits.map(b => {
                  const sm = STATUS_META[b.status];
                  return (
                    <div key={b.id} className="grid grid-cols-5 items-center px-3 py-2.5 rounded-lg bg-zinc-50 border border-zinc-100 gap-2">
                      <div>
                        <p className="text-sm font-medium">{b.userName}</p>
                        {b.evidenceUrl && <p className="text-xs text-muted-foreground truncate">{b.evidenceUrl}</p>}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full border w-fit ${ROLE_META[b.roleInEvent].color}`}>
                        {ROLE_META[b.roleInEvent].label}
                      </span>
                      <span className="text-sm text-center">{b.basePoints}</span>
                      <span className="text-sm text-center font-semibold">= <span className="text-primary">{b.finalPoints}</span></span>
                      <div className="flex items-center justify-end gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1 ${sm.cls}`}>
                          {sm.icon}{sm.label}
                        </span>
                        {b.status === 'committed' && (
                          <button className="text-xs text-blue-600 hover:underline" onClick={() => { setCorrectionTarget(b); setCorrectionPoints(String(b.finalPoints)); setCorrectionDialog(true); }}>
                            <FileEdit className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between pt-3 border-t text-sm">
                  <span className="text-muted-foreground">Tổng {eventBenefits.filter(b => b.status !== 'rolled_back').length} thành viên</span>
                  <span className="font-semibold">
                    Tổng điểm committed: <span className="text-primary">{eventBenefits.filter(b => b.status === 'committed').reduce((s, b) => s + b.finalPoints, 0)}</span>
                  </span>
                </div>
                {!isClosed && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    BR-C09: Điểm đang ở trạng thái Pending — sẽ được commit sau khi IC-PDP đóng sổ sự kiện.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Attendance Dialog */}
      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Thêm Bản Ghi Điểm Danh</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-xs text-muted-foreground">BR-D02: Bắt buộc phải có minh chứng điểm danh. BR-D04: Mỗi thành viên chỉ được ghi 1 lần/sự kiện.</p>
            <div className="space-y-2">
              <Label>Thành viên <span className="text-red-500">*</span></Label>
              <Select value={formMemberId} onValueChange={setFormMemberId}>
                <SelectTrigger><SelectValue placeholder="Chọn thành viên..." /></SelectTrigger>
                <SelectContent>
                  {MEMBERS.filter(m => m.status === 'Active').map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.name} — {m.role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vai trò trong sự kiện <span className="text-red-500">*</span></Label>
              <Select value={formRole} onValueChange={v => setFormRole(v as EventRoleInEvent)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['Organizer', 'Volunteer', 'Participant'] as EventRoleInEvent[]).map(r => (
                    <SelectItem key={r} value={r}>
                      {ROLE_META[r].label} ({r}) — {getMultiplier(r)}x hệ số
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Điểm cơ sở (BasePoints)</Label>
              <Input type="number" value={formBasePoints} onChange={e => setFormBasePoints(e.target.value)} min="1" max="100" />
            </div>
            {formMemberId && formBasePoints && (
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-sm">
                Điểm cuối = {formBasePoints} × {getMultiplier(formRole)}x = <strong className="text-primary">{Math.round(parseInt(formBasePoints) * getMultiplier(formRole))} điểm</strong>
              </div>
            )}
            <div className="space-y-2">
              <Label>Minh chứng điểm danh <span className="text-red-500">*</span></Label>
              <Input placeholder="attendance-photo.jpg hoặc scan-danhsach.pdf" value={formEvidence} onChange={e => setFormEvidence(e.target.value)} />
              <p className="text-xs text-muted-foreground">BR-D02: Ảnh chụp hoặc danh sách ký tên scan — bắt buộc.</p>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setAddDialog(false)}>Hủy</Button>
              <Button onClick={handleAddRecord} disabled={!formMemberId || !formEvidence.trim()}>Ghi nhận điểm</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Point Correction Dialog */}
      <Dialog open={correctionDialog} onOpenChange={setCorrectionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><FileEdit className="w-4 h-4" /> Yêu Cầu Sửa Điểm (BR-D06)</DialogTitle></DialogHeader>
          {correctionTarget && (
            <div className="space-y-4 mt-2">
              <p className="text-xs text-muted-foreground">BR-D06: Sửa điểm đã commit cần IC-PDP phê duyệt (PointCorrectionRequest). Miễn trừ khỏi BR-C15 lock.</p>
              <div className="p-3 bg-zinc-50 border rounded-lg text-sm space-y-1">
                <p>Thành viên: <strong>{correctionTarget.userName}</strong></p>
                <p>Sự kiện: <strong>{correctionTarget.eventName}</strong></p>
                <p>Điểm hiện tại: <strong>{correctionTarget.finalPoints}</strong></p>
              </div>
              <div className="space-y-2">
                <Label>Điểm đề nghị sửa thành</Label>
                <Input type="number" value={correctionPoints} onChange={e => setCorrectionPoints(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Lý do yêu cầu sửa</Label>
                <Textarea rows={3} placeholder="Mô tả chi tiết lý do cần sửa..." value={correctionReason} onChange={e => setCorrectionReason(e.target.value)} />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setCorrectionDialog(false)}>Hủy</Button>
                <Button disabled={!correctionPoints || !correctionReason.trim()} onClick={handleRequestCorrection}>Gửi yêu cầu IC-PDP</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
