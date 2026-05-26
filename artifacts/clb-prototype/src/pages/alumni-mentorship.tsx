import { useState } from "react";
import { ALUMNI } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function AlumniMentorship() {
  const { toast } = useToast();
  const [selectedMentor, setSelectedMentor] = useState<any>(null);

  const mentors = ALUMNI.filter(a => a.mentorshipAvailable);

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedMentor(null);
    toast({
      title: "Đã gửi yêu cầu Mentorship",
      description: "Yêu cầu của bạn đã được gửi. Mentor sẽ phản hồi sớm.",
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-4">Chương Trình Mentorship</h1>
        <p className="text-xl text-muted-foreground">Nhận hướng dẫn và lời khuyên từ các cựu sinh viên giàu kinh nghiệm.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mentors.map(mentor => (
          <Card key={mentor.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                {mentor.name.charAt(0)}
              </div>
              <div className="flex-1">
                <CardTitle className="text-xl">{mentor.name}</CardTitle>
                <CardDescription className="mt-1">{mentor.position} tại {mentor.company}</CardDescription>
                <div className="flex flex-wrap gap-2 mt-3">
                  {mentor.expertise.map(exp => (
                    <Badge key={exp} className="bg-blue-500 text-white border-blue-500 hover:bg-blue-600">{exp}</Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full mt-4" onClick={() => setSelectedMentor(mentor)}>
                Gửi yêu cầu Mentor
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedMentor} onOpenChange={(o) => !o && setSelectedMentor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yêu cầu Mentorship từ {selectedMentor?.name}</DialogTitle>
            <DialogDescription>
              Hãy giới thiệu bản thân và lý do bạn muốn nhận được sự hướng dẫn từ mentor này.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequest} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Mục tiêu của bạn là gì?</Label>
              <Textarea required placeholder="VD: Em muốn học hỏi kinh nghiệm ứng tuyển vào các tập đoàn công nghệ lớn..." rows={5} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSelectedMentor(null)}>Hủy</Button>
              <Button type="submit">Gửi yêu cầu</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
