import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Member, RecruitmentApplication } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { MoreHorizontal, TrendingUp, UserMinus, Eye, Mail, Calendar, GraduationCap, ShieldCheck } from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  Active:         { label: "Hoạt động",     cls: "bg-green-100 text-green-800" },
  Pending:        { label: "Chờ duyệt",     cls: "bg-amber-100 text-amber-800" },
  PendingRenewal: { label: "Chờ gia hạn",   cls: "bg-orange-100 text-orange-800" },
  Alumni:         { label: "Cựu thành viên",cls: "bg-zinc-100 text-zinc-700" },
};

const APP_STATUS_META: Record<string, { label: string; cls: string }> = {
  Draft:     { label: "Nháp",          cls: "bg-zinc-100 text-zinc-700" },
  Submitted: { label: "Đã nộp",        cls: "bg-amber-100 text-amber-800" },
  Approved:  { label: "Đã duyệt",      cls: "bg-green-100 text-green-800" },
  Rejected:  { label: "Đã từ chối",    cls: "bg-red-100 text-red-700" },
};

const ROLE_OPTIONS: Member['role'][] = ['Leader', 'Vice Leader', 'Core Team', 'Member'];

type DialogState =
  | { type: 'view-member'; member: Member }
  | { type: 'approve'; member: Member }
  | { type: 'reject';  member: Member }
  | { type: 'renew';   member: Member }
  | { type: 'promote'; member: Member }
  | { type: 'remove';  member: Member }
  | { type: 'view-app'; app: RecruitmentApplication }
  | { type: 'approve-app'; app: RecruitmentApplication }
  | { type: 'reject-app'; app: RecruitmentApplication }
  | null;

