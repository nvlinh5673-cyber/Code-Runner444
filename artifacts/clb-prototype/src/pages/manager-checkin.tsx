import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EVENTS } from "@/data/mockData";
import { useAppStore } from "@/hooks/use-app-store";
import { QrCode, Scan, CheckCircle, Download, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MOCK_NAMES = [
  { name: 'Nguyễn Văn A', id: 'SE123456' },
  { name: 'Trần Thị B', id: 'SE234567' },
  { name: 'Lê Văn C', id: 'SE345678' },
  { name: 'Phạm Thị D', id: 'SE456789' },
  { name: 'Hoàng Văn E', id: 'SE567890' },
];

export default function ManagerCheckin() {
  const { toast } = useToast();
  const { checkinRecords, addCheckin } = useAppStore();
  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [scanning, setScanning] = useState(false);

  const upcomingEvents = EVENTS.filter(e => e.status === 'upcoming' && e.clubId === '1');
  const eventRecords = checkinRecords.filter(r => r.eventId === selectedEvent);
  const checkedInCount = eventRecords.length;

  const handleScan = () => {
    if (!selectedEvent) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      const person = MOCK_NAMES[checkedInCount % MOCK_NAMES.length];
      const record = {
        eventId: selectedEvent,
        studentId: person.id,
        name: person.name,
        timestamp: new Date().toISOString(),
      };
      addCheckin(record);
      toast({
        title: "Check-in thành công!",
        description: `${person.name} — ${person.id}`,
      });
    }, 1500);
  };

  function exportCSV() {
    if (eventRecords.length === 0) {
      toast({ title: "Chưa có dữ liệu điểm danh", variant: "destructive" }); return;
    }
    const event = EVENTS.find(e => e.id === selectedEvent);
    const header = "STT,Họ và tên,Mã sinh viên,Thời gian check-in";
    const rows = eventRecords.map((r, i) =>
      `${i + 1},"${r.name}",${r.studentId},${new Date(r.timestamp).toLocaleString('vi-VN')}`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diem-danh-${event?.title?.replace(/ /g, '-') ?? selectedEvent}-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Xuất báo cáo thành công!", description: `${eventRecords.length} bản ghi đã được xuất.` });
  }

  const selectedEventData = EVENTS.find(e => e.id === selectedEvent);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Điểm Danh Sự Kiện</h1>
          <p className="text-muted-foreground mt-1">Quét mã QR để điểm danh sinh viên tham gia</p>
        </div>
        <Button variant="outline" onClick={exportCSV} disabled={!selectedEvent || eventRecords.length === 0}>
          <Download className="w-4 h-4 mr-2" />
          Xuất báo cáo CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Chọn sự kiện</CardTitle></CardHeader>
            <CardContent>
              <Select value={selectedEvent} onValueChange={v => { setSelectedEvent(v); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn sự kiện đang diễn ra" />
                </SelectTrigger>
                <SelectContent>
                  {upcomingEvents.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedEvent && (
                <div className="mt-6 p-4 bg-muted/50 rounded-xl border text-center">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Đã check-in</p>
                  <p className="text-4xl font-bold text-primary">
                    {checkedInCount}
                    <span className="text-xl text-muted-foreground font-normal"> / {selectedEventData?.registered ?? '—'}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Checkin list */}
          {selectedEvent && eventRecords.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="w-4 h-4" /> Danh sách đã điểm danh
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y max-h-64 overflow-y-auto">
                  {eventRecords.map((r, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-2.5">
                      <div>
                        <p className="font-medium text-sm">{r.name}</p>
                        <p className="text-xs text-muted-foreground">{r.studentId}</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" /> Check-in
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(r.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <Card className="h-full flex flex-col">
            <CardHeader><CardTitle>Scanner</CardTitle></CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center py-10 space-y-6">
              {!selectedEvent ? (
                <div className="text-center text-muted-foreground">
                  <QrCode className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Vui lòng chọn sự kiện trước khi điểm danh</p>
                </div>
              ) : scanning ? (
                <div className="text-center space-y-4">
                  <div className="w-48 h-48 mx-auto border-4 border-primary rounded-3xl relative overflow-hidden flex items-center justify-center">
                    <div className="absolute w-full h-1 bg-red-500 animate-[scan_2s_ease-in-out_infinite]" />
                    <Scan className="w-12 h-12 text-primary/50 animate-pulse" />
                  </div>
                  <p className="font-medium animate-pulse text-primary">Đang quét mã QR...</p>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-48 h-48 mx-auto border-4 border-dashed border-muted-foreground rounded-3xl flex items-center justify-center bg-muted/20">
                    <QrCode className="w-16 h-16 text-muted-foreground" />
                  </div>
                  <Button size="lg" onClick={handleScan} className="w-full">
                    Mô phỏng Quét mã QR
                  </Button>
                  <p className="text-xs text-muted-foreground">Chỉ sử dụng cho mục đích demo prototype</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}} />
    </div>
  );
}
