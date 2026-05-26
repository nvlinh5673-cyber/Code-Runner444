import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { CLUBS, EventProposal, ProposalStatus } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, RotateCcw } from "lucide-react";

const STATUS_META: Record<ProposalStatus, { label: string; cls: string }> = {
  'Draft':                  { label: 'Bản nháp',           cls: 'bg-zinc-100 text-zinc-700' },
  'Pending PDP Approval':   { label: 'Chờ IC-PDP duyệt',   cls: 'bg-amber-100 text-amber-800' },
  'Approved':               { label: 'Đã phê duyệt',       cls: 'bg-green-100 text-green-800' },
  'Rejected':               { label: 'Từ chối',            cls: 'bg-red-100 text-red-700' },
  'Post-Event Reported':    { label: 'Đã nộp báo cáo',     cls: 'bg-blue-500 text-white' },
  'Closed':                 { label: 'Đã đóng',            cls: 'bg-purple-100 text-purple-700' },
};

type TabKey = 'pending' | 'approved' | 'all';
type ActionType = 'approve' | 'reject' | 'close' | 'cancel';

export default function IcpdpEvents() {
  const { toast } = useToast();
  const { proposals, approveProposal, rejectProposal, closeProposal, cancelProposal } = useAppStore();

  const [tab, setTab] = useState<TabKey>('pending');
  const [feedback, setFeedback] = useState("");
  const [selected, setSelected] = useState<EventProposal | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);

  const TABS: { key: TabKey; label: string; filter: (p: EventProposal) => boolean }[] = [
    { key: 'pending',  label: 'Chờ duyệt',      filter: p => p.status === 'Pending PDP Approval' },
    { key: 'approved', label: 'Đang diễn ra',    filter: p => p.status === 'Approved' || p.status === 'Post-Event Reported' },
    { key: 'all',      label: 'Tất cả',           filter: () => true },
  ];

  const displayed = proposals.filter(TABS.find(t => t.key === tab)!.filter);

  function openAction(p: EventProposal, type: ActionType) {
    setSelected(p); setActionType(type); setFeedback("");
  }

  function handleConfirm() {
    if (!selected || !actionType) return;
    const minLen = actionType === 'cancel' ? 20 : 10;
    if ((actionType === 'reject' || actionType === 'cancel') && feedback.trim().length < minLen) {
      toast({ title: `${actionType === 'cancel' ? 'Lý do hủy' : 'Phản hồi'} phải ít nhất ${minLen} ký tự`, variant: "destructive" }); return;
    }
    if (actionType === 'approve')  approveProposal(selected.id);
    if (actionType === 'reject')   rejectProposal(selected.id, feedback);
    if (actionType === 'close')    closeProposal(selected.id);
    if (actionType === 'cancel')   cancelProposal(selected.id, feedback);

    const msgs: Record<ActionType, string> = {
      approve: `Đã phê duyệt đề xuất "${selected.title}"`,
      reject:  `Đã từ chối đề xuất "${selected.title}" — phản hồi đã gửi`,
      close:   `Đã đóng sổ sự kiện "${selected.title}" — điểm hoạt động giải ngân`,
      cancel:  `Đã hủy sự kiện "${selected.title}" — điểm hoạt động bị thu hồi`,
    };
    toast({ title: msgs[actionType] });
    setSelected(null); setActionType(null); setFeedback("");
  }

  const counts = {
    pending:  proposals.filter(p => p.status === 'Pending PDP Approval').length,
    approved: proposals.filter(p => p.status === 'Approved' || p.status === 'Post-Event Reported').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Phê Duyệt Sự Kiện</h1>
        <p className="text-muted-foreground mt-1">Xét duyệt đề xuất tổ chức sự kiện từ các câu lạc bộ</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t.label}
            {t.key !== 'all' && counts[t.key as 'pending' | 'approved'] > 0 && (
              <span className="ml-2 bg-primary text-white text-xs rounded-full px-1.5 py-0.5">{counts[t.key as 'pending' | 'approved']}</span>
            )}
          </button>
        ))}
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">Không có đề xuất nào.</div>
      )}

      <div className="space-y-4">
        {displayed.map(p => {
          const club = CLUBS.find(c => c.id === p.clubId);
          const sMeta = STATUS_META[p.status];
          const daysUntil = Math.ceil((new Date(p.startDate).getTime() - Date.now()) / 86400000);
          return (
            <Card key={p.id}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${sMeta.cls}`}>{sMeta.label}</span>
                      {p.activityPointsReleased && <span className="text-xs bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full">Điểm đã giải ngân</span>}
                    </div>
                    <h3 className="font-bold text-lg mb-1">{p.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{club?.name ?? p.clubName}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{p.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span>Ngày tổ chức: <strong>{new Date(p.startDate).toLocaleDateString('vi-VN')}</strong></span>
                      <span>Ngân sách: <strong>{p.budget.toLocaleString('vi-VN')} đ</strong></span>
                      <span>Địa điểm: <strong>{p.location}</strong></span>
                      {daysUntil > 0 && <span className={daysUntil < 14 ? 'text-red-600 font-semibold' : ''}>Còn {daysUntil} ngày</span>}
                    </div>
                    {p.rejectionFeedback && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                        <strong>Phản hồi từ chối:</strong> {p.rejectionFeedback}
                      </div>
                    )}
                    {(p as any).cancellationReason && (
                      <div className="mt-3 p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-700">
                        <strong>Lý do hủy sự kiện:</strong> {(p as any).cancellationReason}
                      </div>
                    )}
                    {p.submittedDate && (
                      <p className="mt-2 text-xs text-muted-foreground">Nộp ngày: {new Date(p.submittedDate).toLocaleDateString('vi-VN')}</p>
                    )}
                  </div>
                  <div className="flex flex-row sm:flex-col gap-2 shrink-0">
                    {p.status === 'Pending PDP Approval' && (
                      <>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs h-8" onClick={() => openAction(p, 'approve')}>Phê duyệt</Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 text-xs h-8" onClick={() => openAction(p, 'reject')}>Từ chối</Button>
                      </>
                    )}
                    {p.status === 'Approved' && (
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 text-xs h-8" onClick={() => openAction(p, 'cancel')}>
                        <RotateCcw className="w-3 h-3 mr-1" /> Hủy sự kiện
                      </Button>
                    )}
                    {p.status === 'Post-Event Reported' && (
                      <>
                        <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-xs h-8" onClick={() => openAction(p, 'close')}>Đóng sổ</Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 text-xs h-8" onClick={() => openAction(p, 'cancel')}>
                          <RotateCcw className="w-3 h-3 mr-1" /> Hủy
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action Dialog */}
      <Dialog open={!!selected} onOpenChange={v => { if (!v) { setSelected(null); setActionType(null); }}}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className={
              actionType === 'approve' ? 'text-green-700' :
              actionType === 'close'   ? 'text-purple-700' :
              'text-red-600'
            }>
              {actionType === 'approve' ? 'Phê duyệt đề xuất' :
               actionType === 'reject'  ? 'Từ chối đề xuất' :
               actionType === 'close'   ? 'Đóng sổ sự kiện' :
               'Hủy sự kiện'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground"><strong>{selected?.title}</strong></p>

          {/* BR-C16 & BR-C17: Cancel warning */}
          {actionType === 'cancel' && (
            <div className="mt-3 p-3 bg-red-50 border border-red-300 rounded-lg space-y-2">
              <div className="flex items-start gap-2 text-red-700">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">BR-C16 & BR-C17: Cảnh báo hủy sự kiện</p>
                  <p className="text-xs mt-1">Cancelling this event will roll back all Activity Points granted to participating members. <strong>This action cannot be undone.</strong></p>
                </div>
              </div>
              <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Điểm hoạt động của {selected?.attendees ?? 0} thành viên sẽ bị thu hồi.
              </p>
            </div>
          )}

          {/* BR-C17: Close warning with points */}
          {actionType === 'close' && (
            <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-800">
              Xác nhận đóng sổ? Điểm hoạt động sẽ được giải ngân cho <strong>{selected?.attendees ?? 0}</strong> thành viên tham gia.
            </div>
          )}

          {actionType === 'approve' && (
            <p className="text-sm text-muted-foreground mt-1">Phê duyệt đề xuất này? CLB sẽ được phép tổ chức sự kiện.</p>
          )}

          {(actionType === 'reject' || actionType === 'cancel') && (
            <div className="space-y-1.5 mt-2">
              <label className="text-sm font-medium">
                {actionType === 'cancel' ? 'Lý do hủy sự kiện' : 'Lý do từ chối'} <span className="text-red-500">*</span>
              </label>
              <Textarea rows={4}
                placeholder={actionType === 'cancel'
                  ? 'Nhập lý do hủy sự kiện (tối thiểu 10 ký tự)...'
                  : 'Nhập phản hồi cho BĐH CLB (tối thiểu 10 ký tự)...'}
                value={feedback} onChange={e => setFeedback(e.target.value)} />
              <p className="text-xs text-muted-foreground">{feedback.length}/10 ký tự tối thiểu</p>
            </div>
          )}

          <div className="flex gap-2 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => { setSelected(null); setActionType(null); }}>Hủy</Button>
            <Button
              className={`flex-1 ${actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : actionType === 'close' ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
              variant={actionType === 'reject' || actionType === 'cancel' ? 'destructive' : 'default'}
              onClick={handleConfirm}>
              {actionType === 'approve' ? 'Xác nhận phê duyệt' :
               actionType === 'reject'  ? 'Xác nhận từ chối' :
               actionType === 'close'   ? 'Xác nhận đóng sổ' :
               'Xác nhận hủy sự kiện'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
