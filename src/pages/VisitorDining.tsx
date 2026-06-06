import { useEffect, useState } from "react";
import { UtensilsCrossed, Clock, Plus, Minus, ShoppingCart, Timer, MapPin, CheckCircle } from "lucide-react";
import { api, useAppStore } from "@/store/app";
import type { MenuItem, DiningOrder } from "@shared/types";

type Cart = Record<string, number>;

export default function VisitorDining() {
  const { user } = useAppStore();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<DiningOrder[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const [m, o] = await Promise.all([
      api<MenuItem[]>("/api/dining/menu"),
      api<DiningOrder[]>(`/api/dining/orders?userId=${user?.id}`),
    ]);
    setMenu(m);
    setOrders(o);
  };

  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const sub = (id: string) => setCart((c) => {
    const n = (c[id] || 0) - 1;
    const nc = { ...c };
    if (n <= 0) delete nc[id]; else nc[id] = n;
    return nc;
  });

  const totalQty = Object.values(cart).reduce((s, n) => s + n, 0);
  const totalAmount = Object.entries(cart).reduce((s, [id, qty]) => {
    const m = menu.find((x) => x.id === id);
    return s + (m?.price || 0) * qty;
  }, 0);
  const totalPrep = Object.entries(cart).reduce((s, [id, qty]) => {
    const m = menu.find((x) => x.id === id);
    return s + (m?.prepTime || 0) * qty;
  }, 0);

  const placeOrder = async () => {
    if (totalQty === 0) return;
    setSubmitting(true);
    try {
      const items = Object.entries(cart).map(([menuItemId, quantity]) => ({ menuItemId, quantity }));
      await api("/api/dining/orders", {
        method: "POST",
        body: JSON.stringify({ userId: user?.id, items, location: "西区餐厅" }),
      });
      setCart({});
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const categories = Array.from(new Set(menu.map((m) => m.category)));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {categories.map((cat) => (
            <div key={cat} className="glass-strong rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-accent-400" />
                {cat}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {menu.filter((m) => m.category === cat).map((m) => (
                  <div key={m.id} className={`glass rounded-xl p-4 card-hover ${!m.available ? "opacity-50" : ""}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-semibold">{m.name}</div>
                        <div className="text-xs text-white/50 mt-0.5">{m.description}</div>
                        <div className="text-xs text-white/40 mt-2 flex items-center gap-1">
                          <Timer className="w-3 h-3" />
                          制作时间约 {m.prepTime} 分钟
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-accent-400">¥{m.price}</div>
                      </div>
                    </div>
                    {m.available ? (
                      <div className="flex items-center justify-end mt-3 gap-2">
                        {(cart[m.id] || 0) > 0 && (
                          <>
                            <button onClick={() => sub(m.id)} className="w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/10">
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-6 text-center font-semibold">{cart[m.id]}</span>
                          </>
                        )}
                        <button onClick={() => add(m.id)} className="w-8 h-8 rounded-full bg-gradient-to-r from-accent-600 to-accent-500 flex items-center justify-center hover:shadow-lg">
                          <Plus className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-danger-500 mt-3 text-right">暂不可售</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="glass-strong rounded-2xl p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-accent-400" />
              购物车
              {totalQty > 0 && <span className="ml-auto badge bg-accent-500 text-white">{totalQty}件</span>}
            </h3>
            {totalQty === 0 ? (
              <div className="text-center py-10 text-white/40 text-sm">购物车是空的</div>
            ) : (
              <>
                <div className="space-y-2 mb-4 max-h-64 overflow-y-auto pr-1">
                  {Object.entries(cart).map(([id, qty]) => {
                    const m = menu.find((x) => x.id === id)!;
                    return (
                      <div key={id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div className="text-sm">
                          <div>{m.name}</div>
                          <div className="text-xs text-white/50">¥{m.price} × {qty}</div>
                        </div>
                        <div className="font-semibold">¥{m.price * qty}</div>
                      </div>
                    );
                  })}
                </div>
                {totalPrep > 0 && (
                  <div className="glass rounded-xl p-3 mb-4 flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-accent-400" />
                    <span>预计制作 <b>{totalPrep}</b> 分钟，建议 <b className="text-accent-400">错峰取餐</b></span>
                  </div>
                )}
                <div className="border-t border-white/10 pt-4 mb-4">
                  <div className="flex justify-between items-baseline">
                    <span>合计</span>
                    <span className="text-2xl font-black text-gradient">¥{totalAmount}</span>
                  </div>
                </div>
                <button onClick={placeOrder} disabled={submitting} className="btn btn-accent w-full py-3">
                  {submitting ? "提交中..." : "提交点餐"}
                </button>
              </>
            )}
          </div>

          {orders.length > 0 && (
            <div className="glass-strong rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-success-400" />
                我的订单
              </h3>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`badge ${
                        o.status === "picked_up" ? "bg-white/10 text-white/60" :
                        o.status === "ready" ? "bg-success-500/20 text-success-500" :
                        "bg-accent-500/20 text-accent-500"
                      }`}>
                        {o.status === "preparing" ? "制作中" : o.status === "ready" ? "待取餐" : o.status === "picked_up" ? "已完成" : "排队中"}
                      </span>
                      <span className="text-lg font-bold text-accent-400">¥{o.totalAmount}</span>
                    </div>
                    <div className="text-sm text-white/70 space-y-0.5">
                      {o.items.map((it) => (
                        <div key={it.menuItemId}>{it.name} × {it.quantity}</div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/5 text-xs text-white/50 space-y-1">
                      <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{o.location}</div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        预计取餐 <b className="text-accent-400">{o.recommendedPickupTime}</b>（建议 {o.pickupTime} 后前往）
                      </div>
                      {o.queuePosition && o.status === "preparing" && (
                        <div>当前排队第 {o.queuePosition} 位</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
