import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { KnowledgeDocument } from "@/data/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Brain, Send, FileText, Lock, Globe, AlertCircle, Loader2, ShieldCheck, Clock, BarChart2 } from "lucide-react";

// ─── Demo: alumni's former club IDs (in production, derived from membership history) ───
const DEMO_FORMER_CLUB_IDS = ['1', '2']; // FPTU IT Club + Melody Club

const DEMO_FORMER_CLUB_LABELS: Record<string, string> = {
  '1': 'FPTU IT Club',
  '2': 'Melody Club',
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: { id: string; title: string; clubName: string; isPublic: boolean }[];
  confidence?: number;
  answered?: boolean;
  timestamp: Date;
}

const TYPE_LABELS: Record<string, string> = {
  report: 'Báo cáo', lessons_learned: 'Bài học kinh nghiệm',
  guide: 'Hướng dẫn', regulation: 'Quy chế', template: 'Mẫu biểu',
};

// ─── Simple keyword-based search across doc content ───
function scoreDoc(query: string, doc: KnowledgeDocument): number {
  const tokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
  const searchable = `${doc.title} ${doc.content} ${doc.tags.join(' ')}`.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (searchable.includes(token)) score += token.length > 4 ? 3 : 1;
  }
  // Title match is worth more
  for (const token of tokens) {
    if (doc.title.toLowerCase().includes(token)) score += 4;
  }
  return score;
}

