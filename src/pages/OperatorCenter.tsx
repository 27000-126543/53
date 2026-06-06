import { useEffect, useState } from "react";
import {
  Users, Clock, AlertTriangle, Lightbulb, Map, Activity, TrendingUp, UserPlus,
  X, ShieldAlert, Route, DoorOpen, Volume2,
} from "lucide-react";
import { api } from "@/store/app";
import type { Attraction, ZoneDensity, DispatchSuggestion, Complaint, Notification } from "@shared/types";
import { useAppStore } from "@/store/app";

const densityColors = {
  normal: "bg-success-500/30 border-success-500/50 text-success-400",
  caution: "bg-warning-500/30 border-warning-500/50 text-warning-400",
  warning: "bg-accent-500/30 border-accent-500/50 text-accent-400",
  danger: "bg-danger-500/30 border-danger-500/50 text-danger-400",
};
const densityLabel = { normal: "正常", caution: "注意", warning: "警告", danger: "危险" };
const densityTextColor = { normal: "text-success-400", caution: "text-warning-400", warning: "text-accent-400", danger: "text-danger-400" };

const waitColor = (t: number) => {
  if (t < 20) return "bg-success-500";
  if (t < 45) return "bg-warning-500";
  if (t < 75) return "bg-accent-500";
  return "bg-danger-500";
};
const statusLabel = { open: "运行中", closed: "已关闭", maintenance: "维护中" };
const statusColor = {
  open: "bg-success-500",
  closed: "bg-white/30",
  maintenance: "bg-warning-500",
};

const zonePositions: Record<string, { x: number; y: number; w: number; h: number }> = {
  "冒险区": { x: 5, y: 5, w: 35, h: 45 },
  "娱乐区": { x: 42, y: 5, w: 25, h: 35 },
  "家庭区": { x: 30, y: 52, w: 30, h: 43 },
  "水上区": { x: 69, y: 42, w: 26, h: 53 },
  "观景台": { x: 69, y: 5, w: 26, h: 32 },
  "餐饮区": { x: 5, y: 52, w: 23, h: 43 },
};

function generateLimitSuggestions(zone: ZoneDensity) {
  const list: { icon: React.ComponentType<{ className?: string }>; text: string; type: string }[] = [];
  if (zone.density >= 90) {
    list.push({ icon: ShieldAlert, text: `立即启动${zone.name}限流措施，暂停游客进入`, type: "紧急" });
    list.push({ icon: DoorOpen, text: `开启${zone.name}周边紧急疏散通道`, type: "紧急" });
  }
  if (zone.density >= 80) {
    list.push({ icon: Volume2, text: `增派${zone.name}广播人员循环播放安全提示`, type: "重要" });
    list.push({ icon: Route, text: `引导游客从${zone.name}分流至观景台、家庭区`, type: "重要" });
  }
  if (zone.density >= 70) {
    list.push({ icon: UserPlus, text: `增派2名现场安保人员至${zone.name}`, type: "建议" });
    list.push({ icon: AlertTriangle, text: `${zone.name}周边项目临时延长开放30分钟`, type: "建议" });
  }
  return list;
}

