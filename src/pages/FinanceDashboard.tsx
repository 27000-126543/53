import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from "recharts";
import { DollarSign, TrendingUp, Users, ShoppingBag, Utensils, Ticket } from "lucide-react";
import { api } from "@/store/app";
import type { DailyRevenue, RevenueByAttraction } from "@shared/types";

const COLORS = ["#3a63f5", "#f97316", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];

export default function FinanceDashboard() {
  const [daily, setDaily] = useState<DailyRevenue[]>([]);
  const [byAttraction, setByAttraction] = useState<RevenueByAttraction[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [days, setDays] = useState(14);

  useEffect(() => { load(); }, [days]);
  const load = async () => {
    const [d, b, s] = await Promise.all([
      api<DailyRevenue[]>(`/api/finance/daily?days=${days}`),
      api<RevenueByAttraction[]>("/api/finance/by-attraction"),
      api<any>("/api/finance/summary"),
    ]);
    setDaily(d);
    setByAttraction(b);
    setSummary(s);
  };

  const fmt = (n: number) => n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toLocaleString();
  const chartData = daily.map((d) => ({
    date: d.date.slice(5),
    门票: d.tickets,
    餐饮: d.dining,
    商品: d.merchandise,
    客流: d.visitorCount,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        {[7, 14, 30].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-4 py-2 rounded-xl text-sm transition-all ${
              days === d ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white" : "glass text-white/70 hover:bg-white/10"
            }`}
          >
            近{d}天
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">今日营收</span>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-3xl font-black font-display text-gradient">¥{fmt(summary.today || 0)}</div>
          <div className="text-xs text-success-500 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            较昨日 {summary.yesterdayTotal ? `+${(((summary.today - summary.yesterdayTotal) / summary.yesterdayTotal) * 100).toFixed(1)}%` : "--"}
          </div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">门票收入</span>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
              <Ticket className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-2xl font-black font-display">¥{fmt(summary.todayTickets || 0)}</div>
          <div className="text-xs text-white/50 mt-1">占今日 {summary.today ? ((summary.todayTickets / summary.today) * 100).toFixed(1) : 0}%</div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">餐饮收入</span>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-orange-700 flex items-center justify-center">
              <Utensils className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-2xl font-black font-display">¥{fmt(summary.todayDining || 0)}</div>
          <div className="text-xs text-white/50 mt-1">占今日 {summary.today ? ((summary.todayDining / summary.today) * 100).toFixed(1) : 0}%</div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">商品收入</span>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success-500 to-emerald-700 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-2xl font-black font-display">¥{fmt(summary.todayMerchandise || 0)}</div>
          <div className="text-xs text-white/50 mt-1">占今日 {summary.today ? ((summary.todayMerchandise / summary.today) * 100).toFixed(1) : 0}%</div>
        </div>
        <div className="glass-strong rounded-2xl p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">今日客流</span>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-700 flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-2xl font-black font-display">{(summary.todayVisitors || 0).toLocaleString()}</div>
          <div className="text-xs text-white/50 mt-1">本月累计 {(summary.monthVisitors || 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-400" />
            营收趋势
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} tickFormatter={(v) => fmt(v)} />
                <Tooltip
                  contentStyle={{ background: "rgba(15, 26, 61, 0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white" }}
                  formatter={(v: number) => [`¥${v.toLocaleString()}`, ""]}
                />
                <Legend wrapperStyle={{ color: "white" }} />
                <Bar dataKey="门票" stackId="a" fill="#3a63f5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="餐饮" stackId="a" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="商品" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-accent-400" />
            项目收入占比
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byAttraction}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="revenue"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: "rgba(255,255,255,0.3)" }}
                >
                  {byAttraction.map((_e, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "rgba(15, 26, 61, 0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white" }}
                  formatter={(v: number) => [`¥${v.toLocaleString()}`, "收入"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            客流趋势
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "rgba(15, 26, 61, 0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "white" }} />
                <Line type="monotone" dataKey="客流" stroke="#06b6d4" strokeWidth={3} dot={{ fill: "#06b6d4", strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-strong rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4">收入明细 TOP</h3>
          <div className="space-y-3">
            {byAttraction.slice(0, 6).map((a, i) => (
              <div key={a.attractionId} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold`} style={{ background: `${COLORS[i]}33`, color: COLORS[i] }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate">{a.name}</div>
                  <div className="h-1.5 mt-1 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${a.percentage * 3}%`, background: COLORS[i] }} />
                  </div>
                </div>
                <div className="text-sm font-semibold whitespace-nowrap">¥{fmt(a.revenue)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
