import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Archive, Users, AlertTriangle, CheckCircle } from "lucide-react";
import { CLUBS } from "@/data/mockData";

export default function ManagerClubInfo() {
  const { toast } = useToast();
  const { members, archiveMembers } = useAppStore();
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const club = CLUBS[0];

  const activeMembers  = members.filter(m => m.status === 'Active');
  const pendingMembers = members.filter(m => m.status === 'Pending');
  const renewalMembers = members.filter(m => m.status === 'PendingRenewal');
  const alumniMembers  = members.filter(m => m.status === 'Alumni');

  const graduatingIds = members
    .filter(m => m.status === 'Active' && m.graduationYear === 2026)
    .map(m => m.id);

  function handleArchive() {
    setArchiving(true);
    setTimeout(() => {
      archiveMembers(graduatingIds);
      setArchiving(false);
      setShowArchiveDialog(false);
      toast({
        title: `Đã chuyển ${graduatingIds.length} thành viên tốt nghiệp sang Alumni`,
        description: "BR-B15: Hồ sơ hoạt động được giữ nguyên.",
      });
    }, 1000);
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <img src={club.logo} alt={club.name} className="w-16 h-16 rounded-2xl object-cover border" />
          <div>
            <h1 className="text-3xl font-bold">{club.name}</h1>
            <p className="text-muted-foreground">{club.category} • {club.memberCount} thành viên</p>
          </div>
        </div>
        <Badge className={club.recruiting ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-zinc-600'}>
          {club.recruiting ? 'Đang tuyển' : 'Đóng tuyển'}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Hoạt động',      count: activeMembers.length,  cls: 'text-green-600  bg-green-50'  },
          { label: 'Chờ duyệt',      count: pendingMembers.length, cls: 'text-amber-600  bg-amber-50'  },
          { label: 'Chờ gia hạn',    count: renewalMembers.length, cls: 'text-orange-600 bg-orange-50' },
          { label: 'Cựu thành viên', count: alumniMembers.length,  cls: 'text-zinc-600   bg-zinc-50'   },
        ].map(s => (
          <Card key={s.label} className={`border-none ${s.cls}`}>
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-black">{s.count}</p>
              <p className="text-xs font-medium mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Club info */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" /> Thông tin chung</CardTitle></CardHeader>
        <CardContent className="text-sm space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Mô tả</p>
              <p>{club.description}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Trạng thái tuyển dụng</p>
              <p>{club.recruiting ? 'Đang mở đơn tuyển thành viên' : 'Đóng tuyển'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* BR-B15 Archive */}
      <Card className="border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <Archive className="w-5 h-5" />
            BR-B15 — Chuyển thành viên tốt nghiệp sang Alumni
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Vào cuối học kỳ, các thành viên tốt nghiệp năm {new Date().getFullYear()} sẽ được chuyển sang trạng thái
            <strong> Cựu thành viên (Alumni)</strong>. Hồ sơ hoạt động được giữ nguyên.
          </p>

          {graduatingIds.length === 0 ? (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-4 rounded-lg text-sm">
              <CheckCircle className="w-5 h-5" />
              Không có thành viên nào cần chuyển đổi trong học kỳ này.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm font-medium text-orange-800 flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  Có {graduatingIds.length} thành viên tốt nghiệp năm 2026
                </p>
                <ul className="space-y-1">
                  {members.filter(m => graduatingIds.includes(m.id)).map(m => (
                    <li key={m.id} className="text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0" />
                      {m.name} <span className="text-muted-foreground text-xs">({m.role})</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50"
                onClick={() => setShowArchiveDialog(true)}>
                <Archive className="w-4 h-4 mr-2" />
                Chuyển đổi sang Alumni ngay
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Members list */}
      <Card>
        <CardHeader><CardTitle>Danh sách thành viên</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {members.map(m => {
              const cls = m.status === 'Active' ? 'bg-green-100 text-green-800' :
                m.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                m.status === 'PendingRenewal' ? 'bg-orange-100 text-orange-800' :
                'bg-zinc-100 text-zinc-600';
              const lbl = m.status === 'Active' ? 'Hoạt động' :
                m.status === 'Pending' ? 'Chờ duyệt' :
                m.status === 'PendingRenewal' ? 'Chờ gia hạn' : 'Alumni';
              return (
                <div key={m.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>
                  <Badge variant="outline" className="text-xs hidden sm:flex">{m.role}</Badge>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}>{lbl}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Archive Dialog */}
      <Dialog open={showArchiveDialog} onOpenChange={v => { if (!v) setShowArchiveDialog(false); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-orange-700 flex items-center gap-2">
              <Archive className="w-5 h-5" /> Xác nhận chuyển sang Alumni
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-3">
            <p className="text-sm text-muted-foreground">
              Thao tác này sẽ chuyển <strong>{graduatingIds.length} thành viên</strong> tốt nghiệp năm 2026 sang trạng thái <strong>Cựu thành viên</strong>.
            </p>
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-xs text-orange-700">
              Hành động này không thể hoàn tác tự động. Hồ sơ hoạt động được giữ nguyên.
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowArchiveDialog(false)} disabled={archiving}>Hủy</Button>
            <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={handleArchive} disabled={archiving}>
              {archiving ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
