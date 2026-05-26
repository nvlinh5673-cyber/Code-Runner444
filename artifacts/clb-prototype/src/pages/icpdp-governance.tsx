import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle, CheckCircle, XCircle, Clock, Lock, Shield, Users,
  Copy, Timer, Crown, UserCheck,
} from "lucide-react";

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function hoursUntil(dateStr: string) {
  return Math.floor((new Date(dateStr).getTime() - Date.now()) / 3600000);
}

function SLABadge({ days, slaLimit = 5 }: { days: number; slaLimit?: number }) {
  if (days >= slaLimit) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-semibold">
      <AlertTriangle className="w-3 h-3" /> LEO THANG ({days}d)
    </span>
  );
  if (days >= slaLimit - 2) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" /> Sắp hạn ({days}d)
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
      <CheckCircle className="w-3 h-3" /> Trong hạn ({days}d)
    </span>
  );
}

function UrgencyBadge({ hoursLeft }: { hoursLeft: number }) {
  if (hoursLeft <= 0) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-semibold">
      <AlertTriangle className="w-3 h-3" /> ĐÃ QUÁ HẠN
    </span>
  );
  if (hoursLeft < 24) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-semibold">
      <AlertTriangle className="w-3 h-3" /> KHẨN CẤP (còn {hoursLeft}h)
    </span>
  );
  if (hoursLeft < 48) return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" /> Còn {hoursLeft}h
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
      <CheckCircle className="w-3 h-3" /> Còn {hoursLeft}h
    </span>
  );
}

