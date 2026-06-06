import type {
  User,
  Attraction,
  Ticket,
  Reservation,
  MaintenanceOrder,
  InspectionRecord,
  MaintenancePlan,
  Complaint,
  DailyRevenue,
  RevenueByAttraction,
  ZoneDensity,
  Notification,
  CapacityRule,
  PriceRule,
  AdjustmentLog,
  MonthlyReport,
  MenuItem,
  DiningOrder,
  DispatchSuggestion,
} from "@shared/types";

export const mockUsers: User[] = [
  { id: "u1", username: "visitor01", name: "张小游", role: "visitor", phone: "13800138001", password: "123456" },
  { id: "u2", username: "operator01", name: "李调度", role: "operator", phone: "13800138002", password: "123456" },
  { id: "u3", username: "maint01", name: "王工", role: "maintenance", phone: "13800138003", password: "123456" },
  { id: "u4", username: "finance01", name: "赵会计", role: "finance", phone: "13800138004", password: "123456" },
  { id: "u5", username: "admin01", name: "陈总", role: "admin", phone: "13800138005", password: "123456" },
];

export const mockAttractions: Attraction[] = [
  { id: "a1", name: "极速过山车", category: "刺激", description: "时速120km的垂直过山车", waitTime: 75, capacity: 48, currentLoad: 42, status: "open", location: { x: 20, y: 30, zone: "冒险区" }, runtimeHours: 486, thrillLevel: 5, fastPassAvailable: true },
  { id: "a2", name: "大摆锤", category: "刺激", description: "360度旋转大摆锤", waitTime: 45, capacity: 36, currentLoad: 30, status: "open", location: { x: 35, y: 25, zone: "冒险区" }, runtimeHours: 512, thrillLevel: 4, fastPassAvailable: true },
  { id: "a3", name: "海盗船", category: "刺激", description: "经典海盗船摇摆", waitTime: 30, capacity: 40, currentLoad: 36, status: "open", location: { x: 50, y: 35, zone: "冒险区" }, runtimeHours: 620, thrillLevel: 3, fastPassAvailable: true },
  { id: "a4", name: "4D魔幻影院", category: "演出", description: "沉浸式4D电影体验", waitTime: 20, capacity: 120, currentLoad: 95, status: "open", location: { x: 70, y: 45, zone: "娱乐区" }, runtimeHours: 380, thrillLevel: 2, fastPassAvailable: true },
  { id: "a5", name: "旋转木马", category: "家庭", description: "经典双层旋转木马", waitTime: 15, capacity: 88, currentLoad: 65, status: "open", location: { x: 45, y: 60, zone: "家庭区" }, runtimeHours: 720, thrillLevel: 1, fastPassAvailable: false },
  { id: "a6", name: "激流勇进", category: "水上", description: "20米高台冲浪", waitTime: 60, capacity: 24, currentLoad: 22, status: "open", location: { x: 60, y: 70, zone: "水上区" }, runtimeHours: 340, thrillLevel: 4, fastPassAvailable: true },
  { id: "a7", name: "鬼屋探险", category: "室内", description: "恐怖主题鬼屋", waitTime: 35, capacity: 20, currentLoad: 18, status: "maintenance", location: { x: 25, y: 70, zone: "娱乐区" }, runtimeHours: 290, thrillLevel: 3, fastPassAvailable: true },
  { id: "a8", name: "摩天轮", category: "观景", description: "88米高空摩天轮", waitTime: 25, capacity: 216, currentLoad: 180, status: "open", location: { x: 80, y: 30, zone: "观景台" }, runtimeHours: 650, thrillLevel: 1, fastPassAvailable: false },
  { id: "a9", name: "碰碰车", category: "家庭", description: "经典碰碰车大战", waitTime: 20, capacity: 30, currentLoad: 28, status: "open", location: { x: 30, y: 50, zone: "家庭区" }, runtimeHours: 560, thrillLevel: 2, fastPassAvailable: false },
  { id: "a10", name: "太空梭", category: "刺激", description: "自由落体太空梭", waitTime: 90, capacity: 16, currentLoad: 15, status: "open", location: { x: 15, y: 55, zone: "冒险区" }, runtimeHours: 210, thrillLevel: 5, fastPassAvailable: true },
  { id: "a11", name: "漂流河", category: "水上", description: "热带雨林漂流", waitTime: 40, capacity: 60, currentLoad: 48, status: "open", location: { x: 75, y: 65, zone: "水上区" }, runtimeHours: 420, thrillLevel: 2, fastPassAvailable: true },
  { id: "a12", name: "儿童乐园", category: "家庭", description: "低龄儿童游玩区", waitTime: 10, capacity: 100, currentLoad: 70, status: "open", location: { x: 55, y: 50, zone: "家庭区" }, runtimeHours: 800, thrillLevel: 1, fastPassAvailable: false },
];

