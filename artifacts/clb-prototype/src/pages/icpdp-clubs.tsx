import { useState, useMemo } from "react";
import { useAppStore, StoreClub, ClubStatus } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, CheckCircle, XCircle, AlertTriangle, Building2, Search } from "lucide-react";

const STATUS_META: Record<ClubStatus, { label: string; cls: string }> = {
  pending_approval: { label: 'Chờ phê duyệt', cls: 'bg-blue-100 text-blue-700' },
  active:           { label: 'Hoạt động',     cls: 'bg-green-100 text-green-800' },
  suspended:        { label: 'Tạm ngừng',     cls: 'bg-amber-100 text-amber-800' },
  dissolved:        { label: 'Đã giải thể',   cls: 'bg-red-100 text-red-700' },
};

const CATEGORIES = ['Công nghệ', 'Kỹ thuật', 'Nghệ thuật', 'Thể thao', 'Học thuật', 'Cộng đồng', 'Kinh doanh', 'Ngoại ngữ'];

type DialogMode =
  | { type: 'create' }
  | { type: 'approve'; club: StoreClub }
  | { type: 'suspend'; club: StoreClub }
  | { type: 'activate'; club: StoreClub }
  | { type: 'dissolve'; club: StoreClub }
  | null;

export default function IcpdpClubs() {
  const { toast } = useToast();
  const { clubs, addClub, approveClub, suspendClub, activateClub, dissolveClub } = useAppStore();
  const { accounts, promoteToManager } = useRole();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClubStatus | 'all'>('all');
  const [dialog, setDialog] = useState<DialogMode>(null);
  const [dissolveReason, setDissolveReason] = useState("");

  // Create form state
  const [cName, setCName] = useState("");
  const [cCategory, setCCategory] = useState("Công nghệ");
  const [cDesc, setCDesc] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cSocial, setCSocial] = useState("");
  const [cLeaderId, setCLeaderId] = useState("");
  const [cViceLeaderId, setCViceLeaderId] = useState("");
  const [memberSearch, setMemberSearch] = useState("");

  // Only 'member' role accounts can be assigned as club leaders — managers already lead another club
  const availableMembers = useMemo(
    () => accounts.filter(a => a.role === 'member'),
    [accounts]
  );
  const filteredAvailableMembers = useMemo(
    () => !memberSearch.trim()
      ? []
      : availableMembers.filter(m =>
          m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
          m.email.toLowerCase().includes(memberSearch.toLowerCase())
        ),
    [availableMembers, memberSearch]
  );

  const filtered = clubs.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pendingCount = clubs.filter(c => c.status === 'pending_approval').length;

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!cName.trim() || !cDesc.trim()) {
      toast({ title: "Vui lòng điền đầy đủ thông tin", variant: "destructive" }); return;
    }
    if (!cLeaderId) {
      toast({ title: "Vui lòng chọn Quản lý CLB", variant: "destructive" }); return;
    }
    if (!cViceLeaderId) {
      toast({ title: "Vui lòng chọn Vice Leader", variant: "destructive" }); return;
    }
    if (cLeaderId === cViceLeaderId) {
      toast({ title: "Quản lý CLB và Vice Leader phải là 2 người khác nhau", variant: "destructive" }); return;
    }
    const leader = availableMembers.find(m => m.id === cLeaderId)!;
    const vice = availableMembers.find(m => m.id === cViceLeaderId)!;
    const clubId = `club-${Date.now()}`;
    addClub({
      id: clubId,
      name: cName.trim(),
      category: cCategory,
      description: cDesc.trim(),
      recruiting: false,
      logo: `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(cName)}`,
      leaderName: leader.name,
      leaderId: leader.id,
      viceLeaderName: vice.name,
      viceLeaderId: vice.id,
      foundedDate: new Date().toISOString().slice(0, 10),
      contactEmail: cEmail.trim() || undefined,
      contactPhone: cPhone.trim() || undefined,
      socialMedia: cSocial.trim() || undefined,
    });
    promoteToManager(leader.id, clubId);
    promoteToManager(vice.id, clubId);
    toast({ title: `Đã tạo CLB "${cName.trim()}"`, description: `Leader: ${leader.name} · Vice Leader: ${vice.name}` });
    setCName(""); setCCategory("Công nghệ"); setCDesc(""); setCEmail(""); setCPhone(""); setCSocial(""); setCLeaderId(""); setCViceLeaderId(""); setMemberSearch("");
    setDialog(null);
  }

  function handleApprove() {
    if (!dialog || dialog.type !== 'approve') return;
    approveClub(dialog.club.id);
    toast({ title: `Đã phê duyệt CLB "${dialog.club.name}"`, description: "CLB giờ đây có thể hoạt động chính thức." });
    setDialog(null);
  }

  function handleSuspend() {
    if (!dialog || dialog.type !== 'suspend') return;
    suspendClub(dialog.club.id);
    toast({ title: `Đã tạm ngừng CLB "${dialog.club.name}"` });
    setDialog(null);
  }

  function handleActivate() {
    if (!dialog || dialog.type !== 'activate') return;
    activateClub(dialog.club.id);
    toast({ title: `Đã kích hoạt lại CLB "${dialog.club.name}"` });
    setDialog(null);
  }

  function handleDissolve() {
    if (!dialog || dialog.type !== 'dissolve') return;
    if (dissolveReason.trim().length < 20) {
      toast({ title: "Lý do giải thể phải ít nhất 20 ký tự", variant: "destructive" }); return;
    }
    dissolveClub(dialog.club.id, dissolveReason.trim());
    toast({
      title: `Đã giải thể CLB "${dialog.club.name}"`,
      description: "Tất cả thành viên → Alumni, tài liệu → nội bộ, sự kiện chờ → Đã hủy.",
    });
    setDissolveReason("");
    setDialog(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý CLB</h1>
          <p className="text-muted-foreground mt-1">IC-PDP — Tạo, phê duyệt và giám sát hoạt động các câu lạc bộ</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-2 text-sm flex-wrap">
            <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full font-medium">{clubs.filter(c => c.status === 'active').length} hoạt động</span>
            {pendingCount > 0 && (
              <span className="bg-blue-500 text-white px-3 py-1.5 rounded-full font-medium">{pendingCount} chờ duyệt</span>
            )}
            {clubs.filter(c => c.status === 'suspended').length > 0 && (
              <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-medium">{clubs.filter(c => c.status === 'suspended').length} tạm ngừng</span>
            )}
          </div>
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Plus className="w-4 h-4 mr-2" /> Tạo CLB mới
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-40">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <Input placeholder="Tìm tên CLB..." className="pl-9 h-9 text-sm" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={v => setStatusFilter(v as ClubStatus | 'all')}>
          <SelectTrigger className="w-44 h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            <SelectItem value="pending_approval">Chờ phê duyệt</SelectItem>
            <SelectItem value="active">Hoạt động</SelectItem>
            <SelectItem value="suspended">Tạm ngừng</SelectItem>
            <SelectItem value="dissolved">Đã giải thể</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Pending approval banner */}
      {pendingCount > 0 && statusFilter === 'all' && (
        <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0" />
          <p className="text-sm text-blue-800">
            Có <strong>{pendingCount}</strong> CLB đang chờ IC-PDP phê duyệt thành lập. Hãy xem xét và quyết định sớm.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(club => {
          const sMeta = STATUS_META[club.status];
          return (
            <Card key={club.id} className={`${club.status === 'dissolved' ? 'opacity-60' : ''} ${club.status === 'pending_approval' ? 'border-blue-300 shadow-sm' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {club.logo ? (
                    <img src={club.logo} alt={club.name} className="w-14 h-14 rounded-xl object-cover shrink-0 bg-zinc-100" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0">
                      <Building2 className="w-6 h-6 text-zinc-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-bold truncate">{club.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${sMeta.cls}`}>{sMeta.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">
                      {club.category} · {club.memberCount} thành viên
                      {club.leaderName ? ` · Leader: ${club.leaderName}` : ''}
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{club.description}</p>
                    {club.status === 'dissolved' && club.dissolvedReason && (
                      <p className="text-xs text-red-600 mt-1">Lý do giải thể: {club.dissolvedReason}</p>
                    )}
                    {club.foundedDate && (
                      <p className="text-xs text-muted-foreground mt-1">Thành lập: {club.foundedDate}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-3 justify-end flex-wrap">
                  {club.status === 'pending_approval' && (
                    <>
                      <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => setDialog({ type: 'dissolve', club })}>Từ chối</Button>
                      <Button size="sm" className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                        onClick={() => setDialog({ type: 'approve', club })}>
                        <CheckCircle className="w-3 h-3 mr-1" /> Phê duyệt
                      </Button>
                    </>
                  )}
                  {club.status === 'active' && (
                    <>
                      <Button size="sm" variant="outline" className="h-7 text-xs text-amber-600 border-amber-200 hover:bg-amber-50"
                        onClick={() => setDialog({ type: 'suspend', club })}>Tạm ngừng</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => { setDissolveReason(""); setDialog({ type: 'dissolve', club }); }}>Giải thể</Button>
                    </>
                  )}
                  {club.status === 'suspended' && (
                    <>
                      <Button size="sm" className="h-7 text-xs bg-green-600 hover:bg-green-700"
                        onClick={() => setDialog({ type: 'activate', club })}>Kích hoạt lại</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => { setDissolveReason(""); setDialog({ type: 'dissolve', club }); }}>Giải thể</Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-2 py-16 text-center text-muted-foreground">Không có CLB nào phù hợp.</div>
        )}
      </div>

      {/* ── Create Club Dialog ── */}
      <Dialog open={dialog?.type === 'create'} onOpenChange={v => { if (!v) { setDialog(null); setMemberSearch(""); }}}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-4 h-4" /> Tạo CLB mới
            </DialogTitle>
          </DialogHeader>
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800 mb-2">
            CLB sẽ được <strong>kích hoạt ngay</strong> sau khi tạo. Yêu cầu ít nhất 2 thành viên: Quản lý CLB và Vice Leader.
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Tên CLB <span className="text-red-500">*</span></Label>
              <Input required value={cName} onChange={e => setCName(e.target.value)} placeholder="VD: CLB Robotics FPT" />
            </div>
            <div className="space-y-1.5">
              <Label>Lĩnh vực <span className="text-red-500">*</span></Label>
              <Select value={cCategory} onValueChange={setCCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Member assignment section */}
            <div className="space-y-2">
              <Label>Thành viên sáng lập <span className="text-red-500">*</span></Label>

              {/* Selected slots */}
              <div className="grid grid-cols-2 gap-2">
                <div className={`rounded-lg border-2 p-2.5 text-sm transition-colors ${cLeaderId ? 'border-blue-300 bg-blue-50' : 'border-dashed border-zinc-300 bg-zinc-50'}`}>
                  <p className="text-xs font-semibold text-zinc-500 mb-1">QUẢN LÝ CLB</p>
                  {cLeaderId ? (
                    <div className="flex items-center justify-between gap-1">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{availableMembers.find(m => m.id === cLeaderId)?.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{availableMembers.find(m => m.id === cLeaderId)?.email}</p>
                      </div>
                      <button type="button" onClick={() => setCLeaderId("")} className="text-zinc-400 hover:text-red-500 shrink-0 text-base leading-none">×</button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-400 italic">Chưa chọn</p>
                  )}
                </div>
                <div className={`rounded-lg border-2 p-2.5 text-sm transition-colors ${cViceLeaderId ? 'border-purple-300 bg-purple-50' : 'border-dashed border-zinc-300 bg-zinc-50'}`}>
                  <p className="text-xs font-semibold text-zinc-500 mb-1">VICE LEADER</p>
                  {cViceLeaderId ? (
                    <div className="flex items-center justify-between gap-1">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{availableMembers.find(m => m.id === cViceLeaderId)?.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{availableMembers.find(m => m.id === cViceLeaderId)?.email}</p>
                      </div>
                      <button type="button" onClick={() => setCViceLeaderId("")} className="text-zinc-400 hover:text-red-500 shrink-0 text-base leading-none">×</button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-400 italic">Chưa chọn</p>
                  )}
                </div>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  className="pl-8 h-9 text-sm"
                  placeholder="Tìm tài khoản theo tên hoặc email..."
                  value={memberSearch}
                  onChange={e => setMemberSearch(e.target.value)}
                />
              </div>

              {/* Search results */}
              {memberSearch.trim() && (
                <div className="border rounded-lg overflow-hidden max-h-44 overflow-y-auto">
                  {filteredAvailableMembers.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-muted-foreground text-center">Không tìm thấy tài khoản nào</div>
                  ) : (
                    filteredAvailableMembers.map(m => {
                      const isLeader = m.id === cLeaderId;
                      const isVice = m.id === cViceLeaderId;
                      return (
                        <div key={m.id} className="flex items-center justify-between px-3 py-2 border-b last:border-b-0 hover:bg-zinc-50">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{m.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                          </div>
                          <div className="flex gap-1.5 shrink-0 ml-2">
                            <Button
                              type="button"
                              size="sm"
                              className={`h-6 text-xs px-2 ${isLeader ? 'bg-blue-600 hover:bg-blue-700' : 'bg-zinc-100 text-zinc-700 hover:bg-blue-100 hover:text-blue-700'}`}
                              onClick={() => { setCLeaderId(isLeader ? "" : m.id); if (!isLeader && m.id === cViceLeaderId) setCViceLeaderId(""); }}
                            >
                              {isLeader ? '✓ Quản lý' : 'Quản lý'}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className={`h-6 text-xs px-2 ${isVice ? 'bg-purple-600 hover:bg-purple-700' : 'bg-zinc-100 text-zinc-700 hover:bg-purple-100 hover:text-purple-700'}`}
                              onClick={() => { setCViceLeaderId(isVice ? "" : m.id); if (!isVice && m.id === cLeaderId) setCLeaderId(""); }}
                            >
                              {isVice ? '✓ Vice' : 'Vice'}
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Mô tả CLB <span className="text-red-500">*</span></Label>
              <Textarea rows={3} required value={cDesc} onChange={e => setCDesc(e.target.value)} placeholder="Mô tả mục tiêu, hoạt động và đối tượng hướng đến của CLB..." />
            </div>

            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Thông tin liên hệ</p>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={cEmail} onChange={e => setCEmail(e.target.value)} placeholder="VD: clb@fptu.edu.vn" />
              </div>
              <div className="space-y-1.5">
                <Label>Số điện thoại</Label>
                <Input type="tel" value={cPhone} onChange={e => setCPhone(e.target.value)} placeholder="VD: 0901 234 567" />
              </div>
              <div className="space-y-1.5">
                <Label>Trang mạng xã hội</Label>
                <Input value={cSocial} onChange={e => setCSocial(e.target.value)} placeholder="VD: facebook.com/clb-fptu" />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => { setDialog(null); setMemberSearch(""); }}>Hủy</Button>
              <Button type="submit" className="flex-1">Tạo CLB</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Approve Dialog ── */}
      <Dialog open={dialog?.type === 'approve'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-blue-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Phê duyệt thành lập CLB
            </DialogTitle>
          </DialogHeader>
          {dialog?.type === 'approve' && (
            <>
              <div className="bg-zinc-50 border rounded-lg p-3 text-sm mt-1">
                <p className="font-semibold">{dialog.club.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{dialog.club.category} · Leader: {dialog.club.leaderName}</p>
                <p className="text-sm mt-2">{dialog.club.description}</p>
              </div>
              <p className="text-sm text-muted-foreground">Xác nhận phê duyệt? CLB sẽ được kích hoạt và có thể tuyển thành viên ngay.</p>
              <div className="flex gap-2 mt-2">
                <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handleApprove}>Xác nhận phê duyệt</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Suspend Dialog ── */}
      <Dialog open={dialog?.type === 'suspend'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-amber-700">Tạm ngừng CLB</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Tạm ngừng hoạt động của <strong>"{dialog?.type === 'suspend' ? dialog.club.name : ''}"</strong>? CLB sẽ không thể tổ chức sự kiện hoặc tuyển thành viên mới.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleSuspend}>Tạm ngừng</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Activate Dialog ── */}
      <Dialog open={dialog?.type === 'activate'} onOpenChange={v => { if (!v) setDialog(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-green-700">Kích hoạt lại CLB</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Kích hoạt lại <strong>"{dialog?.type === 'activate' ? dialog.club.name : ''}"</strong>? CLB sẽ được phép hoạt động bình thường trở lại.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDialog(null)}>Hủy</Button>
            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleActivate}>Kích hoạt lại</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Dissolve Dialog (full transaction) ── */}
      <Dialog open={dialog?.type === 'dissolve'} onOpenChange={v => { if (!v) { setDialog(null); setDissolveReason(""); }}}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              {dialog?.type === 'dissolve' && dialog.club.status === 'pending_approval' ? 'Từ chối thành lập CLB' : 'Giải thể CLB'}
            </DialogTitle>
          </DialogHeader>
          {dialog?.type === 'dissolve' && (
            <div className="space-y-4">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 space-y-1.5">
                <p className="font-semibold">Transaction sẽ được thực hiện:</p>
                <ul className="space-y-1 ml-2">
                  <li>• CLB → <strong>Đã giải thể</strong></li>
                  <li>• Tài liệu tri thức → <strong>Lưu trữ nội bộ</strong></li>
                  <li>• Tất cả thành viên → <strong>Cựu thành viên (Alumni)</strong></li>
                  <li>• Sự kiện Đang chờ / Bản nháp / Đã duyệt → <strong>Đã hủy</strong></li>
                </ul>
                <p className="text-red-700 font-semibold mt-1">Hành động này không thể hoàn tác.</p>
              </div>
              <div className="space-y-1.5">
                <Label>Lý do {dialog.club.status === 'pending_approval' ? 'từ chối' : 'giải thể'} <span className="text-red-500">*</span></Label>
                <Textarea
                  rows={3}
                  placeholder="Tối thiểu 20 ký tự..."
                  value={dissolveReason}
                  onChange={e => setDissolveReason(e.target.value)}
                />
                <p className={`text-xs ${dissolveReason.length >= 20 ? 'text-green-600' : 'text-muted-foreground'}`}>
                  {dissolveReason.length}/20 ký tự tối thiểu
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => { setDialog(null); setDissolveReason(""); }}>Hủy bỏ</Button>
                <Button variant="destructive" className="flex-1" onClick={handleDissolve}>
                  {dialog.club.status === 'pending_approval' ? 'Xác nhận từ chối' : 'Xác nhận giải thể'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
