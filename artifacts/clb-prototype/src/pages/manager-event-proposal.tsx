import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { EventProposal, ProposalStatus } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, FileEdit, Send, CheckCircle, XCircle, AlertTriangle,
  Clock, Lock, ChevronRight, UploadCloud, ArrowLeft, DollarSign,
  CalendarDays, MapPin, Users, BarChart2, Paperclip, ShieldAlert,
  FileWarning, FileCheck,
} from "lucide-react";

const ACTIVE_SEMESTER = { startDate: '2026-05-01', endDate: '2026-08-31', name: 'Summer 2026' };
const BUDGET_CAP = 10_000_000;

const STATUS_META: Record<ProposalStatus, { label: string; color: string; icon: React.ReactNode }> = {
  'Draft':                { label: 'Bản nháp',             color: 'bg-zinc-100 text-zinc-600 border-zinc-200',      icon: <FileEdit className="w-3.5 h-3.5" /> },
  'Pending PDP Approval': { label: 'Chờ IC-PDP duyệt',    color: 'bg-amber-100 text-amber-700 border-amber-200',    icon: <Clock className="w-3.5 h-3.5" /> },
  'Approved':             { label: 'Đã phê duyệt',          color: 'bg-green-100 text-green-700 border-green-200',    icon: <CheckCircle className="w-3.5 h-3.5" /> },
  'Rejected':             { label: 'Bị từ chối',            color: 'bg-red-100 text-red-700 border-red-200',          icon: <XCircle className="w-3.5 h-3.5" /> },
  'Post-Event Reported':  { label: 'Đã nộp báo cáo',       color: 'bg-blue-100 text-blue-700 border-blue-200',       icon: <UploadCloud className="w-3.5 h-3.5" /> },
  'Closed':               { label: 'Đã đóng sổ',            color: 'bg-purple-100 text-purple-700 border-purple-200', icon: <Lock className="w-3.5 h-3.5" /> },
  'Cancelled':            { label: 'Đã hủy',                color: 'bg-red-200 text-red-800 border-red-300',          icon: <XCircle className="w-3.5 h-3.5" /> },
};

const STATE_ORDER: ProposalStatus[] = ['Draft', 'Pending PDP Approval', 'Approved', 'Post-Event Reported', 'Closed'];