export default function OperatorCenter() {
  const { user, addNotification } = useAppStore();
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [zones, setZones] = useState<ZoneDensity[]>([]);
  const [suggestions, setSuggestions] = useState<DispatchSuggestion[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [alertZone, setAlertZone] = useState<ZoneDensity | null>(null);
  const [alertedZones, setAlertedZones] = useState<Set<string>>(new Set());

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const sortedAlerts = [...zones]
      .filter((z) => z.level === "danger" || z.level === "warning")
      .sort((a, b) => {
        const rank = { danger: 0, warning: 1 } as const;
        if (rank[a.level] !== rank[b.level]) return rank[a.level] - rank[b.level];
        return b.density - a.density;
      });

    sortedAlerts.forEach((z) => {
      if (!alertedZones.has(z.zoneId)) {
        setAlertedZones((prev) => new Set(prev).add(z.zoneId));
        const notif: Notification = {
          id: `sys-${z.zoneId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: "alert",
          title: `【${z.level === "danger" ? "紧急" : "预警"}】${z.name}客流密度${z.density}%`,
          content: `${z.name}客流密度已超过安全阈值${z.threshold}%，当前人数${z.visitorCount}人，请立即采取限流措施！`,
          targetRole: "operator",
          read: false,
          createdAt: new Date().toISOString(),
          link: "/operator",
        };
        addNotification(notif);
      }
    });

    if (sortedAlerts.length > 0 && !alertZone) {
      const topAlert = sortedAlerts[0];
      const needPop = !alertedZones.has(`pop-${topAlert.zoneId}`);
      if (needPop) {
        setAlertZone(topAlert);
        setAlertedZones((prev) => new Set(prev).add(`pop-${topAlert.zoneId}`));
      }
    }
  }, [zones]);

  const load = async () => {
    const [a, z, s, c] = await Promise.all([
      api<Attraction[]>("/api/attractions/attractions"),
      api<ZoneDensity[]>("/api/attractions/zones/density"),
      api<DispatchSuggestion[]>("/api/attractions/dispatch/suggestions"),
      api<Complaint[]>("/api/complaints"),
    ]);
    setAttractions(a);
    setZones(z);
    setSuggestions(s);
    setComplaints(c);
  };

  const totalVisitors = zones.reduce((s, z) => s + z.visitorCount, 0);
  const avgWait = attractions.filter((a) => a.status === "open").reduce((s, a) => s + a.waitTime, 0) / Math.max(1, attractions.filter((a) => a.status === "open").length);
  const dangerZones = zones.filter((z) => z.level === "danger" || z.level === "warning").length;
  const openProjects = attractions.filter((a) => a.status === "open").length;

  const alertSuggestions = alertZone ? generateLimitSuggestions(alertZone) : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">今日客流</span>
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-brand-400" />
            </div>
          </div>
          <div className="text-3xl font-black font-display">{totalVisitors.toLocaleString()}</div>
          <div className="text-xs text-success-500 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> 较昨日 +12.5%
          </div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">平均排队</span>
            <div className="w-10 h-10 rounded-xl bg-accent-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-accent-400" />
            </div>
          </div>
          <div className="text-3xl font-black font-display">{avgWait.toFixed(0)}<span className="text-lg ml-1 text-white/50">分钟</span></div>
          <div className="text-xs text-white/50 mt-1">基于 {openProjects} 个开放项目</div>
        </div>
        <div className={`glass-strong rounded-2xl p-5 card-hover ${dangerZones > 0 ? "ring-2 ring-danger-500/50 animate-pulseSoft" : ""}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">预警区域</span>
            <div className="w-10 h-10 rounded-xl bg-danger-500/20 flex items-center justify-center">
              <AlertTriangle className={`w-5 h-5 text-danger-500 ${dangerZones > 0 ? "animate-bounce" : ""}`} />
            </div>
          </div>
          <div className="text-3xl font-black font-display text-danger-500">{dangerZones}</div>
          <div className="text-xs text-white/50 mt-1">个区域客流超阈值</div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">待处理投诉</span>
            <div className="w-10 h-10 rounded-xl bg-warning-500/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-warning-500" />
            </div>
          </div>
          <div className="text-3xl font-black font-display">{complaints.filter((c) => c.status !== "closed").length}</div>
          <div className="text-xs text-success-500 mt-1">本月已解决 {complaints.filter((c) => c.status === "closed").length} 件</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Map className="w-5 h-5 text-brand-400" />
            实时客流热力图
            {dangerZones > 0 && (
              <span className="ml-auto badge bg-danger-500 text-white animate-pulseSoft flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" />
                {dangerZones} 个区域超阈值
              </span>
            )}
          </h3>
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-gradient-to-br from-brand-950 to-slate-900 border border-white/10">
            <svg className="absolute inset-0 w-full h-full opacity-20">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
            {zones.map((z) => {
              const pos = zonePositions[z.name] || { x: 10, y: 10, w: 20, h: 20 };
              const isAlert = z.level === "danger" || z.level === "warning";
              const colorCls = densityColors[z.level];
              return (
                <button
                  key={z.zoneId}
                  onClick={() => isAlert && setAlertZone(z)}
                  className={`absolute rounded-xl border ${colorCls} flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden ${
                    z.level === "danger"
                      ? "ring-4 ring-danger-500/60 shadow-[0_0_60px_-10px_rgba(239,68,68,0.8)]"
                      : z.level === "warning"
                      ? "ring-2 ring-accent-500/40 shadow-[0_0_30px_-5px_rgba(249,115,22,0.6)]"
                      : ""
                  }`}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    width: `${pos.w}%`,
                    height: `${pos.h}%`,
                    animation: isAlert
                      ? "pulseSoft 0.8s ease-in-out infinite"
                      : undefined,
                  }}
                >
                  {isAlert && (
                    <div className="absolute inset-0 rounded-xl border-2 animate-ping opacity-40" style={{ borderColor: z.level === "danger" ? "#ef4444" : "#f97316" }} />
                  )}
                  <div className="text-sm font-bold relative z-10">{z.name}</div>
                  <div className={`text-3xl font-black font-display mt-0.5 relative z-10 ${densityTextColor[z.level]}`}>{z.density}%</div>
                  <div className="text-xs opacity-90 relative z-10">{densityLabel[z.level]} · {z.visitorCount}人</div>
                  {isAlert && (
                    <div className="text-[10px] mt-1 px-1.5 py-0.5 rounded relative z-10 bg-black/40 text-white/90 flex items-center gap-0.5">
                      <AlertTriangle className="w-3 h-3" />
                      点击查看限流方案
                    </div>
                  )}
                </button>
              );
            })}
            {attractions.map((a) => (
              <div
                key={a.id}
                className="absolute w-3 h-3 rounded-full bg-white shadow-lg shadow-white/50"
                style={{ left: `${a.location.x}%`, top: `${a.location.y}%`, transform: "translate(-50%, -50%)" }}
                title={`${a.name} - ${a.waitTime}分钟`}
              />
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/60">
            {(["normal", "caution", "warning", "danger"] as const).map((l) => (
              <div key={l} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${densityColors[l].split(" ")[0]}`} />
                {densityLabel[l]}
                {(l === "warning" || l === "danger") && <span className="text-white/40">(超阈值)</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent-400" />
              AI 调度建议
            </h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {suggestions.map((s) => (
                <div key={s.id} className={`glass rounded-xl p-4 border-l-4 ${
                  s.urgency === "high" ? "border-danger-500" :
                  s.urgency === "medium" ? "border-accent-500" :
                  "border-brand-500"
                }`}>
                  <div className="flex items-start gap-2 mb-1">
                    {s.urgency === "high" ? <AlertTriangle className="w-4 h-4 text-danger-500 shrink-0 mt-0.5" /> :
                     s.type === "staff" ? <UserPlus className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" /> :
                     <Lightbulb className="w-4 h-4 text-accent-400 shrink-0 mt-0.5" />}
                    <div className="text-sm font-medium">{s.target}</div>
                    {s.urgency === "high" && (
                      <span className="ml-auto badge bg-danger-500 text-white text-[10px] animate-pulseSoft">紧急</span>
                    )}
                  </div>
                  <div className="text-sm text-white/70 ml-6">{s.suggestion}</div>
                  <div className="text-xs text-white/40 mt-1 ml-6">{s.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-strong rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-brand-400" />
          各项目实时状态
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {attractions.map((a) => (
            <div key={a.id} className="glass rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${statusColor[a.status]} animate-pulseSoft`} />
                <span className="text-xs text-white/60">{statusLabel[a.status]}</span>
              </div>
              <div className="font-semibold text-sm mb-2 truncate">{a.name}</div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/50">排队</span>
                  <span className="font-medium">{a.waitTime}分钟</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className={`h-full ${waitColor(a.waitTime)} transition-all`} style={{ width: `${Math.min(100, a.waitTime)}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className="text-white/50">承载</span>
                  <span className="font-medium">{a.currentLoad}/{a.capacity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {alertZone && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setAlertZone(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-lg w-full animate-slideIn border-2 border-danger-500/50 shadow-[0_0_80px_-20px_rgba(239,68,68,0.8)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-4 mb-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                alertZone.level === "danger"
                  ? "bg-gradient-to-br from-danger-500 to-red-700 animate-pulseSoft"
                  : "bg-gradient-to-br from-accent-500 to-orange-700"
              }`}>
                <ShieldAlert className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wider mb-1 text-danger-400 font-semibold">客流安全预警</div>
                <h3 className="text-2xl font-bold mb-1">{alertZone.name}</h3>
                <p className={`text-sm ${densityTextColor[alertZone.level]}`}>
                  当前客流密度 <b className="text-2xl font-black">{alertZone.density}%</b> / 阈值 {alertZone.threshold}%
                </p>
                <p className="text-xs text-white/50 mt-1">当前人数 {alertZone.visitorCount} / 最大容量 {alertZone.maxCapacity}</p>
              </div>
              <button onClick={() => setAlertZone(null)} className="p-2 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5 text-white/50" />
              </button>
            </div>

            <div className="mb-6">
              <div className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-accent-400" />
                建议限流措施（按优先级）
              </div>
              <div className="space-y-2">
                {alertSuggestions.map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <div key={i} className={`glass rounded-xl p-3 flex items-start gap-3 ${
                      s.type === "紧急" ? "border-l-4 border-danger-500" :
                      s.type === "重要" ? "border-l-4 border-accent-500" :
                      "border-l-4 border-brand-500"
                    }`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        s.type === "紧急" ? "bg-danger-500/20 text-danger-400" :
                        s.type === "重要" ? "bg-accent-500/20 text-accent-400" :
                        "bg-brand-500/20 text-brand-400"
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`badge text-[10px] ${
                            s.type === "紧急" ? "bg-danger-500 text-white" :
                            s.type === "重要" ? "bg-accent-500/30 text-accent-400" :
                            "bg-brand-500/30 text-brand-400"
                          }`}>{s.type}</span>
                        </div>
                        <div className="text-sm mt-1">{s.text}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setAlertZone(null)} className="btn btn-secondary flex-1 py-3">
                稍后处理
              </button>
              <button onClick={() => setAlertZone(null)} className="btn btn-accent flex-1 py-3">
                已收到，立即执行
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
