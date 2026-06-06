import { Router, Request, Response } from "express";
import { db } from "../data/store.js";
import type { Notification } from "@shared/types";

const router = Router();

router.get("/", (req, res) => {
  const userId = req.query.userId as string;
  const role = req.query.role as string;
  const unreadOnly = req.query.unread === "true";
  let list = db.notifications.filter((n) => {
    if (n.targetUserId && userId && n.targetUserId !== userId) return false;
    if (n.targetRole && role && n.targetRole !== role) return false;
    if (!n.targetUserId && !n.targetRole && userId) {
      const user = db.users.find((u) => u.id === userId);
      if (user && n.targetRole && n.targetRole !== user.role) return false;
    }
    if (unreadOnly && n.read) return false;
    return true;
  });
  res.json(list);
});

router.post("/:id/read", (req, res) => {
  const n = db.notifications.find((x) => x.id === req.params.id);
  if (!n) return res.status(404).json({ error: "未找到消息" });
  n.read = true;
  res.json(n);
});

router.post("/read-all", (req, res) => {
  const { userId, role } = req.body;
  db.notifications.forEach((n) => {
    if (n.targetUserId && userId && n.targetUserId === userId) n.read = true;
    else if (n.targetRole && role && n.targetRole === role) n.read = true;
  });
  res.json({ ok: true });
});

router.get("/stream", (req: Request, res: Response) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
    "Access-Control-Allow-Origin": "*",
  });
  res.flushHeaders?.();
  res.write(`: connected ${new Date().toISOString()}\n\n`);

  const heartbeat = setInterval(() => {
    res.write(`: heartbeat ${Date.now()}\n\n`);
  }, 15000);

  const sendData = (data: Notification) => {
    const payload = JSON.stringify(data);
    res.write(`id: ${data.id}\n`);
    res.write(`event: notification\n`);
    res.write(`data: ${payload}\n\n`);
    res.write(`data: ${payload}\n\n`);
  };
  const unsub = db.subscribe<Notification>("notifications", sendData);

  req.on("close", () => {
    console.log("[SSE] Client disconnected");
    clearInterval(heartbeat);
    try { unsub(); } catch { /* noop */ }
  });
});

export default router;
