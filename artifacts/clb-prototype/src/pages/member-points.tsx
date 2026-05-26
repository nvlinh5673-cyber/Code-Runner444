import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, AlertTriangle, BarChart2, Star, Trophy, Zap, Lock } from "lucide-react";
import { EventRoleInEvent } from "@/data/mockData";

const ROLE_META: Record<EventRoleInEvent, { label: string; color: string }> = {
  'Organizer':   { label: 'Ban tổ chức',       color: 'bg-purple-100 text-purple-700 border-purple-200' },
  'Volunteer':   { label: 'Tình nguyện viên',  color: 'bg-blue-500 text-white border-blue-500' },
  'Participant': { label: 'Người tham dự',      color: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
};

export default function MemberPoints() {
  const { currentUser } = useRole();
  const { attendanceBenefits, systemConfigs } = useAppStore();

  const userId = currentUser?.id ?? '';
  const minPoints = parseInt(systemConfigs.find(c => c.key === 'min_points_benefit')?.value ?? '30');

  const myBenefits = attendanceBenefits.filter(b => b.userId === userId);
  const suBenefits = myBenefits.filter(b => b.semesterId === 'su26');

  const committedPoints = suBenefits.filter(b => b.status === 'committed').reduce((s, b) => s + b.finalPoints, 0);
  const pendingPoints   = suBenefits.filter(b => b.status === 'pending').reduce((s, b) => s + b.finalPoints, 0);
  const totalPoints     = committedPoints + pendingPoints;

  const isEligible      = committedPoints >= minPoints;
  const progressPct     = Math.min(100, Math.round((committedPoints / minPoints) * 100));

  const multiplierConfig = (['Organizer', 'Volunteer', 'Participant'] as EventRoleInEvent[]).map(r => ({
    role: r,
    multiplier: parseFloat(systemConfigs.find(c => c.key === `point_multiplier_${r.toLowerCase()}`)?.value ?? '1.0'),
  }));

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Điểm Phong Trào Của Tôi</h1>
        <p className="text-muted-foreground mt-1">Kỳ Summer 2026 — BR-D05: điểm tính riêng theo từng học kỳ</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Đã giải ngân', value: committedPoints, icon: <CheckCircle className="w-5 h-5 text-green-600" />, bg: 'bg-green-50 border-green-200' },
          { label: 'Đang chờ',     value: pendingPoints,   icon: <Clock className="w-5 h-5 text-amber-500" />,       bg: 'bg-amber-50 border-amber-200' },
          { label: 'Tổng dự tính', value: totalPoints,     icon: <BarChart2 className="w-5 h-5 text-primary" />,     bg: 'bg-primary/5 border-primary/20' },
          { label: 'Sự kiện tham gia', value: suBenefits.filter(b => b.status !== 'rolled_back').length, icon: <Zap className="w-5 h-5 text-violet-500" />, bg: 'bg-violet-50 border-violet-200' },
        ].map(item => (
          <Card key={item.label} className={`border ${item.bg}`}>
            <CardContent className="py-4 flex flex-col items-center text-center">
              {item.icon}
              <p className="text-3xl font-bold mt-2">{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* BR-D08: Threshold progress */}
      <Card className={isEligible ? 'border-green-300' : 'border-amber-300'}>
        <CardContent className="py-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className={`w-5 h-5 ${isEligible ? 'text-green-600' : 'text-amber-500'}`} />
              <p className="font-semibold text-sm">BR-D08: Ngưỡng nhận quyền lợi cuối kỳ</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${isEligible ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {isEligible ? '✓ Đủ điều kiện' : `Cần thêm ${minPoints - committedPoints} điểm`}
            </span>
          </div>
          <Progress value={progressPct} className={`h-3 ${isEligible ? '[&>div]:bg-green-500' : '[&>div]:bg-amber-500'}`} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{committedPoints} điểm đã commit</span>
            <span>Ngưỡng: {minPoints} điểm</span>
          </div>
          {!isEligible && pendingPoints > 0 && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-500" />
              Nếu tính cả {pendingPoints} điểm đang pending: {committedPoints + pendingPoints} điểm ({committedPoints + pendingPoints >= minPoints ? 'sẽ đủ điều kiện' : 'vẫn chưa đủ'})
            </p>
          )}
          {isEligible && (
            <p className="text-xs text-green-700 flex items-center gap-1">
              <Star className="w-3 h-3" /> Bạn đủ điều kiện nhận quyền lợi cuối kỳ. IC-PDP sẽ xử lý sau khi kết thúc học kỳ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* BR-D03: Multiplier info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> BR-D03: Hệ số điểm theo vai trò kỳ SU26
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {multiplierConfig.map(({ role, multiplier }) => (
              <div key={role} className={`rounded-xl border p-3 text-center ${ROLE_META[role as EventRoleInEvent].color}`}>
                <p className="text-xl font-bold">{multiplier}x</p>
                <p className="text-xs font-medium mt-0.5">{ROLE_META[role as EventRoleInEvent].label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detail table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chi tiết điểm theo sự kiện</CardTitle>
        </CardHeader>
        <CardContent>
          {suBenefits.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Chưa có bản ghi điểm nào trong kỳ SU26</p>
            </div>
          ) : (
            <div className="space-y-2">
              {suBenefits.map(b => {
                const roleMeta = ROLE_META[b.roleInEvent];
                return (
                  <div key={b.id} className={`flex items-center justify-between p-3 rounded-xl border ${b.status === 'committed' ? 'bg-green-50/50 border-green-100' : b.status === 'rolled_back' ? 'bg-red-50/50 border-red-100' : 'bg-amber-50/50 border-amber-100'}`}>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{b.eventName}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className={`text-xs px-1.5 py-0.5 rounded border ${roleMeta.color}`}>{roleMeta.label}</span>
                        <span className="text-xs text-muted-foreground">{b.basePoints} × {b.multiplier}x</span>
                        {b.evidenceUrl && <span className="text-xs text-muted-foreground">📎 {b.evidenceUrl}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <p className={`text-lg font-bold ${b.status === 'committed' ? 'text-green-700' : b.status === 'rolled_back' ? 'text-red-500 line-through' : 'text-amber-600'}`}>
                        {b.finalPoints}
                      </p>
                      <div className="flex items-center gap-1 justify-end mt-0.5">
                        {b.status === 'committed' ? <CheckCircle className="w-3 h-3 text-green-600" /> :
                         b.status === 'rolled_back' ? <AlertTriangle className="w-3 h-3 text-red-500" /> :
                         <Clock className="w-3 h-3 text-amber-500" />}
                        <span className="text-xs text-muted-foreground">
                          {b.status === 'committed' ? 'Committed' : b.status === 'rolled_back' ? 'Thu hồi' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* History other semesters */}
      <Card className="border-zinc-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Lock className="w-4 h-4 text-zinc-400" /> BR-D05 / BR-B02: Kỳ trước — Chỉ đọc
          </CardTitle>
        </CardHeader>
        <CardContent>
          {myBenefits.filter(b => b.semesterId !== 'su26').length === 0 ? (
            <p className="text-sm text-muted-foreground">Không có dữ liệu điểm từ kỳ trước.</p>
          ) : (
            <div className="space-y-2">
              {myBenefits.filter(b => b.semesterId !== 'su26').map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100 opacity-70">
                  <div>
                    <p className="text-sm font-medium">{b.eventName}</p>
                    <p className="text-xs text-muted-foreground">{b.semesterId} · {ROLE_META[b.roleInEvent].label}</p>
                  </div>
                  <p className="font-bold text-sm">{b.finalPoints} đ</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
