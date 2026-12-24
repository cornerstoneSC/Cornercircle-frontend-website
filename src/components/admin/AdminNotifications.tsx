"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getAdminDashboard, type AttentionItem } from "@/services/admin-dashboard.service";
import { listConsultations, questionPrefix } from "@/services/service-consultations.service";
import { usePathname } from "next/navigation";

type AdminNotification = Pick<AttentionItem, "id" | "affectedCount" | "title" | "description" | "href">;

type NotificationState = {
  notifications: AdminNotification[];
  affectedCount: number;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
};

const NotificationsContext = createContext<NotificationState | null>(null);

/** Questions and consultation requests that still have the "Requested" status. */
async function consultationItems(): Promise<AdminNotification[]> {
  const href = "/admin/service-consultations";
  try {
    const waiting = (await listConsultations()).filter((item) => item.status === "REQUESTED");
    const questions = waiting.filter((item) => item.clientNotes?.startsWith(questionPrefix.trim()));
    const requests = waiting.filter((item) => !questions.includes(item));
    const item = (id: string, name: string, items: typeof waiting): AdminNotification[] => items.length === 0 ? [] : [{
      id, href, affectedCount: items.length,
      title: `${items.length} new ${name}${items.length === 1 ? "" : "s"}`,
      description: `Latest from ${items[0].name}. Change the status once you have replied.`,
    }];
    return [...item("service-questions", "question", questions), ...item("service-consultations", "consultation request", requests)];
  } catch {
    return [{ id: "service-consultations-unavailable", href, affectedCount: 0, title: "Consultations could not be checked", description: "Open Consultations to look for new questions." }];
  }
}

export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const pathname = usePathname();

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const [data, consultations] = await Promise.all([getAdminDashboard(), consultationItems()]);
      setNotifications([...consultations, ...data.attentionItems]);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load notifications.");
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(() => void refresh(), 60_000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh, pathname]);

  const affectedCount = notifications.reduce((total, item) => total + item.affectedCount, 0);
  return (
    <NotificationsContext.Provider value={{ notifications, affectedCount, loading, error, refresh }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useAdminNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error("useAdminNotifications must be used within AdminNotificationsProvider");
  return value;
}