export default function IcpdpGovernance() {
  const { toast } = useToast();
  const { currentUser } = useRole();
  const {
    closedEditRequests, pointCorrectionRequests, successionRequests,
    leaderSuccessionCases,
    approveClosedEditRequest, rejectClosedEditRequest,
    approvePointCorrection, rejectPointCorrection,
    approveSuccessionRequest, rejectSuccessionRequest,
    resolveLeaderSuccession, icpdpDesignateViceLeader,
    systemConfigs,
  } = useAppStore();

  const [rejectReason, setRejectReason] = useState("");
  const [rejectTarget, setRejectTarget] = useState<{ id: string; type: 'cer' | 'pcr' | 'sr' } | null>(null);

  // Leader succession dialog
  const [lscDialog, setLscDialog] = useState<{ caseId: string; mode: 'approve' | 'reject' | 'designate' } | null>(null);
  const [designateName, setDesignateName] = useState("");
  const [designateId, setDesignateId] = useState("");

  const slaLimit = parseInt(systemConfigs.find(c => c.key === 'sla_escalation_days')?.value ?? '5');

  const pendingCER = closedEditRequests.filter(r => r.status === 'Pending');
  const pendingPCR = pointCorrectionRequests.filter(r => r.status === 'Pending');
  const pendingSR  = successionRequests.filter(r => r.status === 'Pending');
  const pendingLSC = leaderSuccessionCases.filter(r => r.status === 'Pending');
  const totalPending = pendingCER.length + pendingPCR.length + pendingSR.length + pendingLSC.length;
  const escalated = [
    ...pendingCER.map(r => daysSince(r.createdAt)),
    ...pendingPCR.map(r => daysSince(r.createdAt)),
    ...pendingSR.map(r => daysSince(r.createdAt)),
  ].filter(d => d >= slaLimit).length + pendingLSC.filter(r => hoursUntil(r.deadline) <= 0).length;

  function handleApprove(id: string, type: 'cer' | 'pcr' | 'sr') {
    if (type === 'cer') {
      approveClosedEditRequest(id);
      toast({ title: "ClosedEditRequest đã duyệt", description: "OVERRIDE_TOKEN đã được tạo (hết hạn sau 30 phút)." });
    } else if (type === 'pcr') {
      approvePointCorrection(id);
      toast({ title: "Point Correction đã duyệt", description: "Điểm đã được cập nhật trong hệ thống." });
    } else {
      approveSuccessionRequest(id);
      toast({ title: "Kế nhiệm Vice-Leader đã duyệt", description: "Thành viên mới đã được chỉ định làm Vice-Leader." });
    }
  }

  function handleReject() {
    if (!rejectTarget) return;
    const { id, type } = rejectTarget;
    if (type === 'cer') rejectClosedEditRequest(id);
    else if (type === 'pcr') rejectPointCorrection(id, rejectReason);
    else rejectSuccessionRequest(id);
    toast({ title: "Đã từ chối yêu cầu" });
    setRejectTarget(null); setRejectReason("");
  }

  function handleLscApprove() {
    if (!lscDialog) return;
    resolveLeaderSuccession(lscDialog.caseId, 'approve');
    toast({
      title: "Đã xác nhận kế nhiệm Leader",
      description: "Vice-Leader đã được thăng lên Leader. Cựu Leader về vai Member.",
    });
    setLscDialog(null);
  }

  function handleLscReject() {
    if (!lscDialog) return;
    resolveLeaderSuccession(lscDialog.caseId, 'reject');
    toast({ title: "Đã từ chối kế nhiệm", description: "Yêu cầu sẽ được leo thang để xử lý thêm." });
    setLscDialog(null);
  }

  function handleIcpdpDesignate() {
    if (!lscDialog || !designateName.trim()) {
      toast({ title: "Vui lòng nhập tên ứng viên", variant: "destructive" }); return;
    }
    icpdpDesignateViceLeader(lscDialog.caseId, designateName.trim(), designateId.trim() || `uid-${Date.now()}`);
    toast({
      title: "IC-PDP đã chủ động chỉ định Vice-Leader mới",
      description: `${designateName} đã được chỉ định theo BR-G04.`,
    });
    setDesignateName(""); setDesignateId("");
    setLscDialog(null);
  }

  const REASON_LABELS: Record<string, string> = {
    suspended: 'Bị đình chỉ',
    expelled:  'Bị đuổi học',
    resigned:  'Từ chức',
    graduated: 'Ra trường',
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quản Trị Ngoại Lệ</h1>
          <p className="text-muted-foreground mt-1">BR-G01 · BR-G02 · BR-G04 · Leader Succession</p>
        </div>
        <div className="flex gap-3">
          <div className="text-center bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-2xl font-bold text-amber-700">{totalPending}</p>
            <p className="text-xs text-muted-foreground">Chờ xử lý</p>
          </div>
          {escalated > 0 && (
            <div className="text-center bg-red-50 border border-red-300 rounded-xl px-4 py-3">
              <p className="text-2xl font-bold text-red-700">{escalated}</p>
              <p className="text-xs text-muted-foreground">Leo thang</p>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue={pendingLSC.length > 0 ? "leader-succession" : "sla"}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sla" className="gap-1.5 text-xs sm:text-sm">
            <Timer className="w-3.5 h-3.5" /> SLA ({totalPending})
          </TabsTrigger>
          <TabsTrigger value="leader-succession" className="gap-1.5 text-xs sm:text-sm">
            <Crown className="w-3.5 h-3.5" />
            Kế nhiệm Leader
            {pendingLSC.length > 0 && <span className="bg-red-500 text-white text-xs px-1.5 rounded-full ml-1">{pendingLSC.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="closed-edit" className="gap-1.5 text-xs sm:text-sm">
            <Lock className="w-3.5 h-3.5" /> Sửa đóng ({pendingCER.length})
          </TabsTrigger>
          <TabsTrigger value="succession" className="gap-1.5 text-xs sm:text-sm">
            <Users className="w-3.5 h-3.5" /> Kế nhiệm Phó ({pendingSR.length})
          </TabsTrigger>
        </TabsList>

        {/* ─── Tab 1: SLA Monitor ─── */}
        <TabsContent value="sla" className="space-y-4 mt-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Timer className="w-4 h-4" /> BR-G02: Quy tắc SLA</p>
            <ul className="space-y-1 text-xs">
              <li>• Mọi yêu cầu IC-PDP cần xử lý trong <strong>{slaLimit} ngày làm việc</strong>.</li>
              <li>• Quá {slaLimit} ngày → <span className="text-red-600 font-semibold">Leo thang</span> lên System Admin.</li>
              <li>• Leader Succession phải xử lý trong <strong>72h</strong> kể từ khi Leader mất quyền.</li>
            </ul>
          </div>

          {totalPending === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500 opacity-60" />
              <p>Không có yêu cầu nào đang chờ xử lý.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {pendingLSC.map(r => {
                const hl = hoursUntil(r.deadline);
                return (
                  <SLARow key={r.id} id={r.id} type="lsc"
                    title={`[LSC-72h] Kế nhiệm Leader khẩn: ${r.clubName} — ${r.formerLeaderName} (${REASON_LABELS[r.reason]})`}
                    requestedBy="Hệ thống tự động" createdAt={new Date(r.createdAt).toLocaleDateString('vi-VN')}
                    slaDeadline={new Date(r.deadline).toLocaleString('vi-VN')}
                    days={daysSince(r.createdAt)} slaLimit={3}
                    onApprove={() => setLscDialog({ caseId: r.id, mode: 'approve' })}
                    onReject={() => setLscDialog({ caseId: r.id, mode: 'reject' })}
                    extra={<UrgencyBadge hoursLeft={hl} />} />
                );
              })}
              {pendingCER.map(r => (
                <SLARow key={r.id} id={r.id} type="cer" title={`[CER] Sửa sự kiện đóng: ${r.eventName}`}
                  requestedBy={r.requestedBy} createdAt={r.createdAt} slaDeadline={r.slaDeadline}
                  days={daysSince(r.createdAt)} slaLimit={slaLimit}
                  onApprove={() => handleApprove(r.id, 'cer')}
                  onReject={() => setRejectTarget({ id: r.id, type: 'cer' })} />
              ))}
              {pendingPCR.map(r => (
                <SLARow key={r.id} id={r.id} type="pcr" title={`[PCR] Sửa điểm: ${r.userName} — ${r.eventName}`}
                  requestedBy={r.requestedBy} createdAt={r.createdAt} slaDeadline={r.slaDeadline}
                  days={daysSince(r.createdAt)} slaLimit={slaLimit}
                  onApprove={() => handleApprove(r.id, 'pcr')}
                  onReject={() => setRejectTarget({ id: r.id, type: 'pcr' })} />
              ))}
              {pendingSR.map(r => {
                const hl2 = hoursUntil(r.deadline);
                return (
                  <SLARow key={r.id} id={r.id} type="sr" title={`[SR-G04] Kế nhiệm Phó CLB: ${r.clubName}`}
                    requestedBy={r.nominatedBy} createdAt={r.createdAt}
                    slaDeadline={r.deadline}
                    days={daysSince(r.createdAt)} slaLimit={2}
                    onApprove={() => handleApprove(r.id, 'sr')}
                    onReject={() => setRejectTarget({ id: r.id, type: 'sr' })}
                    extra={<span className={`text-xs ${hl2 < 12 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>Còn {hl2}h</span>} />
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 2: Leader Succession (72h) ─── */}
        <TabsContent value="leader-succession" className="space-y-4 mt-4">
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Crown className="w-4 h-4" /> Leader Succession — Quy trình khẩn cấp</p>
            <ul className="space-y-1 text-xs">
              <li>• Khi Leader bị mất quyền giữa kỳ (đình chỉ / đuổi học / từ chức): IC-PDP nhận thông báo <strong>ngay lập tức</strong>.</li>
              <li>• IC-PDP phải xử lý trong <strong>72h</strong>: xác nhận Vice-Leader lên thay hoặc chỉ định Leader mới.</li>
              <li>• Nếu không có Vice-Leader phù hợp: IC-PDP chủ động chỉ định thành viên phù hợp.</li>
              <li>• Quá 72h mà chưa xử lý → leo thang lên Ban Giám Đốc FPT.</li>
            </ul>
          </div>

          {leaderSuccessionCases.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Crown className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Không có trường hợp kế nhiệm Leader nào.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {leaderSuccessionCases.map(r => {
                const hl = hoursUntil(r.deadline);
                const isUrgent = hl < 24 && r.status === 'Pending';
                const isOverdue = hl <= 0 && r.status === 'Pending';
                const statusMeta = r.status === 'Approved'
                  ? { cls: 'bg-green-100 text-green-700 border-green-200', label: 'Đã xử lý' }
                  : r.status === 'Rejected'
                  ? { cls: 'bg-zinc-100 text-zinc-600 border-zinc-200', label: 'Đã từ chối' }
                  : isOverdue
                  ? { cls: 'bg-red-200 text-red-800 border-red-300', label: 'QUÁ HẠN — Leo thang' }
                  : { cls: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Chờ xử lý' };

                return (
                  <Card key={r.id} className={`${isUrgent ? 'border-red-400 shadow-md' : ''} ${isOverdue ? 'border-red-500 bg-red-50/40' : ''}`}>
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Crown className="w-4 h-4 text-red-600 shrink-0" />
                            <p className="font-bold text-base">{r.clubName}</p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Phát sinh: {new Date(r.createdAt).toLocaleString('vi-VN')}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5 items-end">
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusMeta.cls}`}>{statusMeta.label}</span>
                          {r.status === 'Pending' && <UrgencyBadge hoursLeft={hl} />}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <p className="text-xs text-red-600 mb-0.5 font-medium">Leader cũ (mất quyền)</p>
                          <p className="font-bold">{r.formerLeaderName}</p>
                          <p className="text-xs text-red-700 mt-0.5">Lý do: {REASON_LABELS[r.reason]}</p>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-xs text-blue-600 mb-0.5 font-medium">Vice-Leader đề xuất kế nhiệm</p>
                          <p className="font-bold">{r.viceCandidateName}</p>
                          <p className="text-xs text-blue-700 mt-0.5">Hạn 72h: {new Date(r.deadline).toLocaleString('vi-VN')}</p>
                        </div>
                      </div>

                      {r.status === 'Approved' && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span><strong>{r.viceCandidateName}</strong> đã được xác nhận làm Leader mới của {r.clubName}.</span>
                        </div>
                      )}

                      {r.status === 'Pending' && (
                        <div className="flex gap-2 flex-wrap">
                          <Button size="sm" className="gap-2 bg-green-600 hover:bg-green-700"
                            onClick={() => setLscDialog({ caseId: r.id, mode: 'approve' })}>
                            <CheckCircle className="w-3 h-3" /> Xác nhận kế nhiệm
                          </Button>
                          <Button size="sm" variant="outline" className="gap-2"
                            onClick={() => { setDesignateName(""); setDesignateId(""); setLscDialog({ caseId: r.id, mode: 'designate' }); }}>
                            <UserCheck className="w-3 h-3" /> IC-PDP chủ động chỉ định
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setLscDialog({ caseId: r.id, mode: 'reject' })}>
                            <XCircle className="w-3 h-3 mr-1" /> Từ chối
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 3: Closed Edit Requests (BR-G01) ─── */}
        <TabsContent value="closed-edit" className="space-y-4 mt-4">
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Lock className="w-4 h-4" /> BR-G01: ClosedEditRequest</p>
            <ul className="space-y-1 text-xs">
              <li>• BĐH gửi yêu cầu kèm lý do → IC-PDP phê duyệt → Admin nhận OVERRIDE_TOKEN.</li>
              <li>• Token hết hạn sau <strong>30 phút</strong>. Mọi thao tác ghi vào OverrideAuditLog.</li>
            </ul>
          </div>

          {closedEditRequests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Lock className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Chưa có ClosedEditRequest nào.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {closedEditRequests.map(r => {
                const days = daysSince(r.createdAt);
                const statusMeta = r.status === 'Approved' ? { cls: 'bg-green-100 text-green-700 border-green-200', label: 'Đã duyệt' }
                  : r.status === 'Rejected' ? { cls: 'bg-red-100 text-red-700 border-red-200', label: 'Từ chối' }
                  : { cls: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Chờ duyệt' };
                return (
                  <Card key={r.id} className={r.status === 'Pending' ? 'border-amber-200' : r.status === 'Approved' ? 'border-green-200' : 'border-red-200'}>
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{r.eventName}</p>
                          <p className="text-xs text-muted-foreground">Yêu cầu bởi: {r.requestedBy} · {r.createdAt}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <SLABadge days={days} slaLimit={slaLimit} />
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>{statusMeta.label}</span>
                        </div>
                      </div>
                      <p className="text-sm bg-zinc-50 border rounded-lg p-3">{r.reason}</p>

                      {r.status === 'Approved' && r.overrideToken && (
                        <div className="p-3 bg-green-50 border border-green-300 rounded-xl space-y-2">
                          <p className="text-sm font-semibold text-green-800 flex items-center gap-2"><Shield className="w-4 h-4" /> OVERRIDE_TOKEN đã tạo</p>
                          <div className="flex items-center gap-2">
                            <code className="text-xs bg-white border rounded px-2 py-1 font-mono flex-1 text-green-700">{r.overrideToken}</code>
                            <Button size="sm" variant="outline" className="text-xs" onClick={() => { navigator.clipboard.writeText(r.overrideToken ?? ''); toast({ title: "Đã sao chép token" }); }}>
                              <Copy className="w-3 h-3 mr-1" /> Copy
                            </Button>
                          </div>
                          {r.tokenExpiresAt && (
                            <p className="text-xs text-green-600">Hết hạn: {new Date(r.tokenExpiresAt).toLocaleTimeString('vi-VN')} · Còn {Math.max(0, Math.floor((new Date(r.tokenExpiresAt).getTime() - Date.now()) / 60000))} phút</p>
                          )}
                        </div>
                      )}

                      {r.status === 'Pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(r.id, 'cer')} className="gap-2">
                            <CheckCircle className="w-3 h-3" /> Phê duyệt — Tạo token
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setRejectTarget({ id: r.id, type: 'cer' })}>
                            <XCircle className="w-3 h-3 mr-1" /> Từ chối
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ─── Tab 4: Vice-Leader Succession (BR-G04) ─── */}
        <TabsContent value="succession" className="space-y-4 mt-4">
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-sm text-indigo-800">
            <p className="font-semibold flex items-center gap-2 mb-1"><Users className="w-4 h-4" /> BR-G04: Vice-Leader Succession</p>
            <ul className="space-y-1 text-xs">
              <li>• Khi Vice-Leader bị inactive: Leader đề xuất thành viên thay thế trong <strong>24h</strong>.</li>
              <li>• IC-PDP xác nhận trong <strong>48h</strong> — quá hạn → BR-G02 leo thang.</li>
              <li>• Nếu Leader không đề xuất trong 24h: IC-PDP chủ động chỉ định (dùng tab "Kế nhiệm Leader").</li>
            </ul>
          </div>

          {successionRequests.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p>Không có yêu cầu kế nhiệm nào đang chờ.</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {successionRequests.map(r => {
                const deadline = new Date(r.deadline);
                const hoursLeft = Math.floor((deadline.getTime() - Date.now()) / 3600000);
                const isUrgent = hoursLeft < 12;
                const statusMeta = r.status === 'Approved' ? { cls: 'bg-green-100 text-green-700 border-green-200', label: 'Đã duyệt' }
                  : r.status === 'Rejected' ? { cls: 'bg-red-100 text-red-700 border-red-200', label: 'Từ chối' }
                  : { cls: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Chờ duyệt' };
                return (
                  <Card key={r.id} className={`${isUrgent && r.status === 'Pending' ? 'border-red-400 shadow-sm' : ''}`}>
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{r.clubName}</p>
                          <p className="text-xs text-muted-foreground">Đề xuất bởi: {r.nominatedBy} · {new Date(r.createdAt).toLocaleDateString('vi-VN')}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                          {r.status === 'Pending' && (
                            <span className={`text-xs font-semibold ${isUrgent ? 'text-red-600' : 'text-amber-600'}`}>
                              {hoursLeft > 0 ? `Còn ${hoursLeft}h` : 'Đã quá hạn'}
                            </span>
                          )}
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${statusMeta.cls}`}>{statusMeta.label}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-zinc-50 border rounded-lg p-3">
                          <p className="text-xs text-muted-foreground mb-1">Ứng viên đề xuất</p>
                          <p className="font-semibold">{r.candidateName}</p>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mt-1 inline-block">Vice-Leader mới</span>
                        </div>
                        <div className="bg-zinc-50 border rounded-lg p-3">
                          <p className="text-xs text-muted-foreground mb-1">Hạn xác nhận IC-PDP</p>
                          <p className="font-semibold">{deadline.toLocaleString('vi-VN')}</p>
                          {r.status === 'Pending' && (
                            <p className={`text-xs mt-1 ${isUrgent ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                              {hoursLeft > 0 ? `Còn ${hoursLeft} giờ` : 'Quá hạn'}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-sm bg-zinc-50 border rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Lý do đề xuất</p>
                        <p>{r.reason}</p>
                      </div>

                      {r.status === 'Approved' && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span><strong>{r.candidateName}</strong> đã được chỉ định làm Vice-Leader của {r.clubName}.</span>
                        </div>
                      )}

                      {r.status === 'Pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleApprove(r.id, 'sr')} className="gap-2">
                            <CheckCircle className="w-3 h-3" /> Xác nhận kế nhiệm
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => setRejectTarget({ id: r.id, type: 'sr' })}>
                            <XCircle className="w-3 h-3 mr-1" /> Từ chối
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ── Reject Dialog (CER / PCR / SR) ── */}
      <Dialog open={!!rejectTarget} onOpenChange={v => { if (!v) setRejectTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-red-700"><XCircle className="w-4 h-4" /> Từ chối yêu cầu</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>Lý do từ chối (tùy chọn)</Label>
              <Textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Mô tả lý do từ chối..." />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>Hủy</Button>
              <Button variant="destructive" onClick={handleReject}>Xác nhận từ chối</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── LSC: Approve Dialog ── */}
      <Dialog open={lscDialog?.mode === 'approve'} onOpenChange={v => { if (!v) setLscDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-green-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Xác nhận kế nhiệm Leader
            </DialogTitle>
          </DialogHeader>
          {lscDialog && (() => {
            const c = leaderSuccessionCases.find(x => x.id === lscDialog.caseId);
            return (
              <>
                <div className="bg-zinc-50 border rounded-lg p-3 text-sm mt-1 space-y-1">
                  <p><span className="text-muted-foreground">CLB:</span> <strong>{c?.clubName}</strong></p>
                  <p><span className="text-muted-foreground">Leader cũ:</span> {c?.formerLeaderName} ({REASON_LABELS[c?.reason ?? '']})</p>
                  <p><span className="text-muted-foreground">Kế nhiệm:</span> <strong>{c?.viceCandidateName}</strong> → Leader</p>
                </div>
                <p className="text-sm text-muted-foreground mt-1">Xác nhận? Vice-Leader sẽ được thăng lên Leader. Hành động này có hiệu lực ngay.</p>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" className="flex-1" onClick={() => setLscDialog(null)}>Hủy</Button>
                  <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleLscApprove}>Xác nhận</Button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* ── LSC: Reject Dialog ── */}
      <Dialog open={lscDialog?.mode === 'reject'} onOpenChange={v => { if (!v) setLscDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <XCircle className="w-4 h-4" /> Từ chối kế nhiệm
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">Từ chối sẽ đưa trường hợp này vào leo thang để xử lý thêm.</p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setLscDialog(null)}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleLscReject}>Xác nhận từ chối</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── LSC: IC-PDP Designate Dialog ── */}
      <Dialog open={lscDialog?.mode === 'designate'} onOpenChange={v => { if (!v) setLscDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-blue-700 flex items-center gap-2">
              <UserCheck className="w-4 h-4" /> IC-PDP chủ động chỉ định Leader mới
            </DialogTitle>
          </DialogHeader>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800 mt-1">
            BR-G04: Leader không đề xuất kế nhiệm trong 24h → IC-PDP có quyền chủ động chỉ định thành viên phù hợp.
          </div>
          <div className="space-y-3 mt-3">
            <div className="space-y-1.5">
              <Label>MSSV / ID thành viên</Label>
              <Input placeholder="SE123456" value={designateId} onChange={e => setDesignateId(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Tên thành viên được chỉ định <span className="text-red-500">*</span></Label>
              <Input placeholder="Họ và tên" value={designateName} onChange={e => setDesignateName(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setLscDialog(null)}>Hủy</Button>
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handleIcpdpDesignate}>Chỉ định Leader mới</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SLARow({ id, type, title, requestedBy, createdAt, slaDeadline, days, slaLimit, onApprove, onReject, extra }: {
  id: string; type: string; title: string; requestedBy: string;
  createdAt: string; slaDeadline: string; days: number; slaLimit: number;
  onApprove: () => void; onReject: () => void; extra?: React.ReactNode;
}) {
  return (
    <Card className={days >= slaLimit ? 'border-red-300 bg-red-50/30' : type === 'lsc' ? 'border-red-300 bg-red-50/20' : ''}>
      <CardContent className="py-3 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{title}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
            <span>Yêu cầu bởi: {requestedBy}</span>
            <span>Nộp: {createdAt}</span>
            <span>Hạn: {slaDeadline}</span>
            {extra}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {type !== 'lsc' && <SLABadge days={days} slaLimit={slaLimit} />}
          <Button size="sm" onClick={onApprove} className="h-7 text-xs gap-1 bg-green-600 hover:bg-green-700"><CheckCircle className="w-3 h-3" /> Duyệt</Button>
          <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200" onClick={onReject}><XCircle className="w-3 h-3 mr-0.5" /> Từ chối</Button>
        </div>
      </CardContent>
    </Card>
  );
}
