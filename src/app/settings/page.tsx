"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, Database, Download, RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MetricTooltip } from "@/components/shared/metric-tooltip";
import { triggerDownload } from "@/lib/export/exporters";
import { CreateBenchmarkVersionSchema } from "@/lib/validation/schemas";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDate } from "@/lib/utils";
import type { CategorySlug } from "@/types/domain";

const EXAMPLE_INSTINCT_CONTRACT = {
  contractVersion: "1.0.0",
  source: "instinct",
  isDemo: false,
  assessment: {
    name: "Q1 Spontaneous Check-in",
    assessmentDate: "2027-01-15",
    datasetDescription: "Timestamped workplace speaking sample.",
    totalWordCount: 1200,
    recordingDurationSeconds: 700,
    actualSpeakingSeconds: 490,
    assessmentVersion: "1.0.0",
    taskContext: {
      topics: ["delivery risks", "trade-offs"],
      difficulty: "B2 operational",
      register: "semi-formal",
    },
  },
  run: {
    runLabel: "A",
    analyzerName: "Instinct Analyzer",
    analyzerVersion: "2.0.0",
  },
  measurements: [
    {
      categorySlug: "grammar-control",
      metricKey: "local_grammar_errors_per_100",
      metricName: "Local grammar errors / 100 words",
      numericValue: 0.92,
      unit: "errors / 100w",
      numerator: 11,
      denominator: 1200,
      isPrimary: true,
      isDescriptiveOnly: false,
    },
  ],
};