export const mockTickets: Ticket[] = [
  { id: "t1", userId: "u1", type: "single", price: 299, originalPrice: 358, qrCode: "TK-20260606-A1B2C3", validFrom: "2026-06-06", validTo: "2026-06-06", status: "unused", createdAt: "2026-06-05T14:30:00Z", visitorName: "张小游" },
  { id: "t2", userId: "u1", type: "single", price: 258, originalPrice: 299, qrCode: "TK-20260601-D4E5F6", validFrom: "2026-06-01", validTo: "2026-06-01", status: "used", createdAt: "2026-05-30T09:15:00Z" },
];

export const mockReservations: Reservation[] = [
  { id: "r1", ticketId: "t1", userId: "u1", attractionId: "a1", attractionName: "极速过山车", timeSlot: "13:00-14:00", status: "confirmed", createdAt: "2026-06-06T08:00:00Z" },
  { id: "r2", ticketId: "t1", userId: "u1", attractionId: "a6", attractionName: "激流勇进", timeSlot: "15:00-16:00", status: "waitlist", waitlistPosition: 3, createdAt: "2026-06-06T08:05:00Z" },
];

export const mockMaintenanceOrders: MaintenanceOrder[] = [
  { id: "mo1", attractionId: "a7", attractionName: "鬼屋探险", assigneeId: "u3", assigneeName: "王工", type: "repair", status: "in_progress", description: "游客反馈灯光系统故障，第3场景音效异常", priority: "high", createdAt: "2026-06-06T09:30:00Z", dueDate: "2026-06-06T18:00:00Z" },
  { id: "mo2", attractionId: "a10", attractionName: "太空梭", assigneeId: "u3", assigneeName: "王工", type: "maintenance", status: "pending", description: "运行时长达到200小时，例行深度保养", priority: "medium", createdAt: "2026-06-05T16:00:00Z", dueDate: "2026-06-07T12:00:00Z" },
  { id: "mo3", attractionId: "a2", attractionName: "大摆锤", type: "repair", status: "completed", description: "轴承异响检查并更换润滑脂", priority: "high", createdAt: "2026-06-04T11:00:00Z", completedAt: "2026-06-04T15:20:00Z", notes: "已更换润滑脂，测试运行正常" },
];

export const mockInspectionRecords: InspectionRecord[] = [
  { id: "i1", attractionId: "a1", attractionName: "极速过山车", inspectorId: "u3", inspectorName: "王工", status: "normal", items: [
    { name: "安全压杆", result: "pass" },
    { name: "制动系统", result: "pass" },
    { name: "轨道连接", result: "pass" },
    { name: "电气控制", result: "pass" },
  ], createdAt: "2026-06-06T07:30:00Z", remark: "早间巡检一切正常" },
  { id: "i2", attractionId: "a8", attractionName: "摩天轮", inspectorId: "u3", inspectorName: "王工", status: "warning", items: [
    { name: "轿厢门", result: "pass" },
    { name: "驱动装置", result: "pass" },
    { name: "灯光系统", result: "fail", remark: "3号轿厢LED闪烁" },
  ], createdAt: "2026-06-06T07:45:00Z", remark: "需尽快更换LED灯条" },
];

