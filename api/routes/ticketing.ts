import { Router } from "express";
import { db } from "../data/store.js";
import type { Ticket, TicketType, PriceInfo } from "@shared/types";

const router = Router();

function isHoliday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const day = d.getDay();
  const m = d.getMonth() + 1;
  const dayNum = d.getDate();
  if (day === 0 || day === 6) return true;
  const holidays = [
    "1-1", "1-28", "1-29", "1-30", "1-31", "2-1", "2-2", "2-3",
    "4-4", "4-5", "4-6", "5-1", "5-2", "5-3", "5-4", "5-5",
    "6-1", "6-10", "9-15", "9-16", "9-17", "10-1", "10-2", "10-3", "10-4", "10-5", "10-6", "10-7",
  ];
  return holidays.includes(`${m}-${dayNum}`);
}

function getCrowdLevelFromHistory(dateStr: string): { level: PriceInfo["crowdLevel"]; avgVisitors: number } {
  const target = new Date(dateStr);
  const targetDay = target.getDay();
  const isTargetHoliday = isHoliday(dateStr);

  const relevant = db.dailyRevenues.filter((r) => {
    const d = new Date(r.date);
    if (isTargetHoliday) {
      return d.getDay() === 0 || d.getDay() === 6 || isHoliday(r.date);
    }
    return d.getDay() === targetDay && !isHoliday(r.date);
  });

  const dataPoints = relevant.length > 0 ? relevant : db.dailyRevenues;
  const avgVisitors = Math.round(
    dataPoints.reduce((s, r) => s + r.visitorCount, 0) / Math.max(1, dataPoints.length)
  );
  const allAvg = Math.round(
    db.dailyRevenues.reduce((s, r) => s + r.visitorCount, 0) / Math.max(1, db.dailyRevenues.length)
  );

  const ratio = avgVisitors / Math.max(1, allAvg);
  let level: PriceInfo["crowdLevel"];
  if (ratio < 0.75) level = "low";
  else if (ratio < 1.0) level = "medium";
  else if (ratio < 1.3) level = "high";
  else level = "extreme";

  return { level, avgVisitors };
}

function getWeather(): string {
  const weathers = ["晴", "多云", "阴", "小雨", "雷阵雨"];
  const seed = new Date().getDate() + new Date().getHours();
  return weathers[seed % weathers.length];
}

router.get("/price", (req, res) => {
  const date = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const ticketType = (req.query.type as TicketType) || "single";
  const holiday = isHoliday(date);
  const { level: crowdLevel, avgVisitors } = getCrowdLevelFromHistory(date);
  const weather = getWeather();
  const rule = db.priceRule;

  let base = rule.basePriceSingle;
  if (ticketType === "multi") base = rule.basePriceMulti;
  if (ticketType === "annual") base = rule.basePriceAnnual;

  let price = base;
  const factors = {
    holidayMultiplier: holiday ? rule.holidayMultiplier : 1,
    weatherMultiplier: ["小雨", "雷阵雨"].includes(weather) ? rule.weatherBadMultiplier : 1,
    crowdMultiplier: crowdLevel === "high" ? 1.05 : crowdLevel === "extreme" ? rule.peakHourMultiplier : crowdLevel === "medium" ? 1.02 : 1,
  };
  price = Math.round(price * factors.holidayMultiplier * factors.weatherMultiplier * factors.crowdMultiplier);

  res.json({
    basePrice: base,
    currentPrice: price,
    factors,
    weather,
    isHoliday: holiday,
    crowdLevel,
    avgVisitors,
  } as PriceInfo & { avgVisitors: number });
});

router.get("/tickets", (req, res) => {
  const userId = req.query.userId as string;
  let tickets = db.tickets;
  if (userId) tickets = tickets.filter((t) => t.userId === userId);
  res.json(tickets);
});

router.get("/tickets/:id", (req, res) => {
  const ticket = db.tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: "未找到门票" });
  res.json(ticket);
});

router.post("/tickets", (req, res) => {
  const { userId, type, visitorName, visitorIdCard } = req.body;
  const priceInfo = req.body.priceInfo as PriceInfo | undefined;
  const today = new Date().toISOString().slice(0, 10);
  let validFrom = today;
  let validTo = today;
  if (type === "multi") {
    validTo = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  } else if (type === "annual") {
    validTo = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  }
  const price = priceInfo?.currentPrice || db.priceRule.basePriceSingle;
  const base = priceInfo?.basePrice || db.priceRule.basePriceSingle;
  const ticket: Ticket = {
    id: db.genId("t"),
    userId,
    type: type as TicketType,
    price,
    originalPrice: base,
    qrCode: `TK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    validFrom,
    validTo,
    status: "unused",
    createdAt: new Date().toISOString(),
    visitorName,
    visitorIdCard,
  };
  db.tickets.unshift(ticket);

  const notification = {
    id: db.genId("n"),
    type: "ticket" as const,
    title: "购票成功",
    content: `您购买的${type === "single" ? "单日票" : type === "multi" ? "多日票" : "年卡"}已生效，电子门票已生成`,
    targetUserId: userId,
    read: false,
    createdAt: new Date().toISOString(),
    link: "/visitor",
  };
  db.notifications.unshift(notification);
  db.publish("notifications", notification);

  const todayRev = db.dailyRevenues.find((r) => r.date === today);
  if (todayRev) {
    todayRev.tickets += price;
    todayRev.total += price;
    todayRev.visitorCount += 1;
  }

  res.json(ticket);
});

router.post("/tickets/:id/use", (req, res) => {
  const ticket = db.tickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: "未找到门票" });
  if (ticket.status !== "unused") return res.status(400).json({ error: "门票状态异常" });
  ticket.status = "used";
  res.json(ticket);
});

export default router;
