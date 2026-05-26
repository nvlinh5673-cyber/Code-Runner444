import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Semester } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle, CheckCircle, Calendar, Users, RotateCcw, Zap,
  Lock, Plus, ShieldAlert, XCircle,
} from "lucide-react";

const STATUS_META: Record<string, { label: string; cls: string }> = {
  active:   { label: 'Đang hoạt động', cls: 'bg-green-100 text-green-800' },
  frozen:   { label: 'Đã đóng',        cls: 'bg-zinc-100 text-zinc-600'  },
  upcoming: { label: 'Sắp bắt đầu',   cls: 'bg-blue-100 text-blue-800'  },
};

type DialogType = 'end-semester' | 'emergency-exit' | 'create-semester' | null;

function datesOverlap(newStart: string, newEnd: string, existing: Semester[]) {
  const ns = new Date(newStart).getTime();
  const ne = new Date(newEnd).getTime();
  return existing.find(s => {
    const es = new Date(s.startDate).getTime();
    const ee = new Date(s.endDate).getTime();
    return ns <= ee && ne >= es;
  });
}

export default function AdminSemesters() {
  const { toast } = useToast();
  const { currentUser } = useRole();
  const { members, semesters, forcedLeaderExit, configHistory, addSemester, closeSemester } = useAppStore();
  const [selectedSemester, setSelectedSemester] = useState<Semester | null>(null);
  const [dialogType, setDialogType] = useState<DialogType>(null);
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);

  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newStart, setNewStart] = useState("");
  const [newEnd, setNewEnd] = useState("");
  const [newStatus, setNewStatus] = useState<'active' | 'upcoming'>('upcoming');

  const activeSemester = semesters.find(s => s.status === 'active');
  const renewalPending = activeSemester?.memberStats.pendingRenewal ?? 0;
  const emergencyHistory = configHistory.filter(c => c.key === 'leader_succession');

  const overlapSemester = newStart && newEnd ? datesOverlap(newStart, newEnd, semesters) : null;
  const b11Error = newStatus === 'active' && activeSemester;
  const createOk = newCode.trim() && newName.trim() && newStart && newEnd && !overlapSemester && !b11Error && new Date(newEnd) > new Date(newStart);

  function handleCreateSemester() {
    if (!createOk) return;
    addSemester({ code: newCode.trim(), name: newName.trim(), startDate: newStart, endDate: newEnd, status: newStatus });
    toast({ title: `Đã tạo học kỳ ${newName}`, description: `Trạng thái: ${STATUS_META[newStatus]?.label}. Học kỳ đã được thêm vào hệ thống.` });
    setDialogType(null);
    setNewCode(""); setNewName(""); setNewStart(""); setNewEnd(""); setNewStatus("upcoming");
  }

  function handleEndSemester() {
    if (step < 3) { setStep(s => s + 1); return; }
    setProcessing(true);
    setTimeout(() => {
      if (selectedSemester) closeSemester(selectedSemester.id);
      setProcessing(false);
      setDialogType(null);
      toast({
        title: `Đã kết thúc học kỳ ${selectedSemester?.name}`,
        description: `${renewalPending} thành viên chờ gia hạn đã bị chuyển sang Cựu thành viên. Điểm hoạt động đã được tổng kết.`,
      });
    }, 1500);
  }

  function handleEmergencyExit() {
    setProcessing(true);
    setTimeout(() => {
      forcedLeaderExit('1', currentUser?.name ?? 'Admin');
      setProcessing(false);
      setDialogType(null);
      toast({
        title: "Emergency Leader Exit đã thực thi",
        description: "Trưởng CLB bị xóa. Vice Leader đã được tự động thăng lên Leader.",
        variant: "destructive",
      });
    }, 1200);
  }

  const stepDetails = [
    {
      title: "Kiểm tra tiền điều kiện",
      icon: <CheckCircle className="w-5 h-5" />,
      content: (
        <div className="space-y-3 mt-3">
          {[
            { label: 'Thành viên chưa gia hạn', count: renewalPending, warn: renewalPending > 0, note: 'Sẽ bị chuyển sang Alumni' },
            { label: 'Sự kiện chưa có báo cáo', count: 0, warn: false, note: 'OK' },
            { label: 'Tài liệu KnowledgeArchive chưa nộp', count: 2, warn: true, note: 'BR-G03: Gating condition — cần giải quyết trước' },
          ].map(item => (
            <div key={item.label} className={`flex items-center justify-between p-3 rounded-lg border ${item.warn ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'}`}>
              <div className="flex items-center gap-2">
                {item.warn ? <AlertTriangle className="w-4 h-4 text-amber-600" /> : <CheckCircle className="w-4 h-4 text-green-600" />}
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <div className="text-right">
                <span className={`text-sm font-bold ${item.warn ? 'text-amber-700' : 'text-green-700'}`}>{item.count}</span>
                <p className="text-xs text-muted-foreground">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Xác nhận tác động",
      icon: <Users className="w-5 h-5" />,
      content: (
        <div className="space-y-3 mt-3 text-sm">
          <p className="text-muted-foreground">Kết thúc học kỳ sẽ thực hiện các tác động không thể hoàn tác sau:</p>
          <ul className="space-y-2">
            {[
              `${renewalPending} thành viên chờ gia hạn → chuyển thành Alumni`,
              'Tất cả điểm hoạt động học kỳ này được tổng kết và đóng băng',
              'Hệ thống tạo báo cáo tổng kết học kỳ tự động',
              'BĐH các CLB nhận thông báo yêu cầu bàn giao tài liệu',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      title: "Xác nhận cuối cùng",
      icon: <AlertTriangle className="w-5 h-5" />,
      content: (
        <div className="mt-3 p-4 bg-red-50 border border-red-300 rounded-xl space-y-2">
          <p className="font-semibold text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Hành động không thể hoàn tác
          </p>
          <p className="text-sm text-red-600">
            Sau khi xác nhận, học kỳ <strong>{selectedSemester?.name}</strong> sẽ bị đóng vĩnh viễn.
            Không thể mở lại để chỉnh sửa dữ liệu điểm hoạt động.
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Học Kỳ</h1>
          <p className="text-muted-foreground mt-1">BR-B09 (chống trùng ngày) · BR-B10 (khóa kỳ cũ) · BR-B11 (1 kỳ active)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setDialogType('create-semester')} className="gap-2">
            <Plus className="w-4 h-4" /> Tạo học kỳ mới
          </Button>
          <Button variant="destructive" onClick={() => setDialogType('emergency-exit')}>
            <Zap className="w-4 h-4 mr-2" /> Emergency Leader Exit
          </Button>
        </div>
      </div>

      {/* BR-B11 notice */}
      {activeSemester && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-2 text-sm text-blue-800">
          <CheckCircle className="w-4 h-4 shrink-0 text-blue-600" />
          <span><strong>BR-B11:</strong> Chỉ duy nhất 1 học kỳ active cùng lúc. Kỳ hiện tại: <strong>{activeSemester.name}</strong> ({activeSemester.startDate} → {activeSemester.endDate}).</span>
        </div>
      )}

      {/* Semester list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {semesters.map(sem => {
          const sMeta = STATUS_META[sem.status] ?? STATUS_META.frozen;
          const isFrozen = sem.status === 'frozen';
          return (
            <Card key={sem.id} className={`${sem.status === 'active' ? 'border-primary shadow-md' : ''} ${isFrozen ? 'opacity-80' : ''}`}>
              <CardHeader className="flex flex-row items-start justify-between pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${sMeta.cls}`}>{sMeta.label}</span>
                    {isFrozen && (
                      <span className="text-xs flex items-center gap-1 text-zinc-500">
                        <Lock className="w-3 h-3" /> BR-B10: Đã khóa
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-xl mt-2">{sem.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {new Date(sem.startDate).toLocaleDateString('vi-VN')} – {new Date(sem.endDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                {sem.status === 'active' && (
                  <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => { setSelectedSemester(sem); setStep(1); setDialogType('end-semester'); }}>
                    <RotateCcw className="w-3 h-3 mr-1" /> Kết thúc kỳ
                  </Button>
                )}
                {isFrozen && (
                  <span className="flex items-center gap-1 text-xs text-zinc-400 mt-1">
                    <Lock className="w-3 h-3" /> Chỉ đọc
                  </span>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-center">
                  {[
                    { label: 'Tổng thành viên',    val: sem.memberStats.total },
                    { label: 'Đang hoạt động',      val: sem.memberStats.active },
                    { label: 'Chờ gia hạn',         val: sem.memberStats.pendingRenewal },
                    { label: 'Chuyển Alumni',        val: sem.memberStats.transitionedToAlumnus },
                  ].map(s => (
                    <div key={s.label} className="bg-muted/40 rounded-lg p-3">
                      <p className="text-2xl font-bold">{s.val}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
                {sem.status === 'active' && renewalPending > 0 && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
                    <strong>{renewalPending}</strong> thành viên chưa gia hạn — cần xử lý trước khi kết thúc học kỳ.
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Emergency Exit History */}
      {emergencyHistory.length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 text-base">
              <Zap className="w-4 h-4" /> Lịch sử Emergency Leader Exit
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {emergencyHistory.map(h => (
              <div key={h.id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-red-800">{h.label}</p>
                  <p className="text-xs text-red-600 mt-0.5">{h.oldValue} → {h.newValue}</p>
                  <p className="text-xs text-muted-foreground mt-1">Thực hiện bởi: <strong>{h.actor}</strong> · {new Date(h.timestamp).toLocaleString('vi-VN')}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ─── Create Semester Dialog ─── */}
      <Dialog open={dialogType === 'create-semester'} onOpenChange={v => { if (!v) setDialogType(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Plus className="w-4 h-4" /> Tạo Học Kỳ Mới</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Mã học kỳ <span className="text-red-500">*</span></Label>
                <Input placeholder="VD: FA26" value={newCode} onChange={e => setNewCode(e.target.value.toUpperCase())} />
              </div>
              <div className="space-y-2">
                <Label>Tên học kỳ <span className="text-red-500">*</span></Label>
                <Input placeholder="VD: Fall 2026" value={newName} onChange={e => setNewName(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Ngày bắt đầu <span className="text-red-500">*</span></Label>
                <Input type="date" value={newStart} onChange={e => setNewStart(e.target.value)} className={overlapSemester ? 'border-red-400' : ''} />
              </div>
              <div className="space-y-2">
                <Label>Ngày kết thúc <span className="text-red-500">*</span></Label>
                <Input type="date" value={newEnd} onChange={e => setNewEnd(e.target.value)} className={overlapSemester ? 'border-red-400' : ''} />
              </div>
            </div>

            {/* BR-B09: Overlap error */}
            {overlapSemester && (
              <div className="p-3 bg-red-50 border border-red-300 rounded-lg flex items-start gap-2 text-sm text-red-700">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span><strong>BR-B09:</strong> Khoảng thời gian trùng với học kỳ <strong>{overlapSemester.name}</strong> ({overlapSemester.startDate} → {overlapSemester.endDate}). Vui lòng chọn ngày khác.</span>
              </div>
            )}

            <div className="space-y-2">
              <Label>Trạng thái ban đầu</Label>
              <div className="flex gap-2">
                {(['upcoming', 'active'] as const).map(s => (
                  <button key={s} onClick={() => setNewStatus(s)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${newStatus === s ? 'border-primary bg-primary/10 text-primary' : 'border-zinc-200 hover:border-zinc-400'}`}>
                    {STATUS_META[s].label}
                  </button>
                ))}
              </div>
            </div>

            {/* BR-B11: Only 1 active */}
            {b11Error && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-2 text-sm text-amber-700">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span><strong>BR-B11:</strong> Hệ thống chỉ cho phép 1 học kỳ active cùng lúc. Học kỳ <strong>{activeSemester?.name}</strong> đang active — kết thúc kỳ này trước hoặc chọn trạng thái "Sắp bắt đầu".</span>
              </div>
            )}

            {!overlapSemester && !b11Error && newStart && newEnd && new Date(newEnd) <= new Date(newStart) && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                Ngày kết thúc phải sau ngày bắt đầu.
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2 border-t">
              <Button variant="outline" onClick={() => setDialogType(null)}>Hủy</Button>
              <Button disabled={!createOk} onClick={handleCreateSemester}>Tạo học kỳ</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── End Semester Dialog ─── */}
      <Dialog open={dialogType === 'end-semester'} onOpenChange={v => { if (!v) setDialogType(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Kết thúc học kỳ — {selectedSemester?.name}</DialogTitle></DialogHeader>
          <div className="flex items-center gap-1 mb-4">
            {stepDetails.map((s, i) => (
              <div key={i} className="flex items-center gap-1 flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${step > i + 1 ? 'bg-primary border-primary text-white' : step === i + 1 ? 'border-primary text-primary' : 'border-muted text-muted-foreground'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                {i < stepDetails.length - 1 && <div className={`h-0.5 flex-1 transition-colors ${step > i + 1 ? 'bg-primary' : 'bg-muted'}`} />}
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-semibold flex items-center gap-2">{stepDetails[step - 1].icon}{stepDetails[step - 1].title}</h3>
            {stepDetails[step - 1].content}
          </div>
          <div className="flex gap-2 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => step > 1 ? setStep(s => s - 1) : setDialogType(null)}>
              {step > 1 ? 'Quay lại' : 'Hủy'}
            </Button>
            <Button className={`flex-1 ${step === 3 ? 'bg-red-600 hover:bg-red-700' : ''}`} onClick={handleEndSemester} disabled={processing}>
              {processing ? 'Đang xử lý...' : step === 3 ? 'Xác nhận kết thúc học kỳ' : 'Tiếp tục'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Emergency Exit Dialog ─── */}
      <Dialog open={dialogType === 'emergency-exit'} onOpenChange={v => { if (!v) setDialogType(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-700 flex items-center gap-2"><Zap className="w-5 h-5" /> Emergency Leader Exit</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-300 rounded-xl space-y-3">
              <p className="font-semibold text-red-700 text-sm flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Cảnh báo nghiêm trọng</p>
              <ul className="text-sm text-red-600 space-y-1">
                <li>• Trưởng CLB hiện tại sẽ bị xóa quyền Leader</li>
                <li>• Vice Leader được tự động thăng lên Leader</li>
                <li>• Toàn bộ hành động được ghi vào nhật ký kiểm tra</li>
                <li>• <strong>Không thể hoàn tác tự động</strong></li>
              </ul>
            </div>
            <div className="p-3 bg-zinc-50 border rounded-lg text-sm">
              <p className="font-medium mb-1">Tác động tới CLB</p>
              <div className="space-y-1 text-muted-foreground">
                <p>Leader hiện tại: <strong>{members.find(m => m.role === 'Leader')?.name ?? '—'}</strong> → bị giáng cấp</p>
                <p>Vice Leader: <strong>{members.find(m => m.role === 'Vice Leader')?.name ?? '—'}</strong> → thăng Leader</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setDialogType(null)} disabled={processing}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleEmergencyExit} disabled={processing}>
              {processing ? 'Đang xử lý...' : 'Xác nhận Emergency Exit'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
