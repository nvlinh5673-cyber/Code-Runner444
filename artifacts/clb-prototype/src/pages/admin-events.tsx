import { useState } from "react";
import { EVENT_PROPOSALS, EventProposal, ProposalStatus } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Check, X, Lock, Clock, CalendarDays, MapPin, DollarSign,
  Users, UploadCloud, AlertTriangle, BarChart2, Eye, ChevronRight,
} from "lucide-react";

const STATUS_META: Record<ProposalStatus, { label: string; color: string }> = {
  'Draft':                { label: 'Bản nháp',           color: 'bg-zinc-100 text-zinc-600' },
  'Pending PDP Approval': { label: 'Chờ duyệt',          color: 'bg-amber-100 text-amber-700' },
  'Approved':             { label: 'Đã phê duyệt',        color: 'bg-green-100 text-green-700' },
  'Rejected':             { label: 'Đã từ chối',          color: 'bg-red-100 text-red-700' },
  'Post-Event Reported':  { label: 'Chờ đóng sổ',        color: 'bg-blue-500 text-white' },
  'Closed':               { label: 'Đã đóng sổ',          color: 'bg-purple-100 text-purple-700' },
};

function StatusBadge({ status }: { status: ProposalStatus }) {
  const m = STATUS_META[status];
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${m.color}`}>{m.label}</span>;
}

type ModalMode = null | 'detail' | 'reject';

export default function AdminEvents() {
  const { toast } = useToast();
  const [proposals, setProposals] = useState<EventProposal[]>(EVENT_PROPOSALS);
  const [selected, setSelected] = useState<EventProposal | null>(null);
  const [modal, setModal] = useState<ModalMode>(null);
  const [rejectFeedback, setRejectFeedback] = useState("");
  const [tab, setTab] = useState<'pending' | 'all' | 'reported'>('pending');

  const pending = proposals.filter(p => p.status === 'Pending PDP Approval');
  const reported = proposals.filter(p => p.status === 'Post-Event Reported');
  const displayed = tab === 'pending' ? pending : tab === 'reported' ? reported : proposals;

  function openDetail(p: EventProposal) { setSelected(p); setModal('detail'); }

  function approve(p: EventProposal) {
    setProposals(prev => prev.map(ep => ep.id === p.id ? { ...ep, status: 'Approved' } : ep));
    setModal(null);
    toast({ title: `Đã phê duyệt "${p.title}"`, description: "BĐH đã nhận thông báo real-time." });
  }

  function openReject(p: EventProposal) { setSelected(p); setRejectFeedback(""); setModal('reject'); }

  function confirmReject(p: EventProposal) {
    if (!rejectFeedback.trim()) { toast({ title: "Vui lòng nhập phản hồi cho BĐH", variant: "destructive" }); return; }
    setProposals(prev => prev.map(ep => ep.id === p.id
      ? { ...ep, status: 'Draft', rejectionFeedback: rejectFeedback } : ep));
    setModal(null);
    toast({ title: `Đã từ chối và trả về Draft`, description: "BĐH nhận thông báo kèm phản hồi. Họ có thể chỉnh sửa và nộp lại." });
  }

  function closeEvent(p: EventProposal) {
    setProposals(prev => prev.map(ep => ep.id === p.id
      ? { ...ep, status: 'Closed', activityPointsReleased: true } : ep));
    setModal(null);
    toast({ title: `Sự kiện "${p.title}" đã đóng sổ`, description: "BR-07: Điểm phong trào đã được giải ngân cho toàn bộ thành viên tham dự." });
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Phê Duyệt Sự Kiện</h1>
          <p className="text-muted-foreground mt-1">Duyệt đề xuất từ CLB — BR-06 State Machine</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {pending.length > 0 && (
            <span className="flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-medium">
              <Clock className="w-3.5 h-3.5" /> {pending.length} đang chờ duyệt
            </span>
          )}
          {reported.length > 0 && (
            <span className="flex items-center gap-1 bg-blue-500 text-white px-3 py-1.5 rounded-full font-medium">
              <UploadCloud className="w-3.5 h-3.5" /> {reported.length} chờ đóng sổ
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl w-fit">
        {([['pending', 'Chờ duyệt'], ['reported', 'Chờ đóng sổ'], ['all', 'Tất cả']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === key ? 'bg-white shadow text-primary' : 'text-zinc-500 hover:text-zinc-700'}`}>
            {label}
            {key === 'pending' && pending.length > 0 && <span className="ml-1.5 bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5">{pending.length}</span>}
            {key === 'reported' && reported.length > 0 && <span className="ml-1.5 bg-blue-500 text-white text-xs rounded-full px-1.5 py-0.5">{reported.length}</span>}
          </button>
        ))}
      </div>

      {/* BR-06 State Machine info */}
      <div className="p-3 bg-zinc-50 border rounded-xl text-xs text-zinc-600 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <span><strong>BR-06:</strong> Từ chối không xóa đơn — trạng thái trả về <strong>Draft</strong>, BĐH chỉnh sửa theo phản hồi và nộp lại. Đây là vòng lặp hợp lệ.</span>
      </div>

      {/* Proposals */}
      {displayed.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>Không có đề xuất nào trong mục này.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map(p => (
            <Card key={p.id} data-testid={`card-admin-proposal-${p.id}`}
              className="hover:border-primary/30 transition-colors">
              <CardContent className="py-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-semibold">{p.title}</p>
                    <StatusBadge status={p.status} />
                    <span className="text-xs text-muted-foreground">{p.clubName}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{new Date(p.startDate).toLocaleDateString('vi-VN')}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.location}</span>
                    <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{p.budget.toLocaleString('vi-VN')} VND</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{p.capacity} người</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => openDetail(p)} className="gap-1">
                    <Eye className="w-3.5 h-3.5" /> Xem
                  </Button>
                  {p.status === 'Pending PDP Approval' && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => openReject(p)} className="text-red-600 border-red-200 hover:bg-red-50 gap-1">
                        <X className="w-3.5 h-3.5" /> Từ chối
                      </Button>
                      <Button size="sm" onClick={() => approve(p)} className="bg-green-600 hover:bg-green-700 gap-1">
                        <Check className="w-3.5 h-3.5" /> Phê duyệt
                      </Button>
                    </>
                  )}
                  {p.status === 'Post-Event Reported' && (
                    <Button size="sm" onClick={() => closeEvent(p)} className="bg-purple-600 hover:bg-purple-700 gap-1">
                      <Lock className="w-3.5 h-3.5" /> Đóng sổ
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Dialog open={modal === 'detail'} onOpenChange={v => { if (!v) setModal(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2">
            {selected?.title}
            {selected && <StatusBadge status={selected.status} />}
          </DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4 mt-1">
              <p className="text-sm text-muted-foreground">{selected.description}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Ngày tổ chức</p><p className="font-medium">{new Date(selected.startDate).toLocaleDateString('vi-VN')}</p></div>
                <div><p className="text-xs text-muted-foreground">Địa điểm</p><p className="font-medium">{selected.location}</p></div>
                <div><p className="text-xs text-muted-foreground">Ngân sách</p><p className="font-medium">{selected.budget.toLocaleString('vi-VN')} VND</p></div>
                <div><p className="text-xs text-muted-foreground">Sức chứa</p><p className="font-medium">{selected.capacity} người</p></div>
              </div>
              {selected.reportUrl && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700 flex items-center gap-2">
                  <UploadCloud className="w-4 h-4" /> Báo cáo đính kèm: <span className="font-mono">{selected.reportUrl}</span>
                </div>
              )}
              <div className="p-3 bg-zinc-50 border rounded-lg text-xs flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-amber-500" />
                <span>Điểm phong trào: <strong>{selected.activityPointsReleased ? 'Đã giải ngân' : 'Đang Pending — chưa giải ngân'}</strong></span>
              </div>
              {selected.status === 'Pending PDP Approval' && (
                <div className="flex gap-2 pt-2 border-t">
                  <Button variant="outline" onClick={() => openReject(selected)} className="flex-1 text-red-600 border-red-200 hover:bg-red-50 gap-1">
                    <X className="w-4 h-4" /> Từ chối
                  </Button>
                  <Button onClick={() => approve(selected)} className="flex-1 bg-green-600 hover:bg-green-700 gap-1">
                    <Check className="w-4 h-4" /> Phê duyệt
                  </Button>
                </div>
              )}
              {selected.status === 'Post-Event Reported' && (
                <Button onClick={() => closeEvent(selected)} className="w-full bg-purple-600 hover:bg-purple-700 gap-2">
                  <Lock className="w-4 h-4" /> Đóng sổ & Giải ngân điểm (BR-07)
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={modal === 'reject'} onOpenChange={v => { if (!v) setModal(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-red-600">
            <X className="w-5 h-5" /> Từ chối đề xuất
          </DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
              <strong>BR-06:</strong> Trạng thái sẽ trả về <strong>Draft</strong> (không xóa đơn). BĐH nhận phản hồi, chỉnh sửa và nộp lại.
            </div>
            <div className="space-y-2">
              <Label>Phản hồi chi tiết cho BĐH <span className="text-red-500">*</span></Label>
              <Textarea
                data-testid="input-reject-feedback"
                rows={4}
                placeholder="Nêu rõ lý do từ chối và yêu cầu chỉnh sửa cụ thể..."
                value={rejectFeedback}
                onChange={e => setRejectFeedback(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setModal(null)}>Hủy</Button>
              <Button data-testid="button-confirm-reject" variant="destructive" onClick={() => selected && confirmReject(selected)} className="gap-1">
                <X className="w-4 h-4" /> Xác nhận từ chối
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
