import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { KNOWLEDGE_DOCS, AI_AUDIT_LOG, AIChatAuditLog } from "@/data/mockData";
import { Send, Bot, User, Sparkles, FileText, AlertTriangle, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SourceDoc { id: string; title: string; isPublic: boolean; excerpt: string; }

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  confidence?: number;      // BR-09
  sourceDocs?: SourceDoc[];  // RAG sources
  guardrail?: boolean;       // BR-09: blocked
}

// ── RAG mock logic ───────────────────────────────────────────────────────────
const PUBLIC_DOCS = KNOWLEDGE_DOCS.filter(d => d.isPublic);
const CLUB_DOCS   = KNOWLEDGE_DOCS.filter(d => d.clubId === '1');  // member's club
const ALL_ACCESSIBLE = [...new Map([...PUBLIC_DOCS, ...CLUB_DOCS].map(d => [d.id, d])).values()];

function ragSearch(query: string): { docs: SourceDoc[]; confidence: number } {
  const q = query.toLowerCase();
  const scored = ALL_ACCESSIBLE.map(d => {
    let score = 0;
    const haystack = (d.title + ' ' + d.content + ' ' + d.tags.join(' ')).toLowerCase();
    const words = q.split(/\s+/).filter(w => w.length > 2);
    words.forEach(w => { if (haystack.includes(w)) score += 10; });
    if (haystack.includes(q)) score += 30;
    return { doc: d, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

  if (scored.length === 0) return { docs: [], confidence: 25 };

  const confidence = Math.min(95, 50 + scored[0].score * 2);
  const docs: SourceDoc[] = scored.map(x => ({
    id: x.doc.id, title: x.doc.title, isPublic: x.doc.isPublic,
    excerpt: x.doc.content.replace(/[#*`>-]/g, '').split('\n').find(l => l.trim().length > 20)?.slice(0, 120) + '...' || '',
  }));
  return { docs, confidence };
}

function generateAnswer(query: string, docs: SourceDoc[]): string {
  const q = query.toLowerCase();
  if (docs.length === 0) return '';

  if (q.includes('quy chế') || q.includes('quy định') || q.includes('điều lệ')) {
    return `Theo **Quy chế hoạt động CLB — IC-PDP 2026**:\n\n- Mọi sự kiện phải nộp đề xuất lên IC-PDP **trước ít nhất 14 ngày** (BR-05)\n- Ngân sách không vượt quá **30 triệu VND/sự kiện** nếu không có phê duyệt đặc biệt\n- Điểm phong trào được cộng sau khi IC-PDP đóng sổ sự kiện (BR-07)`;
  }
  if (q.includes('tài trợ') || q.includes('sponsor')) {
    return `Theo hướng dẫn IC-PDP, quy trình xin tài trợ gồm **3 bước chính**:\n\n1. Chuẩn bị hồ sơ: Thư ngỏ + Proposal đã được IC-PDP phê duyệt + Media kit CLB\n2. Xác định đối tượng: Ưu tiên doanh nghiệp IT, ngân hàng số, startup Fintech\n3. Đàm phán tối thiểu **2 tuần trước sự kiện**\n\n*Lưu ý: Mọi hợp đồng tài trợ cần IC-PDP xét duyệt trước khi ký kết.*`;
  }
  if (q.includes('code war') || q.includes('server') || q.includes('lập trình thi')) {
    return `Từ **Lessons Learned — Code War 2025** (FPTU IT Club):\n\n**Bài học xương máu:** Server chấm điểm bị quá tải lúc 10:30 do 80 team submit cùng lúc.\n\n**Giải pháp cho kỳ này:** Dùng queue-based submission, rate limit theo team, chuẩn bị 2 máy backup.\n\n**Mẹo:** Thông báo lịch thi trước 3 tuần để thí sinh chuẩn bị tốt hơn.`;
  }
  if (q.includes('lessons') || q.includes('bài học') || q.includes('kinh nghiệm')) {
    return `Đây là các **Lessons Learned** nổi bật từ FPTU IT Club:\n\n📌 **Code War 2025:** Server quá tải — giải pháp: queue submission + rate limit\n📌 **Quy trình sự kiện:** Cần nộp đề xuất IC-PDP trước 14 ngày (BR-05)\n📌 **Tài trợ:** Bắt đầu liên hệ đối tác ít nhất 4 tuần trước sự kiện\n\nBạn muốn tìm hiểu chi tiết về sự kiện nào?`;
  }
  if (q.includes('quy trình') || q.includes('tổ chức sự kiện') || q.includes('checklist')) {
    return `Theo **Quy trình tổ chức sự kiện IT Club** (kd1):\n\n**T-30:** Brainstorm ý tưởng, ước tính ngân sách\n**T-21 đến T-14:** Nộp ProposalRequest lên IC-PDP *(BR-05: bắt buộc trước 14 ngày)*\n**Sau Approved:** Phân công BTC, liên hệ tài trợ, thiết kế truyền thông\n**Ngày sự kiện:** Check-in QR code, ghi nhận attendance\n**T+7:** Upload báo cáo, viết Lessons Learned vào KnowledgeArchive`;
  }
  if (q.includes('điểm') || q.includes('phong trào') || q.includes('chứng nhận')) {
    return `Theo **Quy chế IC-PDP 2026** (Điều 3):\n\nĐiểm phong trào được cộng vào hồ sơ thành viên **sau khi IC-PDP đóng sổ sự kiện** (BR-07).\n\n**Quy trình:** Sự kiện kết thúc → BĐH nộp báo cáo (trong 7 ngày) → IC-PDP kiểm tra → nhấn "Đóng sổ" → hệ thống giải ngân điểm cho tất cả thành viên đã check-in.`;
  }

  // Generic answer based on first doc
  const firstDoc = KNOWLEDGE_DOCS.find(d => d.id === docs[0].id);
  const snippet = firstDoc?.content.replace(/[#*`>]/g, '').split('\n').filter(l => l.trim().length > 30).slice(0, 3).join('\n') || '';
  return `Tìm thấy thông tin liên quan trong **"${docs[0].title}"**:\n\n${snippet}`;
}

export default function AIAssistant() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1', sender: 'ai',
      text: 'Chào bạn! Mình là Trợ lý AI hỗ trợ sinh viên FPTU Clubs. Mình có thể trả lời về **quy chế IC-PDP**, **sự kiện**, **quy trình tổ chức**, và **tài liệu CLB** mà bạn thuộc.\n\nHỏi thử: *"Quy định nộp đề xuất sự kiện là gì?"*',
      confidence: 100,
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [auditLog, setAuditLog] = useState<AIChatAuditLog[]>(AI_AUDIT_LOG);
  const [showAudit, setShowAudit] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  function handleSend() {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: userMsg }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const { docs, confidence } = ragSearch(userMsg);

      // BR-09: guardrail
      if (confidence < 70 || docs.length === 0) {
        const newLog: AIChatAuditLog = { id: `log${Date.now()}`, question: userMsg, answered: false, confidence, sourceDocs: [], timestamp: new Date().toISOString() };
        setAuditLog(prev => [newLog, ...prev]);
        setMessages(prev => [...prev, {
          id: Date.now().toString(), sender: 'ai',
          text: 'Xin lỗi, mình chưa tìm thấy tài liệu chính thức nào liên quan đến câu hỏi này trong KnowledgeBase được phép truy cập.',
          confidence, guardrail: true,
        }]);
      } else {
        const answer = generateAnswer(userMsg, docs);
        const newLog: AIChatAuditLog = { id: `log${Date.now()}`, question: userMsg, answered: true, confidence, sourceDocs: docs.map(d => d.id), timestamp: new Date().toISOString() };
        setAuditLog(prev => [newLog, ...prev]);
        setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text: answer, confidence, sourceDocs: docs }]);
      }
      setIsTyping(false);
    }, 1400);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-4" style={{ height: 'calc(100vh - 4rem)' }}>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/15 rounded-full"><Sparkles className="w-5 h-5 text-primary" /></div>
          <div>
            <p className="font-bold">IC-PDP AI Assistant</p>
            <p className="text-xs text-muted-foreground">RAG — Luồng 4 · BR-09 Guardrail · Powered by Gemini</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowAudit(v => !v)} className="gap-1.5 text-xs">
          <BookOpen className="w-3.5 h-3.5" /> Audit Log
          {showAudit ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </Button>
      </div>

      {/* Audit Log Panel */}
      <AnimatePresence>
        {showAudit && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="border rounded-xl bg-zinc-50 overflow-hidden">
            <div className="p-3 border-b flex items-center justify-between">
              <p className="text-xs font-semibold">AIChatAuditLog (BR-09) — {auditLog.length} bản ghi</p>
              <div className="flex gap-2 text-xs text-muted-foreground">
                <span className="text-green-600">{auditLog.filter(l => l.answered).length} trả lời</span>
                <span>·</span>
                <span className="text-red-500">{auditLog.filter(l => !l.answered).length} guardrail kích hoạt</span>
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y">
              {auditLog.slice(0, 8).map(log => (
                <div key={log.id} className="px-3 py-2 flex items-start gap-3">
                  <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${log.answered ? 'bg-green-400' : 'bg-red-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs truncate">{log.question}</p>
                    <p className="text-[10px] text-muted-foreground">Confidence: {log.confidence}% · {new Date(log.timestamp).toLocaleString('vi-VN')}</p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] shrink-0 ${log.answered ? 'text-green-600 border-green-200' : 'text-red-500 border-red-200'}`}>
                    {log.answered ? 'Answered' : 'Guardrail'}
                  </Badge>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat */}
      <div className="flex-1 border rounded-xl bg-white overflow-hidden flex flex-col shadow-sm min-h-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div className="max-w-[80%] space-y-2">
                  <div className={`px-4 py-3 rounded-2xl ${msg.sender === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : msg.guardrail ? 'bg-red-50 border border-red-200 rounded-tl-sm' : 'bg-muted rounded-tl-sm'}`}>
                    {msg.guardrail && (
                      <p className="flex items-center gap-1.5 text-xs text-red-600 font-semibold mb-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> BR-09: Guardrail kích hoạt — Confidence {msg.confidence}%
                      </p>
                    )}
                    <p className="whitespace-pre-wrap leading-relaxed text-sm">{msg.text}</p>
                    {msg.guardrail && (
                      <p className="text-xs text-muted-foreground mt-2 italic">Câu hỏi này đã được lưu vào AIChatAuditLog để BĐH bổ sung tài liệu.</p>
                    )}
                  </div>
                  {/* Source citations */}
                  {msg.sourceDocs && msg.sourceDocs.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground px-1">Nguồn tham chiếu (RAG):</p>
                      {msg.sourceDocs.map(doc => (
                        <div key={doc.id} className="flex items-start gap-2 px-3 py-2 bg-zinc-50 border rounded-lg text-xs">
                          <FileText className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{doc.title}</p>
                            <p className="text-muted-foreground truncate">{doc.excerpt}</p>
                          </div>
                          {doc.isPublic
                            ? <Badge variant="outline" className="text-[10px] text-green-600 border-green-200 shrink-0">Public</Badge>
                            : <Badge variant="outline" className="text-[10px] shrink-0">Internal</Badge>
                          }
                        </div>
                      ))}
                      {msg.confidence && (
                        <div className="flex items-center gap-2 px-1">
                          <div className="flex-1 h-1 bg-zinc-200 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${msg.confidence >= 80 ? 'bg-green-400' : msg.confidence >= 70 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${msg.confidence}%` }} />
                          </div>
                          <span className="text-[10px] text-muted-foreground">Confidence: {msg.confidence}%</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-4 rounded-2xl bg-muted rounded-tl-sm flex gap-1 items-center">
                <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t bg-white">
          <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="flex gap-2">
            <Input data-testid="input-ai-chat"
              placeholder="Hỏi về quy chế, sự kiện, quy trình tổ chức..."
              value={input} onChange={e => setInput(e.target.value)}
              className="flex-1 bg-muted/40 border-transparent focus-visible:ring-primary"
            />
            <Button type="submit" disabled={!input.trim() || isTyping} className="px-5 rounded-xl">
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {[
              'Quy định nộp đề xuất sự kiện?',
              'Tài trợ sự kiện cần làm gì?',
              'Code War năm trước lỗi gì?',
              'Điểm phong trào được cộng khi nào?',
              'Xin chứng nhận hoạt động ở đâu?',
            ].map(q => (
              <button key={q} type="button" onClick={() => setInput(q)}
                className="shrink-0 text-xs border rounded-full px-3 py-1.5 text-zinc-600 hover:border-primary hover:text-primary transition-colors whitespace-nowrap">
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
