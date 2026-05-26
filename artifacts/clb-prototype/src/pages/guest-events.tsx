import { useState } from "react";
import { EVENTS, CLUBS } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users } from "lucide-react";
import { Link } from "wouter";

export default function GuestEvents() {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');

  const filteredEvents = EVENTS.filter(event => {
    if (filter === 'all') return true;
    return event.status === filter;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-4">Sự Kiện Nổi Bật</h1>
        <p className="text-xl text-muted-foreground">Tham gia các hoạt động thú vị từ các câu lạc bộ tại FPTU.</p>
      </div>

      <div className="flex gap-2 mb-8">
        <Button variant={filter === 'all' ? "default" : "outline"} onClick={() => setFilter('all')}>Tất cả</Button>
        <Button variant={filter === 'upcoming' ? "default" : "outline"} onClick={() => setFilter('upcoming')}>Sắp diễn ra</Button>
        <Button variant={filter === 'past' ? "default" : "outline"} onClick={() => setFilter('past')}>Đã diễn ra</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map(event => {
          const club = CLUBS.find(c => c.id === event.clubId);
          return (
            <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-all border-transparent hover:border-primary/20">
              <div className="h-48 bg-muted relative">
                <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4">
                  <Badge variant={event.status === 'upcoming' ? 'default' : 'secondary'} className={event.status === 'upcoming' ? 'bg-primary' : ''}>
                    {event.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã kết thúc'}
                  </Badge>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-1">{event.title}</CardTitle>
                <CardDescription>{club?.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 mr-3 text-primary" />
                  {new Date(event.date).toLocaleString('vi-VN')}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-3 text-primary" />
                  {event.location}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="w-4 h-4 mr-3 text-primary" />
                  {event.registered} / {event.capacity} người tham gia
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-secondary h-2 rounded-full mt-4 overflow-hidden">
                  <div 
                    className="bg-primary h-full transition-all" 
                    style={{ width: `${Math.min(100, (event.registered / event.capacity) * 100)}%` }}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/events/${event.id}`} className="w-full">
                  <Button className="w-full" variant={event.status === 'past' ? 'outline' : 'default'}>
                    {event.status === 'past' ? 'Xem lại' : 'Đăng ký ngay'}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
