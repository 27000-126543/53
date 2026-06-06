import { Router } from "express";
import { db } from "../data/store.js";
import type { Attraction, Reservation, ZoneDensity, DispatchSuggestion } from "@shared/types";

const router = Router();

router.get("/attractions", (_req, res) => {
  res.json(db.attractions);
});

router.get("/attractions/:id", (req, res) => {
  const a = db.attractions.find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: "未找到项目" });
  res.json(a);
});

router.put("/attractions/:id", (req, res) => {
  const idx = db.attractions.findIndex((x) => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到项目" });
  db.attractions[idx] = { ...db.attractions[idx], ...req.body };
  res.json(db.attractions[idx]);
});

router.get("/attractions/:id/wait-time", (req, res) => {
  const a = db.attractions.find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: "未找到项目" });
  res.json({ waitTime: a.waitTime, capacity: a.capacity, currentLoad: a.currentLoad });
});

router.get("/route/recommend", (req, res) => {
  const zone = (req.query.zone as string) || "";
  const available = db.attractions.filter((a) => a.status === "open" && (!zone || a.location.zone === zone));
  const sorted = available
    .slice()
    .sort((a, b) => {
      const scoreA = (a.thrillLevel * 10 - a.waitTime) + (a.fastPassAvailable ? 15 : 0);
      const scoreB = (b.thrillLevel * 10 - b.waitTime) + (b.fastPassAvailable ? 15 : 0);
      return scoreB - scoreA;
    })
    .slice(0, 6);
  res.json({
    estimatedTotalTime: sorted.reduce((s, a) => s + a.waitTime + 30, 0),
    route: sorted.map((a) => ({
      id: a.id,
      name: a.name,
      zone: a.location.zone,
      waitTime: a.waitTime,
      fastPassAvailable: a.fastPassAvailable,
      suggestedTime: "",
    })),
  });
});

router.get("/reservations", (req, res) => {
  const userId = req.query.userId as string;
  let list = db.reservations;
  if (userId) list = list.filter((r) => r.userId === userId);
  res.json(list);
});

router.post("/reservations", (req, res) => {
  const { userId, ticketId, attractionId, timeSlot } = req.body;
  const attraction = db.attractions.find((a) => a.id === attractionId);
  if (!attraction) return res.status(404).json({ error: "未找到项目" });
  if (!attraction.fastPassAvailable) return res.status(400).json({ error: "该项目暂不支持快速通行证" });

  const rule = db.capacityRules.find((r) => r.attractionId === attractionId);
  const quota = rule?.fastPassQuota || 100;
  const slotCount = db.reservations.filter((r) => r.attractionId === attractionId && r.timeSlot === timeSlot && r.status !== "cancelled" && r.status !== "expired").length;

  let status: Reservation["status"] = "confirmed";
  let waitlistPosition: number | undefined;
  if (slotCount >= quota) {
    status = "waitlist";
    waitlistPosition = db.reservations.filter((r) => r.attractionId === attractionId && r.status === "waitlist").length + 1;
  }

  const reservation: Reservation = {
    id: db.genId("r"),
    ticketId,
    userId,
    attractionId,
    attractionName: attraction.name,
    timeSlot,
    status,
    waitlistPosition,
    createdAt: new Date().toISOString(),
  };
  db.reservations.unshift(reservation);

  const notification = {
    id: db.genId("n"),
    type: "reservation" as const,
    title: status === "confirmed" ? "快速通行证预约成功" : "已加入候补排队",
    content: `${attraction.name} ${timeSlot} 时段${status === "confirmed" ? "已确认" : `候补第${waitlistPosition}位`}`,
    targetUserId: userId,
    read: false,
    createdAt: new Date().toISOString(),
    link: "/visitor/play",
  };
  db.notifications.unshift(notification);
  db.publish("notifications", notification);

  res.json(reservation);
});

router.post("/reservations/:id/cancel", (req, res) => {
  const r = db.reservations.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: "未找到预约" });
  r.status = "cancelled";
  res.json(r);
});

router.get("/zones/density", (_req, res) => {
  res.json(db.zoneDensities);
});

router.get("/dispatch/suggestions", (_req, res) => {
  res.json(db.dispatchSuggestions);
});

router.post("/dispatch/suggestions", (req, res) => {
  const suggestion: DispatchSuggestion = { id: db.genId("ds"), createdAt: new Date().toISOString(), ...req.body };
  db.dispatchSuggestions.unshift(suggestion);
  res.json(suggestion);
});

export default router;
