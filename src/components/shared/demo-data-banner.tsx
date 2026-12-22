"use client";

import { Database, Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { useDashboard } from "@/lib/store/dashboard-store";

export function DemoDataBanner({ compact = false }: { compact?: boolean }) {
  const { isSupabaseEnabled } = useDashboard();

  if (isSupabaseEnabled) {
    return (
      <Alert variant="success" className={compact ? "py-2 px-3 text-xs" : ""}>
        <Database className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Supabase Live Mode</strong> — Connected to your configured PostgreSQL workspace.
        </span>
      </Alert>
    );
  }

  return (
    <Alert variant="info" className={compact ? "py-2 px-3 text-xs" : ""}>
      <Info className="h-4 w-4 shrink-0 mt-0.5" />
      <span>
        <strong>Local / Demo Mode · Historical Example Data</strong> — No Supabase credentials detected, so changes are saved in your browser. Pre-loaded figures represent the historical example baseline only — not a new assessment. All numeric B2 targets are provisional operational benchmarks.
      </span>
    </Alert>
  );
}
