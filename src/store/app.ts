import { create } from "zustand";
import type { User, UserRole, Notification } from "@shared/types";

interface AppState {
  user: User | null;
  token: string | null;
  notifications: Notification[];
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  addNotification: (n: Notification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setNotifications: (list: Notification[]) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  notifications: [],
  setAuth: (user, token) => {
    localStorage.setItem("park_user", JSON.stringify(user));
    localStorage.setItem("park_token", token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem("park_user");
    localStorage.removeItem("park_token");
    set({ user: null, token: null, notifications: [] });
  },
  addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications] })),
  markRead: (id) => set((s) => ({ notifications: s.notifications.map((x) => (x.id === id ? { ...x, read: true } : x)) })),
  markAllRead: () => set((s) => ({ notifications: s.notifications.map((x) => ({ ...x, read: true })) })),
  setNotifications: (list) => set({ notifications: list }),
}));

const storedUser = typeof window !== "undefined" ? localStorage.getItem("park_user") : null;
const storedToken = typeof window !== "undefined" ? localStorage.getItem("park_token") : null;
if (storedUser && storedToken) {
  try {
    useAppStore.getState().setAuth(JSON.parse(storedUser), storedToken);
  } catch { /* noop */ }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const state = useAppStore.getState();
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const roleLabel: Record<UserRole, string> = {
  visitor: "游客",
  operator: "运营调度员",
  maintenance: "设备维护员",
  finance: "财务",
  admin: "管理层",
};