export const mockMaintenancePlans: MaintenancePlan[] = [
  { id: "mp1", attractionId: "a1", attractionName: "极速过山车", type: "daily", lastMaintenanceAt: "2026-06-05T22:00:00Z", nextMaintenanceAt: "2026-06-06T22:00:00Z", status: "upcoming", runtimeThreshold: 12 },
  { id: "mp2", attractionId: "a10", attractionName: "太空梭", type: "weekly", lastMaintenanceAt: "2026-05-30T10:00:00Z", nextMaintenanceAt: "2026-06-07T10:00:00Z", status: "due", runtimeThreshold: 200 },
  { id: "mp3", attractionId: "a6", attractionName: "激流勇进", type: "monthly", lastMaintenanceAt: "2026-05-10T10:00:00Z", nextMaintenanceAt: "2026-06-10T10:00:00Z", status: "upcoming", runtimeThreshold: 500 },
];

export const mockComplaints: Complaint[] = [
  { id: "c1", visitorId: "u1", visitorName: "张小游", visitorPhone: "13800138001", type: "service", content: "极速过山车排队区工作人员态度较差，咨询问题未得到回应。", department: "游客服务部", handlerId: "u2", handlerName: "李调度", status: "processing", createdAt: "2026-06-06T10:30:00Z", reply: "已对接相关班组负责人，正在核实处理" },
  { id: "c2", visitorId: "u1", visitorName: "张小游", visitorPhone: "13800138001", type: "food", content: "园区西区餐厅汉堡套餐口感不佳，薯条冰凉。", department: "餐饮部", status: "assigned", createdAt: "2026-06-06T12:45:00Z" },
  { id: "c3", visitorId: "u1", visitorName: "张小游", visitorPhone: "13800138001", type: "facility", content: "摩天轮轿厢空调不制冷，夏天乘坐非常闷热。", department: "设备部", handlerId: "u3", handlerName: "王工", status: "resolved", reply: "已检修并补充制冷剂，轿厢空调恢复正常", createdAt: "2026-06-01T14:20:00Z", resolvedAt: "2026-06-01T17:00:00Z", satisfaction: 4 },
];

export const mockDailyRevenues: DailyRevenue[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(2026, 5, 6 - i);
  const factor = i === 0 ? 1.2 : (i % 7 < 2 ? 1.3 : 0.9);
  const tickets = Math.round(180000 * factor + Math.random() * 50000);
  const dining = Math.round(80000 * factor + Math.random() * 20000);
  const merchandise = Math.round(45000 * factor + Math.random() * 15000);
  return {
    date: date.toISOString().slice(0, 10),
    tickets,
    dining,
    merchandise,
    total: tickets + dining + merchandise,
    visitorCount: Math.round(3500 * factor + Math.random() * 1000),
  };
}).reverse();

export const mockRevenueByAttraction: RevenueByAttraction[] = [
  { attractionId: "a1", name: "极速过山车", revenue: 82000, ticketRevenue: 48000, fastPassRevenue: 34000, percentage: 18.6 },
  { attractionId: "a10", name: "太空梭", revenue: 68000, ticketRevenue: 40000, fastPassRevenue: 28000, percentage: 15.4 },
  { attractionId: "a6", name: "激流勇进", revenue: 56000, ticketRevenue: 32000, fastPassRevenue: 24000, percentage: 12.7 },
  { attractionId: "a2", name: "大摆锤", revenue: 48000, ticketRevenue: 30000, fastPassRevenue: 18000, percentage: 10.9 },
  { attractionId: "a4", name: "4D魔幻影院", revenue: 42000, ticketRevenue: 28000, fastPassRevenue: 14000, percentage: 9.5 },
  { attractionId: "a11", name: "漂流河", revenue: 38000, ticketRevenue: 24000, fastPassRevenue: 14000, percentage: 8.6 },
  { attractionId: "a8", name: "摩天轮", revenue: 32000, ticketRevenue: 32000, fastPassRevenue: 0, percentage: 7.3 },
  { attractionId: "others", name: "其他项目", revenue: 74000, ticketRevenue: 60000, fastPassRevenue: 14000, percentage: 17.0 },
];

