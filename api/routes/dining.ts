import { Router } from "express";
import { db } from "../data/store.js";
import type { DiningOrder } from "@shared/types";

const router = Router();

router.get("/menu", (_req, res) => {
  res.json(db.menuItems);
});

router.get("/orders", (req, res) => {
  const userId = req.query.userId as string;
  let list = db.diningOrders;
  if (userId) list = list.filter((o) => o.userId === userId);
  res.json(list);
});

router.post("/orders", (req, res) => {
  const { userId, items, location } = req.body;
  const parsedItems = items.map((it: { menuItemId: string; quantity: number }) => {
    const menu = db.menuItems.find((m) => m.id === it.menuItemId)!;
    return { menuItemId: menu.id, name: menu.name, quantity: it.quantity, price: menu.price };
  });
  const totalAmount = parsedItems.reduce((s: number, it: { price: number; quantity: number }) => s + it.price * it.quantity, 0);
  const totalPrepTime = parsedItems.reduce((s: number, it: { menuItemId: string; quantity: number }) => {
    const menu = db.menuItems.find((m) => m.id === it.menuItemId)!;
    return s + menu.prepTime * it.quantity;
  }, 0);
  const queueCount = db.diningOrders.filter((o) => o.status === "pending" || o.status === "preparing").length;
  const now = new Date();
  const pickDate = new Date(now.getTime() + (totalPrepTime + queueCount * 2) * 60000);
  const formatTime = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const recommendedDate = new Date(pickDate.getTime() + 3 * 60000);

  const order: DiningOrder = {
    id: db.genId("do"),
    userId,
    items: parsedItems,
    totalAmount,
    status: "preparing",
    pickupTime: formatTime(pickDate),
    recommendedPickupTime: formatTime(recommendedDate),
    location: location || "西区餐厅",
    createdAt: now.toISOString(),
    queuePosition: queueCount + 1,
  };
  db.diningOrders.unshift(order);

  const today = new Date().toISOString().slice(0, 10);
  const todayRev = db.dailyRevenues.find((r) => r.date === today);
  if (todayRev) {
    todayRev.dining += totalAmount;
    todayRev.total += totalAmount;
  }

  res.json(order);
});

router.post("/orders/:id/pickup", (req, res) => {
  const order = db.diningOrders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "未找到订单" });
  order.status = "picked_up";
  res.json(order);
});

export default router;
