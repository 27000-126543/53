import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Ticket,
  MapPin,
  UtensilsCrossed,
  MessageSquareWarning,
  LayoutDashboard,
  Wrench,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  User,
} from "lucide-react";
import { useAppStore, roleLabel } from "@/store/app";
import type { UserRole } from "@shared/types";

const roleMenus: Record<UserRole, { path: string; label: string; icon: React.ComponentType<{ className?: string }> }[]> = {
  visitor: [
    { path: "/visitor", label: "购票中心", icon: Ticket },
    { path: "/visitor/play", label: "智能游玩", icon: MapPin },
    { path: "/visitor/dining", label: "餐饮点餐", icon: UtensilsCrossed },
    { path: "/visitor/complaint", label: "投诉中心", icon: MessageSquareWarning },
  ],
  operator: [
    { path: "/operator", label: "调度中心", icon: LayoutDashboard },
  ],
  maintenance: [
    { path: "/maintenance", label: "维护中心", icon: Wrench },
  ],
  finance: [
    { path: "/finance", label: "财务分析", icon: BarChart3 },
  ],
  admin: [
    { path: "/admin", label: "管理控制台", icon: Settings },
  ],
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, notifications } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) {
    navigate("/login", { replace: true });
    return null;
  }

  const menus = [
    ...roleMenus[user.role],
    { path: "/messages", label: "消息中心", icon: Bell },
  ];
  const unreadCount = notifications.filter((n) => {
    if (n.targetUserId && n.targetUserId !== user.id) return false;
    if (n.targetRole && n.targetRole !== user.role && !n.targetUserId) return false;
    return !n.read;
  }).length;

  return (
    <div className="min-h-screen bg-mesh flex">
      <aside className="w-64 shrink-0 glass-strong border-r border-white/10 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h1 className="font-display text-2xl font-bold text-gradient">智慧乐园</h1>
          <p className="text-xs text-white/50 mt-1">Smart Park Platform</p>
        </div>
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-white/50">{roleLabel[user.role]}</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menus.map((m) => {
            const active = location.pathname === m.path || location.pathname.startsWith(m.path + "/");
            const Icon = m.icon;
            return (
              <Link
                key={m.path}
                to={m.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
                  active
                    ? "bg-gradient-to-r from-brand-600/30 to-brand-500/10 text-white border border-brand-500/30"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="flex-1">{m.label}</span>
                {m.path === "/messages" && unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-danger-500 text-[11px] flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-white/70 hover:bg-white/5 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 shrink-0 glass border-b border-white/10 flex items-center justify-between px-6">
          <div>
            <h2 className="text-lg font-medium">
              {menus.find((m) => location.pathname === m.path || location.pathname.startsWith(m.path + "/"))?.label || "工作台"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/messages" className="relative p-2 rounded-lg hover:bg-white/5 transition-all">
              <Bell className="w-5 h-5 text-white/70" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger-500 animate-pulseSoft" />
              )}
            </Link>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