export const mockZoneDensities: ZoneDensity[] = [
  { zoneId: "z1", name: "冒险区", density: 85, threshold: 70, level: "danger", visitorCount: 1280, maxCapacity: 1500 },
  { zoneId: "z2", name: "水上区", density: 62, threshold: 70, level: "caution", visitorCount: 930, maxCapacity: 1500 },
  { zoneId: "z3", name: "家庭区", density: 45, threshold: 70, level: "normal", visitorCount: 680, maxCapacity: 1500 },
  { zoneId: "z4", name: "娱乐区", density: 72, threshold: 70, level: "warning", visitorCount: 1080, maxCapacity: 1500 },
  { zoneId: "z5", name: "观景台", density: 30, threshold: 70, level: "normal", visitorCount: 450, maxCapacity: 1500 },
  { zoneId: "z6", name: "餐饮区", density: 68, threshold: 70, level: "caution", visitorCount: 1020, maxCapacity: 1500 },
];

export const mockNotifications: Notification[] = [
  { id: "n1", type: "ticket", title: "购票成功", content: "您购买的6月6日单日票已生效，电子门票已生成", targetUserId: "u1", read: false, createdAt: "2026-06-05T14:30:00Z", link: "/visitor" },
  { id: "n2", type: "reservation", title: "快速通行证预约成功", content: "极速过山车 13:00-14:00 时段已确认，请按时抵达", targetUserId: "u1", read: false, createdAt: "2026-06-06T08:00:00Z", link: "/visitor/play" },
  { id: "n3", type: "workorder", title: "新维修工单派发", content: "鬼屋探险灯光故障，请您尽快前往处理", targetUserId: "u3", read: false, createdAt: "2026-06-06T09:30:00Z", link: "/maintenance" },
  { id: "n4", type: "complaint", title: "新投诉待分配", content: "游客投诉园区西区餐饮品质问题，请尽快处理", targetRole: "operator", read: false, createdAt: "2026-06-06T12:45:00Z", link: "/operator" },
  { id: "n5", type: "alert", title: "客流密度预警", content: "冒险区客流密度已达85%，建议增派人员或限流", targetRole: "operator", read: true, createdAt: "2026-06-06T11:20:00Z", link: "/operator" },
  { id: "n6", type: "price", title: "票价规则调整", content: "管理层已上调节假日票价系数至1.3x", targetRole: "admin", read: true, createdAt: "2026-06-05T16:00:00Z", link: "/admin" },
  { id: "n7", type: "system", title: "月度运营报告已生成", content: "2026年5月运营报告已推送至管理层", targetRole: "admin", read: false, createdAt: "2026-06-01T08:00:00Z", link: "/admin" },
];

export const mockCapacityRules: CapacityRule[] = [
  { attractionId: "a1", attractionName: "极速过山车", maxCapacity: 48, densityThreshold: 90, fastPassQuota: 120 },
  { attractionId: "a2", attractionName: "大摆锤", maxCapacity: 36, densityThreshold: 90, fastPassQuota: 100 },
  { attractionId: "a10", attractionName: "太空梭", maxCapacity: 16, densityThreshold: 95, fastPassQuota: 80 },
];

export const mockPriceRule: PriceRule = {
  basePriceSingle: 299,
  basePriceMulti: 499,
  basePriceAnnual: 1999,
  holidayMultiplier: 1.25,
  weatherBadMultiplier: 0.9,
  peakHourMultiplier: 1.1,
  weekendMultiplier: 1.15,
};

export const mockAdjustmentLogs: AdjustmentLog[] = [
  { id: "al1", type: "price", operatorId: "u5", operatorName: "陈总", before: { holidayMultiplier: 1.2 }, after: { holidayMultiplier: 1.25 }, reason: "暑期客流高峰预期，上调节假日票价系数", createdAt: "2026-06-05T16:00:00Z" },
  { id: "al2", type: "capacity", operatorId: "u5", operatorName: "陈总", before: { maxCapacity: 40 }, after: { maxCapacity: 48 }, reason: "过山车新增2节车厢，容量提升", createdAt: "2026-06-03T10:00:00Z" },
  { id: "al3", type: "schedule", operatorId: "u2", operatorName: "李调度", before: { closingTime: "21:00" }, after: { closingTime: "22:00" }, reason: "暑期夜场活动，延长营业时间", createdAt: "2026-06-01T09:00:00Z" },
];