function StatusBadge({ status }: { status: ProposalStatus }) {
  const m = STATUS_META[status] ?? STATUS_META['Draft'];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-medium ${m.color}`}>
      {m.icon}{m.label}
    </span>
  );
}

function StateMachineBar({ status }: { status: ProposalStatus }) {
  const currentIdx = STATE_ORDER.indexOf(status);
  return (
    <div className="flex items-center gap-1 mt-4 overflow-x-auto pb-1">
      {STATE_ORDER.map((s, i) => {
        const isActive = i <= currentIdx;
        return (
          <div key={s} className="flex items-center gap-1 shrink-0">
            <div className={`h-1.5 rounded-full transition-all ${i === 0 ? 'w-8' : 'w-12'} ${isActive ? 'bg-primary' : 'bg-white border border-zinc-300'}`} />
            <span className={`text-[10px] font-medium whitespace-nowrap ${isActive ? 'text-primary' : 'text-zinc-400'}`}>
              {STATUS_META[s].label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

type View = 'list' | 'create' | 'detail';

export default function ManagerEventProposal() {
  const { toast } = useToast();
  const { proposals, addProposal, submitProposal, submitProposalReport, addAttachmentToProposal, addFinanceAttachment, systemConfigs } = useAppStore();
  const myProposals = proposals.filter(p => p.clubId === '1');
  const [view, setView] = useState<View>('list');
  const [selected, setSelected] = useState<EventProposal | null>(null);
  const [reportDialog, setReportDialog] = useState(false);
  const [reportFile, setReportFile] = useState("");
  const [closedEditDialog, setClosedEditDialog] = useState(false);
  const [closedEditReason, setClosedEditReason] = useState("");

  const budgetCap = parseInt(systemConfigs.find(c => c.key === 'max_event_budget')?.value ?? '10000000');

  function openDetail(p: EventProposal) {
    const fresh = proposals.find(x => x.id === p.id) ?? p;
    setSelected(fresh);
    setView('detail');
  }

  function handleSubmit(p: EventProposal) {
    const daysUntil = Math.floor((new Date(p.startDate).getTime() - Date.now()) / 86400000);
    if (daysUntil < 14) {
      toast({ title: "BR-C01: Vi phạm thời hạn nộp đơn", description: `Sự kiện diễn ra trong ${daysUntil} ngày nữa. Phải nộp trước ít nhất 14 ngày.`, variant: "destructive" });
      return;
    }
    const semStart = new Date(ACTIVE_SEMESTER.startDate).getTime();
    const semEnd = new Date(ACTIVE_SEMESTER.endDate).getTime();
    const eventDate = new Date(p.startDate).getTime();
    if (eventDate < semStart || eventDate > semEnd) {
      toast({ title: "BR-C11: Ngày tổ chức không hợp lệ", description: `Sự kiện phải nằm trong học kỳ đang hoạt động (${ACTIVE_SEMESTER.name}: ${ACTIVE_SEMESTER.startDate} → ${ACTIVE_SEMESTER.endDate}).`, variant: "destructive" });
      return;
    }
    const attachments = p.attachments ?? [];
    if (attachments.length === 0) {
      toast({ title: "BR-C12: Thiếu kế hoạch đính kèm", description: "Phải đính kèm ít nhất 1 tài liệu kế hoạch sự kiện trước khi gửi lên IC-PDP.", variant: "destructive" });
      return;
    }
    if (p.budget > budgetCap && !p.financeAttachment) {
      toast({ title: "BR-C05: Thiếu kế hoạch tài chính", description: `Ngân sách vượt ${budgetCap.toLocaleString('vi-VN')} VND — phải đính kèm tài liệu kế hoạch tài chính chi tiết.`, variant: "destructive" });
      return;
    }
    submitProposal(p.id);
    setSelected(prev => prev ? { ...prev, status: 'Pending PDP Approval' } : prev);
    toast({ title: "Đề xuất đã gửi lên IC-PDP", description: "IC-PDP sẽ xét duyệt trong vòng 5 ngày làm việc (BR-G02 SLA)." });
  }

  function handleReport() {
    if (!reportFile.trim()) { toast({ title: "Vui lòng nhập tên file báo cáo", variant: "destructive" }); return; }
    if (!selected) return;
    submitProposalReport(selected.id, reportFile);
    setSelected(prev => prev ? { ...prev, status: 'Post-Event Reported', reportUrl: reportFile } : prev);
    setReportDialog(false);
    toast({ title: "Báo cáo đã được nộp", description: "IC-PDP sẽ kiểm tra và đóng sổ để giải ngân điểm phong trào." });
  }

  function handleAddAttachment(proposalId: string, filename: string, isFinance = false) {
    if (isFinance) addFinanceAttachment(proposalId, filename);
    else addAttachmentToProposal(proposalId, filename);
    setSelected(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        attachments: [...(prev.attachments ?? []), filename],
        ...(isFinance ? { financeAttachment: filename } : {}),
      };
    });
  }

  if (view === 'create') return (
    <CreateProposalForm
      budgetCap={budgetCap}
      onSave={(draft) => {
        addProposal(draft);
        toast({ title: "Đã lưu bản nháp", description: `"${draft.title}" đã được lưu.` });
        setView('list');
      }}
      onBack={() => setView('list')}
    />
  );

  if (view === 'detail' && selected) {
    const liveProposal = proposals.find(p => p.id === selected.id) ?? selected;
    const daysUntil = Math.floor((new Date(liveProposal.startDate).getTime() - Date.now()) / 86400000);
    const br_c01_blocked = liveProposal.status === 'Draft' && daysUntil < 14;
    const br_c08_overdue = liveProposal.status === 'Approved' && daysUntil < -7;
    const isClosed = liveProposal.status === 'Closed';
    const isCancelled = liveProposal.status === 'Cancelled';
    const isLocked = liveProposal.status !== 'Draft';
    const attachments = liveProposal.attachments ?? [];
    const needsFinance = liveProposal.budget > budgetCap;

    return (
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => { setView('list'); setSelected(null); }}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold">{liveProposal.title}</h1>
              <StatusBadge status={liveProposal.status} />
            </div>
            {!isCancelled && <StateMachineBar status={liveProposal.status} />}
          </div>
        </div>

        {/* BR-C15: Closed = Read-Only Lock */}
        {isClosed && (
          <div className="p-4 bg-purple-50 border border-purple-300 rounded-xl flex items-start gap-3">
            <Lock className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-purple-800">BR-C15: Sự kiện đã đóng sổ — Chỉ đọc</p>
              <p className="text-sm text-purple-700 mt-0.5">Toàn bộ nội dung bị khóa sau khi IC-PDP đóng. Nếu cần sửa, BĐH phải gửi <strong>ClosedEditRequest</strong> (BR-G01).</p>
              <Button size="sm" variant="outline" className="mt-2 border-purple-300 text-purple-700 hover:bg-purple-100" onClick={() => setClosedEditDialog(true)}>
                Yêu cầu sửa nội dung (BR-G01)
              </Button>
            </div>
          </div>
        )}

        {/* BR-C13: Locked after Draft */}
        {isLocked && !isClosed && !isCancelled && (
          <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl flex items-center gap-2 text-sm text-zinc-600">
            <Lock className="w-4 h-4 shrink-0" />
            <span><strong>BR-C13:</strong> Nội dung bị khóa sau khi gửi — chỉ được chỉnh sửa ở trạng thái Draft.</span>
          </div>
        )}

        {/* Cancellation reason */}
        {isCancelled && liveProposal.cancellationReason && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="font-semibold text-red-800 flex items-center gap-2 mb-1"><XCircle className="w-4 h-4" /> Lý do hủy</p>
            <p className="text-sm text-red-700">{liveProposal.cancellationReason}</p>
          </div>
        )}

        {/* Rejection feedback */}
        {liveProposal.rejectionFeedback && liveProposal.status === 'Draft' && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="font-semibold text-amber-800 flex items-center gap-2 mb-1">
              <XCircle className="w-4 h-4" /> Phản hồi từ IC-PDP — Vui lòng chỉnh sửa và gửi lại
            </p>
            <p className="text-sm text-amber-700">{liveProposal.rejectionFeedback}</p>
          </div>
        )}

        {/* BR-C08: Post-event report overdue warning */}
        {br_c08_overdue && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl flex items-start gap-2 text-sm text-red-700">
            <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>BR-C08:</strong> Sự kiện đã kết thúc hơn 7 ngày mà chưa có báo cáo! Nộp ngay để tránh vi phạm quy chế IC-PDP.</span>
          </div>
        )}

        {/* BR-C05: Budget cap warning */}
        {needsFinance && !liveProposal.financeAttachment && (
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-2 text-sm text-orange-700">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>BR-C05:</strong> Ngân sách {liveProposal.budget.toLocaleString('vi-VN')} VND vượt ngưỡng {budgetCap.toLocaleString('vi-VN')} VND — bắt buộc đính kèm kế hoạch tài chính chi tiết.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card><CardContent className="pt-5 space-y-3">
            <InfoRow icon={<CalendarDays className="w-4 h-4" />} label="Ngày tổ chức" value={new Date(liveProposal.startDate).toLocaleString('vi-VN')} />
            <InfoRow icon={<MapPin className="w-4 h-4" />} label="Địa điểm" value={liveProposal.location} />
            <InfoRow icon={<Users className="w-4 h-4" />} label="Sức chứa" value={`${liveProposal.capacity} người`} />
            <InfoRow icon={<DollarSign className="w-4 h-4" />} label="Ngân sách"
              value={`${liveProposal.budget.toLocaleString('vi-VN')} VND${liveProposal.budget > budgetCap ? ' ⚠️' : ''}`} />
            {liveProposal.submittedDate && (
              <InfoRow icon={<Send className="w-4 h-4" />} label="Ngày gửi" value={liveProposal.submittedDate} />
            )}
          </CardContent></Card>

          <Card><CardContent className="pt-5 space-y-3">
            <p className="text-xs text-muted-foreground">Mô tả sự kiện</p>
            <p className="text-sm">{liveProposal.description}</p>
            {liveProposal.reportUrl && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-xs text-blue-700 flex items-center gap-2">
                <UploadCloud className="w-4 h-4" /> Báo cáo: <span className="font-mono">{liveProposal.reportUrl}</span>
              </div>
            )}
          </CardContent></Card>
        </div>

        {/* Attachments (BR-C12) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Paperclip className="w-4 h-4" /> Tài liệu đính kèm
              {attachments.length === 0 && liveProposal.status === 'Draft' && (
                <span className="ml-2 text-xs text-red-600 font-normal">BR-C12: Bắt buộc trước khi Submit</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {attachments.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có tài liệu nào được đính kèm.</p>
            ) : (
              <ul className="space-y-2">
                {attachments.map((att, i) => (
                  <li key={i} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${att === liveProposal.financeAttachment ? 'bg-green-50 border-green-200 text-green-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <FileCheck className="w-4 h-4 shrink-0" />
                    <span className="font-mono">{att}</span>
                    {att === liveProposal.financeAttachment && <Badge variant="outline" className="ml-auto text-xs text-green-700 border-green-300">Tài chính</Badge>}
                  </li>
                ))}
              </ul>
            )}
            {liveProposal.status === 'Draft' && (
              <AddAttachmentInline
                onAdd={(filename, isFinance) => handleAddAttachment(liveProposal.id, filename, isFinance)}
                needsFinance={needsFinance && !liveProposal.financeAttachment}
              />
            )}
          </CardContent>
        </Card>

        {/* Activity Points */}
        <Card className={liveProposal.activityPointsReleased ? 'border-green-200' : 'border-amber-200'}>
          <CardContent className="py-4 flex items-center gap-3">
            <BarChart2 className={`w-5 h-5 ${liveProposal.activityPointsReleased ? 'text-green-600' : 'text-amber-500'}`} />
            <div>
              <p className="font-semibold text-sm">Điểm phong trào (BR-C09 / BR-D03)</p>
              <p className="text-xs text-muted-foreground">
                {liveProposal.activityPointsReleased
                  ? 'Đã giải ngân — điểm đã cộng vào hồ sơ tất cả thành viên tham dự.'
                  : 'Đang khóa — sẽ được giải ngân sau khi IC-PDP đóng sổ sự kiện.'}
              </p>
            </div>
            <span className={`ml-auto text-xs font-semibold px-2 py-1 rounded-full ${liveProposal.activityPointsReleased ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {liveProposal.activityPointsReleased ? 'Đã giải ngân' : 'Pending'}
            </span>
          </CardContent>
        </Card>

        {/* BR-C01 warning */}
        {br_c01_blocked && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>BR-C01:</strong> Không thể gửi — sự kiện diễn ra sau {daysUntil} ngày (yêu cầu ≥ 14 ngày).</span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 flex-wrap">
          {liveProposal.status === 'Draft' && (
            <Button onClick={() => handleSubmit(liveProposal)} disabled={br_c01_blocked} className="gap-2">
              <Send className="w-4 h-4" /> Gửi lên IC-PDP
            </Button>
          )}
          {liveProposal.status === 'Approved' && (
            <Button onClick={() => setReportDialog(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <UploadCloud className="w-4 h-4" /> Nộp Báo Cáo Tổng Kết
            </Button>
          )}
        </div>

        {/* Report Dialog */}
        <Dialog open={reportDialog} onOpenChange={setReportDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Nộp Báo Cáo Tổng Kết</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">BR-C08: Nộp trong vòng 7 ngày sau sự kiện. IC-PDP sẽ kiểm tra và đóng sổ để giải ngân điểm.</p>
              <div className="space-y-2">
                <Label>Tên file báo cáo</Label>
                <Input placeholder="bao-cao-su-kien-2026.pdf" value={reportFile} onChange={e => setReportFile(e.target.value)} />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setReportDialog(false)}>Hủy</Button>
                <Button onClick={handleReport} className="gap-2"><UploadCloud className="w-4 h-4" /> Nộp báo cáo</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Closed Edit Request Dialog (BR-G01) */}
        <Dialog open={closedEditDialog} onOpenChange={setClosedEditDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle className="flex items-center gap-2"><Lock className="w-4 h-4" /> Yêu Cầu Sửa Sự Kiện Đã Đóng (BR-G01)</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">Gửi ClosedEditRequest đến IC-PDP. Nếu được duyệt, Admin sẽ nhận OVERRIDE_TOKEN (hết hạn sau 30 phút) để thực hiện chỉnh sửa.</p>
              <div className="space-y-2">
                <Label>Lý do cần chỉnh sửa <span className="text-red-500">*</span></Label>
                <Textarea rows={4} placeholder="Mô tả chi tiết sai sót cần chỉnh sửa (tối thiểu 20 ký tự)..."
                  value={closedEditReason} onChange={e => setClosedEditReason(e.target.value)} />
                <p className="text-xs text-muted-foreground">{closedEditReason.length}/20 ký tự tối thiểu</p>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setClosedEditDialog(false)}>Hủy</Button>
                <Button disabled={closedEditReason.length < 20} onClick={() => {
                  toast({ title: "Đã gửi ClosedEditRequest", description: "IC-PDP sẽ xem xét và phản hồi trong vòng 5 ngày làm việc (BR-G02)." });
                  setClosedEditDialog(false);
                  setClosedEditReason("");
                }}>
                  Gửi yêu cầu
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Đề Xuất Sự Kiện</h1>
          <p className="text-muted-foreground mt-1">Quản lý vòng đời đề xuất theo BR-C02 state machine</p>
        </div>
        <Button onClick={() => setView('create')} className="gap-2">
          <Plus className="w-4 h-4" /> Tạo đề xuất mới
        </Button>
      </div>

      {/* BR stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['Draft', 'Pending PDP Approval', 'Approved', 'Closed'] as ProposalStatus[]).map(s => (
          <Card key={s} className="text-center py-4">
            <p className="text-2xl font-bold">{myProposals.filter(p => p.status === s).length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{STATUS_META[s].label}</p>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {myProposals.map(p => {
          const daysUntil = Math.floor((new Date(p.startDate).getTime() - Date.now()) / 86400000);
          const overdue = p.status === 'Approved' && daysUntil < -7;
          const needsFinanceFlag = p.budget > budgetCap && !p.financeAttachment;
          return (
            <Card key={p.id} className={`cursor-pointer hover:border-primary/40 transition-colors ${overdue ? 'border-red-300' : ''}`}
              onClick={() => openDetail(p)}>
              <CardContent className="py-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-semibold truncate">{p.title}</p>
                    <StatusBadge status={p.status} />
                    {p.status === 'Draft' && p.rejectionFeedback && (
                      <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Có phản hồi IC-PDP
                      </span>
                    )}
                    {overdue && <span className="text-xs text-red-600 font-medium flex items-center gap-1"><FileWarning className="w-3 h-3" /> Quá hạn báo cáo</span>}
                    {needsFinanceFlag && <span className="text-xs text-orange-600 font-medium flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> Cần đính kèm tài chính</span>}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{new Date(p.startDate).toLocaleDateString('vi-VN')}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.location}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{p.budget.toLocaleString('vi-VN')} VND</span>
                    <span className="flex items-center gap-1"><Paperclip className="w-3 h-3" />{(p.attachments ?? []).length} tệp</span>
                  </div>
                  {!['Cancelled'].includes(p.status) && <StateMachineBar status={p.status} />}
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function AddAttachmentInline({ onAdd, needsFinance }: { onAdd: (f: string, isFinance: boolean) => void; needsFinance: boolean }) {
  const [filename, setFilename] = useState("");
  const [isFinance, setIsFinance] = useState(false);
  return (
    <div className="flex items-center gap-2 pt-2 border-t">
      <Input placeholder="ten-file.pdf" value={filename} onChange={e => setFilename(e.target.value)} className="flex-1 text-sm" />
      {needsFinance && (
        <label className="flex items-center gap-1 text-xs text-orange-700 cursor-pointer whitespace-nowrap">
          <input type="checkbox" checked={isFinance} onChange={e => setIsFinance(e.target.checked)} className="w-3 h-3" />
          Tài chính
        </label>
      )}
      <Button size="sm" variant="outline" disabled={!filename.trim()} onClick={() => {
        onAdd(filename.trim(), isFinance);
        setFilename(""); setIsFinance(false);
      }}>
        <Paperclip className="w-3 h-3 mr-1" /> Thêm
      </Button>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-medium">{value}</p></div>
    </div>
  );
}

function CreateProposalForm({ budgetCap, onSave, onBack }: {
  budgetCap: number;
  onSave: (p: EventProposal) => void;
  onBack: () => void;
}) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [budget, setBudget] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [capacity, setCapacity] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [financeAttachment, setFinanceAttachment] = useState("");
  const [attInput, setAttInput] = useState("");
  const { toast } = useToast();

  const budgetNum = parseInt(budget.replace(/\D/g, '') || '0');
  const needsFinance = budgetNum > budgetCap;
  const semStart = new Date(ACTIVE_SEMESTER.startDate);
  const semEnd = new Date(ACTIVE_SEMESTER.endDate);
  const eventDate = date ? new Date(date) : null;
  const br_c11_ok = !eventDate || (eventDate >= semStart && eventDate <= semEnd);
  const daysUntil = eventDate ? Math.floor((eventDate.getTime() - Date.now()) / 86400000) : 999;

  function save() {
    if (!title.trim() || !date) { toast({ title: "Thiếu thông tin bắt buộc", variant: "destructive" }); return; }
    if (!br_c11_ok) { toast({ title: "BR-C11: Ngày nằm ngoài học kỳ SU26", variant: "destructive" }); return; }
    const allAttachments = financeAttachment ? [...attachments, financeAttachment] : attachments;
    const p: EventProposal = {
      id: `ep${Date.now()}`, title, clubId: '1', clubName: 'FPTU IT Club',
      description: desc, budget: budgetNum, location,
      startDate: new Date(date).toISOString(),
      status: 'Draft', activityPointsReleased: false, attendees: 0, capacity: parseInt(capacity || '0'),
      attachments: allAttachments,
      financeAttachment: financeAttachment || undefined,
    };
    onSave(p);
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="w-5 h-5" /></Button>
        <div>
          <h1 className="text-2xl font-bold">Tạo Đề Xuất Sự Kiện</h1>
          <p className="text-muted-foreground text-sm">Lưu bản nháp (Draft) — BR-C02</p>
        </div>
      </div>
      <Card><CardContent className="p-6 space-y-5">
        <div className="space-y-2">
          <Label>Tên sự kiện <span className="text-red-500">*</span></Label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="VD: Hackathon AI 2026" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label>Ngày tổ chức <span className="text-red-500">*</span></Label>
            <Input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className={!br_c11_ok ? 'border-red-400' : ''} />
            {!br_c11_ok && <p className="text-xs text-red-600">BR-C11: Phải trong học kỳ SU26 ({ACTIVE_SEMESTER.startDate} → {ACTIVE_SEMESTER.endDate})</p>}
            {br_c11_ok && date && daysUntil < 14 && <p className="text-xs text-amber-600">BR-C01: Chỉ còn {daysUntil} ngày — dưới ngưỡng 14 ngày, sẽ không thể Submit.</p>}
          </div>
          <div className="space-y-2">
            <Label>Địa điểm</Label>
            <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="VD: Hall A" />
          </div>
          <div className="space-y-2">
            <Label>Ngân sách dự kiến (VND)</Label>
            <Input value={budget} onChange={e => setBudget(e.target.value)} placeholder="VD: 10000000" className={needsFinance ? 'border-orange-400' : ''} />
            {needsFinance && (
              <p className="text-xs text-orange-600 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> BR-C05: Vượt ngưỡng {budgetCap.toLocaleString('vi-VN')} VND — phải đính kèm tài liệu tài chính bên dưới.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Sức chứa dự kiến</Label>
            <Input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} placeholder="VD: 150" />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Mô tả chi tiết</Label>
          <Textarea rows={4} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Nội dung, mục tiêu, đối tượng..." />
        </div>

        {/* Attachments (BR-C12) */}
        <div className="space-y-3 border rounded-xl p-4 bg-zinc-50">
          <p className="text-sm font-medium flex items-center gap-2">
            <Paperclip className="w-4 h-4" /> Tài liệu kế hoạch <span className="text-red-500">*</span>
            <span className="text-xs font-normal text-muted-foreground ml-1">BR-C12: Bắt buộc trước khi Submit</span>
          </p>
          {attachments.map((att, i) => (
            <div key={i} className="flex items-center gap-2 text-sm bg-white border rounded-lg px-3 py-2">
              <FileCheck className="w-4 h-4 text-green-600" /><span className="font-mono flex-1">{att}</span>
              <button className="text-red-400 hover:text-red-600 text-xs" onClick={() => setAttachments(prev => prev.filter((_, j) => j !== i))}>Xóa</button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input placeholder="ten-ke-hoach.pdf" value={attInput} onChange={e => setAttInput(e.target.value)} className="text-sm" />
            <Button size="sm" variant="outline" disabled={!attInput.trim()} onClick={() => { setAttachments(prev => [...prev, attInput.trim()]); setAttInput(""); }}>
              <Paperclip className="w-3 h-3 mr-1" /> Thêm
            </Button>
          </div>
        </div>

        {/* Finance attachment (BR-C05) */}
        {needsFinance && (
          <div className="space-y-2 border border-orange-200 rounded-xl p-4 bg-orange-50">
            <p className="text-sm font-medium text-orange-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> BR-C05: Kế hoạch tài chính bắt buộc
            </p>
            <div className="flex gap-2">
              <Input placeholder="du-toan-tai-chinh.xlsx" value={financeAttachment} onChange={e => setFinanceAttachment(e.target.value)} className="text-sm" />
            </div>
          </div>
        )}

        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 space-y-1">
          <p><strong>BR-C01:</strong> Phải gửi IC-PDP ít nhất 14 ngày trước ngày tổ chức.</p>
          <p><strong>BR-C11:</strong> Ngày tổ chức phải nằm trong học kỳ {ACTIVE_SEMESTER.name} ({ACTIVE_SEMESTER.startDate} → {ACTIVE_SEMESTER.endDate}).</p>
        </div>

        <div className="flex gap-3 justify-end pt-2 border-t">
          <Button variant="outline" onClick={onBack}>Hủy</Button>
          <Button onClick={save} disabled={!title.trim() || !date || !br_c11_ok}>Lưu bản nháp</Button>
        </div>
      </CardContent></Card>
    </div>
  );
}
