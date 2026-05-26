import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/hooks/use-app-store";
import { ArrowLeft, Image as ImageIcon, Upload, X } from "lucide-react";

export default function CreateEvent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { addProposal } = useAppStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [bannerName, setBannerName] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [loc, setLoc] = useState("");
  const [capacity, setCapacity] = useState("");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File quá lớn", description: "Vui lòng chọn file nhỏ hơn 5MB.", variant: "destructive" });
      return;
    }
    setBannerName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewUrl(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function clearBanner() {
    setPreviewUrl(null);
    setBannerName(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `ep-${Date.now()}`;
    addProposal({
      id: newId,
      title: title.trim(),
      clubId: '1',
      clubName: 'FPTU IT Club',
      description: description.trim(),
      budget: budget ? Number(budget) : 0,
      location: loc.trim(),
      startDate: startDate,
      endDate: deadline || undefined,
      submittedDate: new Date().toISOString().slice(0, 10),
      status: 'Pending PDP Approval',
      activityPointsReleased: false,
      attendees: 0,
      capacity: capacity ? Number(capacity) : 0,
      attachments: bannerName ? [bannerName] : [],
    });
    toast({
      title: "Tạo sự kiện thành công",
      description: "Sự kiện đã được gửi đến IC-PDP để phê duyệt.",
    });
    setLocation("/manager/events");
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/manager/events">
          <Button variant="ghost" size="icon" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Tạo Sự Kiện Mới</h1>
          <p className="text-muted-foreground mt-1">Điền thông tin chi tiết cho sự kiện sắp tới</p>
        </div>
      </div>

      <form onSubmit={handleCreate}>
        <Card>
          <CardContent className="p-6 space-y-6">

            <div>
              <Label className="mb-2 block">Banner sự kiện</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              {previewUrl ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden border">
                  <img src={previewUrl} alt="Banner" className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Button type="button" size="sm" variant="secondary" className="h-8 text-xs"
                      onClick={() => fileRef.current?.click()}>
                      <Upload className="w-3 h-3 mr-1" /> Đổi ảnh
                    </Button>
                    <Button type="button" size="icon" variant="destructive" className="h-8 w-8"
                      onClick={clearBanner}>
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    {bannerName}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full h-48 bg-muted rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-8 h-8 mb-2" />
                  <p className="font-medium">Nhấn để tải lên Banner Sự kiện</p>
                  <p className="text-xs mt-1">JPG, PNG, WEBP — Tối đa 5MB (khuyến nghị 1920×1080)</p>
                </button>
              )}
            </div>

            <div className="space-y-2">
              <Label>Tên sự kiện <span className="text-red-500">*</span></Label>
              <Input required placeholder="VD: Cuộc thi Lập trình Code War 2026"
                value={title} onChange={e => setTitle(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Ngày bắt đầu <span className="text-red-500">*</span></Label>
                <Input type="datetime-local" required value={startDate} onChange={e => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Địa điểm <span className="text-red-500">*</span></Label>
                <Input required placeholder="VD: Hội trường Alpha"
                  value={loc} onChange={e => setLoc(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Số lượng tham dự dự kiến <span className="text-red-500">*</span></Label>
                <Input type="number" required placeholder="VD: 200"
                  value={capacity} onChange={e => setCapacity(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Ngân sách dự kiến (VND)</Label>
                <Input type="number" placeholder="VD: 5000000"
                  value={budget} onChange={e => setBudget(e.target.value)} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Hạn chót đăng ký</Label>
                <Input type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Mô tả chi tiết <span className="text-red-500">*</span></Label>
              <Textarea rows={6} required placeholder="Giới thiệu nội dung, diễn giả, lịch trình chi tiết..."
                value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Link href="/manager/events">
                <Button variant="outline" type="button">Hủy</Button>
              </Link>
              <Button type="submit">Tạo sự kiện & Xin Duyệt</Button>
            </div>

          </CardContent>
        </Card>
      </form>
    </div>
  );
}
