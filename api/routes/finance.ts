import { Router } from "express";
import { db } from "../data/store.js";

const router = Router();

router.get("/daily", (req, res) => {
  const days = parseInt(req.query.days as string) || 14;
  res.json(db.dailyRevenues.slice(-days));
});

router.get("/by-attraction", (_req, res) => {
  res.json(db.revenueByAttraction);
});

router.get("/summary", (_req, res) => {
  const today = db.dailyRevenues[db.dailyRevenues.length - 1];
  const yesterday = db.dailyRevenues[db.dailyRevenues.length - 2];
  const monthTotal = db.dailyRevenues.slice(-30).reduce((s, r) => s + r.total, 0);
  const monthVisitors = db.dailyRevenues.slice(-30).reduce((s, r) => s + r.visitorCount, 0);
  res.json({
    today: today?.total || 0,
    todayTickets: today?.tickets || 0,
    todayDining: today?.dining || 0,
    todayMerchandise: today?.merchandise || 0,
    todayVisitors: today?.visitorCount || 0,
    yesterdayTotal: yesterday?.total || 0,
    monthTotal,
    monthVisitors,
  });
});

export default router;
