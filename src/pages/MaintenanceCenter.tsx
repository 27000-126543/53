import { useEffect, useState } from "react";
import { Wrench, ClipboardCheck, CalendarClock, AlertCircle, CheckCircle, Clock, ScanLine, User, ChevronRight } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { MaintenanceOrder, MaintenancePlan, InspectionRecord, Attraction } from "@shared/types";

const typeLabel = { inspection: "巡检", maintenance: "保养", repair: "维修" };
const statusLabel = { pending: "待处理", in_progress: "进行中", completed: "已完成", cancelled: "已取消" };
const statusColor = {
  pending: "bg-warning-500/20 text-warning-500 border-warning-500/30",
  in_progress: "bg-brand-500/20 text-brand-400 border-brand-500/30",
  completed: "bg-success-500/20 text-success-500 border-success-500/30",
  cancelled: "bg-white/10 text-white/50 border-white/20",
};
const priorityColor = {
  low: "bg-white/10 text-white/60",
  medium: "bg-brand-500/20 text-brand-400",
  high: "bg-accent-500/20 text-accent-500",
  urgent: "bg-danger-500/20 text-danger-500",
};
const priorityLabel = { low: "低", medium: "中", high: "高", urgent: "紧急" };

export default function MaintenanceCenter() {
  const { user } = useAppStore();
  const [tab, setTab] = useState<"orders" | "inspection" | "plans">("orders");
  const [orders, setOrders] = useState<MaintenanceOrder[]>([]);
  const [plans, setPlans] = useState<MaintenancePlan[]>([]);
  const [inspections, setInspections] = useState<InspectionRecord[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [detail, setDetail] = useState<MaintenanceOrder | null>(null);
  const [scanning, setScanning] = useState<Attraction | null>(null);
  const [note, setNote] = useState("");
  const [inspectItems, setInspectItems] = useState<{ name: string; result: "pass" | "fail" | "na"; remark?: string }[]>([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [o, p, i, a] = await Promise.all([
      api<MaintenanceOrder[]>(`/api/maintenance/orders?assigneeId=${user?.id}`),
      api<MaintenancePlan[]>("/api/maintenance/plans"),
      api<InspectionRecord[]>(`/api/maintenance/inspections?inspectorId=${user?.id}`),
      api<Attraction[]>("/api/attractions/attractions"),
    ]);
    setOrders(o);
    setPlans(p);
    setInspections(i);
    setAttractions(a);
  };

  const accept = async (o: MaintenanceOrder) => {
    await api(`/api/maintenance/orders/${o.id}/accept`, {
      method: "POST",
      body: JSON.stringify({ assigneeId: user?.id, assigneeName: user?.name }),
    });
    load();
  };

  const complete = async () => {
    if (!detail) return;
    await api(`/api/maintenance/orders/${detail.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "completed", notes: note }),
    });
    setDetail(null);
    setNote("");
    load();
  };

  const startScan = (a: Attraction) => {
    setScanning(a);
    setInspectItems([
      { name: "安全装置", result: "pass" },
      { name: "制动系统", result: "pass" },
      { name: "机械结构", result: "pass" },
      { name: "电气控制", result: "pass" },
      { name: "应急设备", result: "pass" },
    ]);
    setNote("");
  };

  const submitInspection = async () => {
    if (!scanning) return;
    const hasFail = inspectItems.some((i) => i.result === "fail");
    const status = hasFail ? "fault" : inspectItems.some((i) => i.result === "na") ? "warning" : "normal";
    await api("/api/maintenance/inspections", {
      method: "POST",
      body: JSON.stringify({
        attractionId: scanning.id,
        attractionName: scanning.name,
        inspectorId: user?.id,
        inspectorName: user?.name,
        status,
        items: inspectItems,
        remark: note,
      }),
    });
    setScanning(null);
    load();
  };

  const executePlan = async (p: MaintenancePlan) => {
    await api(`/api/maintenance/plans/${p.id}/execute`, { method: "POST" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { key: "orders", label: "维修工单", icon: Wrench, count: orders.filter((o) => o.status !== "completed").length },
          { key: "inspection", label: "扫码巡检", icon: ClipboardCheck, count: 0 },
          { key: "plans", label: "保养计划", icon: CalendarClock, count: plans.filter((p) => p.status !== "upcoming").length },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
                active ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow" : "glass text-white/70 hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              {t.count > 0 && <span className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] flex items-center justify-center ${active ? "bg-white/20" : "bg-danger-500/80 text-white"}`}>{t.count}</span>}
            </button>
          );
        })}
      </div>

      {tab === "orders" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {orders.map((o) => (
            <div key={o.id} className="glass-strong rounded-2xl p-5 card-hover cursor-pointer" onClick={() => setDetail(o)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`badge border ${statusColor[o.status]}`}>{statusLabel[o.status]}</span>
                  <span className={`badge ${priorityColor[o.priority]}`}>{priorityLabel[o.priority]}</span>
                </div>
                <span className="text-xs text-white/40">{typeLabel[o.type]}</span>
              </div>
              <div className="font-semibold mb-1">{o.attractionName}</div>
              <div className="text-sm text-white/60 line-clamp-2 min-h-[40px]">{o.description}</div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5 text-xs text-white/50">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(o.createdAt).toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {o.assigneeName || "待指派"}
                </div>
              </div>
              {o.status === "pending" && (
                <button
                  onClick={(e) => { e.stopPropagation(); accept(o); }}
                  className="btn btn-primary w-full mt-4 py-2 text-sm"
                >
                  接受工单
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "inspection" && (
        <div>
          <div className="glass-strong rounded-2xl p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-brand-400" />
              选择设备开始巡检
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {attractions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => startScan(a)}
                  className="glass rounded-xl p-4 text-left card-hover hover:bg-white/10"
                >
                  <div className="font-semibold text-sm truncate">{a.name}</div>
                  <div className="text-xs text-white/50 mt-1">运行时长 {a.runtimeHours}h</div>
                  <div className="text-xs text-white/40 mt-2 flex items-center gap-1">
                    <ScanLine className="w-3 h-3" />
                    点击扫码巡检
                  </div>
                </button>
              ))}
            </div>
          </div>
          {inspections.length > 0 && (
            <div className="glass-strong rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-success-400" />
                巡检历史
              </h3>
              <div className="space-y-2">
                {inspections.map((i) => (
                  <div key={i.id} className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      i.status === "normal" ? "bg-success-500/20" :
                      i.status === "warning" ? "bg-warning-500/20" : "bg-danger-500/20"
                    }`}>
                      {i.status === "normal" ? <CheckCircle className="w-5 h-5 text-success-500" /> :
                       i.status === "warning" ? <AlertCircle className="w-5 h-5 text-warning-500" /> :
                       <AlertCircle className="w-5 h-5 text-danger-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium">{i.attractionName}</div>
                      <div className="text-xs text-white/50">{i.remark || "无异常"}</div>
                    </div>
                    <div className="text-xs text-white/40">
                      {new Date(i.createdAt).toLocaleString("zh-CN")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "plans" && (
        <div className="glass-strong rounded-2xl p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/50 border-b border-white/10">
                  <th className="text-left py-3 px-4 font-medium">设备名称</th>
                  <th className="text-left py-3 px-4 font-medium">保养类型</th>
                  <th className="text-left py-3 px-4 font-medium">上次保养</th>
                  <th className="text-left py-3 px-4 font-medium">下次保养</th>
                  <th className="text-left py-3 px-4 font-medium">运行阈值</th>
                  <th className="text-left py-3 px-4 font-medium">状态</th>
                  <th className="text-right py-3 px-4 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 font-medium">{p.attractionName}</td>
                    <td className="py-3 px-4">
                      <span className="badge bg-brand-500/20 text-brand-400">
                        {p.type === "daily" ? "每日" : p.type === "weekly" ? "每周" : p.type === "monthly" ? "每月" : "每季度"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-white/60">{p.lastMaintenanceAt ? new Date(p.lastMaintenanceAt).toLocaleDateString("zh-CN") : "-"}</td>
                    <td className="py-3 px-4">
                      <div className={p.status === "overdue" ? "text-danger-500 font-medium" : p.status === "due" ? "text-accent-500 font-medium" : "text-white/70"}>
                        {new Date(p.nextMaintenanceAt).toLocaleDateString("zh-CN")}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/60">{p.runtimeThreshold} 小时</td>
                    <td className="py-3 px-4">
                      <span className={`badge ${
                        p.status === "overdue" ? "bg-danger-500/20 text-danger-500" :
                        p.status === "due" ? "bg-accent-500/20 text-accent-500" :
                        "bg-success-500/20 text-success-500"
                      }`}>
                        {p.status === "overdue" ? "已逾期" : p.status === "due" ? "即将到期" : "正常"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => executePlan(p)} className="btn btn-success py-1.5 px-3 text-xs">
                        执行保养
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setDetail(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-lg w-full animate-slideIn" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">工单详情</h3>
              <div className="flex items-center gap-2">
                <span className={`badge border ${statusColor[detail.status]}`}>{statusLabel[detail.status]}</span>
                <span className={`badge ${priorityColor[detail.priority]}`}>{priorityLabel[detail.priority]}</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="glass rounded-xl p-4">
                <div className="text-xs text-white/50 mb-1">设备</div>
                <div className="font-semibold">{detail.attractionName}</div>
              </div>
              <div className="glass rounded-xl p-4">
                <div className="text-xs text-white/50 mb-1">问题描述</div>
                <div className="text-sm">{detail.description}</div>
              </div>
              {detail.notes && (
                <div className="glass rounded-xl p-4 border border-success-500/20">
                  <div className="text-xs text-success-500 mb-1">处理记录</div>
                  <div className="text-sm">{detail.notes}</div>
                </div>
              )}
              {detail.status === "in_progress" && (
                <>
                  <div>
                    <label className="text-xs text-white/60 mb-1.5 block">处理备注</label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      className="input resize-none"
                      placeholder="请输入处理过程和结果..."
                    />
                  </div>
                  <button onClick={complete} className="btn btn-success w-full py-2.5">
                    完成工单
                  </button>
                </>
              )}
              <button onClick={() => setDetail(null)} className="btn btn-secondary w-full">关闭</button>
            </div>
          </div>
        </div>
      )}

      {scanning && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setScanning(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-lg w-full animate-slideIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-1">设备巡检</h3>
            <p className="text-white/60 text-sm mb-6">{scanning.name} · 运行 {scanning.runtimeHours}h</p>
            <div className="space-y-3 mb-5">
              {inspectItems.map((it, idx) => (
                <div key={idx} className="glass rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{it.name}</span>
                    <div className="flex gap-1">
                      {[
                        { k: "pass", label: "正常" },
                        { k: "fail", label: "异常" },
                        { k: "na", label: "不适用" },
                      ].map((r) => (
                        <button
                          key={r.k}
                          onClick={() => {
                            const n = [...inspectItems];
                            n[idx] = { ...n[idx], result: r.k as any };
                            setInspectItems(n);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs transition-all ${
                            it.result === r.k
                              ? r.k === "pass" ? "bg-success-500/30 text-success-500 border border-success-500/30"
                                : r.k === "fail" ? "bg-danger-500/30 text-danger-500 border border-danger-500/30"
                                : "bg-white/10 text-white/70 border border-white/20"
                              : "bg-white/5 text-white/50 hover:bg-white/10"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mb-5">
              <label className="text-xs text-white/60 mb-1.5 block">巡检备注</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="input resize-none" placeholder="如有异常请详细描述..." />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setScanning(null)} className="btn btn-secondary flex-1">取消</button>
              <button onClick={submitInspection} className="btn btn-primary flex-1">
                <ClipboardCheck className="w-4 h-4" />
                提交巡检
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
