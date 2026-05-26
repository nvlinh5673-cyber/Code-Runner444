import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, Calendar as CalendarIcon, UserCheck, Activity } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { RecruitmentApplication } from "@/data/mockData";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function ManagerDashboard() {
  const { toast } = useToast();
  const {
    members, proposals, recruitmentApplications,
    approveRecruitmentApplication, rejectRecruitmentApplication,
  } = useAppStore();

  const [rejectDialog, setRejectDialog] = useState<{ app: RecruitmentApplication } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const MY_CLUB_ID = '1';
  const pendingApps = recruitmentApplications.filter(
    a => a.status === 'Submitted' && a.clubId === MY_CLUB_ID
  );
  const activeMembers = members.filter(m => m.status === 'Active').length;
  const now = new Date();
  const upcomingEvents = proposals.filter(
    p => p.clubId === MY_CLUB_ID &&
    ['Approved', 'Pending PDP Approval', 'Draft'].includes(p.status) &&
    new Date(p.startDate) >= now
  ).length;

  function handleApprove(app: RecruitmentApplication) {
    approveRecruitmentApplication(app.id);
    toast({
      title: `Đã duyệt đơn của "${app.fullName}"`,
      description: "Ứng viên đã được thêm vào danh sách thành viên.",
    });
  }

  function handleReject() {
    if (!rejectDialog) return;
    if (!rejectReason.trim()) {
      toast({ title: "Vui lòng nhập lý do từ chối", variant: "destructive" });
      return;
    }
    rejectRecruitmentApplication(rejectDialog.app.id, rejectReason.trim());
    toast({ title: `Đã từ chối đơn của "${rejectDialog.app.fullName}"`, description: `Lý do: ${rejectReason}` });
    setRejectDialog(null);
    setRejectReason("");
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý IT Club</h1>
          <p className="text-muted-foreground mt-1">Tổng quan hoạt động và nhân sự câu lạc bộ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Thành viên Active</p>
                <p className="text-3xl font-bold">{activeMembers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Đơn chờ duyệt</p>
                <p className="text-3xl font-bold">{pendingApps.length}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Sự kiện sắp tới</p>
                <p className="text-3xl font-bold">{upcomingEvents}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CalendarIcon className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Engagement Rate</p>
                <p className="text-3xl font-bold">85%</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Hành động nhanh</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Link href="/manager/events/create">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <CalendarIcon className="w-6 h-6 text-primary" />
                Tạo sự kiện mới
              </Button>
            </Link>
            <Link href="/manager/checkin">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <UserCheck className="w-6 h-6 text-primary" />
                Điểm danh QR
              </Button>
            </Link>
            <Link href="/manager/members">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <Users className="w-6 h-6 text-primary" />
                Quản lý thành viên
              </Button>
            </Link>
            <Link href="/manager/announcements">
              <Button variant="outline" className="w-full h-24 flex flex-col gap-2">
                <Activity className="w-6 h-6 text-primary" />
                Gửi thông báo
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Đơn tham gia chờ duyệt</CardTitle>
            {pendingApps.length > 0 && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">
                {pendingApps.length} đơn
              </span>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingApps.map(app => (
                <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{app.fullName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {app.userEmail}{app.studentId ? ` · ${app.studentId}` : ''}
                    </p>
                    {app.submittedAt && (
                      <p className="text-xs text-muted-foreground">Nộp: {app.submittedAt}</p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50 h-8 text-xs"
                      onClick={() => { setRejectReason(""); setRejectDialog({ app }); }}
                    >
                      Từ chối
                    </Button>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 h-8 text-xs"
                      onClick={() => handleApprove(app)}
                    >
                      Duyệt
                    </Button>
                  </div>
                </div>
              ))}
              {pendingApps.length === 0 && (
                <p className="text-center text-muted-foreground py-4 text-sm">
                  Không có đơn nào chờ duyệt
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!rejectDialog} onOpenChange={v => { if (!v) { setRejectDialog(null); setRejectReason(""); } }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-600">Từ chối đơn ứng tuyển</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-1">
            Từ chối đơn của <strong>"{rejectDialog?.app.fullName}"</strong>.
          </p>
          <div className="space-y-1.5 mt-3">
            <label className="text-sm font-medium">
              Lý do từ chối <span className="text-red-500">*</span>
            </label>
            <Textarea
              rows={3}
              placeholder="Nhập lý do để thông báo cho ứng viên..."
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
            />
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => { setRejectDialog(null); setRejectReason(""); }}>
              Hủy
            </Button>
            <Button variant="destructive" className="flex-1" onClick={handleReject}>
              Xác nhận từ chối
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
