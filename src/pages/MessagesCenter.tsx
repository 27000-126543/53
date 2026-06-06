import { useEffect, useState } from "react";
import { Bell, Ticket, Zap, Wrench, MessageSquareWarning, Settings, AlertTriangle, Check, ChevronRight, Filter } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { Notification, NotificationType } from "@shared/types";

const typeConfig: Record<NotificationType, { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  ticket: { label: "票务", icon: Ticket, color: "from-brand-500 to-brand-700" },
  reservation: { label: "预约", icon: Zap, color: "from-accent-500 to-orange-700" },
  workorder: { label: "工单", icon: Wrench, color: "from-success-500 to-emerald-700" },
  complaint: { label: "投诉", icon: MessageSquareWarning, color: "from-warning-500 to-amber-700" },
  price: { label: "调价", icon: Settings, color: "from-purple-500 to-purple-700" },
  alert: { label: "预警", icon: AlertTriangle, color: "from-danger-500 to-red-700" },
  system: { label: "系统", icon: Bell, color: "from-cyan-500 to-cyan-700" },
};

export default function MessagesCenter() {
  const { user, notifications, setNotifications, markRead, markAllRead } = useAppStore();
  const [filter, setFilter] = useState<NotificationType | "all">("all");
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await api<Notification[]>(`/api/notifications?userId=${user?.id}&role=${user?.role}`);
    setNotifications(data);
  };

  const visible = notifications.filter((n) => {
    const toUser =
      (n.targetUserId && n.targetUserId === user?.id) ||
      (n.targetRole && n.targetRole === user?.role) ||
      (!n.targetUserId && !n.targetRole);
    if (!toUser) return false;
    if (filter !== "all" && n.type !== filter) return false;
    if (unreadOnly && n.read) return false;
    return true;
  });

  const handleRead = async (id: string) => {
    markRead(id);
    await api(`/api/notifications/${id}/read`, { method: "POST" });
  };

  const handleAllRead = async () => {
    markAllRead();
    await api("/api/notifications/read-all", {
      method: "POST",
      body: JSON.stringify({ userId: user?.id, role: user?.role }),
    });
  };

  const types: (NotificationType | "all")[] = ["all", "ticket", "reservation", "workorder", "complaint", "price", "alert", "system"];
  const unreadCount = notifications.filter((n) => {
    const toUser = (n.targetUserId && n.targetUserId === user?.id) || (n.targetRole && n.targetRole === user?.role) || (!n.targetUserId && !n.targetRole);
    return toUser && !n.read;
  }).length;

  return (
    <div className="space-y-6">
      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-400" />
            消息中心
            {unreadCount > 0 && (
              <span className="badge bg-danger-500 text-white">{unreadCount} 条未读</span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setUnreadOnly(!unreadOnly)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all ${
                unreadOnly ? "bg-accent-500/20 text-accent-500 border border-accent-500/30" : "glass hover:bg-white/10"
              }`}
            >
              <Filter className="w-4 h-4" />
              仅看未读
            </button>
            {unreadCount > 0 && (
              <button onClick={handleAllRead} className="btn btn-secondary py-2 text-sm">
                <Check className="w-4 h-4" />
                全部已读
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {types.map((t) => {
            const active = filter === t;
            const label = t === "all" ? "全部" : typeConfig[t].label;
            const Icon = t === "all" ? Bell : typeConfig[t].icon;
            return (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all ${
                  active ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white" : "glass text-white/70 hover:bg-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="glass-strong rounded-2xl p-16 text-center">
            <Bell className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <div className="text-white/50">暂无相关消息</div>
          </div>
        ) : (
          visible.map((n) => {
            const cfg = typeConfig[n.type];
            const Icon = cfg.icon;
            return (
              <div
                key={n.id}
                onClick={() => handleRead(n.id)}
                className={`glass-strong rounded-2xl p-5 flex items-start gap-4 card-hover cursor-pointer transition-all ${
                  !n.read ? "border-l-4 border-l-brand-500" : ""
                }`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${
                      n.type === "alert" ? "bg-danger-500/20 text-danger-500" :
                      n.type === "workorder" ? "bg-success-500/20 text-success-500" :
                      n.type === "complaint" ? "bg-warning-500/20 text-warning-500" :
                      "bg-brand-500/20 text-brand-400"
                    }`}>{cfg.label}</span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-danger-500 animate-pulseSoft" />}
                    <span className="ml-auto text-xs text-white/40">
                      {new Date(n.createdAt).toLocaleString("zh-CN")}
                    </span>
                  </div>
                  <div className="font-semibold mb-1">{n.title}</div>
                  <div className="text-sm text-white/60">{n.content}</div>
                  {n.link && (
                    <div className="mt-2 text-xs text-brand-400 flex items-center gap-1">
                      查看详情 <ChevronRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
