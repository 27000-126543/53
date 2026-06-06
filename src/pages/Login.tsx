import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  ClipboardList,
  Wrench,
  BarChart3,
  Crown,
  Ticket,
} from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { UserRole } from "@shared/types";

const roles: { key: UserRole; label: string; desc: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { key: "visitor", label: "游客", desc: "购票游玩、路线推荐", icon: Ticket, color: "from-brand-500 to-brand-700" },
  { key: "operator", label: "运营调度员", desc: "客流监控、智能调度", icon: ClipboardList, color: "from-accent-500 to-orange-700" },
  { key: "maintenance", label: "设备维护员", desc: "巡检保养、维修工单", icon: Wrench, color: "from-success-500 to-emerald-700" },
  { key: "finance", label: "财务", desc: "收入统计、财务分析", icon: BarChart3, color: "from-purple-500 to-purple-700" },
  { key: "admin", label: "管理层", desc: "规则配置、运营决策", icon: Crown, color: "from-amber-500 to-yellow-700" },
];

const testAccounts: Record<UserRole, { username: string; password: string }> = {
  visitor: { username: "visitor01", password: "123456" },
  operator: { username: "operator01", password: "123456" },
  maintenance: { username: "maint01", password: "123456" },
  finance: { username: "finance01", password: "123456" },
  admin: { username: "admin01", password: "123456" },
};

export default function Login() {
  const [role, setRole] = useState<UserRole>("visitor");
  const [username, setUsername] = useState(testAccounts.visitor.username);
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  const { setAuth } = useAppStore();

  const onSelectRole = (r: UserRole) => {
    setRole(r);
    setUsername(testAccounts[r].username);
    setPassword("123456");
    setErr("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const data = await api<{ token: string; user: unknown }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password, role }),
      });
      setAuth(data.user as any, data.token);
      const routes: Record<UserRole, string> = {
        visitor: "/visitor",
        operator: "/operator",
        maintenance: "/maintenance",
        finance: "/finance",
        admin: "/admin",
      };
      navigate(routes[role]);
    } catch (e: any) {
      setErr(e.message || "登录失败");
    } finally {
      setLoading(false);
    }
  };

  const activeRole = roles.find((r) => r.key === role)!;

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-[120px]" />
      </div>
      <div className="relative w-full max-w-5xl animate-slideIn">
        <div className="text-center mb-10">
          <h1 className="font-display text-5xl font-black text-gradient mb-2">智慧乐园</h1>
          <p className="text-white/60">主题公园全流程智慧运营与客流管理平台</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-8">
          {roles.map((r) => {
            const active = r.key === role;
            const Icon = r.icon;
            return (
              <button
                key={r.key}
                onClick={() => onSelectRole(r.key)}
                className={`relative p-5 rounded-2xl text-left transition-all duration-300 ${
                  active
                    ? "bg-gradient-to-br " + r.color + " text-white shadow-glow -translate-y-1"
                    : "glass text-white/80 hover:bg-white/10"
                }`}
              >
                <Icon className={`w-7 h-7 mb-3 ${active ? "" : "opacity-70"}`} />
                <div className="font-semibold">{r.label}</div>
                <div className={`text-xs mt-1 ${active ? "text-white/80" : "text-white/50"}`}>{r.desc}</div>
                {active && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-white animate-pulseSoft" />
                )}
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="glass-strong rounded-3xl p-8 max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activeRole.color} flex items-center justify-center`}>
              <activeRole.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold">{activeRole.label}登录</div>
              <div className="text-xs text-white/50">请输入账号密码</div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-white/60 mb-1.5 block">账号</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input pl-10"
                  placeholder="请输入账号"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1.5 block">密码</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10"
                  placeholder="请输入密码"
                />
              </div>
            </div>
            {err && <div className="text-danger-500 text-sm">{err}</div>}
            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
              {loading ? "登录中..." : "登 录"}
            </button>
            <p className="text-xs text-white/40 text-center">
              演示环境已预置账号，点击上方角色卡片可自动填充
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
