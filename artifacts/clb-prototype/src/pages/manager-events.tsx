import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { EventProposal, ProposalStatus } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "wouter";
import { Calendar, MapPin, Plus, Eye, Pencil, Ban, AlertCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_META: Record<ProposalStatus, { label: string; cls: string }> = {
  'Draft':                { label: 'Bản nháp',          cls: 'bg-zinc-100 text-zinc-600' },
  'Pending PDP Approval': { label: 'Chờ IC-PDP duyệt',  cls: 'bg-amber-100 text-amber-700' },
  'Approved':             { label: 'Đã phê duyệt',       cls: 'bg-green-100 text-green-700' },
  'Rejected':             { label: 'Bị từ chối',         cls: 'bg-red-100 text-red-700' },
  'Post-Event Reported':  { label: 'Đã nộp báo cáo',    cls: 'bg-blue-100 text-blue-700' },
  'Closed':               { label: 'Đã đóng sổ',         cls: 'bg-purple-100 text-purple-700' },
  'Cancelled':            { label: 'Đã hủy',             cls: 'bg-red-200 text-red-800' },
};

type DialogState =
  | { type: 'view'; proposal: EventProposal }
  | { type: 'edit'; proposal: EventProposal }
  | { type: 'cancel'; proposal: EventProposal }
  | { type: 'point-correction'; proposal: EventProposal }
  | null;

export default function ManagerEvents() {
  const { toast } = useToast();
  const { proposals, cancelProposal, updateProposal, addPointCorrection, addNotification } = useAppStore();
  const MY_CLUB_ID = '1';

  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [dialog, setDialog] = useState<DialogState>(null);

  const [cancelReason, setCancelReason] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editLoc, setEditLoc] = useState("");
  const [editCapacity, setEditCapacity] = useState("");
  const [editBudget, setEditBudget] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const [pcStudentId, setPcStudentId] = useState("");
  const [pcStudentName, setPcStudentName] = useState("");
  const [pcCurrentPoints, setPcCurrentPoints] = useState("");
  const [pcCorrectedPoints, setPcCorrectedPoints] = useState("");
  const [pcReason, setPcReason] = useState("");

  const clubProposals = proposals.filter(p => p.clubId === MY_CLUB_ID);

  const ENDED_STATUSES: string[] = ['Closed', 'Post-Event Reported', 'Cancelled'];

  const upcomingProposals = clubProposals.filter(p =>
    !ENDED_STATUSES.includes(p.status)
  );

  const pastProposals = clubProposals.filter(p =>
    ENDED_STATUSES.includes(p.status)
  );

  function openEdit(proposal: EventProposal) {
    setEditTitle(proposal.title);
    setEditDate(proposal.startDate ? new Date(proposal.startDate).toISOString().slice(0, 16) : "");
    setEditLoc(proposal.location);
    setEditCapacity(String(proposal.capacity));
    setEditBudget(String(proposal.budget));
    setEditDesc(proposal.description);
    setDialog({ type: 'edit', proposal });
  }

  function handleSaveEdit() {
    if (!dialog || dialog.type !== 'edit') return;
    if (!editTitle.trim() || !editDate || !editLoc.trim()) {
      toast({ title: "Vui lòng điền đầy đủ thông tin bắt buộc", variant: "destructive" });
      return;
    }
    updateProposal(dialog.proposal.id, {
      title: editTitle.trim(),
      startDate: editDate,
      location: editLoc.trim(),
      capacity: Number(editCapacity) || dialog.proposal.capacity,
      budget: Number(editBudget) || dialog.proposal.budget,
      description: editDesc.trim(),
    });
    toast({ title: "Đã cập nhật sự kiện", description: `"${editTitle}" đã được lưu.` });
    setDialog(null);
  }

  function handleCancel() {
    if (!dialog || dialog.type !== 'cancel') return;
    if (cancelReason.trim().length < 20) {
      toast({ title: "Lý do hủy phải có ít nhất 20 ký tự", variant: "destructive" });
      return;
    }
    const title = dialog.proposal.title;
    cancelProposal(dialog.proposal.id, cancelReason.trim());
    addNotification({
      title: `Sự kiện "${title}" đã bị hủy`,
      content: `Lý do: ${cancelReason.trim()}. Vui lòng liên hệ BĐH CLB để biết thêm thông tin.`,
      type: 'event',
    });
    toast({ title: `Đã hủy sự kiện "${title}"`, description: "Đã gửi thông báo tự động đến người đăng ký." });
    setCancelReason("");
    setDialog(null);
  }

  function handleSubmitPointCorrection() {
    if (!dialog || dialog.type !== 'point-correction') return;
    if (!pcStudentName.trim() || !pcReason.trim() || !pcCurrentPoints || !pcCorrectedPoints) {
      toast({ title: "Vui lòng điền đầy đủ thông tin", variant: "destructive" });
      return;
    }
    addPointCorrection({
      eventId: dialog.proposal.id,
      eventName: dialog.proposal.title,
      userId: pcStudentId.trim() || `uid-${Date.now()}`,
      userName: pcStudentName.trim(),
      requestedBy: 'Nguyễn Văn A (Leader)',
      reason: pcReason.trim(),
      currentPoints: Number(pcCurrentPoints),
      correctedPoints: Number(pcCorrectedPoints),
    });
    toast({ title: "Đã gửi yêu cầu sửa điểm", description: "IC-PDP sẽ xem xét trong vòng 5 ngày làm việc." });
    setPcStudentId(""); setPcStudentName(""); setPcCurrentPoints(""); setPcCorrectedPoints(""); setPcReason("");
    setDialog(null);
  }

  const displayList = tab === 'upcoming' ? upcomingProposals : pastProposals;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Sự kiện</h1>
          <p className="text-muted-foreground mt-1">Lên kế hoạch và theo dõi các hoạt động</p>
        </div>
        <Link href="/manager/events/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Tạo sự kiện
          </Button>
        </Link>
      </div>

      <div className="flex gap-1 mb-6 p-1 bg-zinc-100 rounded-lg w-fit">
        <button
          onClick={() => setTab('upcoming')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${tab === 'upcoming' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Sắp diễn ra
          {upcomingProposals.length > 0 && (
            <span className="bg-primary text-white text-xs px-1.5 py-0.5 rounded-full">{upcomingProposals.length}</span>
          )}
        </button>
        <button
          onClick={() => setTab('past')}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${tab === 'past' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Đã kết thúc
          {pastProposals.length > 0 && (
            <span className="bg-zinc-400 text-white text-xs px-1.5 py-0.5 rounded-full">{pastProposals.length}</span>
          )}
        </button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[260px]">Tên sự kiện</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Thời gian & Địa điểm</TableHead>
                <TableHead>Sức chứa</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayList.map(proposal => {
                const meta = STATUS_META[proposal.status];
                const isPast = tab === 'past';
                const isClosed = proposal.status === 'Closed';
                return (
                  <TableRow key={proposal.id}>
                    <TableCell>
                      <div className="font-semibold text-sm">{proposal.title}</div>
                      {proposal.budget > 0 && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {proposal.budget.toLocaleString('vi-VN')} VND
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(proposal.startDate).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {proposal.location}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{proposal.capacity} người</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end flex-wrap">
                        {isPast ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs gap-1"
                              onClick={() => setDialog({ type: 'view', proposal })}
                            >
                              <Eye className="w-3 h-3" /> Xem
                            </Button>
                            {isClosed && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs gap-1 text-orange-600 border-orange-200 hover:bg-orange-50"
                                onClick={() => {
                                  setPcStudentId(""); setPcStudentName(""); setPcCurrentPoints(""); setPcCorrectedPoints(""); setPcReason("");
                                  setDialog({ type: 'point-correction', proposal });
                                }}
                              >
                                <AlertCircle className="w-3 h-3" /> Sửa điểm
                              </Button>
                            )}
                          </>
                        ) : (
                          <>
                            {proposal.status === 'Draft' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs gap-1"
                                onClick={() => openEdit(proposal)}
                              >
                                <Pencil className="w-3 h-3" /> Sửa
                              </Button>
                            )}
                            {proposal.status === 'Approved' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => { setCancelReason(""); setDialog({ type: 'cancel', proposal }); }}
                              >
                                <Ban className="w-3 h-3" /> Hủy SK
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {displayList.length === 0 && (
            <div className="p-10 text-center text-muted-foreground text-sm">
              {tab === 'upcoming' ? 'Chưa có sự kiện sắp diễn ra.' : 'Chưa có sự kiện đã kết thúc.'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Dialog (read-only for past events) */}
      <Dialog open={dialog?.type === 'view'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {dialog?.type === 'view' && (() => {
            const p = dialog.proposal;
            const meta = STATUS_META[p.status];
            return (
              <>
                <DialogHeader>
                  <DialogTitle>{p.title}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${meta.cls}`}>{meta.label}</span>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Thời gian bắt đầu</p>
                      <p className="font-medium">{new Date(p.startDate).toLocaleString('vi-VN')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Địa điểm</p>
                      <p className="font-medium">{p.location}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Sức chứa</p>
                      <p className="font-medium">{p.capacity} người</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Ngân sách</p>
                      <p className="font-medium">{p.budget.toLocaleString('vi-VN')} VND</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Mô tả</p>
                    <p className="text-sm bg-zinc-50 rounded-lg p-3 leading-relaxed">{p.description}</p>
                  </div>
                  {p.cancellationReason && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-xs text-red-600 font-medium mb-0.5">Lý do hủy</p>
                      <p className="text-sm text-red-700">{p.cancellationReason}</p>
                    </div>
                  )}
                  {p.reportUrl && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-600 font-medium mb-0.5">Báo cáo tổng kết</p>
                      <p className="text-sm text-blue-700">{p.reportUrl}</p>
                    </div>
                  )}
                  <Button variant="outline" className="w-full" onClick={() => setDialog(null)}>Đóng</Button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={dialog?.type === 'edit'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-4 h-4" /> Chỉnh sửa sự kiện
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Tên sự kiện <span className="text-red-500">*</span></Label>
              <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Tên sự kiện" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Ngày bắt đầu <span className="text-red-500">*</span></Label>
                <Input type="datetime-local" value={editDate} onChange={e => setEditDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Địa điểm <span className="text-red-500">*</span></Label>
                <Input value={editLoc} onChange={e => setEditLoc(e.target.value)} placeholder="Địa điểm" />
              </div>
              <div className="space-y-1.5">
                <Label>Sức chứa</Label>
                <Input type="number" value={editCapacity} onChange={e => setEditCapacity(e.target.value)} placeholder="200" />
              </div>
              <div className="space-y-1.5">
                <Label>Ngân sách (VND)</Label>
                <Input type="number" value={editBudget} onChange={e => setEditBudget(e.target.value)} placeholder="5000000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Mô tả</Label>
              <Textarea rows={4} value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Mô tả chi tiết sự kiện..." />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
              <Button className="flex-1" onClick={handleSaveEdit}>Lưu thay đổi</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={dialog?.type === 'cancel'} onOpenChange={v => { if (!v) { setDialog(null); setCancelReason(""); } }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <Ban className="w-4 h-4" /> Hủy sự kiện
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Hủy sự kiện <strong>"{dialog?.type === 'cancel' ? dialog.proposal.title : ''}"</strong>? Hành động này không thể hoàn tác.
          </p>
          <div className="space-y-1.5 mt-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Lý do hủy <span className="text-red-500">*</span></label>
              <span className={`text-xs ${cancelReason.trim().length >= 20 ? 'text-green-600' : 'text-muted-foreground'}`}>
                {cancelReason.trim().length}/20 ký tự tối thiểu
              </span>
            </div>
            <Textarea
              rows={3}
              placeholder="Nhập lý do hủy sự kiện (tối thiểu 20 ký tự)..."
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
            />
          </div>
          <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 mt-1">
            Thông báo hủy sẽ được gửi tự động đến tất cả người đã đăng ký sự kiện.
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => { setDialog(null); setCancelReason(""); }}>Đóng</Button>
            <Button variant="destructive" className="flex-1" onClick={handleCancel} disabled={cancelReason.trim().length < 20}>Xác nhận hủy</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Point Correction Dialog */}
      <Dialog open={dialog?.type === 'point-correction'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-orange-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Yêu cầu sửa điểm
            </DialogTitle>
          </DialogHeader>
          {dialog?.type === 'point-correction' && (
            <div className="space-y-3 mt-1">
              <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 text-xs text-orange-700">
                Sự kiện: <strong>{dialog.proposal.title}</strong>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">MSSV</Label>
                <Input
                  placeholder="SE123456"
                  value={pcStudentId}
                  onChange={e => setPcStudentId(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Tên sinh viên <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="Nguyễn Văn A"
                  value={pcStudentName}
                  onChange={e => setPcStudentName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Điểm hiện tại <span className="text-red-500">*</span></Label>
                  <Input
                    type="number"
                    placeholder="10"
                    value={pcCurrentPoints}
                    onChange={e => setPcCurrentPoints(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Điểm đề nghị <span className="text-red-500">*</span></Label>
                  <Input
                    type="number"
                    placeholder="15"
                    value={pcCorrectedPoints}
                    onChange={e => setPcCorrectedPoints(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Lý do <span className="text-red-500">*</span></Label>
                <Textarea
                  rows={3}
                  placeholder="Lý do yêu cầu sửa điểm..."
                  value={pcReason}
                  onChange={e => setPcReason(e.target.value)}
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
                <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={handleSubmitPointCorrection}>
                  Gửi yêu cầu
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
