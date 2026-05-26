import { useAppStore } from "@/hooks/use-app-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const TYPE_META = {
  event:       { label: "Sự kiện",    bg: "bg-blue-600 text-white" },
  deadline:    { label: "Hạn chót",   bg: "bg-red-600 text-white" },
  recruitment: { label: "Tuyển dụng", bg: "bg-orange-500 text-white" },
  training:    { label: "Đào tạo",    bg: "bg-green-600 text-white" },
};

function getTypeIcon(type: string) {
  switch (type) {
    case 'event':       return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-blue-500"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case 'deadline':    return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-red-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
    case 'recruitment': return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-orange-500"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>;
    default:            return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-green-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>;
  }
}

export default function MemberNotifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Thông Báo</h1>
          {unread > 0 && <p className="text-sm text-muted-foreground mt-1">{unread} chưa đọc</p>}
        </div>
        <Button variant="outline" onClick={markAllNotificationsRead} className="gap-2 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          Đánh dấu tất cả đã đọc
        </Button>
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">Không có thông báo nào.</div>
      )}

      <div className="space-y-3">
        {notifications.map(notif => {
          const typeMeta = TYPE_META[notif.type as keyof typeof TYPE_META] ?? { label: notif.type, bg: "bg-zinc-500 text-white" };
          return (
            <Card key={notif.id}
              className={`p-4 transition-colors cursor-pointer ${!notif.read ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-transparent shadow-none hover:bg-muted/50'}`}
              onClick={() => markNotificationRead(notif.id)}>
              <div className="flex gap-4 items-start">
                <div className="p-2 bg-white rounded-full shadow-sm shrink-0">
                  {getTypeIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`${!notif.read ? 'font-bold text-primary' : 'font-medium'} leading-snug`}>
                      {notif.title}
                    </h3>
                    <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                      {new Date(notif.date).toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{notif.content}</p>
                  <div className="mt-2">
                    <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${typeMeta.bg}`}>
                      {typeMeta.label}
                    </span>
                  </div>
                </div>
                {!notif.read && <div className="w-2.5 h-2.5 bg-primary rounded-full shrink-0 mt-1.5" />}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
