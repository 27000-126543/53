import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/app";
import type { Notification } from "@shared/types";

export default function SSEListener() {
  const { user, addNotification } = useAppStore();
  const esRef = useRef<EventSource | null>(null);
  const retryRef = useRef(0);

  useEffect(() => {
    if (!user) {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
      return;
    }

    const connect = () => {
      if (esRef.current) {
        try { esRef.current.close(); } catch { /* noop */ }
        esRef.current = null;
      }
      const url = `/api/notifications/stream?userId=${encodeURIComponent(user.id)}&role=${encodeURIComponent(user.role)}&t=${Date.now()}`;
      const es = new EventSource(url, { withCredentials: true });

      es.onopen = () => {
        console.log("[SSE] Connected to notification stream");
        retryRef.current = 0;
      };

      es.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data) as Notification;
          const showToUser =
            (data.targetUserId && data.targetUserId === user.id) ||
            (data.targetRole && data.targetRole === user.role) ||
            (!data.targetUserId && !data.targetRole);
          if (showToUser) {
            addNotification(data);
          }
        } catch (e) {
          console.warn("[SSE] Parse error:", e);
        }
      };

      es.addEventListener("notification", (ev: MessageEvent) => {
        try {
          const data = JSON.parse(ev.data) as Notification;
          const showToUser =
            (data.targetUserId && data.targetUserId === user.id) ||
            (data.targetRole && data.targetRole === user.role) ||
            (!data.targetUserId && !data.targetRole);
          if (showToUser) {
            addNotification(data);
          }
        } catch (e) {
          console.warn("[SSE] Parse error:", e);
        }
      });

      es.onerror = (err) => {
        console.warn("[SSE] Connection error, will retry...", err);
        retryRef.current += 1;
        try { es.close(); } catch { /* noop */ }
        esRef.current = null;
        const delay = Math.min(1000 * Math.pow(2, retryRef.current), 15000);
        setTimeout(connect, delay);
      };

      esRef.current = es;
    };

    connect();

    return () => {
      if (esRef.current) {
        try { esRef.current.close(); } catch { /* noop */ }
        esRef.current = null;
      }
    };
  }, [user?.id, user?.role, addNotification]);

  return null;
}
