import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CLUBS, EVENTS, EVENT_PROPOSALS } from "@/data/mockData";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { thang: 'T1', suKien: 2, thanhVien: 120 },
  { thang: 'T2', suKien: 3, thanhVien: 135 },
  { thang: 'T3', suKien: 5, thanhVien: 152 },
  { thang: 'T4', suKien: 3, thanhVien: 158 },
  { thang: 'T5', suKien: 6, thanhVien: 183 },
  { thang: 'T6', suKien: 4, thanhVien: 194 },
];

export default function IcpdpDashboard() {
  const pendingProposals = EVENT_PROPOSALS.filter(p => p.status === 'Pending PDP Approval').length;
  const approvedThisMonth = EVENT_PROPOSALS.filter(p => p.status === 'Approved' || p.status === 'Closed').length;
  const activeClubs = CLUBS.length;
  const upcomingEvents = EVENTS.filter(e => e.status === 'upcoming').length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tổng Quan — IC-PDP</h1>
        <p className="text-muted-foreground mt-1">Giám sát và kiểm duyệt hoạt động câu lạc bộ</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'CLB đang hoạt động', value: activeClubs,      color: 'border-l-blue-500',   bg: 'bg-blue-100 text-blue-600' },
          { label: 'Đề xuất chờ duyệt',  value: pendingProposals, color: 'border-l-amber-500',  bg: 'bg-amber-100 text-amber-600' },
          { label: 'Đã phê duyệt',        value: approvedThisMonth,color: 'border-l-green-500',  bg: 'bg-green-100 text-green-600' },
          { label: 'Sự kiện sắp tới',     value: upcomingEvents,   color: 'border-l-purple-500', bg: 'bg-purple-100 text-purple-600' },
        ].map(s => (
          <Card key={s.label} className={`border-l-4 ${s.color}`}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">{s.label}</p>
              <p className="text-3xl font-bold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Sự kiện & thành viên theo tháng</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="thang" />
                <YAxis yAxisId="l" />
                <YAxis yAxisId="r" orientation="right" />
                <Tooltip />
                <Line yAxisId="l" type="monotone" dataKey="thanhVien" stroke="hsl(var(--primary))" name="Thành viên" />
                <Line yAxisId="r" type="monotone" dataKey="suKien" stroke="#f59e0b" name="Sự kiện" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>CLB hoạt động tích cực nhất</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {CLUBS.slice(0, 5).map((club, i) => (
                <div key={club.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{club.name}</p>
                    <p className="text-xs text-muted-foreground">{club.memberCount} thành viên</p>
                  </div>
                  {club.recruiting && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Đang tuyển</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
