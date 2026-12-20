import { dayOffset } from "../../shared/application.js";

export function deadlineLabel(deadline, status, now = new Date()) {
  if (status === "Offer" || status === "Rejected") return "";
  // Both ISO date-only strings parse at midnight UTC.
  const days =
    (Date.parse(deadline) - Date.parse(dayOffset(0, now))) / 86400000;
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return days <= 6 ? `Due in ${days} days` : "";
}
