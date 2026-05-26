import { useState } from "react";
import { KNOWLEDGE_DOCS, KnowledgeDocument } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, FileText, Lock, Globe, Eye, Edit, Search,
  BookOpen, ArrowLeft, Tag, Calendar,
} from "lucide-react";

const TYPE_META: Record<KnowledgeDocument['type'], { label: string; color: string }> = {
  report:          { label: 'Báo cáo',          color: 'bg-blue-500 text-white' },
  lessons_learned: { label: 'Lessons Learned',  color: 'bg-amber-100 text-amber-700' },
  guide:           { label: 'Hướng dẫn',         color: 'bg-green-100 text-green-700' },
  regulation:      { label: 'Quy chế',           color: 'bg-red-100 text-red-700' },
  template:        { label: 'Mẫu tài liệu',      color: 'bg-purple-100 text-purple-700' },
};

type View = 'list' | 'editor' | 'view';

function renderMarkdown(md: string): string {
  return md
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-6 mb-3">$1</h1>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-5 mb-2">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary/40 pl-4 italic text-muted-foreground my-3">$1</blockquote>')
    .replace(/^- \[ \] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><input type="checkbox" disabled class="w-4 h-4"/><span>$1</span></div>')
    .replace(/^- \[x\] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><input type="checkbox" checked disabled class="w-4 h-4"/><span class="line-through text-muted-foreground">$1</span></div>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc my-0.5">$1</li>')
    .replace(/`([^`]+)`/g, '<code class="bg-zinc-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

export default function ManagerKnowledge() {
  const { toast } = useToast();
  const [docs, setDocs] = useState<KnowledgeDocument[]>(
    KNOWLEDGE_DOCS.filter(d => d.clubId === '1')
  );
  const [view, setView] = useState<View>('list');
  const [selected, setSelected] = useState<KnowledgeDocument | null>(null);
  const [search, setSearch] = useState('');
  const [filterPublic, setFilterPublic] = useState<'all' | 'internal' | 'public'>('all');

  // Editor state
  const [edTitle, setEdTitle] = useState('');
  const [edContent, setEdContent] = useState('');
  const [edType, setEdType] = useState<KnowledgeDocument['type']>('lessons_learned');
  const [edIsPublic, setEdIsPublic] = useState(false);
  const [edTags, setEdTags] = useState('');
  const [edEventId, setEdEventId] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  const filtered = docs.filter(d => {
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.tags.some(t => t.includes(search.toLowerCase()));
    const matchPublic = filterPublic === 'all' || (filterPublic === 'public' ? d.isPublic : !d.isPublic);
    return matchSearch && matchPublic;
  });

  function openEditor(doc?: KnowledgeDocument) {
    if (doc) {
      setEdTitle(doc.title); setEdContent(doc.content); setEdType(doc.type);
      setEdIsPublic(doc.isPublic); setEdTags(doc.tags.join(', '));
      setEdEventId(doc.eventId ?? ''); setSelected(doc);
    } else {
      setEdTitle(''); setEdContent(DEFAULT_CONTENT); setEdType('lessons_learned');
      setEdIsPublic(false); setEdTags(''); setEdEventId(''); setSelected(null);
    }
    setPreviewMode(false);
    setView('editor');
  }

  function openView(doc: KnowledgeDocument) { setSelected(doc); setView('view'); }

  function saveDoc() {
    if (!edTitle.trim()) { toast({ title: "Vui lòng nhập tiêu đề", variant: "destructive" }); return; }
    if (edType === 'lessons_learned' && !edEventId.trim()) {
      toast({ title: "Lessons Learnt phải gắn EventID", description: "Vui lòng nhập mã sự kiện liên quan (BR-07)", variant: "destructive" });
      return;
    }
    const eventId = edType === 'lessons_learned' ? edEventId.trim() : undefined;
    if (selected) {
      setDocs(prev => prev.map(d => d.id === selected.id ? {
        ...d, title: edTitle, content: edContent, type: edType,
        isPublic: edIsPublic, tags: edTags.split(',').map(t => t.trim()).filter(Boolean),
        eventId,
      } : d));
      toast({ title: "Đã lưu tài liệu", description: edIsPublic ? "Tài liệu Public — AI chatbot có thể truy cập (BR-08)" : "Tài liệu Internal — chỉ CLB này đọc được (BR-08)" });
    } else {
      const nd: KnowledgeDocument = {
        id: `kd${Date.now()}`, title: edTitle, author: 'Trần Thị Mai', clubId: '1', clubName: 'FPTU IT Club',
        semesterId: 'su26', isPublic: edIsPublic, type: edType,
        content: edContent, createdAt: new Date().toISOString().slice(0, 10),
        tags: edTags.split(',').map(t => t.trim()).filter(Boolean),
        eventId,
      };
      setDocs(prev => [nd, ...prev]);
      toast({ title: "Đã lưu tài liệu mới", description: edIsPublic ? "Public — AI chatbot có thể truy cập (BR-08)" : "Internal — chỉ CLB IT Club đọc được (BR-08)" });
    }
    setView('list');
  }

  if (view === 'view' && selected) return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setView('list')}><ArrowLeft className="w-5 h-5" /></Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{selected.title}</h1>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_META[selected.type].color}`}>{TYPE_META[selected.type].label}</span>
            {selected.isPublic
              ? <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700"><Globe className="w-3 h-3" />Public</span>
              : <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600"><Lock className="w-3 h-3" />Internal</span>
            }
          </div>
          <p className="text-xs text-muted-foreground mt-1">{selected.author} · {selected.createdAt} · {selected.clubName}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => openEditor(selected)} className="gap-1.5"><Edit className="w-3.5 h-3.5" />Chỉnh sửa</Button>
      </div>
      <Card>
        <CardContent className="pt-6 prose prose-sm max-w-none">
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(selected.content) }} />
        </CardContent>
      </Card>
    </div>
  );

  if (view === 'editor') return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setView('list')}><ArrowLeft className="w-5 h-5" /></Button>
        <div>
          <h1 className="text-2xl font-bold">{selected ? 'Chỉnh sửa tài liệu' : 'Tạo tài liệu mới'}</h1>
          <p className="text-sm text-muted-foreground">KnowledgeArchive — Luồng 3 (FR-07, BR-08)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-4">
          <div className="space-y-2">
            <Label>Tiêu đề tài liệu</Label>
            <Input data-testid="input-doc-title" value={edTitle} onChange={e => setEdTitle(e.target.value)} placeholder="VD: Lessons Learned — Code War 2026" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Nội dung (Markdown)</Label>
              <div className="flex gap-1 p-0.5 bg-zinc-100 rounded-lg">
                <button onClick={() => setPreviewMode(false)} className={`px-3 py-1 text-xs rounded-md transition-colors ${!previewMode ? 'bg-white shadow font-medium' : 'text-zinc-500'}`}>Soạn thảo</button>
                <button onClick={() => setPreviewMode(true)} className={`px-3 py-1 text-xs rounded-md transition-colors ${previewMode ? 'bg-white shadow font-medium' : 'text-zinc-500'}`}><Eye className="w-3 h-3 inline mr-1" />Xem trước</button>
              </div>
            </div>
            {!previewMode ? (
              <Textarea
                data-testid="textarea-doc-content"
                rows={18}
                className="font-mono text-sm"
                value={edContent}
                onChange={e => setEdContent(e.target.value)}
                placeholder="Viết nội dung bằng Markdown..."
              />
            ) : (
              <div className="min-h-72 border rounded-md p-4 bg-white prose prose-sm max-w-none text-sm">
                <div dangerouslySetInnerHTML={{ __html: renderMarkdown(edContent) }} />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Phân loại (BR-08)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs">Loại tài liệu</Label>
                <Select value={edType} onValueChange={v => setEdType(v as KnowledgeDocument['type'])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_META).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-3 rounded-xl border space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm flex items-center gap-1.5">
                      {edIsPublic ? <Globe className="w-4 h-4 text-green-600" /> : <Lock className="w-4 h-4 text-zinc-500" />}
                      {edIsPublic ? 'Public' : 'Internal'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {edIsPublic ? 'AI chatbot và IC-PDP có thể truy cập' : 'Chỉ CLB này đọc được'}
                    </p>
                  </div>
                  <Switch data-testid="switch-ispublic" checked={edIsPublic} onCheckedChange={setEdIsPublic} />
                </div>
                <div className={`text-xs p-2 rounded-lg ${edIsPublic ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-zinc-50 text-zinc-500 border'}`}>
                  {edIsPublic
                    ? 'IsPublic = True — Tài liệu này sẽ nằm trong phạm vi RAG của AI chatbot.'
                    : 'IsPublic = False — Cô lập theo ClubID. Không truy cập từ CLB khác hoặc AI.'}
                </div>
              </div>

              {edType === 'lessons_learned' && (
                <div className="space-y-2">
                  <Label className="text-xs flex items-center gap-1">
                    <Calendar className="w-3 h-3" />EventID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={edEventId}
                    onChange={e => setEdEventId(e.target.value)}
                    placeholder="VD: prop-001"
                    className={`text-xs ${!edEventId.trim() ? 'border-red-300' : ''}`}
                  />
                  <p className="text-xs text-muted-foreground">Lessons Learnt phải gắn với một sự kiện (BR-07)</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1"><Tag className="w-3 h-3" />Tags (phân cách bởi dấu phẩy)</Label>
                <Input value={edTags} onChange={e => setEdTags(e.target.value)} placeholder="sự kiện, lessons, checklist" className="text-xs" />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button data-testid="button-save-doc" onClick={saveDoc}>Lưu tài liệu</Button>
            <Button variant="outline" onClick={() => setView('list')}>Hủy</Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kho Tri Thức</h1>
          <p className="text-muted-foreground mt-1">KnowledgeArchive — Luồng 3 (FR-07, BR-08)</p>
        </div>
        <Button data-testid="button-new-doc" onClick={() => openEditor()} className="gap-2">
          <Plus className="w-4 h-4" /> Tài liệu mới
        </Button>
      </div>

      {/* BR-08 info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 border border-zinc-200 bg-zinc-50 rounded-xl text-xs flex items-start gap-2">
          <Lock className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
          <span><strong>Internal (mặc định):</strong> Chỉ BĐH CLB này đọc được. Hệ thống filter theo ClubID.</span>
        </div>
        <div className="p-3 border border-green-200 bg-green-50 rounded-xl text-xs flex items-start gap-2">
          <Globe className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
          <span><strong>Public (IsPublic = True):</strong> IC-PDP và AI chatbot có thể truy cập cho RAG.</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Tìm tiêu đề, tags..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl">
          {([['all', 'Tất cả'], ['internal', 'Internal'], ['public', 'Public']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setFilterPublic(k)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterPublic === k ? 'bg-white shadow' : 'text-zinc-500'}`}>{l}</button>
          ))}
        </div>
      </div>

      {/* Docs list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground"><BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" /><p>Không tìm thấy tài liệu.</p></div>
        ) : filtered.map(doc => (
          <Card key={doc.id} data-testid={`card-doc-${doc.id}`} className="hover:border-primary/30 transition-colors">
            <CardContent className="py-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="font-semibold text-sm truncate">{doc.title}</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_META[doc.type].color}`}>{TYPE_META[doc.type].label}</span>
                  {doc.isPublic
                    ? <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700"><Globe className="w-3 h-3" />Public</span>
                    : <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-500"><Lock className="w-3 h-3" />Internal</span>
                  }
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{doc.createdAt}</span>
                  <span>{doc.author}</span>
                  <div className="flex gap-1">{doc.tags.slice(0, 3).map(t => <span key={t} className="bg-zinc-100 px-1.5 py-0.5 rounded">#{t}</span>)}</div>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => openView(doc)} className="gap-1"><Eye className="w-3.5 h-3.5" />Xem</Button>
                <Button size="sm" variant="ghost" onClick={() => openEditor(doc)} className="gap-1"><Edit className="w-3.5 h-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

const DEFAULT_CONTENT = `# Tiêu đề tài liệu

## Tổng quan
Mô tả ngắn về tài liệu này...

## Nội dung chính

### Phần 1
- Điểm 1
- Điểm 2

### Phần 2
> Ghi chú quan trọng cần lưu ý

## Checklist
- [ ] Bước 1
- [ ] Bước 2
- [ ] Bước 3

## Kết luận
Tóm tắt và khuyến nghị cho thế hệ BĐH kế tiếp.`;
