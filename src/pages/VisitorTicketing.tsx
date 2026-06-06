import { useEffect, useState } from "react";
import { Ticket as TicketIcon, Calendar, CloudSun, Users, CreditCard, Check, QrCode, Clock } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { PriceInfo, Ticket, TicketType } from "@shared/types";

const ticketTypes: { key: TicketType; label: string; desc: string; recommended?: boolean }[] = [
  { key: "single", label: "单日票", desc: "当日无限次游玩，适合短途体验" },
  { key: "multi", label: "三日票", desc: "连续三天入园，深度畅玩", recommended: true },
  { key: "annual", label: "年卡", desc: "365天不限次，尊享会员权益" },
];

const crowdColors = {
  low: "bg-success-500/20 text-success-500 border-success-500/30",
  medium: "bg-warning-500/20 text-warning-500 border-warning-500/30",
  high: "bg-accent-500/20 text-accent-500 border-accent-500/30",
  extreme: "bg-danger-500/20 text-danger-500 border-danger-500/30",
};
const crowdLabel = { low: "客流较少", medium: "客流适中", high: "客流较多", extreme: "客流爆满" };

export default function VisitorTicketing() {
  const { user } = useAppStore();
  const [type, setType] = useState<TicketType>("multi");
  const [date] = useState(new Date().toISOString().slice(0, 10));
  const [price, setPrice] = useState<PriceInfo | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState<Ticket | null>(null);
  const [visitorName, setVisitorName] = useState(user?.name || "");

  useEffect(() => {
    loadPrice();
    loadTickets();
  }, [type, date]);

  const loadPrice = async () => {
    try {
      const data = await api<PriceInfo>(`/api/ticketing/price?type=${type}&date=${date}`);
      setPrice(data);
    } catch {}
  };
  const loadTickets = async () => {
    try {
      const data = await api<Ticket[]>(`/api/ticketing/tickets?userId=${user?.id}`);
      setTickets(data);
    } catch {}
  };

  const buy = async () => {
    setLoading(true);
    try {
      const t = await api<Ticket>("/api/ticketing/tickets", {
        method: "POST",
        body: JSON.stringify({ userId: user?.id, type, priceInfo: price, visitorName, visitorIdCard: "110101199001011234" }),
      });
      setShowQR(t);
      loadTickets();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-strong rounded-2xl p-6 card-hover">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand-400" />
                选择游玩日期
              </h3>
              <div className="flex items-center gap-3">
                {price && (
                  <>
                    <span className={`badge border ${price.isHoliday ? "bg-accent-500/20 text-accent-500 border-accent-500/30" : "bg-white/5 text-white/70 border-white/10"}`}>
                      {price.isHoliday ? "节假日/周末" : "工作日"}
                    </span>
                    <span className="badge border bg-white/5 text-white/70 border-white/10 flex items-center gap-1">
                      <CloudSun className="w-3 h-3" />
                      {price.weather}
                    </span>
                    {price && (
                      <span className={`badge border ${crowdColors[price.crowdLevel]}`}>
                        <Users className="w-3 h-3" />
                        {crowdLabel[price.crowdLevel]}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
            <input type="date" value={date} readOnly className="input max-w-xs" />
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TicketIcon className="w-5 h-5 text-brand-400" />
              选择票种套餐
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ticketTypes.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setType(t.key)}
                  className={`relative p-5 rounded-2xl text-left transition-all card-hover ${
                    type === t.key
                      ? "bg-gradient-to-br from-brand-600/40 to-brand-800/20 border-2 border-brand-500"
                      : "glass border-2 border-transparent hover:border-white/20"
                  }`}
                >
                  {t.recommended && (
                    <span className="absolute top-3 right-3 badge bg-accent-500/90 text-white text-[10px]">推荐</span>
                  )}
                  <div className="text-lg font-bold">{t.label}</div>
                  <div className="text-sm text-white/60 mt-1 min-h-[40px]">{t.desc}</div>
                  {price && type === t.key && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-gradient">¥{price.currentPrice}</span>
                        <span className="text-sm text-white/40 line-through">¥{price.basePrice}</span>
                      </div>
                      <div className="text-xs text-success-500 mt-1">
                        动态定价优惠 ¥{price.basePrice - price.currentPrice}
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {price && (
            <div className="glass rounded-2xl p-5">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent-400" />
                票价构成说明
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="glass rounded-xl p-3">
                  <div className="text-white/50 text-xs">基础票价</div>
                  <div className="text-lg font-semibold mt-1">¥{price.basePrice}</div>
                </div>
                <div className="glass rounded-xl p-3">
                  <div className="text-white/50 text-xs">节假日系数</div>
                  <div className="text-lg font-semibold mt-1">×{price.factors.holidayMultiplier}</div>
                </div>
                <div className="glass rounded-xl p-3">
                  <div className="text-white/50 text-xs">天气系数</div>
                  <div className="text-lg font-semibold mt-1">×{price.factors.weatherMultiplier}</div>
                </div>
                <div className="glass rounded-xl p-3">
                  <div className="text-white/50 text-xs">客流系数</div>
                  <div className="text-lg font-semibold mt-1">×{price.factors.crowdMultiplier}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass-strong rounded-2xl p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-5 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-accent-400" />
              订单确认
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-white/60 mb-1.5 block">游客姓名</label>
                <input value={visitorName} onChange={(e) => setVisitorName(e.target.value)} className="input" placeholder="请输入姓名" />
              </div>
              <div className="glass rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">票种</span>
                  <span>{ticketTypes.find((x) => x.key === type)?.label}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">日期</span>
                  <span>{date}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">数量</span>
                  <span>×1</span>
                </div>
                <div className="border-t border-white/10 pt-3 flex justify-between items-baseline">
                  <span>应付金额</span>
                  <span className="text-2xl font-black text-gradient">¥{price?.currentPrice || "--"}</span>
                </div>
              </div>
              <button onClick={buy} disabled={loading || !price} className="btn btn-accent w-full py-3">
                {loading ? "处理中..." : "立即支付"}
              </button>
              <p className="text-xs text-white/40 text-center">支付后自动生成电子门票二维码</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-strong rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <QrCode className="w-5 h-5 text-success-400" />
          我的门票
        </h3>
        {tickets.length === 0 ? (
          <div className="text-center py-10 text-white/40">暂无门票记录，快去购票吧~</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tickets.map((t) => (
              <div key={t.id} className="glass rounded-2xl p-5 card-hover cursor-pointer" onClick={() => setShowQR(t)}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold">{ticketTypes.find((x) => x.key === t.type)?.label}</div>
                    <div className="text-xs text-white/50 mt-0.5">{t.validFrom} ~ {t.validTo}</div>
                  </div>
                  <span className={`badge ${
                    t.status === "unused" ? "bg-success-500/20 text-success-500" :
                    t.status === "used" ? "bg-white/10 text-white/60" :
                    "bg-danger-500/20 text-danger-500"
                  }`}>
                    {t.status === "unused" ? "未使用" : t.status === "used" ? "已入园" : "已过期"}
                  </span>
                </div>
                <div className="bg-white/95 rounded-xl p-4 flex items-center justify-center">
                  <div className="w-full aspect-square max-w-[140px] bg-black grid grid-cols-10 gap-0 p-2 rounded-lg">
                    {Array.from({ length: 100 }).map((_, i) => (
                      <div key={i} className={`${
                        [0,1,2,3,4,5,6,7,8,9,10,19,20,29,30,39,40,49,50,59,60,69,70,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,14,15,24,25,74,75,84,85].includes(i)
                          ? "bg-white" : Math.random() > 0.5 ? "bg-black" : "bg-white"
                      }`} style={{ aspectRatio: 1 }} />
                    ))}
                  </div>
                </div>
                <div className="mt-3 text-xs text-white/50 font-mono text-center">{t.qrCode}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showQR && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setShowQR(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-sm w-full animate-slideIn" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <Check className="w-12 h-12 text-success-500 mx-auto mb-3" />
              <h3 className="text-xl font-bold">门票二维码</h3>
              <p className="text-sm text-white/60 mt-1">请在入园闸机处扫码</p>
            </div>
            <div className="bg-white rounded-2xl p-6 my-6">
              <div className="aspect-square bg-black grid grid-cols-12 gap-0 p-3 rounded-xl">
                {Array.from({ length: 144 }).map((_, i) => (
                  <div key={i} className={`${
                    i < 36 || i >= 108 || i % 12 < 3 || i % 12 >= 9
                      ? (Math.random() > 0.4 ? "bg-black" : "bg-white")
                      : "bg-white"
                  }`} style={{ aspectRatio: 1 }} />
                ))}
              </div>
            </div>
            <div className="text-center space-y-1">
              <div className="font-mono text-sm">{showQR.qrCode}</div>
              <div className="text-sm text-white/70">{ticketTypes.find((x) => x.key === showQR.type)?.label} · {showQR.visitorName || "游客"}</div>
              <div className="text-xs text-white/50">有效期：{showQR.validFrom} ~ {showQR.validTo}</div>
            </div>
            <button onClick={() => setShowQR(null)} className="btn btn-secondary w-full mt-6">关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}
