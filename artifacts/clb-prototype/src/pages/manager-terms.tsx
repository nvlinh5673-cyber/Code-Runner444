import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

export default function ManagerTerms() {
  const terms = [
    { id: 1, year: '2024-2025', active: true, leader: 'Nguyễn Văn A', members: 45 },
    { id: 2, year: '2023-2024', active: false, leader: 'Trần Thị B', members: 40 },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Nhiệm Kỳ</h1>
          <p className="text-muted-foreground mt-1">Lịch sử ban điều hành các nhiệm kỳ</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Tạo nhiệm kỳ mới
        </Button>
      </div>

      <div className="space-y-6">
        {terms.map(term => (
          <Card key={term.id} className={term.active ? 'border-primary' : ''}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xl">Nhiệm kỳ {term.year}</CardTitle>
              {term.active && <Badge className="bg-green-600">Đang hoạt động</Badge>}
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Leader</p>
                  <p className="font-bold">{term.leader}</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Tổng thành viên</p>
                  <p className="font-bold">{term.members}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
