import { useEffect, useState } from "react";
import { MapPin, Clock, Zap, AlertCircle, Route, Timer, CheckCircle, Users, QrCode } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { Attraction, Reservation } from "@shared/types";

const waitTimeColor = (t: number) => {
  if (t < 20) return "bg-success-500";
  if (t < 45) return "bg-warning-500";
  if (t < 75) return "bg-accent-500";
  return "bg-danger-500";
};

const statusLabel = { open: "开放", closed: "关闭", maintenance: "维护中" };
const statusColor = {
  open: "bg-success-500/20 text-success-500 border-success-500/30",
  closed: "bg-white/10 text-white/60 border-white/20",
  maintenance: "bg-warning-500/20 text-warning-500 border-warning-500/30",
};

const timeSlots = ["10:00-11:00", "11:00-12:00", "13:00-14:00", "14:00-15:00", "15:00-16:00", "16:00-17:00", "17:00-18:00"];

export default function VisitorPlay() {
  const { user } = useAppStore();
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [route, setRoute] = useState<any>(null);
  const [selected, setSelected] = useState<Attraction | null>(null);
  const [slot, setSlot] = useState(timeSlots[2]);
  const [booking, setBooking] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [a, r, rec] = await Promise.all([
      api<Attraction[]>("/api/attractions/attractions"),
      api<Reservation[]>(`/api/attractions/reservations?userId=${user?.id}`),
      api<any>("/api/attractions/route/recommend"),
    ]);
    setAttractions(a);
    setReservations(r);
    setRoute(rec);
  };

  const reserve = async () => {
    if (!selected) return;
    setBooking(true);
    try {
      await api<Reservation>("/api/attractions/reservations", {
        method: "POST",
        body: JSON.stringify({ userId: user?.id, ticketId: "t1", attractionId: selected.id, timeSlot: slot }),
      });
      setSelected(null);
      loadData();
    } finally {
      setBooking(false);
    }
  };

  const scanEnter = async () => {
    try {
      await api("/api/ticketing/tickets/t1/use", { method: "POST" });
      setEntered(true);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {!entered && (
        <div className="glass-strong rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <QrCode className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold">还未入园？</div>
              <div className="text-sm text-white/60">请在园区入口扫码入园，开启智能游玩旅程</div>
            </div>
          </div>
          <button onClick={scanEnter} className="btn btn-accent">扫码入园(模拟)</button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Route className="w-5 h-5 text-brand-400" />
              智能游玩路线推荐
              {route && (
                <span className="ml-auto text-xs font-normal text-white/50 flex items-center gap-1">
                  <Timer className="w-3 h-3" />
                  预计总耗时约 {route.estimatedTotalTime} 分钟
                </span>
              )}
            </h3>
            {route && (
              <div className="relative">
                <div className="space-y-0">
                  {route.route.map((r: any, idx: number) => {
                    const a = attractions.find((x) => x.id === r.id);
                    return (
                      <div key={r.id} className="relative pl-10 py-3">
                        {idx < route.route.length - 1 && (
                          <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-gradient-to-b from-brand-500 to-accent-500" />
                        )}
                        <div className="absolute left-0 top-3 w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </div>
                        <div className="glass rounded-xl p-4 flex items-center gap-4">
                          <div className="flex-1">
                            <div className="font-semibold">{r.name}</div>
                            <div className="text-xs text-white/50 mt-0.5 flex items-center gap-3">
                              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{r.zone}</span>
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />排队 {a?.waitTime || 0}分钟</span>
                              {r.fastPassAvailable && (
                                <span className="badge bg-accent-500/20 text-accent-500"><Zap className="w-3 h-3" />快速通行</span>
                              )}
                            </div>
                          </div>
                          <div className={`h-2 w-24 rounded-full bg-white/10 overflow-hidden`}>
                            <div className={`h-full ${waitTimeColor(a?.waitTime || 0)}`} style={{ width: `${Math.min(100, (a?.waitTime || 0))}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent-400" />
              实时项目排队状态
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {attractions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => a.status === "open" && a.fastPassAvailable && setSelected(a)}
                  className={`glass rounded-xl p-4 text-left transition-all card-hover ${
                    a.status === "open" ? "hover:bg-white/10" : "opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-semibold">{a.name}</div>
                      <div className="text-xs text-white/50">{a.category} · 刺激度 {"★".repeat(a.thrillLevel)}{"☆".repeat(5 - a.thrillLevel)}</div>
                    </div>
                    <span className={`badge border ${statusColor[a.status]}`}>{statusLabel[a.status]}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div className={`h-full ${waitTimeColor(a.waitTime)} transition-all`} style={{ width: `${Math.min(100, a.waitTime)}%` }} />
                    </div>
                    <div className="text-sm font-semibold whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3 text-white/60" />
                      {a.waitTime} 分钟
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-white/50">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{a.currentLoad}/{a.capacity}</span>
                    {a.fastPassAvailable && a.status === "open" && (
                      <span className="ml-auto text-accent-500 font-medium">点击预约快速通行 →</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent-400" />
              我的快速通行证
            </h3>
            {reservations.length === 0 ? (
              <div className="text-center py-8 text-white/40 text-sm">
                暂无预约，点击左侧项目卡片即可预约
              </div>
            ) : (
              <div className="space-y-3">
                {reservations.map((r) => (
                  <div key={r.id} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold">{r.attractionName}</div>
                      {r.status === "confirmed" && (
                        <span className="badge bg-success-500/20 text-success-500 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />已确认
                        </span>
                      )}
                      {r.status === "waitlist" && (
                        <span className="badge bg-warning-500/20 text-warning-500 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />候补第{r.waitlistPosition}位
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-white/60 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {r.timeSlot}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setSelected(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-md w-full animate-slideIn" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-1">预约快速通行证</h3>
            <p className="text-white/60 text-sm mb-6">{selected.name}</p>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-white/60 mb-2 block">选择时段</label>
                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSlot(t)}
                      className={`py-2.5 rounded-lg text-sm transition-all ${
                        slot === t
                          ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white"
                          : "glass hover:bg-white/10"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setSelected(null)} className="btn btn-secondary flex-1">取消</button>
                <button onClick={reserve} disabled={booking} className="btn btn-accent flex-1">
                  {booking ? "预约中..." : "确认预约"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
