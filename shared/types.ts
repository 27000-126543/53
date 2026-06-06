export type UserRole = "visitor" | "operator" | "maintenance" | "finance" | "admin";

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  phone: string;
  password?: string;
  avatar?: string;
}

export type TicketType = "single" | "multi" | "annual";
export type TicketStatus = "unused" | "used" | "expired" | "refunded";

export interface Ticket {
  id: string;
  userId: string;
  type: TicketType;
  price: number;
  originalPrice: number;
  qrCode: string;
  validFrom: string;
  validTo: string;
  status: TicketStatus;
  createdAt: string;
  visitorName?: string;
  visitorIdCard?: string;
}

export interface PriceInfo {
  basePrice: number;
  currentPrice: number;
  factors: {
    holidayMultiplier: number;
    weatherMultiplier: number;
    crowdMultiplier: number;
  };
  weather: string;
  isHoliday: boolean;
  crowdLevel: "low" | "medium" | "high" | "extreme";
}

export type AttractionStatus = "open" | "closed" | "maintenance";

export interface Attraction {
  id: string;
  name: string;
  category: string;
  description: string;
  waitTime: number;
  capacity: number;
  currentLoad: number;
  status: AttractionStatus;
  location: { x: number; y: number; zone: string };
  runtimeHours: number;
  thrillLevel: 1 | 2 | 3 | 4 | 5;
  fastPassAvailable: boolean;
  image?: string;
}

export type ReservationStatus = "confirmed" | "waitlist" | "used" | "expired" | "cancelled";

export interface Reservation {
  id: string;
  ticketId: string;
  userId: string;
  attractionId: string;
  attractionName: string;
  timeSlot: string;
  status: ReservationStatus;
  waitlistPosition?: number;
  createdAt: string;
}

export type MaintenanceType = "inspection" | "maintenance" | "repair";
export type MaintenanceStatus = "pending" | "in_progress" | "completed" | "cancelled";

export interface MaintenanceOrder {
  id: string;
  attractionId: string;
  attractionName: string;
  assigneeId?: string;
  assigneeName?: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  createdAt: string;
  dueDate?: string;
  completedAt?: string;
  notes?: string;
}

export interface InspectionRecord {
  id: string;
  attractionId: string;
  attractionName: string;
  inspectorId: string;
  inspectorName: string;
  status: "normal" | "warning" | "fault";
  items: { name: string; result: "pass" | "fail" | "na"; remark?: string }[];
  createdAt: string;
  remark?: string;
}

export interface MaintenancePlan {
  id: string;
  attractionId: string;
  attractionName: string;
  type: "daily" | "weekly" | "monthly" | "quarterly";
  lastMaintenanceAt?: string;
  nextMaintenanceAt: string;
  status: "upcoming" | "due" | "overdue";
  runtimeThreshold: number;
}

export type ComplaintStatus = "pending" | "assigned" | "processing" | "resolved" | "closed";
export type ComplaintType = "service" | "facility" | "ticketing" | "safety" | "food" | "other";

export interface Complaint {
  id: string;
  visitorId: string;
  visitorName: string;
  visitorPhone: string;
  type: ComplaintType;
  content: string;
  department: string;
  handlerId?: string;
  handlerName?: string;
  status: ComplaintStatus;
  reply?: string;
  satisfaction?: number;
  createdAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface DailyRevenue {
  date: string;
  tickets: number;
  dining: number;
  merchandise: number;
  total: number;
  visitorCount: number;
}

export interface RevenueByAttraction {
  attractionId: string;
  name: string;
  revenue: number;
  ticketRevenue: number;
  fastPassRevenue: number;
  percentage: number;
}

export type DensityLevel = "normal" | "caution" | "warning" | "danger";

export interface ZoneDensity {
  zoneId: string;
  name: string;
  density: number;
  threshold: number;
  level: DensityLevel;
  visitorCount: number;
  maxCapacity: number;
}

export type NotificationType =
  | "ticket"
  | "reservation"
  | "workorder"
  | "complaint"
  | "price"
  | "alert"
  | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  targetRole?: UserRole;
  targetUserId?: string;
  read: boolean;
  createdAt: string;
  link?: string;
  data?: Record<string, unknown>;
}

export interface CapacityRule {
  attractionId: string;
  attractionName: string;
  maxCapacity: number;
  densityThreshold: number;
  fastPassQuota: number;
}

export interface PriceRule {
  basePriceSingle: number;
  basePriceMulti: number;
  basePriceAnnual: number;
  holidayMultiplier: number;
  weatherBadMultiplier: number;
  peakHourMultiplier: number;
  weekendMultiplier: number;
}

export interface AdjustmentLog {
  id: string;
  type: "capacity" | "price" | "schedule";
  operatorId: string;
  operatorName: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  reason: string;
  createdAt: string;
}

export interface MonthlyReport {
  id: string;
  month: string;
  totalVisitors: number;
  totalRevenue: number;
  avgDailyVisitors: number;
  complaintCount: number;
  complaintRate: number;
  topAttractions: { name: string; visitors: number }[];
  revenueBreakdown: { category: string; amount: number }[];
  generatedAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  prepTime: number;
  description: string;
  image?: string;
  available: boolean;
}

export interface DiningOrder {
  id: string;
  userId: string;
  items: { menuItemId: string; name: string; quantity: number; price: number }[];
  totalAmount: number;
  status: "pending" | "preparing" | "ready" | "picked_up";
  pickupTime: string;
  recommendedPickupTime: string;
  location: string;
  createdAt: string;
  queuePosition?: number;
}

export interface DispatchSuggestion {
  id: string;
  type: "staff" | "hours" | "evacuation" | "route";
  target: string;
  suggestion: string;
  reason: string;
  urgency: "low" | "medium" | "high";
  createdAt: string;
}
