import { Router } from "express";
import { db } from "../data/store.js";
import type { Complaint, ComplaintType } from "@shared/types";

const router = Router();

const typeToDepartment: Record<ComplaintType, string> = {
  service: "游客服务部",
  facility: "设备部",
  ticketing: "票务部",
  safety: "安全部",
  food: "餐饮部",
  other: "综合办公室",
};

router.get("/", (req, res) => {
  const visitorId = req.query.visitorId as string;
  const department = req.query.department as string;
  let list = db.complaints;
  if (visitorId) list = list.filter((c) => c.visitorId === visitorId);
  if (department) list = list.filter((c) => c.department === department);
  res.json(list);
});

router.get("/:id", (req, res) => {
  const c = db.complaints.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: "未找到投诉" });
  res.json(c);
});

router.post("/", (req, res) => {
  const { visitorId, visitorName, visitorPhone, type, content } = req.body;
  const department = typeToDepartment[type as ComplaintType] || "综合办公室";
  const complaint: Complaint = {
    id: db.genId("c"),
    visitorId,
    visitorName,
    visitorPhone,
    type: type as ComplaintType,
    content,
    department,
    status: "assigned",
    createdAt: new Date().toISOString(),
  };
  db.complaints.unshift(complaint);

  db.notifications.unshift({
    id: db.genId("n"),
    type: "complaint",
    title: "新投诉待处理",
    content: `【${department}】${visitorName} 投诉：${content.slice(0, 30)}${content.length > 30 ? "..." : ""}`,
    targetRole: "operator",
    read: false,
    createdAt: new Date().toISOString(),
    link: "/operator",
  });
  db.publish("notifications", {
    id: db.genId("n"),
    type: "complaint",
    title: "投诉已提交",
    content: `您的投诉已分配至${department}，我们会尽快处理`,
    targetUserId: visitorId,
    read: false,
    createdAt: new Date().toISOString(),
    link: "/visitor/complaint",
  });
  res.json(complaint);
});

router.put("/:id", (req, res) => {
  const idx = db.complaints.findIndex((c) => c.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到投诉" });
  db.complaints[idx] = { ...db.complaints[idx], ...req.body };
  if (req.body.status === "resolved" && !db.complaints[idx].resolvedAt) {
    db.complaints[idx].resolvedAt = new Date().toISOString();
  }
  if (req.body.status === "closed" && !db.complaints[idx].closedAt) {
    db.complaints[idx].closedAt = new Date().toISOString();
  }
  res.json(db.complaints[idx]);
});

router.post("/:id/close", (req, res) => {
  const idx = db.complaints.findIndex((c) => c.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "未找到投诉" });
  const { satisfaction } = req.body;
  db.complaints[idx] = {
    ...db.complaints[idx],
    status: "closed",
    satisfaction,
    closedAt: new Date().toISOString(),
  };
  res.json(db.complaints[idx]);
});

export default router;
