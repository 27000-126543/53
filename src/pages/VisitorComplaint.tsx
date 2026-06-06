import { useEffect, useState } from "react";
import { MessageSquareWarning, Send, Check, User, Clock, ChevronRight, Star } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { Complaint, ComplaintType, ComplaintStatus } from "@shared/types";

const types: { key: ComplaintType; label: string }[] = [
  { key: "service", label: "服务态度" },
  { key: "facility", label: "设施设备" },
  { key: "ticketing", label: "票务问题" },
  { key: "safety", label: "安全问题" },
  { key: "food", label: "餐饮品质" },
  { key: "other", label: "其他" },
];

const statusLabel: Record<ComplaintStatus, string> = {
  pending: "待分配",
  assigned: "已分配",
  processing: "处理中",
  resolved: "待确认",
  closed: "已关闭",
};
const statusColor: Record<ComplaintStatus, string> = {
  pending: "bg-white/10 text-white/60",
  assigned: "bg-warning-500/20 text-warning-500",
  processing: "bg-brand-500/20 text-brand-400",
  resolved: "bg-success-500/20 text-success-500",
  closed: "bg-white/5 text-white/40",
};

export default function VisitorComplaint() {
  const { user } = useAppStore();
  const [list, setList] = useState<Complaint[]>([]);
  const [type, setType] = useState<ComplaintType>("service");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [detail, setDetail] = useState<Complaint | null>(null);
  const [rating, setRating] = useState(5);

  useEffect(() => { load(); }, []);
  const load = async () => {
    const data = await api<Complaint[]>(`/api/complaints?visitorId=${user?.id}`);
    setList(data);
  };

  const submit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api("/api/complaints", {
        method: "POST",
        body: JSON.stringify({
          visitorId: user?.id,
          visitorName: user?.name,
          visitorPhone: user?.phone || "13800138000",
          type, content,
        }),
      });
      setContent("");
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const confirmClose = async () => {
    if (!detail) return;
    await api(`/api/complaints/${detail.id}/close`, {
      method: "POST",
      body: JSON.stringify({ satisfaction: rating }),
    });
    setDetail(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MessageSquareWarning className="w-5 h-5 text-accent-400" />
              提交投诉
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-white/60 mb-2 block">投诉类型</label>
                <div className="grid grid-cols-3 gap-2">
                  {types.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => setType(t.key)}
                      className={`py-2 rounded-lg text-sm transition-all ${
                        type === t.key
                          ? "bg-gradient-to-r from-accent-600 to-accent-500 text-white"
                          : "glass hover:bg-white/10"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-white/60 mb-2 block">问题描述</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  className="input resize-none"
                  placeholder="请详细描述您遇到的问题，我们会尽快处理..."
                />
              </div>
              <button onClick={submit} disabled={submitting || !content.trim()} className="btn btn-accent w-full py-3">
                {submitting ? "提交中..." : "提交投诉"}
              </button>
              <p className="text-xs text-white/40 text-center">
                提交后系统将自动分配至相关部门处理
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-400" />
              投诉记录
              <span className="ml-auto text-sm text-white/50 font-normal">共 {list.length} 条</span>
            </h3>
            {list.length === 0 ? (
              <div className="text-center py-16 text-white/40">暂无投诉记录</div>
            ) : (
              <div className="space-y-3">
                {list.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setDetail(c)}
                    className="w-full glass rounded-xl p-4 text-left card-hover hover:bg-white/10 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-orange-700 flex items-center justify-center shrink-0">
                      <MessageSquareWarning className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium truncate">{types.find((t) => t.key === c.type)?.label}</span>
                        <span className={`badge ${statusColor[c.status]}`}>{statusLabel[c.status]}</span>
                      </div>
                      <div className="text-sm text-white/60 truncate">{c.content}</div>
                      <div className="text-xs text-white/40 mt-1 flex items-center gap-2">
                        <span>{new Date(c.createdAt).toLocaleString("zh-CN")}</span>
                        <span>· 分配至：{c.department}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/30 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setDetail(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-lg w-full animate-slideIn max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">投诉详情</h3>
              <span className={`badge ${statusColor[detail.status]}`}>{statusLabel[detail.status]}</span>
            </div>
            <div className="space-y-4">
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="text-xs text-white/50">问题类型</div>
                <div className="font-medium">{types.find((t) => t.key === detail.type)?.label}</div>
              </div>
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="text-xs text-white/50">问题描述</div>
                <div className="text-sm leading-relaxed">{detail.content}</div>
              </div>
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="text-xs text-white/50">处理部门 / 处理人</div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-500/30 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm">{detail.department}</div>
                    <div className="text-xs text-white/50">{detail.handlerName || "待分配处理人"}</div>
                  </div>
                </div>
              </div>
              {detail.reply && (
                <div className="glass rounded-xl p-4 space-y-2 border border-success-500/20">
                  <div className="text-xs text-success-500 flex items-center gap-1">
                    <Check className="w-3 h-3" /> 官方回复
                  </div>
                  <div className="text-sm leading-relaxed">{detail.reply}</div>
                </div>
              )}
              {detail.status === "resolved" && (
                <div className="glass rounded-xl p-4 space-y-3">
                  <div className="text-sm">请对本次处理进行评价：</div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map((n) => (
                      <button key={n} onClick={() => setRating(n)} className="p-1">
                        <Star className={`w-7 h-7 ${n <= rating ? "text-accent-500 fill-accent-500" : "text-white/30"}`} />
                      </button>
                    ))}
                  </div>
                  <button onClick={confirmClose} className="btn btn-success w-full py-2.5">
                    确认关闭并提交评价
                  </button>
                </div>
              )}
              <div className="text-xs text-white/40 text-center">
                提交时间：{new Date(detail.createdAt).toLocaleString("zh-CN")}
                {detail.resolvedAt && ` · 解决时间：${new Date(detail.resolvedAt).toLocaleString("zh-CN")}`}
              </div>
              <button onClick={() => setDetail(null)} className="btn btn-secondary w-full">关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
