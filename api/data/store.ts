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
import {
  mockUsers,
  mockAttractions,
  mockTickets,
  mockReservations,
  mockMaintenanceOrders,
  mockInspectionRecords,
  mockMaintenancePlans,
  mockComplaints,
  mockDailyRevenues,
  mockRevenueByAttraction,
  mockZoneDensities,
  mockNotifications,
  mockCapacityRules,
  mockPriceRule,
  mockAdjustmentLogs,
  mockMonthlyReports,
  mockMenuItems,
  mockDiningOrders,
  mockDispatchSuggestions,
} from "./mock.js";

class DataStore {
  users: User[] = [...mockUsers];
  attractions: Attraction[] = [...mockAttractions];
  tickets: Ticket[] = [...mockTickets];
  reservations: Reservation[] = [...mockReservations];
  maintenanceOrders: MaintenanceOrder[] = [...mockMaintenanceOrders];
  inspectionRecords: InspectionRecord[] = [...mockInspectionRecords];
  maintenancePlans: MaintenancePlan[] = [...mockMaintenancePlans];
  complaints: Complaint[] = [...mockComplaints];
  dailyRevenues: DailyRevenue[] = [...mockDailyRevenues];
  revenueByAttraction: RevenueByAttraction[] = [...mockRevenueByAttraction];
  zoneDensities: ZoneDensity[] = [...mockZoneDensities];
  notifications: Notification[] = [...mockNotifications];
  capacityRules: CapacityRule[] = [...mockCapacityRules];
  priceRule: PriceRule = { ...mockPriceRule };
  adjustmentLogs: AdjustmentLog[] = [...mockAdjustmentLogs];
  monthlyReports: MonthlyReport[] = [...mockMonthlyReports];
  menuItems: MenuItem[] = [...mockMenuItems];
  diningOrders: DiningOrder[] = [...mockDiningOrders];
  dispatchSuggestions: DispatchSuggestion[] = [...mockDispatchSuggestions];

  listeners: Map<string, Set<(data: unknown) => void>> = new Map();

  subscribe<T>(channel: string, cb: (data: T) => void) {
    if (!this.listeners.has(channel)) this.listeners.set(channel, new Set());
    this.listeners.get(channel)!.add(cb as (data: unknown) => void);
    return () => this.listeners.get(channel)!.delete(cb as (data: unknown) => void);
  }

  publish(channel: string, data: unknown) {
    this.listeners.get(channel)?.forEach((cb) => {
      try { cb(data); } catch { /* noop */ }
    });
  }

  genId(prefix: string) {
    return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  }
}

export const db = new DataStore();
