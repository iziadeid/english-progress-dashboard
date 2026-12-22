import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  variant = "info",
  className,
  children,
}: {
  variant?: "info" | "warning" | "danger" | "success" | "neutral";
  className?: string;
  children: React.ReactNode;
}) {
  const palette = {
    info: "border-blue-200 bg-blue-50/70 text-blue-900",
    warning: "border-amber-200 bg-amber-50/80 text-amber-950",
    danger: "border-red-200 bg-red-50/80 text-red-900",
    success: "border-emerald-200 bg-emerald-50/80 text-emerald-900",
    neutral: "border-slate-200 bg-slate-50 text-slate-800",
  }[variant];

  return (
    <div
      role="status"
      className={cn("flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm", palette, className)}
    >
      {children}
    </div>
  );
}
