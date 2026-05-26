import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CLUBS, EVENTS, SEMESTERS } from "@/data/mockData";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { thang: 'T1', suKien: 4, thanhVien: 120 },
  { thang: 'T2', suKien: 3, thanhVien: 130 },
  { thang: 'T3', suKien: 5, thanhVien: 150 },
  { thang: 'T4', suKien: 2, thanhVien: 155 },
  { thang: 'T5', suKien: 6, thanhVien: 180 },
  { thang: 'T6', suKien: 4, thanhVien: 190 },
];

export default function AdminDashboard() {
  const activeSemester = SEMESTERS.find(s => s.status === 'active');

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Quản Trị Hệ Thống</h1>
        <p className="text-muted-foreground mt-1">Giám sát vận hành toàn bộ hệ thống CLB</p>
      </div>

      {/* Active semester banner */}
      {activeSemester && (
        <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shrink-0" />
          <div>
            <p className="font-semibold text-sm">Học kỳ đang hoạt động: <strong>{activeSemester.name}</strong></p>
            <p className="text-xs text-muted-foreground">{activeSemester.startDate} – {activeSemester.endDate}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Tổng số CLB',        value: CLUBS.length,                              color: 'border-l-blue-500',   bg: 'bg-blue-100 text-blue-600' },
          { label: 'Sự kiện sắp tới',    value: EVENTS.filter(e => e.status === 'upcoming').length, color: 'border-l-amber-500', bg: 'bg-amber-100 text-amber-600' },
          { label: 'Học kỳ đang mở',     value: SEMESTERS.filter(s => s.status === 'active').length, color: 'border-l-green-500', bg: 'bg-green-100 text-green-600' },
          { label: 'Tổng thành viên',    value: CLUBS.reduce((a, c) => a + c.memberCount, 0), color: 'border-l-purple-500', bg: 'bg-purple-100 text-purple-600' },
        ].map(s => (
          <Card key={s.label} className={`border-l-4 ${s.color}`}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">{s.label}</p>
              <p className="text-3xl font-bold">{s.value.toLocaleString('vi-VN')}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Biểu đồ thống kê</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="thang" />
                <YAxis yAxisId="l" />
                <YAxis yAxisId="r" orientation="right" />
                <Tooltip />
                <Line yAxisId="l" type="monotone" dataKey="thanhVien" stroke="hsl(var(--primary))" name="Thành viên" />
                <Line yAxisId="r" type="monotone" dataKey="suKien" stroke="#82ca9d" name="Sự kiện" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Học kỳ gần đây</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {SEMESTERS.map(s => (
                <div key={s.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.startDate} – {s.endDate}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${s.status === 'active' ? 'bg-green-100 text-green-700' : s.status === 'upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-zinc-100 text-zinc-600'}`}>
                    {s.status === 'active' ? 'Đang mở' : s.status === 'upcoming' ? 'Sắp tới' : 'Đã đóng'}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
