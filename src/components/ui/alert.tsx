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
    info: "border-blue-500/30 bg-blue-500/10 text-blue-200",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-200",
    danger: "border-red-500/30 bg-red-500/10 text-red-200",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
    neutral: "border-slate-700/80 bg-slate-800/60 text-slate-200",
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
