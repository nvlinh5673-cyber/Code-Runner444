import { useState } from "react";
import { ALUMNI } from "@/data/mockData";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Briefcase, GraduationCap } from "lucide-react";
import { Link } from "wouter";

export default function AlumniDirectory() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredAlumni = ALUMNI.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.expertise.some(e => e.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-4">Mạng Lưới Cựu Sinh Viên</h1>
        <p className="text-xl text-muted-foreground">Kết nối các thế hệ sinh viên FPTU đã ra trường.</p>
      </div>

      <div className="max-w-xl mx-auto mb-12">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Tìm kiếm theo tên, công ty, chuyên môn..." 
            className="pl-12 py-6 text-lg rounded-full shadow-sm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAlumni.map(alumni => (
          <Card key={alumni.id} className="overflow-hidden hover:shadow-lg transition-shadow border-primary/10">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-primary/10" />
            <CardContent className="pt-0 text-center pb-6">
              <div className="w-24 h-24 mx-auto -mt-12 rounded-full border-4 border-white bg-white overflow-hidden shadow-sm mb-4">
                <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                  {alumni.name.charAt(0)}
                </div>
              </div>
              <h3 className="font-bold text-xl mb-1">{alumni.name}</h3>
              <p className="text-muted-foreground flex items-center justify-center gap-1 text-sm mb-4">
                <GraduationCap className="w-4 h-4" /> Khóa {alumni.graduationYear}
              </p>
              
              <div className="p-3 bg-muted rounded-lg mb-4 text-left">
                <p className="font-medium flex items-center gap-2 mb-1">
                  <Briefcase className="w-4 h-4 text-primary" /> {alumni.position}
                </p>
                <p className="text-sm text-muted-foreground pl-6">{alumni.company}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {alumni.expertise.map(exp => (
                  <Badge key={exp} className="bg-blue-500 text-white border-blue-500 font-normal hover:bg-blue-600">{exp}</Badge>
                ))}
              </div>

              {alumni.mentorshipAvailable ? (
                <Link href="/alumni/mentorship" className="w-full block">
                  <Button className="w-full">Yêu cầu Mentorship</Button>
                </Link>
              ) : (
                <Button variant="outline" className="w-full" disabled>Không nhận Mentor</Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {filteredAlumni.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">Không tìm thấy cựu sinh viên nào phù hợp.</div>
      )}
    </div>
  );
}
