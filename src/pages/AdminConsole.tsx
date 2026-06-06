import { useEffect, useState } from "react";
import { Settings, Sliders, FileText, History, Users, DollarSign, AlertTriangle, ChevronRight, PlayCircle, BarChart3 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { api, useAppStore } from "@/store/app";
import type { PriceRule, CapacityRule, AdjustmentLog, MonthlyReport } from "@shared/types";

const COLORS = ["#3a63f5", "#f97316", "#10b981", "#8b5cf6"];

export default function AdminConsole() {
  const { user } = useAppStore();
  const [tab, setTab] = useState<"price" | "capacity" | "logs" | "report">("price");
  const [priceRule, setPriceRule] = useState<PriceRule | null>(null);
  const [capacityRules, setCapacityRules] = useState<CapacityRule[]>([]);
  const [logs, setLogs] = useState<AdjustmentLog[]>([]);
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [editing, setEditing] = useState(false);
  const [tempRule, setTempRule] = useState<PriceRule | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);
  const load = async () => {
    const [p, c, l, r] = await Promise.all([
      api<PriceRule>("/api/admin/price-rule"),
      api<CapacityRule[]>("/api/admin/capacity-rules"),
      api<AdjustmentLog[]>("/api/admin/logs"),
      api<MonthlyReport[]>("/api/admin/reports"),
    ]);
    setPriceRule(p);
    setTempRule(p);
    setCapacityRules(c);
    setLogs(l);
    setReports(r);
  };

  const savePrice = async () => {
    if (!tempRule) return;
    setSaving(true);
    try {
      await api("/api/admin/price-rule", {
        method: "PUT",
        body: JSON.stringify({ ...tempRule, reason }),
      });
      setEditing(false);
      setReason("");
      load();
    } finally {
      setSaving(false);
    }
  };

  const generateReport = async () => {
    await api("/api/admin/reports/generate", { method: "POST" });
    load();
  };

  const typeLabel = { capacity: "容量配置", price: "票价规则", schedule: "运营时间" };

  const latestReport = reports[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {latestReport && (
          <>
            <div className="glass-strong rounded-2xl p-5 card-hover xl:col-span-1">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-white/60">{latestReport.month} 客流</span>
                <Users className="w-5 h-5 text-brand-400" />
              </div>
              <div className="text-3xl font-black font-display">{latestReport.totalVisitors.toLocaleString()}</div>
              <div className="text-xs text-white/50 mt-1">日均 {latestReport.avgDailyVisitors.toLocaleString()} 人</div>
            </div>
            <div className="glass-strong rounded-2xl p-5 card-hover xl:col-span-1">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-white/60">{latestReport.month} 营收</span>
                <DollarSign className="w-5 h-5 text-accent-400" />
              </div>
              <div className="text-3xl font-black font-display text-gradient">¥{(latestReport.totalRevenue / 10000).toFixed(1)}万</div>
              <div className="text-xs text-white/50 mt-1">同比上月 +8.6%</div>
            </div>
            <div className="glass-strong rounded-2xl p-5 card-hover xl:col-span-1">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-white/60">{latestReport.month} 投诉</span>
                <AlertTriangle className="w-5 h-5 text-warning-500" />
              </div>
              <div className="text-3xl font-black font-display">{latestReport.complaintCount}</div>
              <div className="text-xs text-success-500 mt-1">投诉率 {(latestReport.complaintRate * 100).toFixed(2)}%</div>
            </div>
            <div className="glass-strong rounded-2xl p-5 card-hover xl:col-span-1 flex flex-col">
              <div className="text-sm text-white/60 mb-2">快捷操作</div>
              <button onClick={generateReport} className="btn btn-primary py-2 text-sm mt-auto">
                <FileText className="w-4 h-4" />
                立即生成月度报告
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {[
          { key: "price", label: "票价规则", icon: Sliders },
          { key: "capacity", label: "容量配置", icon: Settings },
          { key: "logs", label: "调整日志", icon: History },
          { key: "report", label: "运营报告", icon: BarChart3 },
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
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "price" && priceRule && tempRule && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-5 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-accent-400" />
                票价浮动规则配置
              </span>
              {!editing ? (
                <button onClick={() => setEditing(true)} className="btn btn-secondary py-1.5 px-4 text-sm">编辑</button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditing(false); setTempRule(priceRule); }}
                    className="btn btn-secondary py-1.5 px-4 text-sm"
                  >取消</button>
                  <button
                    onClick={savePrice}
                    disabled={saving}
                    className="btn btn-primary py-1.5 px-4 text-sm"
                  >{saving ? "保存中..." : "保存"}</button>
                </div>
              )}
            </h3>
            <div className="space-y-4">
              {[
                { key: "basePriceSingle", label: "单日票基础价", suffix: "元" },
                { key: "basePriceMulti", label: "多日票基础价", suffix: "元" },
                { key: "basePriceAnnual", label: "年卡基础价", suffix: "元" },
                { key: "holidayMultiplier", label: "节假日系数", suffix: "x", step: 0.05 },
                { key: "weekendMultiplier", label: "周末系数", suffix: "x", step: 0.05 },
                { key: "peakHourMultiplier", label: "高峰时段系数", suffix: "x", step: 0.05 },
                { key: "weatherBadMultiplier", label: "恶劣天气系数", suffix: "x", step: 0.05 },
              ].map((f) => (
                <div key={f.key}>
                  <label className="text-xs text-white/60 mb-1.5 block flex justify-between">
                    <span>{f.label}</span>
                    <span className="text-white/80 font-medium">
                      {tempRule[f.key as keyof PriceRule]}{f.suffix}
                    </span>
                  </label>
                  <input
                    type="number"
                    step={(f as any).step || 1}
                    disabled={!editing}
                    value={tempRule[f.key as keyof PriceRule] as number}
                    onChange={(e) => setTempRule({ ...tempRule, [f.key]: parseFloat(e.target.value) })}
                    className={editing ? "input" : "input bg-white/[0.02] text-white/70 cursor-not-allowed"}
                  />
                </div>
              ))}
              {editing && (
                <div>
                  <label className="text-xs text-white/60 mb-1.5 block">调整原因（将记录到日志）</label>
                  <input value={reason} onChange={(e) => setReason(e.target.value)} className="input" placeholder="请说明调整原因..." />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-strong rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">票价计算预览</h3>
              <div className="space-y-3">
                {[
                  { label: "工作日 · 晴 · 低峰", mult: 1, priceKey: "basePriceSingle" as const },
                  { label: "周末 · 多云 · 适中", mult: tempRule.weekendMultiplier, priceKey: "basePriceSingle" as const },
                  { label: "节假日 · 晴 · 高峰", mult: tempRule.holidayMultiplier * tempRule.peakHourMultiplier, priceKey: "basePriceSingle" as const },
                  { label: "恶劣天气 · 低峰", mult: tempRule.weatherBadMultiplier, priceKey: "basePriceSingle" as const },
                ].map((s, i) => (
                  <div key={i} className="glass rounded-xl p-4 flex items-center justify-between">
                    <div className="text-sm">{s.label}</div>
                    <div className="text-lg font-bold text-gradient">¥{Math.round(tempRule[s.priceKey] * s.mult)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "capacity" && (
        <div className="glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-400" />
            项目容量配置
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/50 border-b border-white/10">
                  <th className="text-left py-3 px-4 font-medium">项目名称</th>
                  <th className="text-left py-3 px-4 font-medium">最大承载量</th>
                  <th className="text-left py-3 px-4 font-medium">客流预警阈值(%)</th>
                  <th className="text-left py-3 px-4 font-medium">快速通行证配额</th>
                </tr>
              </thead>
              <tbody>
                {capacityRules.map((r) => (
                  <tr key={r.attractionId} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 font-medium">{r.attractionName}</td>
                    <td className="py-3 px-4">{r.maxCapacity} 人/小时</td>
                    <td className="py-3 px-4">
                      <span className={`badge ${r.densityThreshold > 85 ? "bg-danger-500/20 text-danger-500" : "bg-warning-500/20 text-warning-500"}`}>
                        {r.densityThreshold}%
                      </span>
                    </td>
                    <td className="py-3 px-4">{r.fastPassQuota} 张/天</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "logs" && (
        <div className="glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-brand-400" />
            系统调整日志
          </h3>
          <div className="relative">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-brand-500/50 via-white/10 to-accent-500/50" />
            <div className="space-y-1">
              {logs.map((l) => (
                <div key={l.id} className="relative pl-12 py-3">
                  <div className="absolute left-0 top-3.5 w-8 h-8 rounded-xl glass flex items-center justify-center">
                    {l.type === "price" ? <DollarSign className="w-4 h-4 text-accent-400" /> :
                     l.type === "capacity" ? <Users className="w-4 h-4 text-brand-400" /> :
                     <PlayCircle className="w-4 h-4 text-success-400" />}
                  </div>
                  <div className="glass rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`badge ${
                        l.type === "price" ? "bg-accent-500/20 text-accent-500" :
                        l.type === "capacity" ? "bg-brand-500/20 text-brand-400" :
                        "bg-success-500/20 text-success-500"
                      }`}>{typeLabel[l.type as keyof typeof typeLabel]}</span>
                      <span className="text-sm font-medium">{l.reason}</span>
                    </div>
                    <div className="text-xs text-white/50 flex items-center gap-2 mt-2">
                      <span>操作人：{l.operatorName}</span>
                      <span>·</span>
                      <span>{new Date(l.createdAt).toLocaleString("zh-CN")}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "report" && latestReport && (
        <div className="space-y-6">
          {reports.map((rep) => (
            <div key={rep.id} className="glass-strong rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                <div>
                  <h3 className="text-2xl font-bold font-display">{rep.month} 运营月度报告</h3>
                  <p className="text-sm text-white/50 mt-1">生成于 {new Date(rep.generatedAt).toLocaleString("zh-CN")}</p>
                </div>
                <FileText className="w-10 h-10 text-brand-400" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-accent-400" />
                    收入构成
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={rep.revenueBreakdown}
                          cx="50%" cy="50%"
                          innerRadius={50} outerRadius={90}
                          paddingAngle={2}
                          dataKey="amount"
                          nameKey="category"
                          label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                          labelLine={{ stroke: "rgba(255,255,255,0.3)" }}
                        >
                          {rep.revenueBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip
                          contentStyle={{ background: "rgba(15, 26, 61, 0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white" }}
                          formatter={(v: number) => [`¥${(v / 10000).toFixed(1)}万`, ""]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-400" />
                    热门项目 TOP 5
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rep.topAttractions} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis type="number" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 10000).toFixed(1)}万`} />
                        <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} width={90} />
                        <Tooltip contentStyle={{ background: "rgba(15, 26, 61, 0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white" }} />
                        <Bar dataKey="visitors" fill="#3a63f5" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
                <div className="glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50">总客流</div>
                  <div className="text-2xl font-black font-display mt-1">{rep.totalVisitors.toLocaleString()}</div>
                </div>
                <div className="glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50">总收入</div>
                  <div className="text-2xl font-black font-display mt-1 text-gradient">¥{(rep.totalRevenue / 10000).toFixed(0)}万</div>
                </div>
                <div className="glass rounded-xl p-4 text-center">
                  <div className="text-xs text-white/50">投诉率</div>
                  <div className="text-2xl font-black font-display mt-1 text-success-500">{(rep.complaintRate * 100).toFixed(2)}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
