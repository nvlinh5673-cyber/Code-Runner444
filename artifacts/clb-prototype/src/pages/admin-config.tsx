import { useState } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { useRole } from "@/hooks/use-role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Settings, History, Brain, AlertTriangle, Zap, CheckCircle, XCircle } from "lucide-react";

type TabKey = 'config' | 'history' | 'ai-audit' | 'emergency';

export default function AdminConfig() {
  const { toast } = useToast();
  const { currentUser } = useRole();
  const { systemConfigs, configHistory, aiAuditLogs, updateConfig, forcedLeaderExit, members } = useAppStore();

  const [tab, setTab] = useState<TabKey>('config');
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [justification, setJustification] = useState("");
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false);
  const [processing, setProcessing] = useState(false);

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'config',    label: 'Cấu hình hệ thống',  icon: <Settings  className="w-4 h-4" /> },
    { key: 'history',   label: 'Lịch sử thay đổi',   icon: <History   className="w-4 h-4" /> },
    { key: 'ai-audit',  label: 'AI Audit Log',         icon: <Brain     className="w-4 h-4" /> },
    { key: 'emergency', label: 'Khẩn cấp',             icon: <Zap       className="w-4 h-4" /> },
  ];

  function openEdit(key: string, currentVal: string) {
    setEditKey(key);
    setEditValue(currentVal);
    setJustification("");
  }

  function handleSaveConfig() {
    if (!editKey) return;
    if (!justification.trim()) {
      toast({ title: "Vui lòng nhập lý do thay đổi (BR-F10)", variant: "destructive" }); return;
    }
    updateConfig(editKey, editValue, currentUser?.name ?? 'Admin', justification.trim());
    setEditKey(null);
    toast({ title: "Cấu hình đã được cập nhật", description: `Thay đổi đã ghi vào lịch sử kiểm tra.` });
  }

  function handleEmergencyExit() {
    setProcessing(true);
    setTimeout(() => {
      forcedLeaderExit('1', currentUser?.name ?? 'Admin');
      setProcessing(false);
      setShowEmergencyDialog(false);
      toast({
        title: "Emergency Leader Exit đã thực thi",
        description: "Trưởng CLB bị xóa. Vice Leader tự động thăng lên Leader.",
        variant: "destructive",
      });
    }, 1200);
  }

  const unansweredLogs  = aiAuditLogs.filter(l => !l.answered);
  const lowConfidenceLogs = aiAuditLogs.filter(l => l.answered && l.confidence < 70);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Cấu hình Hệ thống</h1>
        <p className="text-muted-foreground mt-1">Quản lý cấu hình, lịch sử thay đổi và nhật ký AI</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b flex-wrap">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t.icon} {t.label}
            {t.key === 'ai-audit' && unansweredLogs.length > 0 && (
              <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{unansweredLogs.length}</span>
            )}
            {t.key === 'emergency' && (
              <span className="ml-1 bg-red-600 text-white text-xs rounded-full px-1.5 py-0.5">!</span>
            )}
          </button>
        ))}
      </div>

      {/* Config Tab */}
      {tab === 'config' && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 flex gap-3">
            <Settings className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
            <div>
              <p className="font-semibold">BR-F10 — Config Versioning</p>
              <p className="text-blue-700 text-xs mt-0.5">Mọi thay đổi cấu hình phải có lý do cụ thể và được ghi vào nhật ký kiểm tra. Không thể xóa lịch sử thay đổi.</p>
            </div>
          </div>

          {systemConfigs.map(cfg => (
            <Card key={cfg.key}>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">{cfg.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 mb-2">{cfg.description}</p>
                    {editKey === cfg.key ? (
                      <div className="space-y-2">
                        <Input value={editValue} onChange={e => setEditValue(e.target.value)} className="max-w-sm" />
                        <Textarea rows={2} placeholder="Lý do thay đổi (bắt buộc — BR-F10)..."
                          value={justification} onChange={e => setJustification(e.target.value)} />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveConfig}>Lưu thay đổi</Button>
                          <Button size="sm" variant="outline" onClick={() => setEditKey(null)}>Hủy</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-primary font-semibold text-base">{cfg.value}</span>
                        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => openEdit(cfg.key, cfg.value)}>Chỉnh sửa</Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* History Tab */}
      {tab === 'history' && (
        <div className="space-y-3">
          {configHistory.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">Chưa có lịch sử thay đổi.</div>
          )}
          {configHistory.map(h => (
            <Card key={h.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <History className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm">{h.label}</span>
                      <Badge variant="outline" className="text-xs font-mono">{h.key}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="line-through text-red-400">{h.oldValue}</span>
                      <span>→</span>
                      <span className="text-green-600 font-semibold">{h.newValue}</span>
                    </div>
                    {h.justification && (
                      <p className="text-xs text-muted-foreground mt-1 italic">"{h.justification}"</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      Thực hiện bởi: <strong>{h.actor}</strong> · {new Date(h.timestamp).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* AI Audit Tab */}
      {tab === 'ai-audit' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Tổng câu hỏi', val: aiAuditLogs.length, cls: 'text-foreground' },
              { label: 'Chưa trả lời', val: unansweredLogs.length, cls: 'text-red-600' },
              { label: 'Tin cậy thấp (<70%)', val: lowConfidenceLogs.length, cls: 'text-amber-600' },
            ].map(s => (
              <Card key={s.label} className="border-none bg-muted/30">
                <CardContent className="p-4 text-center">
                  <p className={`text-3xl font-black ${s.cls}`}>{s.val}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {unansweredLogs.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>Có {unansweredLogs.length} câu hỏi AI chưa có câu trả lời — cân nhắc bổ sung tài liệu KnowledgeBase.</p>
            </div>
          )}

          <div className="space-y-3">
            {aiAuditLogs.map(log => (
              <Card key={log.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {log.answered
                      ? <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      : <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">"{log.question}"</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${log.answered ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {log.answered ? 'Đã trả lời' : 'Không có câu trả lời'}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${log.confidence >= 70 ? 'bg-green-50 text-green-600' : log.confidence >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                          Tin cậy: {log.confidence}%
                        </span>
                        {log.sourceDocs.length > 0 && (
                          <span className="text-xs text-muted-foreground">Nguồn: {log.sourceDocs.join(', ')}</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(log.timestamp).toLocaleString('vi-VN')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Tab */}
      {tab === 'emergency' && (
        <div className="space-y-6">
          <Card className="border-red-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <Zap className="w-5 h-5" /> Emergency Leader Exit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Sử dụng khi Trưởng CLB vi phạm nghiêm trọng quy chế hoặc không thể thực hiện nhiệm vụ và cần bị thay thế ngay.
              </p>

              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 space-y-2">
                <p className="font-semibold">Tác động không thể hoàn tác:</p>
                <ul className="space-y-1">
                  <li>• Leader hiện tại: <strong>{members.find(m => m.role === 'Leader')?.name ?? '—'}</strong> → bị giáng xuống Member</li>
                  <li>• Vice Leader: <strong>{members.find(m => m.role === 'Vice Leader')?.name ?? '—'}</strong> → thăng lên Leader</li>
                  <li>• Hành động được ghi vào Config History (BR-F10)</li>
                </ul>
              </div>

              <Button variant="destructive" onClick={() => setShowEmergencyDialog(true)}>
                <Zap className="w-4 h-4 mr-2" />
                Kích hoạt Emergency Leader Exit
              </Button>
            </CardContent>
          </Card>

          {/* History of emergency exits */}
          {configHistory.filter(h => h.key === 'leader_succession').length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Lịch sử kích hoạt</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {configHistory.filter(h => h.key === 'leader_succession').map(h => (
                  <div key={h.id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm">
                    <Zap className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-red-800">{h.label}</p>
                      <p className="text-xs text-muted-foreground">{h.oldValue} → {h.newValue}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Thực hiện bởi <strong>{h.actor}</strong> · {new Date(h.timestamp).toLocaleString('vi-VN')}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Emergency Confirm Dialog */}
      <Dialog open={showEmergencyDialog} onOpenChange={v => { if (!v) setShowEmergencyDialog(false); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-red-700 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Xác nhận Emergency Exit
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="p-3 bg-red-50 border border-red-300 rounded-lg text-sm text-red-700">
              <p className="font-semibold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Không thể hoàn tác</p>
              <p className="mt-1 text-xs">Hành động này sẽ ngay lập tức thay thế Trưởng CLB và ghi nhật ký kiểm tra.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowEmergencyDialog(false)} disabled={processing}>Hủy</Button>
            <Button variant="destructive" className="flex-1" onClick={handleEmergencyExit} disabled={processing}>
              {processing ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
