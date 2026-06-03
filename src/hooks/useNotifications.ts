import { useEffect, useReducer, useCallback } from "react";
import { useLiveStream } from "./useLiveStream";

// ── Types ─────────────────────────────────────────────────────────────────────

export type NotificationType =
  | "health_alert"
  | "cost_alert"
  | "mission_failed"
  | "approval_needed";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// ── Event detection ───────────────────────────────────────────────────────────

function detectType(data: unknown): NotificationType | null {
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;
  const t = (d.type ?? d.event ?? d.event_type ?? "") as string;
  if (!t) return null;

  if (t.includes("health") || t.includes("service_down") || t.includes("offline"))
    return "health_alert";
  if (t.includes("cost") || t.includes("budget"))
    return "cost_alert";
  if (t.includes("mission_fail") || t.includes("mission_error") || t.includes("failed"))
    return "mission_failed";
  if (t.includes("approval") || t.includes("approve"))
    return "approval_needed";
  return null;
}

function buildTitle(type: NotificationType, data: unknown): { title: string; message: string } {
  const d = (typeof data === "object" && data !== null ? data : {}) as Record<string, unknown>;
  switch (type) {
    case "health_alert":
      return {
        title: "Alerta de Saúde",
        message: String(d.message ?? d.service ?? "Serviço indisponível"),
      };
    case "cost_alert":
      return {
        title: "Alerta de Custo",
        message: String(d.message ?? `Budget: ${d.pct ?? ""}%`),
      };
    case "mission_failed":
      return {
        title: "Missão Falhou",
        message: String(d.mission_id ?? d.title ?? "Verifique o log"),
      };
    case "approval_needed":
      return {
        title: "Aprovação Pendente",
        message: String(d.title ?? d.description ?? "Nova aprovação aguardando"),
      };
  }
}

// ── Reducer ───────────────────────────────────────────────────────────────────

type Action =
  | { type: "ADD"; notification: Notification }
  | { type: "MARK_READ"; id: string }
  | { type: "MARK_ALL_READ" }
  | { type: "CLEAR" };

function reducer(state: Notification[], action: Action): Notification[] {
  switch (action.type) {
    case "ADD":
      // deduplicate: skip if same type + message within last 5s
      if (
        state.some(
          (n) =>
            !n.read &&
            n.type === action.notification.type &&
            n.message === action.notification.message
        )
      )
        return state;
      return [action.notification, ...state].slice(0, 50); // cap at 50
    case "MARK_READ":
      return state.map((n) => (n.id === action.id ? { ...n, read: true } : n));
    case "MARK_ALL_READ":
      return state.map((n) => ({ ...n, read: true }));
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

let _idCounter = 0;
function nextId() {
  return `notif_${Date.now()}_${++_idCounter}`;
}

export function useNotifications() {
  const [notifications, dispatch] = useReducer(reducer, []);
  const { lastSnapshot } = useLiveStream();

  useEffect(() => {
    if (lastSnapshot === null || lastSnapshot === undefined) return;
    const type = detectType(lastSnapshot);
    if (!type) return;
    const { title, message } = buildTitle(type, lastSnapshot);
    dispatch({
      type: "ADD",
      notification: {
        id: nextId(),
        type,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
      },
    });
  }, [lastSnapshot]);

  const markRead = useCallback((id: string) => {
    dispatch({ type: "MARK_READ", id });
  }, []);

  const markAllRead = useCallback(() => {
    dispatch({ type: "MARK_ALL_READ" });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    clear,
  };
}
