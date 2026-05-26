import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EVENTS } from "@/data/mockData";
import { useAppStore } from "@/hooks/use-app-store";

const SEASONS = ["Spring", "Summer", "Fall"];

const CATEGORIES = ["Tất cả", "Thể thao", "Âm nhạc", "Công nghệ", "Nghệ thuật", "Học tập", "Tình nguyện"];

const CATEGORY_MAP: Record<string, string[]> = {
  "Tất cả":    [],
  "Thể thao":  ["Sports"],
  "Âm nhạc":   ["Music"],
  "Công nghệ": ["IT"],
  "Nghệ thuật":["Art"],
  "Học tập":   ["Academic"],
  "Tình nguyện":["Volunteer"],
};

export default function GuestHome() {
  const { clubs } = useAppStore();
  const activeClubs = clubs.filter(c => c.status === 'active');

  const [selectedSeason, setSelectedSeason] = useState("Summer");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredClubs = activeClubs.filter((club) => {
    const matchSearch = !searchQuery || club.name.toLowerCase().includes(searchQuery.toLowerCase()) || club.description.toLowerCase().includes(searchQuery.toLowerCase());
    const allowed = CATEGORY_MAP[selectedCategory];
    const matchCat = selectedCategory === "Tất cả" || allowed.some(c => club.category.toLowerCase().includes(c.toLowerCase()));
    return matchSearch && matchCat;
  });

  const upcomingEvents = EVENTS.filter(e => e.status === "upcoming").slice(0, 3);
  const activeClubCount = activeClubs.length;
  const upcomingEventCount = EVENTS.filter(e => e.status === "upcoming").length;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 to-white py-16 px-6">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Khám phá CLB tại FPT</h1>
          <p className="text-lg text-muted-foreground">Tham gia những CLB yêu thích, kết nối bạn bè cùng đam mê và phát triển kỹ năng</p>

          {/* Season Tabs */}
          <div className="flex justify-center gap-2 flex-wrap">
            {SEASONS.map(s => (
              <button key={s} data-testid={`tab-season-${s.toLowerCase()}`} onClick={() => setSelectedSeason(s)}
                className={`px-6 py-2 rounded-full font-medium text-sm transition-colors ${selectedSeason === s ? "bg-primary text-white shadow" : "bg-white border text-zinc-600 hover:border-primary hover:text-primary"}`}>
                {s}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative max-w-lg mx-auto">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <Input data-testid="input-search-clubs" placeholder="Tìm kiếm CLB..." className="pl-9 h-11 bg-white shadow-sm"
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>
      </section>

      {/* Stats Row — real numbers from CLUBS/EVENTS */}
      <section className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center gap-1 p-4 rounded-xl border">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-primary"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span className="text-2xl font-bold">{activeClubCount}</span>
            <span className="text-xs text-muted-foreground text-center">CLB hoạt động</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-4 rounded-xl border">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-rose-500"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span className="text-2xl font-bold">{upcomingEventCount}</span>
            <span className="text-xs text-muted-foreground text-center">Sự kiện sắp tới</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-4 rounded-xl border">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-green-500"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            <span className="text-2xl font-bold">1.2k</span>
            <span className="text-xs text-muted-foreground text-center">Thành viên mới</span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="flex-1 max-w-6xl mx-auto w-full px-6 py-8 flex gap-8">
        {/* Category Sidebar */}
        <aside className="hidden md:block w-44 shrink-0">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Lĩnh vực</p>
          <nav className="flex flex-col gap-0.5">
            {CATEGORIES.map(cat => (
              <button key={cat} data-testid={`filter-category-${cat}`} onClick={() => setSelectedCategory(cat)}
                className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${selectedCategory === cat ? "bg-primary text-white" : "text-zinc-600 hover:bg-zinc-100"}`}>
                {cat}
              </button>
            ))}
          </nav>
        </aside>

        {/* Club Grid */}
        <div className="flex-1 min-w-0">
          {/* Mobile category filter */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-2 mb-4">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedCategory === cat ? "bg-primary text-white border-primary" : "border-zinc-200 text-zinc-600"}`}>
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold">Các CLB hoạt động kì {selectedSeason} 2026</h2>
            <span className="text-xs border rounded-full px-2 py-1 text-muted-foreground">{filteredClubs.length} CLB</span>
          </div>

          {filteredClubs.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="mx-auto mb-3 opacity-30"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              <p>Không tìm thấy câu lạc bộ phù hợp</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredClubs.map(club => (
                <Card key={club.id} data-testid={`card-club-${club.id}`} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="h-36 bg-muted relative">
                    <img src={club.logo} alt={club.name} className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <h3 className="absolute bottom-3 left-3 text-base font-bold text-white leading-tight">{club.name}</h3>
                  </div>
                  <CardContent className="pt-4 pb-2">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">{club.category}</Badge>
                      {club.recruiting && <Badge className="bg-green-600 text-white text-xs">Đang tuyển</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{club.description}</p>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-3">
                    <div className="flex items-center text-xs text-muted-foreground gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                      {club.memberCount} thành viên
                    </div>
                    <Link href={`/clubs/${club.id}`}>
                      <Button variant="outline" size="sm" data-testid={`button-club-detail-${club.id}`}>Chi tiết</Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {/* Upcoming Events */}
          <div className="mt-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold">Sự kiện sắp tới</h2>
              <Link href="/events"><Button variant="ghost" size="sm">Xem tất cả</Button></Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {upcomingEvents.map(event => {
                const club = activeClubs.find(c => c.id === event.clubId);
                return (
                  <Card key={event.id} data-testid={`card-event-${event.id}`} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-36 bg-muted">
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                    </div>
                    <CardContent className="pt-4">
                      <p className="font-semibold line-clamp-1 mb-1">{event.title}</p>
                      <p className="text-xs text-muted-foreground mb-3">{club?.name}</p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-primary"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                          {new Date(event.date).toLocaleDateString("vi-VN")}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="text-primary"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                          {event.registered} / {event.capacity} người
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Link href={`/events/${event.id}`} className="w-full">
                        <Button className="w-full" size="sm" data-testid={`button-event-detail-${event.id}`}>Xem chi tiết</Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
