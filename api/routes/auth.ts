import { Router } from "express";
import { db } from "../data/store.js";
import type { UserRole } from "@shared/types";

const router = Router();

router.post("/login", (req, res) => {
  const { username, role } = req.body as { username: string; password: string; role?: UserRole };
  const user = db.users.find((u) => u.username === username && (!role || u.role === role));
  if (!user) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }
  const token = Buffer.from(`${user.id}:${Date.now()}`).toString("base64");
  res.json({ token, user });
});

router.get("/users", (_req, res) => {
  res.json(db.users);
});

router.get("/users/:id", (req, res) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "未找到用户" });
  res.json(user);
});

export default router;
