import { useState } from "react";
import { useAppStore, ClubStatus } from "@/hooks/use-app-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Shield, ShieldAlert } from "lucide-react";

const STATUS_META: Record<ClubStatus, { label: string; cls: string }> = {
  pending_approval: { label: 'Chờ phê duyệt', cls: 'bg-blue-100 text-blue-700' },
  active:           { label: 'Đang hoạt động', cls: 'bg-green-100 text-green-700' },
  suspended:        { label: 'Tạm ngừng',      cls: 'bg-amber-100 text-amber-700' },
  dissolved:        { label: 'Đã giải thể',    cls: 'bg-red-100 text-red-700' },
};

export default function AdminClubs() {
  const { clubs } = useAppStore();
  const [search, setSearch] = useState("");

  const filtered = clubs.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Các Câu Lạc Bộ</h1>
          <p className="text-muted-foreground mt-1">Danh sách và trạng thái hoạt động của CLB</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b bg-muted/20">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm tên CLB..."
                className="pl-9"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên CLB</TableHead>
                <TableHead>Phân loại</TableHead>
                <TableHead>Thành viên</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(club => {
                const sMeta = STATUS_META[club.status];
                return (
                  <TableRow key={club.id}>
                    <TableCell className="font-bold">{club.name}</TableCell>
                    <TableCell><Badge variant="outline">{club.category}</Badge></TableCell>
                    <TableCell>{club.memberCount}</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${sMeta.cls}`}>
                        {sMeta.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right flex justify-end gap-2">
                      <Button size="sm" variant="outline"><Shield className="w-4 h-4 mr-2" /> Cấp quyền</Button>
                      <Button size="sm" variant="destructive"><ShieldAlert className="w-4 h-4 mr-2" /> Đình chỉ</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                    Không có CLB nào phù hợp.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
