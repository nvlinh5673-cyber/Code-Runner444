import { useState } from "react";
import { useParams, Link } from "wouter";
import { EVENTS, SEMESTERS } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRole } from "@/hooks/use-role";
import { useAppStore } from "@/hooks/use-app-store";
import { useToast } from "@/hooks/use-toast";

export default function ClubDetail() {
  const { id } = useParams();
  const { currentRole, currentUser } = useRole();
  const { toast } = useToast();
  const {
    clubs,
    recruitmentApplications,
    saveApplicationDraft,
    submitRecruitmentApplication,
    withdrawRecruitmentApplication,
  } = useAppStore();

  const club = clubs.find(c => c.id === id);
  const clubEvents = EVENTS.filter(e => e.clubId === id);
  const activeSemester = SEMESTERS.find(s => s.status === 'active') ?? SEMESTERS[0];

  const existingApp = currentUser
    ? recruitmentApplications.find(
        a => a.userId === currentUser.id && a.clubId === id && a.semesterId === activeSemester.id
      )
    : null;

  const isJoined = currentUser?.joinedClubs?.includes(id ?? "") ?? false;

  const [formOpen, setFormOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formStudentId, setFormStudentId] = useState("");
  const [formMajor, setFormMajor] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formSkills, setFormSkills] = useState("");
  const [formReason, setFormReason] = useState("");
  const [formExperience, setFormExperience] = useState("");
  const [withdrawConfirmOpen, setWithdrawConfirmOpen] = useState(false);

  function openForm() {
    setFormName(existingApp?.fullName ?? currentUser?.name ?? "");
    setFormStudentId(existingApp?.studentId ?? currentUser?.studentId ?? "");
    setFormMajor(existingApp?.major ?? currentUser?.major ?? "");
    setFormPhone(existingApp?.phone ?? currentUser?.phone ?? "");
    setFormSkills(existingApp?.skills ?? "");
    setFormReason(existingApp?.reason ?? "");
    setFormExperience(existingApp?.experience ?? "");
    setFormOpen(true);
  }

  function buildPayload() {
    return {
      userId: currentUser!.id,
      userName: currentUser!.name,
      userEmail: currentUser!.email,
      clubId: id!,
      clubName: club!.name,
      semesterId: activeSemester.id,
      fullName: formName.trim(),
      studentId: formStudentId.trim() || undefined,
      major: formMajor.trim() || undefined,
      phone: formPhone.trim() || undefined,
      skills: formSkills.trim(),
      reason: formReason.trim(),
      experience: formExperience.trim() || undefined,
      existingId: existingApp?.id,
    };
  }

  function handleSaveDraft() {
    if (!formName.trim()) {
      toast({ title: "Vui lòng nhập họ và tên", variant: "destructive" });
      return;
    }
    saveApplicationDraft(buildPayload());
    setFormOpen(false);
    toast({ title: "Đã lưu nháp", description: "Bạn có thể quay lại hoàn thiện và nộp đơn bất cứ lúc nào." });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) {
      toast({ title: "Vui lòng nhập họ và tên", variant: "destructive" });
      return;
    }
    if (!formReason.trim()) {
      toast({ title: "Vui lòng nhập lý do tham gia", variant: "destructive" });
      return;
    }
    const savedId = saveApplicationDraft(buildPayload());
    submitRecruitmentApplication(savedId);
    setFormOpen(false);
    toast({ title: "Đã nộp đơn ứng tuyển!", description: `Đơn vào ${club!.name} đang chờ BĐH xét duyệt. Kỳ: ${activeSemester.name}` });
  }

  function handleWithdraw() {
    if (!existingApp) return;
    withdrawRecruitmentApplication(existingApp.id);
    setWithdrawConfirmOpen(false);
    toast({ title: "Đã rút đơn ứng tuyển", description: `Đơn vào ${club!.name} đã được hủy.` });
  }

  function renderJoinButton() {
    if (currentRole === 'guest') return (
      <Link href="/register" className="w-full">
        <Button size="lg" className="w-full">Đăng ký tài khoản để tham gia</Button>
      </Link>
    );
    if (currentRole !== 'member' && currentRole !== 'manager') return null;
    if (isJoined) return (
      <Button size="lg" className="w-full bg-green-600 hover:bg-green-600 cursor-default pointer-events-none" disabled>
        Đã tham gia
      </Button>
    );

    if (existingApp) {
      if (existingApp.status === 'Draft') return (
        <div className="space-y-2 w-full">
          <div className="w-full flex items-center gap-2 px-4 py-2.5 border border-zinc-300 bg-zinc-50 rounded-lg text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-zinc-500 shrink-0"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            <span className="text-zinc-700 font-medium">Đơn đang ở trạng thái Nháp</span>
          </div>
          <Button size="sm" className="w-full" onClick={openForm}>Hoàn thiện và nộp đơn</Button>
          <Button size="sm" variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => setWithdrawConfirmOpen(true)}>
            Xóa nháp
          </Button>
        </div>
      );

      if (existingApp.status === 'Submitted') return (
        <div className="space-y-2 w-full">
          <div className="w-full flex items-center gap-2 px-4 py-2.5 border border-amber-300 bg-amber-50 rounded-lg text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-amber-500 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <span className="text-amber-700 font-medium">Đang chờ xét duyệt</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">Kỳ {activeSemester.name} · Nộp {existingApp.submittedAt}</p>
          <Button size="sm" variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => setWithdrawConfirmOpen(true)}>
            Rút đơn ứng tuyển
          </Button>
        </div>
      );

      if (existingApp.status === 'Approved') return (
        <Button size="lg" className="w-full bg-green-600 hover:bg-green-600 cursor-default pointer-events-none" disabled>
          Đơn đã được chấp nhận
        </Button>
      );

      if (existingApp.status === 'Rejected') return (
        <div className="space-y-2 w-full">
          <div className="w-full flex items-center gap-2 px-4 py-2.5 border border-red-200 bg-red-50 rounded-lg text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-red-500 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span className="text-red-700 font-medium">Đơn bị từ chối</span>
          </div>
          {existingApp.rejectionReason && (
            <p className="text-xs text-muted-foreground px-1">Lý do: {existingApp.rejectionReason}</p>
          )}
          <Button size="sm" variant="outline" className="w-full" onClick={() => { withdrawRecruitmentApplication(existingApp.id); }}>
            Xóa và nộp đơn mới
          </Button>
        </div>
      );
    }

    if (!club!.recruiting) return (
      <Button size="lg" className="w-full" disabled>CLB không mở đơn tuyển</Button>
    );
    return (
      <Button size="lg" className="w-full" onClick={openForm}>
        Đăng ký tham gia
      </Button>
    );
  }

  if (!club) return <div className="p-12 text-center text-2xl font-bold">Không tìm thấy Câu lạc bộ</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12 bg-white p-8 rounded-3xl border shadow-sm">
        <div className="w-40 h-40 rounded-full overflow-hidden shrink-0 border-4 border-muted">
          <img src={club.logo} alt={club.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
            <Badge variant="secondary" className="text-sm px-3 py-1">{club.category}</Badge>
            {club.recruiting && <Badge className="bg-green-600 text-white text-sm px-3 py-1">Đang tuyển thành viên</Badge>}
          </div>
          <h1 className="text-4xl font-bold mb-4">{club.name}</h1>
          <p className="text-xl text-muted-foreground mb-6">{club.description}</p>
          <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-primary"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            <span className="font-medium text-foreground">{club.memberCount} thành viên</span>
          </div>
        </div>
        <div className="shrink-0 flex flex-col gap-3 w-full md:w-auto min-w-44 md:self-center">
          {renderJoinButton()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">Về chúng tôi</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {club.description}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Sự kiện ({clubEvents.length})</h2>
            <div className="space-y-4">
              {clubEvents.map(event => (
                <Card key={event.id} className="overflow-hidden flex flex-col sm:flex-row hover:bg-muted/50 transition-colors">
                  <div className="w-full sm:w-48 h-32 shrink-0">
                    <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-center">
                    <h3 className="font-bold text-lg mb-2">{event.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span>{new Date(event.date).toLocaleDateString('vi-VN')}</span>
                      <span>{event.location}</span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-end border-t sm:border-t-0 sm:border-l">
                    <Link href={`/events/${event.id}`}><Button variant="secondary">Chi tiết</Button></Link>
                  </div>
                </Card>
              ))}
              {clubEvents.length === 0 && <p className="text-muted-foreground">Chưa có sự kiện nào.</p>}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4">Thông tin liên hệ</h3>
              <div className="space-y-3 text-sm">
                {club.contactEmail ? (
                  <p><strong>Email:</strong> {club.contactEmail}</p>
                ) : null}
                {club.contactPhone ? (
                  <p><strong>Điện thoại:</strong> {club.contactPhone}</p>
                ) : null}
                {club.socialMedia ? (
                  <p><strong>Mạng xã hội:</strong> {club.socialMedia}</p>
                ) : null}
                {!club.contactEmail && !club.contactPhone && !club.socialMedia && (
                  <p className="text-muted-foreground italic">Chưa có thông tin liên hệ.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recruitment Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Đơn ứng tuyển — {club.name}</DialogTitle>
            <p className="text-sm text-muted-foreground">Kỳ {activeSemester.name} · 1 đơn/kỳ/CLB</p>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2">
                <Label>Họ và tên <span className="text-red-500">*</span></Label>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="Nguyễn Văn A" required />
              </div>
              <div className="space-y-1.5">
                <Label>MSSV</Label>
                <Input value={formStudentId} onChange={e => setFormStudentId(e.target.value)} placeholder="SE123456" />
              </div>
              <div className="space-y-1.5">
                <Label>Số điện thoại</Label>
                <Input value={formPhone} onChange={e => setFormPhone(e.target.value)} placeholder="0987 654 321" />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Ngành học</Label>
                <Input value={formMajor} onChange={e => setFormMajor(e.target.value)} placeholder="Kỹ thuật phần mềm" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Kỹ năng / Kinh nghiệm liên quan</Label>
              <Input value={formSkills} onChange={e => setFormSkills(e.target.value)} placeholder="VD: Lập trình Python, thiết kế Figma, quản lý dự án..." />
            </div>

            <div className="space-y-1.5">
              <Label>Lý do muốn tham gia <span className="text-red-500">*</span></Label>
              <Textarea rows={4} placeholder="Tại sao bạn muốn gia nhập CLB này? Bạn có thể đóng góp gì cho CLB?" value={formReason} onChange={e => setFormReason(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label>Kinh nghiệm hoạt động CLB <span className="text-muted-foreground text-xs">(không bắt buộc)</span></Label>
              <Textarea rows={3} placeholder="Bạn đã từng tham gia CLB/tổ chức nào chưa? Đảm nhận vai trò gì?" value={formExperience} onChange={e => setFormExperience(e.target.value)} />
            </div>

            <div className="flex gap-2 pt-1">
              <Button variant="outline" type="button" onClick={() => setFormOpen(false)} className="flex-1">Hủy</Button>
              <Button variant="secondary" type="button" onClick={handleSaveDraft} className="flex-1">Lưu nháp</Button>
              <Button type="submit" className="flex-1">Nộp đơn</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Withdraw Confirm Dialog */}
      <Dialog open={withdrawConfirmOpen} onOpenChange={setWithdrawConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600">Xác nhận rút đơn</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Bạn có chắc muốn rút đơn ứng tuyển vào <strong>{club.name}</strong>? Thao tác này không thể hoàn tác.
          </p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setWithdrawConfirmOpen(false)}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleWithdraw}>Xác nhận rút đơn</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
