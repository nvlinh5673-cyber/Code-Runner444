import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { KnowledgeDocument } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Search, FileText, CheckCircle, XCircle, Brain } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  report: 'Báo cáo', lessons_learned: 'Bài học kinh nghiệm',
  guide: 'Hướng dẫn', regulation: 'Quy chế', template: 'Mẫu biểu',
};

const AI_STATUS_META: Record<string, { label: string; cls: string }> = {
  pending:  { label: 'Chờ duyệt',         cls: 'bg-amber-100 text-amber-800' },
  indexed:  { label: 'Đã index vào AI',    cls: 'bg-green-100 text-green-800' },
  rejected: { label: 'Từ chối',            cls: 'bg-red-100 text-red-700' },
  internal: { label: 'Nội bộ (không index)',cls: 'bg-zinc-100 text-zinc-600' },
};

type ActionType = 'approve' | 'reject';

export default function IcpdpKnowledge() {
  const { toast } = useToast();
  const { knowledgeDocs, indexKnowledge, rejectKnowledge } = useAppStore();

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<'pending' | 'indexed' | 'rejected' | 'all'>('pending');
  const [selected, setSelected] = useState<KnowledgeDocument | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [preview, setPreview] = useState<KnowledgeDocument | null>(null);

  const TABS = [
    { key: 'pending' as const,  label: 'Chờ duyệt',      filter: (d: KnowledgeDocument) => d.aiStatus === 'pending' },
    { key: 'indexed' as const,  label: 'Đã index',        filter: (d: KnowledgeDocument) => d.aiStatus === 'indexed' },
    { key: 'rejected' as const, label: 'Từ chối',         filter: (d: KnowledgeDocument) => d.aiStatus === 'rejected' },
    { key: 'all' as const,      label: 'Tất cả',          filter: (_: KnowledgeDocument) => true },
  ];

  const displayed = knowledgeDocs
    .filter(TABS.find(t => t.key === tab)!.filter)
    .filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.clubName.toLowerCase().includes(search.toLowerCase()));

  const pendingCount  = knowledgeDocs.filter(d => d.aiStatus === 'pending').length;
  const indexedCount  = knowledgeDocs.filter(d => d.aiStatus === 'indexed').length;

  function openAction(doc: KnowledgeDocument, type: ActionType) {
    setSelected(doc);
    setActionType(type);
    setRejectReason("");
  }

  function handleConfirm() {
    if (!selected || !actionType) return;
    if (actionType === 'reject' && rejectReason.trim().length < 10) {
      toast({ title: "Lý do từ chối phải ít nhất 10 ký tự", variant: "destructive" }); return;
    }
    if (actionType === 'approve') {
      indexKnowledge(selected.id);
      toast({ title: `Đã duyệt & index "${selected.title}"`, description: "Tài liệu đã được thêm vào AI Knowledge Base." });
    } else {
      rejectKnowledge(selected.id, rejectReason.trim());
      toast({ title: `Đã từ chối "${selected.title}"`, description: "CLB sẽ nhận được phản hồi lý do từ chối." });
    }
    setSelected(null); setActionType(null); setRejectReason("");
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kiểm Duyệt Tri Thức AI</h1>
          <p className="text-muted-foreground mt-1">Duyệt tài liệu từ các CLB để index vào AI Knowledge Base</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Chờ duyệt</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{indexedCount}</p>
            <p className="text-xs text-muted-foreground">Đã index</p>
          </div>
        </div>
      </div>

      {/* BR-08 info */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 flex gap-3">
        <Brain className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
        <div>
          <p className="font-semibold">BR-08 — AI Knowledge Isolation</p>
          <p className="text-blue-700 text-xs mt-0.5">Chỉ tài liệu được IC-PDP phê duyệt mới được index vào AI Base. Tài liệu nội bộ (Internal) sẽ không được AI truy cập. Mọi quyết định phải đi kèm lý do rõ ràng.</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Tìm tài liệu, CLB..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t.label}
            {t.key === 'pending' && pendingCount > 0 && (
              <span className="ml-2 bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">Không có tài liệu nào.</div>
      )}

      <div className="space-y-3">
        {displayed.map(doc => {
          const statusMeta = AI_STATUS_META[doc.aiStatus ?? 'pending'];
          return (
            <Card key={doc.id}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusMeta.cls}`}>{statusMeta.label}</span>
                      <Badge variant="outline" className="text-xs">{TYPE_LABELS[doc.type] ?? doc.type}</Badge>
                      {doc.isPublic && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">Public</Badge>}
                    </div>
                    <h3 className="font-bold text-base leading-snug">{doc.title}</h3>
                    <p className="text-sm text-muted-foreground">{doc.clubName} • {doc.author} • {new Date(doc.createdAt).toLocaleDateString('vi-VN')}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {doc.tags.map(tag => (
                        <span key={tag} className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">{tag}</span>
                      ))}
                    </div>
                    {doc.aiRejectionReason && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                        <strong>Lý do từ chối:</strong> {doc.aiRejectionReason}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-row sm:flex-col gap-2 shrink-0">
                    <Button size="sm" variant="outline" className="text-xs h-8"
                      onClick={() => setPreview(doc)}>Xem nội dung</Button>
                    {doc.aiStatus === 'pending' && (
                      <>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs h-8"
                          onClick={() => openAction(doc, 'approve')}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Duyệt index
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 text-xs h-8"
                          onClick={() => openAction(doc, 'reject')}>
                          <XCircle className="w-3 h-3 mr-1" /> Từ chối
                        </Button>
                      </>
                    )}
                    {doc.aiStatus === 'rejected' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs h-8"
                        onClick={() => openAction(doc, 'approve')}>
                        <CheckCircle className="w-3 h-3 mr-1" /> Duyệt lại
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action Dialog */}
      <Dialog open={!!selected} onOpenChange={v => { if (!v) { setSelected(null); setActionType(null); }}}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className={actionType === 'approve' ? 'text-green-700' : 'text-red-600'}>
              {actionType === 'approve' ? 'Duyệt & Index vào AI Base' : 'Từ chối tài liệu'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground"><strong>{selected?.title}</strong></p>
          {actionType === 'approve' && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 mt-2">
              <p className="font-semibold flex items-center gap-1.5"><Brain className="w-4 h-4" /> Xác nhận index?</p>
              <p className="text-xs mt-1">Tài liệu này sẽ được thêm vào AI Knowledge Base và AI có thể sử dụng để trả lời câu hỏi của thành viên.</p>
            </div>
          )}
          {actionType === 'reject' && (
            <div className="space-y-1.5 mt-2">
              <label className="text-sm font-medium">Lý do từ chối <span className="text-red-500">*</span></label>
              <Textarea rows={4} placeholder="Nhập lý do từ chối để thông báo cho CLB (tối thiểu 10 ký tự)..."
                value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
              <p className="text-xs text-muted-foreground">{rejectReason.length}/10 ký tự tối thiểu</p>
            </div>
          )}
          <div className="flex gap-2 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => { setSelected(null); setActionType(null); }}>Hủy</Button>
            <Button
              className={`flex-1 ${actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : ''}`}
              variant={actionType === 'reject' ? 'destructive' : 'default'}
              onClick={handleConfirm}>
              {actionType === 'approve' ? 'Xác nhận duyệt & Index' : 'Xác nhận từ chối'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!preview} onOpenChange={v => { if (!v) setPreview(null); }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
          </DialogHeader>
          <div className="text-xs text-muted-foreground mb-3">{preview?.clubName} • {preview?.author} • {preview?.createdAt}</div>
          <pre className="text-sm whitespace-pre-wrap font-sans bg-muted/30 p-4 rounded-lg border max-h-96 overflow-y-auto">
            {preview?.content}
          </pre>
          <Button variant="outline" className="mt-2" onClick={() => setPreview(null)}>Đóng</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
