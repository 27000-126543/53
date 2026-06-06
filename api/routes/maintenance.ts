import { Router } from "express";
import { db } from "../data/store.js";
import type { MaintenanceOrder, InspectionRecord, MaintenancePlan } from "@shared/types";

const router = Router();

router.get("/orders", (req, res) => {
  const assigneeId = req.query.assigneeId as string;
  let list = db.maintenanceOrders;
  if (assigneeId) list = list.filter((o) => o.assigneeId === assigneeId || !o.assigneeId);
  res.json(list);
});

router.post("/orders", (req, res) => {
  const order: MaintenanceOrder = {
    id: db.genId("mo"),
    status: "pending",
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.maintenanceOrders.unshift(order);

  if (order.assigneeId) {
    const notification = {
      id: db.genId("n"),
      type: "workorder" as const,
      title: "新工单派发",
      content: `${order.attractionName} - ${order.type === "repair" ? "故障维修" : order.type === "maintenance" ? "定期保养" : "巡检"}：${order.description}`,
      targetUserId: order.assigneeId,
      read: false,
      createdAt: new Date().toISOString(),
      link: "/maintenance",
    };
    db.notifications.unshift(notification);
    db.publish("notifications", notification);
  }
  res.json(order);
});

router.put("/orders/:id", (req, res) => {
  const idx = db.maintenanceOrders.findIndex((o) => o.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到工单" });
  const prev = db.maintenanceOrders[idx];
  db.maintenanceOrders[idx] = { ...prev, ...req.body };
  if (req.body.status === "completed" && !prev.completedAt) {
    db.maintenanceOrders[idx].completedAt = new Date().toISOString();
  }
  res.json(db.maintenanceOrders[idx]);
});

router.post("/orders/:id/accept", (req, res) => {
  const idx = db.maintenanceOrders.findIndex((o) => o.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到工单" });
  const { assigneeId, assigneeName } = req.body;
  db.maintenanceOrders[idx] = {
    ...db.maintenanceOrders[idx],
    status: "in_progress",
    assigneeId,
    assigneeName,
  };
  res.json(db.maintenanceOrders[idx]);
});

router.get("/inspections", (req, res) => {
  const inspectorId = req.query.inspectorId as string;
  let list = db.inspectionRecords;
  if (inspectorId) list = list.filter((i) => i.inspectorId === inspectorId);
  res.json(list);
});

router.post("/inspections", (req, res) => {
  const record: InspectionRecord = {
    id: db.genId("i"),
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.inspectionRecords.unshift(record);

  if (record.status !== "normal") {
    const order: MaintenanceOrder = {
      id: db.genId("mo"),
      attractionId: record.attractionId,
      attractionName: record.attractionName,
      type: "repair",
      status: "pending",
      description: `巡检发现异常：${record.remark || "需进一步检查"}`,
      priority: record.status === "fault" ? "urgent" : "high",
      createdAt: new Date().toISOString(),
    };
    db.maintenanceOrders.unshift(order);
    db.publish("notifications", {
      id: db.genId("n"),
      type: "workorder",
      title: "巡检异常自动生成工单",
      content: `${record.attractionName}：${order.description}`,
      targetRole: "maintenance",
      read: false,
      createdAt: new Date().toISOString(),
      link: "/maintenance",
    });
  }
  res.json(record);
});

router.get("/plans", (_req, res) => {
  res.json(db.maintenancePlans);
});

router.post("/plans/:id/execute", (req, res) => {
  const idx = db.maintenancePlans.findIndex((p) => p.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到保养计划" });
  const now = new Date();
  const plan = db.maintenancePlans[idx];
  const next = new Date(now);
  if (plan.type === "daily") next.setDate(next.getDate() + 1);
  else if (plan.type === "weekly") next.setDate(next.getDate() + 7);
  else if (plan.type === "monthly") next.setMonth(next.getMonth() + 1);
  else next.setMonth(next.getMonth() + 3);
  db.maintenancePlans[idx] = {
    ...plan,
    lastMaintenanceAt: now.toISOString(),
    nextMaintenanceAt: next.toISOString(),
    status: "upcoming",
  };
  res.json(db.maintenancePlans[idx]);
});

export default router;
