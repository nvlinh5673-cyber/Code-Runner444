import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";

const TYPE_OPTIONS = [
  { value: 'general', label: 'Thông báo chung' },
  { value: 'event', label: 'Sự kiện' },
  { value: 'deadline', label: 'Hạn chót' },
  { value: 'recruitment', label: 'Tuyển dụng' },
  { value: 'training', label: 'Đào tạo' },
] as const;

const TARGET_LABELS: Record<string, string> = {
  all: 'Tất cả thành viên CLB',
  core: 'Ban điều hành (Core Team)',
  pending: 'Thành viên chờ duyệt',
  leaders: 'Ban chủ nhiệm',
};

export default function ManagerAnnouncements() {
  const { toast } = useToast();
  const { addAnnouncement, announcements } = useAppStore();
  const myAnnouncements = announcements.filter(a => a.senderRole === 'manager');

  const formRef = useRef<HTMLFormElement>(null);
  const [target, setTarget] = useState<'all' | 'core' | 'pending' | 'leaders'>('all');
  const [type, setType] = useState<'general' | 'event' | 'deadline' | 'recruitment' | 'training'>('general');

  const handleSend = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = (fd.get('title') as string).trim();
    const content = (fd.get('content') as string).trim();
    if (!title || !content) return;

    addAnnouncement({
      title,
      content,
      type,
      target,
      sender: 'Nguyễn Văn A (Chủ nhiệm)',
      senderRole: 'manager',
    });

    toast({
      title: "Gửi thông báo thành công",
      description: "Thông báo đã được gửi đến nhóm đối tượng đã chọn.",
    });
    formRef.current?.reset();
    setTarget('all');
    setType('general');
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
      <h1 className="text-3xl font-bold">Gửi Thông Báo</h1>

      <Card>
        <CardHeader>
          <CardTitle>Soạn thông báo mới</CardTitle>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleSend} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nhóm nhận thông báo</Label>
                <Select value={target} onValueChange={(v) => setTarget(v as typeof target)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn nhóm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả thành viên CLB</SelectItem>
                    <SelectItem value="core">Ban điều hành (Core Team)</SelectItem>
                    <SelectItem value="pending">Thành viên chờ duyệt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Loại thông báo</Label>
                <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại" />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tiêu đề</Label>
              <Input name="title" required placeholder="VD: Thay đổi lịch họp tuần này" />
            </div>

            <div className="space-y-2">
              <Label>Nội dung</Label>
              <Textarea name="content" rows={6} required placeholder="Nhập nội dung chi tiết..." />
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <Send className="w-4 h-4 mr-2" />
                Gửi thông báo
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {myAnnouncements.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Thông báo đã gửi ({myAnnouncements.length})</h2>
          {myAnnouncements.map(a => (
            <Card key={a.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Gửi tới: <span className="font-medium">{TARGET_LABELS[a.target]}</span>
                  </p>
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                  {new Date(a.date).toLocaleString('vi-VN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