function extractAnswer(query: string, doc: KnowledgeDocument): string {
  const paragraphs = doc.content.split('\n').filter(p => p.trim().length > 20);
  const tokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
  let best = { para: '', score: -1 };
  for (const para of paragraphs) {
    const paraLow = para.toLowerCase();
    const score = tokens.reduce((s, t) => s + (paraLow.includes(t) ? 1 : 0), 0);
    if (score > best.score) best = { para, score };
  }
  // Clean markdown headers
  const cleaned = (best.para || paragraphs[0] || '').replace(/^#+\s*/, '').trim();
  return cleaned || doc.content.slice(0, 300) + '...';
}

function simulateAI(query: string, accessibleDocs: KnowledgeDocument[]): {
  answered: boolean; content: string; confidence: number;
  sources: { id: string; title: string; clubName: string; isPublic: boolean }[];
} {
  if (!query.trim()) return { answered: false, content: '', confidence: 0, sources: [] };

  const scored = accessibleDocs
    .map(doc => ({ doc, score: scoreDoc(query, doc) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      answered: false,
      confidence: 15,
      sources: [],
      content: 'Xin lỗi, tôi không tìm thấy thông tin về chủ đề này trong kho tài liệu của bạn. Chỉ các tài liệu công khai hoặc tài liệu từ CLB bạn từng là thành viên mới được phép truy cập.',
    };
  }

  const top = scored[0];
  const confidence = Math.min(95, 40 + top.score * 8);
  const answer = extractAnswer(query, top.doc);

  const relatedSources = scored.slice(0, 3).map(x => ({
    id: x.doc.id,
    title: x.doc.title,
    clubName: x.doc.clubName,
    isPublic: x.doc.isPublic,
  }));

  return {
    answered: true,
    confidence,
    sources: relatedSources,
    content: answer,
  };
}

export default function AlumniAiChat() {
  const { knowledgeDocs, addAiAuditLog, aiAuditLogs } = useAppStore();
  const { currentUser } = useRole();
  const { toast } = useToast();

  const formerClubIds = DEMO_FORMER_CLUB_IDS;

  // Filter accessible docs:
  // - isPublic=true (any indexed public doc) OR
  // - clubId in former clubs AND aiStatus='indexed'
  const accessibleDocs = knowledgeDocs.filter(doc => {
    if (doc.aiStatus !== 'indexed') return false;
    if (doc.isPublic) return true;
    if (formerClubIds.includes(doc.clubId)) return true;
    return false;
  });

  const publicDocs    = accessibleDocs.filter(d => d.isPublic);
  const formerClubDocs = accessibleDocs.filter(d => !d.isPublic && formerClubIds.includes(d.clubId));

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'sys-1',
      role: 'system',
      content: `Xin chào **${currentUser?.name ?? 'Cựu thành viên'}**! Tôi là trợ lý AI của hệ thống CLB FPTU.\n\nTôi có thể trả lời câu hỏi dựa trên:\n- Tài liệu **công khai** của IC-PDP\n- Tài liệu từ **${formerClubIds.map(id => DEMO_FORMER_CLUB_LABELS[id]).join(', ')}** — CLB bạn từng là thành viên\n\n*Mọi tương tác sẽ được ghi lại theo BR-E06.*`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage() {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`, role: 'user', content: q, timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Simulate async AI response
    setTimeout(() => {
      const result = simulateAI(q, accessibleDocs);
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.content,
        sources: result.sources,
        confidence: result.confidence,
        answered: result.answered,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
      setLoading(false);

      // ─── Log to store (BR-E06) ───
      addAiAuditLog({
        question: q,
        answered: result.answered,
        confidence: result.confidence,
        sourceDocs: result.sources.map(s => s.id),
        timestamp: new Date().toISOString(),
      });
    }, 800 + Math.random() * 400);
  }

  const recentLogs = aiAuditLogs.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col gap-4 h-[calc(100vh-80px)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            AI Trợ Lý — Cựu Thành Viên
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Truy vấn tài liệu công khai + tài liệu CLB từng tham gia
          </p>
        </div>
        <div className="flex gap-2 text-center">
          <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2">
            <p className="text-xl font-bold text-green-700">{accessibleDocs.length}</p>
            <p className="text-xs text-muted-foreground">Tài liệu<br/>truy cập được</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl px-3 py-2">
            <p className="text-xl font-bold text-purple-700">{aiAuditLogs.length}</p>
            <p className="text-xs text-muted-foreground">Lượt truy<br/>vấn đã log</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* ─── Left sidebar: accessible sources ─── */}
        <div className="w-72 shrink-0 flex flex-col gap-3 overflow-y-auto">
          {/* Access policy */}
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-800 space-y-1.5">
            <p className="font-semibold flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Chính sách truy cập</p>
            <p>✓ Tài liệu <strong>isPublic = true</strong> (mọi alumni)</p>
            <p>✓ Tài liệu của CLB <strong>bạn từng là thành viên</strong></p>
            <p>✗ Tài liệu nội bộ CLB khác</p>
          </div>

          {/* Former clubs */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">CLB từng tham gia</p>
            {formerClubIds.map(id => (
              <div key={id} className="flex items-center gap-2 px-2 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <span className="text-sm font-medium text-blue-800">{DEMO_FORMER_CLUB_LABELS[id]}</span>
              </div>
            ))}
          </div>

          {/* Public docs */}
          {publicDocs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 flex items-center gap-1">
                <Globe className="w-3 h-3" /> Tài liệu công khai ({publicDocs.length})
              </p>
              {publicDocs.map(doc => (
                <SourceItem key={doc.id} doc={doc} isPublic />
              ))}
            </div>
          )}

          {/* Former club docs */}
          {formerClubDocs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Tài liệu CLB cũ ({formerClubDocs.length})
              </p>
              {formerClubDocs.map(doc => (
                <SourceItem key={doc.id} doc={doc} isPublic={false} />
              ))}
            </div>
          )}

          {accessibleDocs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>Chưa có tài liệu nào được index.</p>
            </div>
          )}

          {/* Recent audit logs */}
          {recentLogs.length > 0 && (
            <div className="space-y-1.5 mt-2">
              <button
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 flex items-center gap-1 hover:text-foreground w-full"
                onClick={() => setShowSources(s => !s)}>
                <Clock className="w-3 h-3" /> Lịch sử truy vấn
              </button>
              {showSources && recentLogs.map(log => (
                <div key={log.id} className={`px-2 py-1.5 rounded-lg border text-xs space-y-0.5 ${log.answered ? 'bg-green-50 border-green-200' : 'bg-zinc-50 border-zinc-200'}`}>
                  <p className="font-medium line-clamp-2">{log.question}</p>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <BarChart2 className="w-3 h-3" />
                    <span>{log.confidence}% tin cậy</span>
                    <span>·</span>
                    <span>{log.answered ? 'Có trả lời' : 'Không có'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ─── Chat area ─── */}
        <div className="flex-1 flex flex-col min-h-0 border rounded-xl bg-zinc-50/50 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <ChatBubble key={msg.id} msg={msg} />
            ))}

            {loading && (
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                  <Brain className="w-4 h-4 text-purple-600" />
                </div>
                <div className="bg-white border rounded-xl px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang tìm kiếm trong tài liệu...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggested questions */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {[
                'Quy định ngân sách sự kiện tối đa là bao nhiêu?',
                'Quy trình tổ chức sự kiện của IT Club như thế nào?',
                'Làm sao để xin tài trợ cho sự kiện?',
                'Spring Concert 2026 học được gì từ kinh nghiệm?',
              ].map(q => (
                <button key={q} onClick={() => { setInput(q); }}
                  className="text-xs px-3 py-1.5 rounded-full bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 transition-colors">
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* BR-E06 notice */}
          <div className="px-4 py-1.5 bg-amber-50 border-t border-amber-200 flex items-center gap-2 text-xs text-amber-700 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span><strong>BR-E06:</strong> Mọi câu hỏi và câu trả lời đều được ghi lại trong hệ thống kiểm toán.</span>
          </div>

          {/* Input */}
          <div className="p-3 border-t bg-white flex gap-2 shrink-0">
            <Input
              placeholder="Hỏi về tài liệu bạn có quyền truy cập..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              disabled={loading}
              className="flex-1"
            />
            <Button onClick={sendMessage} disabled={loading || !input.trim()} className="bg-purple-600 hover:bg-purple-700 gap-1.5">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SourceItem({ doc, isPublic }: { doc: KnowledgeDocument; isPublic: boolean }) {
  return (
    <div className="px-2 py-1.5 bg-white border rounded-lg text-xs hover:border-purple-300 transition-colors cursor-default">
      <div className="flex items-center gap-1.5 mb-0.5">
        {isPublic
          ? <Globe className="w-3 h-3 text-green-500 shrink-0" />
          : <Lock className="w-3 h-3 text-blue-500 shrink-0" />}
        <span className="font-medium line-clamp-1 flex-1">{doc.title}</span>
      </div>
      <div className="flex items-center gap-1 text-muted-foreground">
        <span>{doc.clubName}</span>
        <span>·</span>
        <span>{TYPE_LABELS[doc.type] ?? doc.type}</span>
      </div>
    </div>
  );
}

function ChatBubble({ msg }: { msg: ChatMessage }) {
  if (msg.role === 'system') {
    return (
      <div className="mx-auto max-w-xl bg-purple-50 border border-purple-200 rounded-xl p-4">
        <div className="flex items-start gap-2">
          <Brain className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div className="text-sm text-purple-800 space-y-1">
            {msg.content.split('\n').map((line, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-lg bg-purple-600 text-white rounded-xl rounded-tr-sm px-4 py-2.5 shadow-sm">
          <p className="text-sm">{msg.content}</p>
          <p className="text-xs text-purple-200 mt-1 text-right">{msg.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>
    );
  }

  // assistant
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
        <Brain className="w-4 h-4 text-purple-600" />
      </div>
      <div className="flex-1 max-w-2xl space-y-2">
        <div className={`rounded-xl rounded-tl-sm px-4 py-3 shadow-sm border ${msg.answered ? 'bg-white' : 'bg-zinc-50 border-zinc-200'}`}>
          {/* Confidence + answered badge */}
          {msg.confidence !== undefined && (
            <div className="flex items-center gap-2 mb-2">
              <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${
                msg.answered
                  ? msg.confidence >= 70 ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-zinc-100 text-zinc-500 border-zinc-200'
              }`}>
                <BarChart2 className="w-3 h-3" />
                {msg.answered ? `Độ tin cậy: ${msg.confidence}%` : 'Không tìm thấy'}
              </div>
            </div>
          )}

          <p className="text-sm text-foreground leading-relaxed">
            {msg.answered ? msg.content : (
              <span className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{msg.content}</span>
              </span>
            )}
          </p>
        </div>

        {/* Sources */}
        {msg.sources && msg.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-muted-foreground self-center">Nguồn:</span>
            {msg.sources.map(src => (
              <div key={src.id}
                className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${src.isPublic ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                {src.isPublic ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {src.title.slice(0, 40)}{src.title.length > 40 ? '...' : ''}
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground pl-1">
          {msg.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
          {' · '}Đã ghi log
        </p>
      </div>
    </div>
  );
}
