import { useState } from "react";
import { EVENTS } from "@/data/mockData";
import { useRole } from "@/hooks/use-role";
import { useAppStore } from "@/hooks/use-app-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Bell, Calendar, ChevronRight, Award, Flame, QrCode, MapPin, Clock } from "lucide-react";
import { Link } from "wouter";

function getGreeting(name: string) {
  const hour = new Date().getHours();
  const firstName = name.split(' ').slice(-1)[0];
  if (hour < 12) return `Chào buổi sáng, ${firstName}!`;
  if (hour < 18) return `Chào buổi chiều, ${firstName}!`;
  return `Chào buổi tối, ${firstName}!`;
}

export default function MemberDashboard() {
  const { currentUser } = useRole();
  const { clubs, attendanceBenefits, notifications } = useAppStore();
  const displayName = currentUser?.name ?? 'Bạn';
  const myClubs = clubs.filter(c => currentUser?.joinedClubs?.includes(c.id) ?? false);
  // Only show upcoming events from clubs the user has joined
  const myClubIds = currentUser?.joinedClubs ?? [];
  const upcomingEvents = myClubIds.length > 0
    ? EVENTS.filter(e => e.status === 'upcoming' && myClubIds.includes(e.clubId)).slice(0, 2)
    : [];

  // Compute real stats from user's actual data
  const userId = currentUser?.id ?? '';
  const myBenefits = attendanceBenefits.filter(b => b.userId === userId && b.status !== 'rolled_back');
  const committedBenefits = myBenefits.filter(b => b.status === 'committed');
  const activityHours = myBenefits.length * 2;
  const certCount = committedBenefits.length;
  const streakCount = myBenefits.length;

  // Only show notifications if the user has joined at least one club
  // A brand new user with no clubs gets no notifications
  const myNotifications = myClubs.length > 0 ? notifications : [];
  const unreadNotifs = myNotifications.filter(n => !n.read).length;

  const [ticketEvent, setTicketEvent] = useState<(typeof EVENTS)[0] | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{getGreeting(displayName)}</h1>
          <p className="text-muted-foreground mt-1">Chúc bạn một ngày học tập và hoạt động thật năng suất.</p>
        </div>
        <div className="flex gap-4">
          <Link href="/notifications">
            <Button variant="outline" className="relative p-3">
              <Bell className="w-5 h-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              )}
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-none shadow-sm">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-black text-primary mb-1">{myClubs.length}</p>
                <p className="text-xs font-medium text-muted-foreground">CLB Tham Gia</p>
              </CardContent>
            </Card>
            <Card className="bg-orange-50 dark:bg-orange-950/20 border-none shadow-sm">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-black text-orange-600 mb-1">{activityHours}</p>
                <p className="text-xs font-medium text-muted-foreground">Giờ Hoạt Động</p>
              </CardContent>
            </Card>
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-none shadow-sm">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-black text-blue-600 mb-1 flex items-center justify-center"><Award className="w-6 h-6 mr-1"/> {certCount}</p>
                <p className="text-xs font-medium text-muted-foreground">Chứng Nhận</p>
              </CardContent>
            </Card>
            <Card className="bg-pink-50 dark:bg-pink-950/20 border-none shadow-sm">
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-black text-pink-600 mb-1 flex items-center justify-center"><Flame className="w-6 h-6 mr-1"/> {streakCount}</p>
                <p className="text-xs font-medium text-muted-foreground">Streak Sự Kiện</p>
              </CardContent>
            </Card>
          </div>

          {/* Joined Clubs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl">Câu lạc bộ của tôi</CardTitle>
              <Link href="/clubs"><Button variant="ghost" size="sm">Xem tất cả</Button></Link>
            </CardHeader>
            <CardContent className="grid gap-4">
              {myClubs.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Bạn chưa tham gia câu lạc bộ nào.</p>
              )}
              {myClubs.map(club => (
                <div key={club.id} className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 hover:bg-muted transition-colors">
                  <img src={club.logo} alt={club.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{club.name}</h3>
                    <p className="text-sm text-muted-foreground">{club.category}</p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <Badge variant="outline" className="bg-white dark:bg-zinc-800">Thành viên</Badge>
                    <Link href={`/clubs/${club.id}`}><Button size="sm" variant="ghost" className="h-8">Vào không gian <ChevronRight className="w-4 h-4 ml-1"/></Button></Link>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl">Lịch trình sắp tới</CardTitle>
              <Link href="/events"><Button variant="ghost" size="sm">Tất cả lịch</Button></Link>
            </CardHeader>
            <CardContent className="grid gap-4">
              {upcomingEvents.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Chưa có lịch trình nào sắp tới.</p>
              )}
              {upcomingEvents.map(event => (
                <div key={event.id} className="flex gap-4 p-4 border rounded-xl hover:border-primary/40 transition-colors">
                  <div className="w-16 h-16 shrink-0 bg-primary/10 rounded-lg flex flex-col items-center justify-center text-primary">
                    <span className="text-sm font-bold uppercase">{new Date(event.date).toLocaleString('vi-VN', { month: 'short' })}</span>
                    <span className="text-2xl font-black leading-none">{new Date(event.date).getDate()}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold">{event.title}</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" /> {new Date(event.date).toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})} • {event.location}
                    </p>
                  </div>
                  <Button variant="secondary" onClick={() => setTicketEvent(event)}>Xem vé</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="p-6">
              <h3 className="font-bold text-xl mb-2 flex items-center gap-2">
                Trợ lý AI CLB <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">BETA</span>
              </h3>
              <p className="text-primary-foreground/80 mb-4 text-sm">
                Bạn có câu hỏi về hoạt động, tài liệu hay quy trình? Hãy hỏi Trợ lý AI ngay.
              </p>
              <Link href="/ai-assistant">
                <Button className="w-full bg-white text-primary hover:bg-white/90 font-bold">Trò chuyện ngay</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thông báo mới</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {myNotifications.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">Chưa có thông báo nào.</p>
              )}
              {myNotifications.slice(0, 3).map(notif => (
                <div key={notif.id} className="flex gap-3 items-start">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!notif.read ? 'bg-primary' : 'bg-muted'}`} />
                  <div>
                    <p className={`text-sm ${!notif.read ? 'font-bold' : 'font-medium'}`}>{notif.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{notif.content}</p>
                  </div>
                </div>
              ))}
              {myNotifications.length > 0 && (
                <Link href="/notifications">
                  <Button variant="link" className="w-full text-xs text-muted-foreground h-auto p-0 mt-2">Xem tất cả thông báo</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Ticket Dialog */}
      <Dialog open={!!ticketEvent} onOpenChange={v => { if (!v) setTicketEvent(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" /> Vé tham dự
            </DialogTitle>
          </DialogHeader>
          {ticketEvent && (
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden border">
                <div className="bg-primary p-4 text-primary-foreground">
                  <p className="font-bold text-lg leading-tight">{ticketEvent.title}</p>
                  <p className="text-primary-foreground/80 text-sm mt-1">{ticketEvent.location}</p>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{new Date(ticketEvent.date).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{new Date(ticketEvent.date).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{ticketEvent.location}</span>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <p className="text-xs text-muted-foreground mb-2">Mã QR check-in</p>
                    <div className="w-32 h-32 mx-auto bg-zinc-100 rounded-xl flex items-center justify-center border-2 border-dashed border-zinc-300">
                      <QrCode className="w-16 h-16 text-zinc-400" />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-mono font-bold text-muted-foreground">
                      {displayName.toUpperCase().replace(/ /g, '-')}-{ticketEvent.id.toUpperCase()}
                    </p>
                    <Badge className="mt-1 bg-green-100 text-green-800 border-green-200">Đã đăng ký</Badge>
                  </div>
                </div>
              </div>
              <Button className="w-full" onClick={() => setTicketEvent(null)}>Đóng</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
