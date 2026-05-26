import { useState } from "react";
import { useParams } from "wouter";
import { EVENTS, CLUBS } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Calendar, MapPin, Users, Info, QrCode, CheckCircle2 } from "lucide-react";
import { useRole } from "@/hooks/use-role";
import { Link } from "wouter";

export default function EventDetail() {
  const { id } = useParams();
  const { currentRole } = useRole();
  const event = EVENTS.find(e => e.id === id);
  const club = CLUBS.find(c => c.id === event?.clubId);
  
  const [showQR, setShowQR] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  if (!event || !club) return <div className="p-12 text-center text-2xl font-bold">Không tìm thấy Sự kiện</div>;

  const handleRegister = () => {
    setIsRegistered(true);
    setShowQR(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Hero Image */}
      <div className="w-full h-64 md:h-96 rounded-3xl overflow-hidden mb-8 relative group">
        <img src={event.image} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8">
          <div className="flex gap-2 mb-3">
            <Badge className={event.status === 'upcoming' ? 'bg-primary text-white' : 'bg-zinc-500'}>
              {event.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã kết thúc'}
            </Badge>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{event.title}</h1>
          <p className="text-white/80 text-lg flex items-center gap-2">Tổ chức bởi <span className="font-bold text-white">{club.name}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Info className="text-primary" /> Thông tin chi tiết
            </h2>
            <div className="prose dark:prose-invert max-w-none text-lg leading-relaxed">
              <p>{event.description}</p>
              <p>Đây là cơ hội tuyệt vời để sinh viên giao lưu, học hỏi và phát triển kỹ năng trong môi trường thực tế. Sự kiện mở cửa cho tất cả sinh viên FPTU.</p>
            </div>
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-primary/20 shadow-lg">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary"><Calendar /></div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Thời gian</p>
                  <p className="font-bold">{new Date(event.date).toLocaleDateString('vi-VN')}</p>
                  <p className="text-sm">{new Date(event.date).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary"><MapPin /></div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Địa điểm</p>
                  <p className="font-bold">{event.location}</p>
                  <p className="text-sm">Đại học FPT</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary"><Users /></div>
                <div className="w-full">
                  <p className="text-sm text-muted-foreground font-medium">Số lượng</p>
                  <p className="font-bold">{event.registered} / {event.capacity}</p>
                  <div className="w-full bg-secondary h-2 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="bg-primary h-full transition-all" 
                      style={{ width: `${Math.min(100, (event.registered / event.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                {event.status === 'past' ? (
                  <Button disabled className="w-full" size="lg">Sự kiện đã kết thúc</Button>
                ) : isRegistered ? (
                  <Button variant="outline" className="w-full bg-green-50 text-green-700 border-green-200 hover:bg-green-100" size="lg" onClick={() => setShowQR(true)}>
                    <CheckCircle2 className="mr-2 h-5 w-5" /> Đã đăng ký (Xem QR)
                  </Button>
                ) : currentRole === 'guest' ? (
                  <Link href="/register" className="w-full block">
                    <Button className="w-full" size="lg">Đăng ký tham gia</Button>
                  </Link>
                ) : (
                  <Button className="w-full" size="lg" onClick={handleRegister}>Xác nhận tham gia</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl text-center">Vé Điện Tử</DialogTitle>
            <DialogDescription className="text-center">
              Sử dụng mã QR này để điểm danh tại sự kiện
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-8 bg-muted/30 rounded-2xl mx-auto my-4 border">
            <QrCode className="w-48 h-48 text-zinc-800" />
          </div>
          <div className="bg-primary/10 p-4 rounded-lg">
            <p className="font-bold text-primary text-lg">{event.title}</p>
            <p className="text-sm text-muted-foreground">{new Date(event.date).toLocaleString('vi-VN')}</p>
            <p className="text-sm text-muted-foreground">{event.location}</p>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button onClick={() => setShowQR(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