export const mockMonthlyReports: MonthlyReport[] = [
  {
    id: "mr1",
    month: "2026-05",
    totalVisitors: 98500,
    totalRevenue: 28650000,
    avgDailyVisitors: 3177,
    complaintCount: 42,
    complaintRate: 0.0426,
    topAttractions: [
      { name: "极速过山车", visitors: 42300 },
      { name: "太空梭", visitors: 36800 },
      { name: "激流勇进", visitors: 31200 },
      { name: "摩天轮", visitors: 28500 },
      { name: "大摆锤", visitors: 25600 },
    ],
    revenueBreakdown: [
      { category: "门票", amount: 18650000 },
      { category: "餐饮", amount: 6200000 },
      { category: "纪念品", amount: 2800000 },
      { category: "快速通行证", amount: 1000000 },
    ],
    generatedAt: "2026-06-01T08:00:00Z",
  },
];

export const mockMenuItems: MenuItem[] = [
  { id: "m1", name: "经典汉堡套餐", category: "主食", price: 68, prepTime: 10, description: "牛肉汉堡+薯条+可乐", available: true },
  { id: "m2", name: "意式肉酱面", category: "主食", price: 58, prepTime: 15, description: "传统意大利肉酱面", available: true },
  { id: "m3", name: "招牌炸鸡桶", category: "小食", price: 88, prepTime: 12, description: "6块香脆炸鸡", available: true },
  { id: "m4", name: "草莓冰淇淋", category: "甜品", price: 28, prepTime: 3, description: "手工草莓冰淇淋", available: true },
  { id: "m5", name: "冰镇柠檬茶", category: "饮品", price: 18, prepTime: 2, description: "鲜榨柠檬冰茶", available: true },
  { id: "m6", name: "儿童欢乐餐", category: "主食", price: 48, prepTime: 8, description: "鸡块+薯条+果汁+小玩具", available: true },
  { id: "m7", name: "香辣鸡翅", category: "小食", price: 38, prepTime: 10, description: "6只秘制香辣鸡翅", available: false },
  { id: "m8", name: "主题爆米花", category: "小食", price: 25, prepTime: 3, description: "焦糖/奶油/芝士三种口味", available: true },
];

export const mockDiningOrders: DiningOrder[] = [
  {
    id: "do1",
    userId: "u1",
    items: [
      { menuItemId: "m1", name: "经典汉堡套餐", quantity: 2, price: 68 },
      { menuItemId: "m5", name: "冰镇柠檬茶", quantity: 2, price: 18 },
    ],
    totalAmount: 172,
    status: "preparing",
    pickupTime: "13:20",
    recommendedPickupTime: "13:25",
    location: "西区餐厅",
    createdAt: "2026-06-06T13:05:00Z",
    queuePosition: 5,
  },
];

export const mockDispatchSuggestions: DispatchSuggestion[] = [
  { id: "ds1", type: "staff", target: "冒险区-极速过山车", suggestion: "建议增派2名现场工作人员维持秩序", reason: "排队时长超过75分钟，队伍溢出排队区", urgency: "high", createdAt: "2026-06-06T11:15:00Z" },
  { id: "ds2", type: "route", target: "冒险区→娱乐区", suggestion: "建议通过中央广场引导游客分流至娱乐区和家庭区", reason: "冒险区客流密度85%已超阈值", urgency: "high", createdAt: "2026-06-06T11:20:00Z" },
  { id: "ds3", type: "hours", target: "激流勇进", suggestion: "建议开放时间延长至21:30", reason: "今日客流高于预期20%，排队压力较大", urgency: "medium", createdAt: "2026-06-06T10:00:00Z" },
];
