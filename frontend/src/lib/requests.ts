import axios from "axios";

// shapes and helpers shared by every page that shows maintenance requests
// (the API shapes are documented in docs/sprint-2-api.md)

export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface Note {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string; role: string };
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  priority: string;
  status: string;
  createdAt: string;
  userId: string;
  category: { id: number; name: string };
  user?: Person; // who submitted it (not included on /requests/mine)
  assignedTechnicianId?: string | null;
  assignedTechnician?: Person | null;
  notes?: Note[]; // only on GET /requests/:id
  // sprint 4 - automatic priority (story #16). priorityScore is null for requests from before sprint 4
  priorityScore?: number | null;
  priorityOverridden?: boolean; // a manager changed it by hand
  scoreReasons?: string[]; // what the score is made of, ex. ["Electrical +30", "\"sparks\" (safety) +40"]
}

export const PRIORITIES = ["URGENT", "HIGH", "MEDIUM", "LOW"]; // most urgent first, same order as the open list

// most urgent first, then oldest first - the same order GET /requests/open uses, so the list can
// re-sort itself after a priority change without reloading
export function byUrgency(a: MaintenanceRequest, b: MaintenanceRequest) {
  return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || a.createdAt.localeCompare(b.createdAt);
}

// the backend's error message (ex. "You can't change your own role"), or a fallback
export function errorMessage(err: unknown, fallback: string) {
  if (axios.isAxiosError(err) && err.response?.data?.error) return err.response.data.error as string;
  return fallback;
}

// the next status a technician can move a request to - same rules as backend/src/lib/status.ts
export const NEXT_STATUS: Record<string, string> = {
  Assigned: "In Progress",
  "In Progress": "Resolved",
};

// which color group a status belongs to: submitted (green), progress (amber), done (purple).
// status is a plain string in the db, so match loosely and fall back to "other" (grey) for anything unknown
export function statusKey(status: string) {
  const s = status.toLowerCase();
  if (s === "submitted") return "submitted";
  if (s.includes("progress") || s === "assigned") return "progress";
  if (s === "resolved" || s === "completed" || s === "closed") return "done";
  return "other";
}

export function statusClass(status: string) {
  return `status-badge status-${statusKey(status)}`;
}

export function priorityClass(priority: string) {
  return `priority-badge priority-${priority.toLowerCase()}`;
}

// "Casey Customer" -> "CC" for the little avatar circles
export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// "Score 70 · Electrical +30, "sparks" (safety) +40" for the manager, or why there's no score
export function scoreSummary(r: MaintenanceRequest) {
  if (r.priorityScore === null || r.priorityScore === undefined) return "Priority set before automatic scoring";
  const base = `Score ${r.priorityScore}`;
  if (r.priorityOverridden) return `${base} · priority set by a manager`;
  return r.scoreReasons?.length ? `${base} · ${r.scoreReasons.join(", ")}` : base;
}
