import { Router } from "express";
import { db } from "../data/store.js";
import type { PriceRule, CapacityRule, AdjustmentLog, MonthlyReport } from "@shared/types";

const router = Router();

router.get("/price-rule", (_req, res) => {
  res.json(db.priceRule);
});

router.put("/price-rule", (req, res) => {
  const before = { ...db.priceRule };
  db.priceRule = { ...db.priceRule, ...req.body };
  const log: AdjustmentLog = {
    id: db.genId("al"),
    type: "price",
    operatorId: "u5",
    operatorName: "陈总",
    before,
    after: { ...db.priceRule },
    reason: req.body.reason || "调整票价规则",
    createdAt: new Date().toISOString(),
  };
  db.adjustmentLogs.unshift(log);
  db.publish("notifications", {
    id: db.genId("n"),
    type: "price",
    title: "票价规则已调整",
    content: `管理层已调整票价规则，请留意`,
    targetRole: "admin",
    read: false,
    createdAt: new Date().toISOString(),
    link: "/admin",
  });
  res.json(db.priceRule);
});

router.get("/capacity-rules", (_req, res) => {
  res.json(db.capacityRules);
});

router.put("/capacity-rules/:id", (req, res) => {
  const idx = db.capacityRules.findIndex((r) => r.attractionId === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到配置" });
  const before = { ...db.capacityRules[idx] };
  db.capacityRules[idx] = { ...db.capacityRules[idx], ...req.body } as CapacityRule;
  const log: AdjustmentLog = {
    id: db.genId("al"),
    type: "capacity",
    operatorId: "u5",
    operatorName: "陈总",
    before,
    after: { ...db.capacityRules[idx] },
    reason: req.body.reason || "调整容量配置",
    createdAt: new Date().toISOString(),
  };
  db.adjustmentLogs.unshift(log);
  res.json(db.capacityRules[idx]);
});

router.post("/capacity-rules", (req, res) => {
  const rule: CapacityRule = req.body;
  db.capacityRules.push(rule);
  res.json(rule);
});

router.get("/logs", (_req, res) => {
  res.json(db.adjustmentLogs);
});

router.get("/reports", (_req, res) => {
  res.json(db.monthlyReports);
});

router.post("/reports/generate", (_req, res) => {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const report: MonthlyReport = {
    id: db.genId("mr"),
    month,
    totalVisitors: Math.round(80000 + Math.random() * 40000),
    totalRevenue: Math.round(20000000 + Math.random() * 15000000),
    avgDailyVisitors: Math.round(2800 + Math.random() * 1200),
    complaintCount: Math.round(30 + Math.random() * 40),
    complaintRate: +(0.03 + Math.random() * 0.03).toFixed(4),
    topAttractions: db.attractions.slice(0, 5).map((a) => ({ name: a.name, visitors: Math.round(20000 + Math.random() * 30000) })),
    revenueBreakdown: [
      { category: "门票", amount: Math.round(12000000 + Math.random() * 6000000) },
      { category: "餐饮", amount: Math.round(4000000 + Math.random() * 2000000) },
      { category: "纪念品", amount: Math.round(1500000 + Math.random() * 1500000) },
      { category: "快速通行证", amount: Math.round(600000 + Math.random() * 800000) },
    ],
    generatedAt: new Date().toISOString(),
  };
  db.monthlyReports.unshift(report);
  db.publish("notifications", {
    id: db.genId("n"),
    type: "system",
    title: "月度运营报告已生成",
    content: `${month}月运营报告已生成，请查阅`,
    targetRole: "admin",
    read: false,
    createdAt: new Date().toISOString(),
    link: "/admin",
  });
  res.json(report);
});

export default router;
