import { ARCHIVES } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Check, Search, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function AdminKnowledge() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Kiểm Duyệt Tri Thức AI</h1>
          <p className="text-muted-foreground mt-1">Duyệt tài liệu từ các CLB để huấn luyện Trợ lý AI</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách chờ duyệt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Tìm kiếm tài liệu..." className="pl-9" />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên tài liệu</TableHead>
                <TableHead>Phân loại</TableHead>
                <TableHead>Trạng thái Index</TableHead>
                <TableHead className="text-right">Duyệt vào AI Base</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ARCHIVES.map(doc => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    {doc.title}
                  </TableCell>
                  <TableCell><Badge variant="outline">{doc.type}</Badge></TableCell>
                  <TableCell><Badge className="bg-amber-100 text-amber-800">Chờ duyệt</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      <Check className="w-4 h-4 mr-2" /> Duyệt Index
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