export default function SettingsPage() {
  const {
    state,
    isSupabaseEnabled,
    addBenchmarkVersion,
    resetToDemoData,
  } = useDashboard();

  const [bmDialogOpen, setBmDialogOpen] = useState(false);
  const [bmCategory, setBmCategory] = useState<CategorySlug>("grammar-control");
  const [bmMetricKey, setBmMetricKey] = useState("local_grammar_errors_per_100");
  const [bmLabel, setBmLabel] = useState("Local grammar errors / 100 words");
  const [bmName, setBmName] = useState("Local Grammar Error Ceiling");
  const [bmTarget, setBmTarget] = useState("0.75");
  const [bmDisplay, setBmDisplay] = useState("<= 0.75");
  const [bmUnit, setBmUnit] = useState("errors / 100w");
  const [bmDirection, setBmDirection] = useState<"higher" | "lower">("lower");
  const [bmVersion, setBmVersion] = useState("1.1.0");
  const [bmStatus, setBmStatus] = useState<"provisional" | "validated">("provisional");
  const [bmJustification, setBmJustification] = useState("");
  const [bmError, setBmError] = useState<string | null>(null);
  const [bmSuccess, setBmSuccess] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  function handleAddBenchmark(e: React.FormEvent) {
    e.preventDefault();
    setBmError(null);
    setBmSuccess(null);

    const parsed = CreateBenchmarkVersionSchema.safeParse({
      categorySlug: bmCategory,
      benchmarkName: bmName,
      metricKey: bmMetricKey,
      metricLabel: bmLabel,
      targetValue: Number(bmTarget),
      targetDisplay: bmDisplay,
      unit: bmUnit,
      direction: bmDirection,
      version: bmVersion,
      justification: bmJustification,
      status: bmStatus,
    });
    if (!parsed.success) {
      setBmError(parsed.error.issues[0]?.message ?? "Invalid benchmark version.");
      return;
    }

    const res = addBenchmarkVersion(parsed.data);
    if (!res.ok) {
      setBmError(res.error ?? "Failed to create benchmark version.");
      return;
    }
    setBmDialogOpen(false);
    setBmJustification("");
    setBmSuccess(
      `Added ${parsed.data.metricKey} v${parsed.data.version}. Historical assessments remain unchanged.`
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Settings &amp; Benchmarks
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage versioned operational B2 benchmarks independently from historical data, review integration contracts, and inspect the audit log.
        </p>
      </div>

      {/* Data mode status */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-slate-300" />
              <CardTitle className="text-base">Storage &amp; Integration Status</CardTitle>
            </div>
            <Badge variant={isSupabaseEnabled ? "success" : "info"}>
              {isSupabaseEnabled ? "Supabase Connected" : "Local / Demo Mode"}
            </Badge>
          </div>
          <CardDescription>
            Credentials are read solely from environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). No keys are hardcoded.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Active tables mirrored locally: 12 normalized entities (`assessments`, `assessment_runs`, `categories`, `measurements`, `benchmarks`, `issues`, `issue_examples`, `vocabulary_entries`, `recommendations`, `practice_sessions`, `verification_results`, `audit_logs`).
          </div>
          <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset local demo data
          </Button>
        </CardContent>
      </Card>

      {/* Versioned B2 Benchmarks */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <CardTitle className="text-base">B2 Benchmark Manager (Independent &amp; Versioned)</CardTitle>
              <MetricTooltip glossaryKey="operational_benchmark" />
            </div>
            <CardDescription>
              All numeric thresholds are operational/provisional benchmarks — not official CEFR thresholds. New versions never rewrite historical assessment rows.
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => setBmDialogOpen(true)}>
            Add benchmark version
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {bmSuccess && (
            <div className="px-5 pb-3">
              <Alert variant="success" className="text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{bmSuccess}</span>
              </Alert>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Benchmark / Metric</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.benchmarks.map((b) => (
                <TableRow key={b.id} className={!b.isActive ? "opacity-60" : ""}>
                  <TableCell>
                    <div className="font-medium text-xs text-slate-100">{b.benchmarkName}</div>
                    <div className="text-[11px] text-slate-400">{b.metricLabel}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 max-w-sm">
                      {b.justification}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">{b.categorySlug}</TableCell>
                  <TableCell className="text-xs font-semibold tabular-nums whitespace-nowrap">
                    {b.targetDisplay}
                  </TableCell>
                  <TableCell className="text-xs">
                    {b.direction === "lower" ? "Lower is better" : "Higher is better"}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums whitespace-nowrap">
                    v{b.version}
                    {!b.isActive && <span className="ml-1 text-slate-400">(superseded)</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={b.status === "validated" ? "success" : "warning"}>
                      {b.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Instinct Import Contract */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Instinct &amp; n8n JSON Import Contract (`v1.0.0`)</CardTitle>
            <CardDescription>
              No live Instinct API is fabricated. Export outputs matching this schema to import via Assessments.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              triggerDownload(
                JSON.stringify(EXAMPLE_INSTINCT_CONTRACT, null, 2),
                "instinct-import-contract-example.json",
                "application/json"
              )
            }
          >
            <Download className="h-3.5 w-3.5" />
            Download example JSON
          </Button>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0d1118] p-4 font-mono text-[11px] text-slate-200">
            {JSON.stringify(EXAMPLE_INSTINCT_CONTRACT, null, 2)}
          </pre>
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Audit Trail ({state.auditLogs.length})</CardTitle>
          <CardDescription>
            Tracks discrepancy resolutions, dataset approvals, benchmark updates, and manual edits.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.auditLogs.slice(0, 20).map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-300">
                    {log.entityType}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-100">{log.action}</TableCell>
                  <TableCell className="text-xs text-slate-400">{log.reason ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Benchmark Version Dialog */}
      <Dialog open={bmDialogOpen} onOpenChange={setBmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Introduce New Benchmark Version</DialogTitle>
            <DialogDescription>
              Historical assessment measurements keep their original benchmark version reference unchanged.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddBenchmark} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-300">Category</label>
                <NativeSelect value={bmCategory} onChange={(e) => setBmCategory(e.target.value as CategorySlug)} className="mt-1">
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </NativeSelect>
              </div>
              <div>
                <label className="font-medium text-slate-300">Semantic version</label>
                <Input value={bmVersion} onChange={(e) => setBmVersion(e.target.value)} placeholder="1.1.0" className="mt-1" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-300">Metric key</label>
                <Input value={bmMetricKey} onChange={(e) => setBmMetricKey(e.target.value)} className="mt-1" required />
              </div>
              <div>
                <label className="font-medium text-slate-300">Benchmark name</label>
                <Input value={bmName} onChange={(e) => setBmName(e.target.value)} className="mt-1" required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-medium text-slate-300">Target value</label>
                <Input type="number" step="0.01" value={bmTarget} onChange={(e) => setBmTarget(e.target.value)} className="mt-1" required />
              </div>
              <div>
                <label className="font-medium text-slate-300">Display</label>
                <Input value={bmDisplay} onChange={(e) => setBmDisplay(e.target.value)} placeholder="<= 0.75" className="mt-1" required />
              </div>
              <div>
                <label className="font-medium text-slate-300">Unit</label>
                <Input value={bmUnit} onChange={(e) => setBmUnit(e.target.value)} className="mt-1" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-300">Direction</label>
                <NativeSelect value={bmDirection} onChange={(e) => setBmDirection(e.target.value as "higher" | "lower")} className="mt-1">
                  <option value="lower">Lower is better</option>
                  <option value="higher">Higher is better</option>
                </NativeSelect>
              </div>
              <div>
                <label className="font-medium text-slate-300">Status</label>
                <NativeSelect value={bmStatus} onChange={(e) => setBmStatus(e.target.value as "provisional" | "validated")} className="mt-1">
                  <option value="provisional">Provisional</option>
                  <option value="validated">Validated</option>
                </NativeSelect>
              </div>
            </div>
            <div>
              <label className="font-medium text-slate-300">Metric label</label>
              <Input value={bmLabel} onChange={(e) => setBmLabel(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <label className="font-medium text-slate-300">Source or justification</label>
              <Textarea value={bmJustification} onChange={(e) => setBmJustification(e.target.value)} placeholder="Explain why this target changed..." className="mt-1" required />
            </div>
            {bmError && (
              <Alert variant="danger">
                <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{bmError}</span>
              </Alert>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setBmDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save version</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset local demo data?"
        description="This restores the Historical Example Baseline dataset and removes local edits stored in this browser."
        confirmLabel="Reset data"
        destructive
        onConfirm={resetToDemoData}
      />
    </div>
  );
}