export default function ManagerMembers() {
  const { toast } = useToast();
  const { currentUser, acceptToClub, acceptUserToClub } = useRole();
  const {
    members, approveMember, rejectMember, renewMember,
    promoteMember, removeMember,
    recruitmentApplications,
    approveRecruitmentApplication,
    rejectRecruitmentApplication,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'members' | 'applications'>('members');
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [appStatusFilter, setAppStatusFilter] = useState("Submitted");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedRole, setSelectedRole] = useState<Member['role']>('Core Team');

  const pendingApps = currentUser?.pendingClubs?.map(clubId => ({
    id: `app-${clubId}`,
    name: currentUser.name,
    email: currentUser.email,
    role: 'Member' as const,
    status: 'Pending' as const,
    joinDate: new Date().toISOString().slice(0, 10),
    _isRealApp: true,
    _clubId: clubId,
  })) ?? [];

  const allMembers = [
    ...pendingApps.map(a => ({ ...a, _extra: true })),
    ...members,
  ];

  const filtered = allMembers.filter(m => {
    const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === 'Tất cả' || m.role === roleFilter;
    const matchStatus = statusFilter === 'Tất cả' || m.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const filteredApps = recruitmentApplications.filter(a => {
    const matchSearch = !search || a.fullName.toLowerCase().includes(search.toLowerCase()) || a.userEmail.toLowerCase().includes(search.toLowerCase());
    const matchStatus = appStatusFilter === 'Tất cả' || a.status === appStatusFilter;
    return matchSearch && matchStatus;
  });

  const pendingCount      = allMembers.filter(m => m.status === 'Pending').length;
  const renewalCount      = allMembers.filter(m => m.status === 'PendingRenewal').length;
  const submittedAppCount = recruitmentApplications.filter(a => a.status === 'Submitted').length;

  function handleApprove() {
    if (!dialog || dialog.type !== 'approve') return;
    const m = dialog.member as any;
    if (m._isRealApp) {
      acceptToClub(m._clubId);
    } else {
      approveMember(m.id);
    }
    setDialog(null);
    toast({ title: `Đã duyệt thành viên "${m.name}"`, description: "Thành viên mới đã được kích hoạt." });
  }

  function handleReject() {
    if (!dialog || dialog.type !== 'reject') return;
    if (!rejectReason.trim()) {
      toast({ title: "Vui lòng nhập lý do từ chối", variant: "destructive" }); return;
    }
    const m = dialog.member as any;
    rejectMember(m.id, rejectReason.trim());
    setDialog(null);
    setRejectReason("");
    toast({ title: `Đã từ chối đơn của "${m.name}"`, description: `Lý do: ${rejectReason}` });
  }

  function handleRenew() {
    if (!dialog || dialog.type !== 'renew') return;
    renewMember(dialog.member.id);
    setDialog(null);
    toast({ title: `Đã gia hạn thành viên "${dialog.member.name}"` });
  }

  function handlePromote() {
    if (!dialog || dialog.type !== 'promote') return;
    if (selectedRole === dialog.member.role) {
      toast({ title: "Vai trò không thay đổi", variant: "destructive" }); return;
    }
    promoteMember(dialog.member.id, selectedRole);
    toast({
      title: `Đã thăng chức "${dialog.member.name}"`,
      description: `Vai trò mới: ${selectedRole}`,
    });
    setDialog(null);
  }

  function handleRemove() {
    if (!dialog || dialog.type !== 'remove') return;
    removeMember(dialog.member.id);
    toast({ title: `Đã xóa "${dialog.member.name}" khỏi câu lạc bộ` });
    setDialog(null);
  }

  function handleApproveApp() {
    if (!dialog || dialog.type !== 'approve-app') return;
    const { app } = dialog;
    approveRecruitmentApplication(app.id);
    acceptUserToClub(app.userId, app.clubId);
    setDialog(null);
    toast({ title: `Đã duyệt đơn của "${app.fullName}"`, description: "Ứng viên đã được thêm vào danh sách thành viên." });
  }

  function handleRejectApp() {
    if (!dialog || dialog.type !== 'reject-app') return;
    if (!rejectReason.trim()) {
      toast({ title: "Vui lòng nhập lý do từ chối", variant: "destructive" }); return;
    }
    rejectRecruitmentApplication(dialog.app.id, rejectReason.trim());
    setDialog(null);
    setRejectReason("");
    toast({ title: `Đã từ chối đơn của "${dialog.app.fullName}"` });
  }

  function openDialog(type: 'approve' | 'reject' | 'renew', member: Member) {
    setRejectReason("");
    setDialog({ type, member });
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Thành viên</h1>
          <p className="text-muted-foreground mt-1">Danh sách nhân sự và đơn ứng tuyển</p>
        </div>
        <div className="flex gap-2">
          {pendingCount > 0 && (
            <span className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {pendingCount} chờ duyệt
            </span>
          )}
          {renewalCount > 0 && (
            <span className="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-sm font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>
              {renewalCount} chờ gia hạn
            </span>
          )}
          {submittedAppCount > 0 && (
            <button
              onClick={() => setActiveTab('applications')}
              className="flex items-center gap-2 bg-blue-500 text-white px-3 py-1.5 rounded-full text-sm font-medium hover:bg-blue-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              {submittedAppCount} đơn mới
            </button>
          )}
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 mb-4 p-1 bg-zinc-100 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('members')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'members' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Thành viên
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'applications' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Đơn ứng tuyển
          {submittedAppCount > 0 && (
            <span className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full">{submittedAppCount}</span>
          )}
        </button>
      </div>

      {activeTab === 'members' && (
        <Card>
          <CardContent className="p-0">
            <div className="flex flex-wrap gap-3 p-4 border-b bg-zinc-50">
              <div className="relative flex-1 min-w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <Input placeholder="Tìm tên thành viên..." className="pl-9 h-9 text-sm"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-40 h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Tất cả", "Leader", "Vice Leader", "Core Team", "Member"].map(v => (
                    <SelectItem key={v} value={v}>{v === "Tất cả" ? "Tất cả vai trò" : v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44 h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Tất cả", "Active", "Pending", "PendingRenewal", "Alumni"].map(v => (
                    <SelectItem key={v} value={v}>{v === "Tất cả" ? "Tất cả trạng thái" : STATUS_LABELS[v]?.label ?? v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="divide-y">
              {filtered.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">Không tìm thấy thành viên phù hợp</div>
              )}
              {filtered.map(member => {
                const sMeta = STATUS_LABELS[member.status] ?? { label: member.status, cls: "bg-zinc-100 text-zinc-600" };
                return (
                  <div key={member.id} className="flex items-center gap-4 px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{member.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2">
                      <Badge variant="outline" className={member.role === 'Leader' ? 'border-primary text-primary' : member.role === 'Vice Leader' ? 'border-blue-500 text-blue-500' : ''}>
                        {member.role}
                      </Badge>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sMeta.cls}`}>{sMeta.label}</span>
                    </div>
                    <p className="hidden md:block text-xs text-muted-foreground shrink-0">{member.joinDate}</p>
                    <div className="shrink-0 flex gap-2">
                      {member.status === 'Pending' && (
                        <>
                          <Button size="sm" variant="outline" className="h-8 text-red-600 border-red-200 hover:bg-red-50 text-xs"
                            onClick={() => openDialog('reject', member as Member)}>Từ chối</Button>
                          <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-xs"
                            onClick={() => openDialog('approve', member as Member)}>Duyệt</Button>
                        </>
                      )}
                      {member.status === 'PendingRenewal' && (
                        <Button size="sm" className="h-8 bg-orange-500 hover:bg-orange-600 text-xs text-white"
                          onClick={() => openDialog('renew', member as Member)}>Gia hạn</Button>
                      )}
                      {(member.status === 'Active' || member.status === 'Alumni') && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              className="gap-2 cursor-pointer"
                              onClick={() => setDialog({ type: 'view-member', member: member as Member })}
                            >
                              <Eye className="w-4 h-4 text-zinc-500" />
                              Xem thông tin
                            </DropdownMenuItem>
                            {member.status === 'Active' && <DropdownMenuSeparator />}
                            {member.status === 'Active' && (
                              <DropdownMenuItem
                                className="gap-2 cursor-pointer"
                                onClick={() => {
                                  setSelectedRole(member.role as Member['role']);
                                  setDialog({ type: 'promote', member: member as Member });
                                }}
                              >
                                <TrendingUp className="w-4 h-4 text-blue-500" />
                                Đề xuất thăng chức
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="gap-2 cursor-pointer text-red-600 focus:text-red-600"
                              onClick={() => setDialog({ type: 'remove', member: member as Member })}
                            >
                              <UserMinus className="w-4 h-4" />
                              Xóa khỏi CLB
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'applications' && (
        <Card>
          <CardContent className="p-0">
            <div className="flex flex-wrap gap-3 p-4 border-b bg-zinc-50">
              <div className="relative flex-1 min-w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <Input placeholder="Tìm tên hoặc email ứng viên..." className="pl-9 h-9 text-sm"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <Select value={appStatusFilter} onValueChange={setAppStatusFilter}>
                <SelectTrigger className="w-44 h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Tất cả", "Submitted", "Approved", "Rejected", "Draft"].map(v => (
                    <SelectItem key={v} value={v}>{v === "Tất cả" ? "Tất cả trạng thái" : APP_STATUS_META[v]?.label ?? v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="divide-y">
              {filteredApps.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  {appStatusFilter === 'Submitted' ? 'Không có đơn ứng tuyển nào đang chờ xét duyệt' : 'Không tìm thấy đơn phù hợp'}
                </div>
              )}
              {filteredApps.map(app => {
                const meta = APP_STATUS_META[app.status] ?? { label: app.status, cls: "bg-zinc-100 text-zinc-600" };
                return (
                  <div key={app.id} className="flex items-center gap-4 px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {app.fullName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{app.fullName}</p>
                      <p className="text-xs text-muted-foreground truncate">{app.userEmail} {app.studentId ? `· ${app.studentId}` : ''}</p>
                      {app.skills && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5 max-w-xs">{app.skills}</p>
                      )}
                    </div>
                    <div className="hidden sm:flex items-center gap-2 shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${meta.cls}`}>{meta.label}</span>
                      {app.submittedAt && <span className="text-xs text-muted-foreground">Nộp {app.submittedAt}</span>}
                    </div>
                    <div className="shrink-0 flex gap-2">
                      <Button size="sm" variant="outline" className="h-8 text-xs"
                        onClick={() => setDialog({ type: 'view-app', app })}>Xem đơn</Button>
                      {app.status === 'Submitted' && (
                        <>
                          <Button size="sm" variant="outline" className="h-8 text-red-600 border-red-200 hover:bg-red-50 text-xs"
                            onClick={() => { setRejectReason(""); setDialog({ type: 'reject-app', app }); }}>Từ chối</Button>
                          <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-xs"
                            onClick={() => setDialog({ type: 'approve-app', app })}>Duyệt</Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* View Application Dialog */}
      <Dialog open={dialog?.type === 'view-app'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {dialog?.type === 'view-app' && (() => {
            const app = dialog.app;
            const meta = APP_STATUS_META[app.status];
            return (
              <>
                <DialogHeader>
                  <DialogTitle>Đơn ứng tuyển — {app.clubName}</DialogTitle>
                  <p className="text-sm text-muted-foreground">Kỳ {app.semesterId.toUpperCase()}</p>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${meta.cls}`}>{meta.label}</span>
                    {app.submittedAt && <span className="text-xs text-muted-foreground">Nộp ngày {app.submittedAt}</span>}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-xs text-muted-foreground mb-0.5">Họ và tên</p><p className="font-medium">{app.fullName}</p></div>
                    <div><p className="text-xs text-muted-foreground mb-0.5">MSSV</p><p className="font-medium">{app.studentId ?? '—'}</p></div>
                    <div><p className="text-xs text-muted-foreground mb-0.5">Ngành học</p><p className="font-medium">{app.major ?? '—'}</p></div>
                    <div><p className="text-xs text-muted-foreground mb-0.5">Số điện thoại</p><p className="font-medium">{app.phone ?? '—'}</p></div>
                    <div className="col-span-2"><p className="text-xs text-muted-foreground mb-0.5">Email</p><p className="font-medium">{app.userEmail}</p></div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Kỹ năng / Kinh nghiệm</p>
                    <p className="text-sm bg-zinc-50 rounded-lg p-3 leading-relaxed">{app.skills || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Lý do muốn tham gia</p>
                    <p className="text-sm bg-zinc-50 rounded-lg p-3 leading-relaxed">{app.reason || '—'}</p>
                  </div>
                  {app.experience && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Kinh nghiệm CLB</p>
                      <p className="text-sm bg-zinc-50 rounded-lg p-3 leading-relaxed">{app.experience}</p>
                    </div>
                  )}
                  {app.rejectionReason && (
                    <div className="border border-red-200 bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-600 font-medium mb-0.5">Lý do từ chối</p>
                      <p className="text-sm text-red-700">{app.rejectionReason}</p>
                    </div>
                  )}
                  {app.status === 'Submitted' && (
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => { setRejectReason(""); setDialog({ type: 'reject-app', app }); }}>Từ chối</Button>
                      <Button className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => setDialog({ type: 'approve-app', app })}>Duyệt đơn</Button>
                    </div>
                  )}
                  {app.status !== 'Submitted' && (
                    <Button variant="outline" className="w-full" onClick={() => setDialog(null)}>Đóng</Button>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Approve App Dialog */}
      <Dialog open={dialog?.type === 'approve-app'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-green-700">Xác nhận duyệt đơn ứng tuyển</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Duyệt đơn của <strong>"{dialog?.type === 'approve-app' ? dialog.app.fullName : ''}"</strong>? Ứng viên sẽ được thêm vào danh sách thành viên.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleApproveApp}>Xác nhận duyệt</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject App Dialog */}
      <Dialog open={dialog?.type === 'reject-app'} onOpenChange={v => { if (!v) { setDialog(null); setRejectReason(""); }}}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600">Từ chối đơn ứng tuyển</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Từ chối đơn của <strong>"{dialog?.type === 'reject-app' ? dialog.app.fullName : ''}"</strong>.
          </p>
          <div className="space-y-1.5 mt-3">
            <label className="text-sm font-medium">Lý do từ chối <span className="text-red-500">*</span></label>
            <Textarea rows={3} placeholder="Nhập lý do để thông báo cho ứng viên..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => { setDialog(null); setRejectReason(""); }}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleRejectApp}>Xác nhận từ chối</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Member Approve Dialog */}
      <Dialog open={dialog?.type === 'approve'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-green-700">Xác nhận duyệt thành viên</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Duyệt đơn ứng tuyển của <strong>"{dialog?.type === 'approve' ? dialog.member?.name : ''}"</strong>? Thành viên sẽ được kích hoạt ngay.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleApprove}>Xác nhận duyệt</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Member Reject Dialog */}
      <Dialog open={dialog?.type === 'reject'} onOpenChange={v => { if (!v) { setDialog(null); setRejectReason(""); }}}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600">Từ chối đơn tham gia</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Từ chối đơn của <strong>"{dialog?.type === 'reject' ? dialog.member?.name : ''}"</strong>.
          </p>
          <div className="space-y-1.5 mt-3">
            <label className="text-sm font-medium">Lý do từ chối <span className="text-red-500">*</span></label>
            <Textarea rows={3} placeholder="Nhập lý do từ chối để thông báo cho thành viên..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => { setDialog(null); setRejectReason(""); }}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleReject}>Xác nhận từ chối</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Renew Dialog */}
      <Dialog open={dialog?.type === 'renew'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-orange-600">Gia hạn thành viên</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Gia hạn tư cách thành viên của <strong>"{dialog?.type === 'renew' ? dialog.member?.name : ''}"</strong> cho kỳ tiếp theo? Trạng thái sẽ chuyển thành <strong>Hoạt động</strong>.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={handleRenew}>Xác nhận gia hạn</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Promote Dialog */}
      <Dialog open={dialog?.type === 'promote'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-blue-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Đề xuất thăng chức
            </DialogTitle>
          </DialogHeader>
          {dialog?.type === 'promote' && (
            <div className="space-y-4 mt-2">
              <div className="bg-zinc-50 rounded-lg p-3 text-sm">
                <p className="text-muted-foreground text-xs mb-0.5">Thành viên</p>
                <p className="font-semibold">{dialog.member.name}</p>
                <p className="text-xs text-muted-foreground">Vai trò hiện tại: <strong>{dialog.member.role}</strong></p>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Vai trò mới <span className="text-red-500">*</span></label>
                <Select value={selectedRole} onValueChange={v => setSelectedRole(v as Member['role'])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.filter(r => r !== dialog.member.role).map(role => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-1">
                <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handlePromote}>Xác nhận thăng chức</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Member Dialog */}
      <Dialog open={dialog?.type === 'view-member'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-4 h-4" /> Thông tin thành viên
            </DialogTitle>
          </DialogHeader>
          {dialog?.type === 'view-member' && (() => {
            const m = dialog.member;
            const sMeta = STATUS_LABELS[m.status] ?? { label: m.status, cls: 'bg-zinc-100 text-zinc-600' };
            return (
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-base">{m.name}</p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <Badge variant="outline" className={m.role === 'Leader' ? 'border-primary text-primary text-xs' : m.role === 'Vice Leader' ? 'border-blue-500 text-blue-500 text-xs' : 'text-xs'}>
                        {m.role}
                      </Badge>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sMeta.cls}`}>{sMeta.label}</span>
                    </div>
                  </div>
                </div>
                <div className="divide-y border rounded-lg overflow-hidden text-sm">
                  <div className="flex items-center gap-3 px-4 py-2.5">
                    <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground w-20 shrink-0">Email</span>
                    <span className="font-medium truncate">{m.email}</span>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-2.5">
                    <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground w-20 shrink-0">Ngày tham gia</span>
                    <span className="font-medium">{new Date(m.joinDate).toLocaleDateString('vi-VN')}</span>
                  </div>
                  {m.graduationYear && (
                    <div className="flex items-center gap-3 px-4 py-2.5">
                      <GraduationCap className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-muted-foreground w-20 shrink-0">Năm TN</span>
                      <span className="font-medium">{m.graduationYear}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 px-4 py-2.5">
                    <ShieldCheck className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground w-20 shrink-0">Mã thành viên</span>
                    <span className="font-medium text-xs text-muted-foreground">{m.id}</span>
                  </div>
                </div>
                <Button variant="outline" className="w-full" onClick={() => setDialog(null)}>Đóng</Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Remove Dialog */}
      <Dialog open={dialog?.type === 'remove'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <UserMinus className="w-4 h-4" /> Xóa khỏi CLB
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Xóa <strong>"{dialog?.type === 'remove' ? dialog.member.name : ''}"</strong> khỏi câu lạc bộ? Hành động này không thể hoàn tác.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleRemove}>Xác nhận xóa</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
