/**
 * local server entry file, for local development
 */
import app from './app.js';
import cron from 'node-cron';
import { db } from './data/store.js';
import type { MonthlyReport } from '@shared/types';

const PORT = process.env.PORT || 3001;

function generateMonthlyReport(): MonthlyReport {
  const now = new Date();
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const month = now.getMonth() === 0 ? 12 : now.getMonth();
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;

  const existing = db.monthlyReports.find((r) => r.month === monthStr);
  if (existing) return existing;

  const dailyVisitors = db.dailyRevenues.reduce((s, r) => s + r.visitorCount, 0);
  const totalRevenue = db.dailyRevenues.reduce((s, r) => s + r.total, 0);
  const days = Math.max(1, db.dailyRevenues.length);

  const report: MonthlyReport = {
    id: db.genId("mr"),
    month: monthStr,
    totalVisitors: dailyVisitors * Math.round(30 / Math.max(1, days)),
    totalRevenue: Math.round(totalRevenue * (30 / Math.max(1, days))),
    avgDailyVisitors: Math.round(dailyVisitors / days),
    complaintCount: db.complaints.length,
    complaintRate: +(db.complaints.length / Math.max(1, dailyVisitors)).toFixed(4),
    topAttractions: db.attractions.slice(0, 5).map((a) => ({
      name: a.name,
      visitors: Math.round(a.currentLoad * 80 + Math.random() * 5000),
    })),
    revenueBreakdown: [
      { category: "门票", amount: Math.round(totalRevenue * 0.55) },
      { category: "餐饮", amount: Math.round(totalRevenue * 0.25) },
      { category: "纪念品", amount: Math.round(totalRevenue * 0.12) },
      { category: "快速通行证", amount: Math.round(totalRevenue * 0.08) },
    ],
    generatedAt: new Date().toISOString(),
  };

  db.monthlyReports.unshift(report);
  db.publish("notifications", {
    id: db.genId("n"),
    type: "system",
    title: `【月度报告】${monthStr} 运营报告已生成`,
    content: `${monthStr}月运营报告已自动生成，总收入${(report.totalRevenue / 10000).toFixed(1)}万元，总客流${report.totalVisitors.toLocaleString()}人次，投诉率${(report.complaintRate * 100).toFixed(2)}%。请前往管理层控制台查阅详情。`,
    targetRole: "admin",
    read: false,
    createdAt: new Date().toISOString(),
    link: "/admin",
  });

  console.log(`[Cron] ${monthStr} 月度运营报告已生成并推送`);
  return report;
}

const server = app.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`);
  console.log(`[Cron] 已注册每月1号 00:05 自动生成月度运营报告`);

  const today = new Date();
  if (today.getDate() === 1 && today.getHours() < 2) {
    console.log(`[Cron] 检测到当前为月初，立即补生成本月报告...`);
    try { generateMonthlyReport(); } catch (e) { console.error("[Cron] 报告生成失败:", e); }
  }
});

const monthlyJob = cron.schedule("5 0 1 * *", () => {
  console.log(`[Cron] ${new Date().toISOString()} 开始生成月度运营报告...`);
  try {
    generateMonthlyReport();
  } catch (e) {
    console.error("[Cron] 月度报告生成失败:", e);
  }
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  try { monthlyJob.stop(); } catch { /* noop */ }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  try { monthlyJob.stop(); } catch { /* noop */ }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
