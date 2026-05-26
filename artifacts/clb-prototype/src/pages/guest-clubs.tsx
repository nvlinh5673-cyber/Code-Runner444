import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Search } from "lucide-react";
import { Link } from "wouter";

export default function GuestClubs() {
  const { clubs } = useAppStore();
  const activeClubs = clubs.filter(c => c.status === 'active');

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(activeClubs.map(c => c.category)))];

  const filteredClubs = activeClubs.filter(club => {
    const matchesSearch = club.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          club.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || club.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-4">Danh Sách Câu Lạc Bộ</h1>
        <p className="text-xl text-muted-foreground">Tìm kiếm và tham gia câu lạc bộ phù hợp với sở thích của bạn.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Tìm kiếm câu lạc bộ..." 
            className="pl-10 text-lg py-6"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <Button 
              key={cat} 
              variant={selectedCategory === cat ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === "All" ? "Tất cả" : cat}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClubs.map(club => (
          <Card key={club.id} className="overflow-hidden hover:border-primary/50 transition-colors">
            <div className="flex p-6 gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                <img src={club.logo} alt={club.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">{club.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{club.category}</Badge>
                  {club.recruiting && <Badge className="bg-green-600">Đang tuyển</Badge>}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="w-4 h-4 mr-1" /> {club.memberCount} thành viên
                </div>
              </div>
            </div>
            <CardContent>
              <p className="text-muted-foreground line-clamp-2">{club.description}</p>
            </CardContent>
            <CardFooter className="bg-muted/50 pt-4">
              <Link href={`/clubs/${club.id}`} className="w-full">
                <Button variant="secondary" className="w-full">Xem chi tiết</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      {filteredClubs.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          Không tìm thấy câu lạc bộ nào phù hợp.
        </div>
      )}
    </div>
  );
}
