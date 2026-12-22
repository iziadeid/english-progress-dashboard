import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 2
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Not assessed";
  }
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals === 0 ? 0 : Math.min(decimals, 1),
    maximumFractionDigits: decimals,
  });
}

export function formatRawFraction(
  numerator: number | null | undefined,
  denominator: number | null | undefined
): string | null {
  if (
    numerator === null ||
    numerator === undefined ||
    denominator === null ||
    denominator === undefined
  ) {
    return null;
  }
  const numStr = Number.isInteger(numerator)
    ? numerator.toLocaleString("en-US")
    : numerator.toFixed(1);
  const denStr = Number.isInteger(denominator)
    ? denominator.toLocaleString("en-US")
    : denominator.toFixed(1);
  return `${numStr} / ${denStr}`;
}

export function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
