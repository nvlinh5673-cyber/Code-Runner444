import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

const growthData = [
  { name: 'T1', newMembers: 400 },
  { name: 'T2', newMembers: 300 },
  { name: 'T3', newMembers: 500 },
  { name: 'T4', newMembers: 200 },
  { name: 'T5', newMembers: 250 },
  { name: 'T6', newMembers: 600 },
];

const activityData = [
  { name: 'IT', events: 12 },
  { name: 'Music', events: 19 },
  { name: 'Sports', events: 15 },
  { name: 'Art', events: 8 },
  { name: 'Culture', events: 10 },
];

export default function AdminReports() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <h1 className="text-3xl font-bold mb-8">Báo Cáo & Thống Kê</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Tăng trưởng sinh viên tham gia CLB (6 tháng qua)</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="newMembers" stroke="hsl(var(--primary))" strokeWidth={3} name="Thành viên mới" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mức độ tổ chức sự kiện theo phân loại</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="events" fill="hsl(var(--primary))" name="Số sự kiện" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
