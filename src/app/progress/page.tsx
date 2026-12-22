"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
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
import { Input, NativeSelect } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoDataBanner } from "@/components/shared/demo-data-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDate, formatRawFraction } from "@/lib/utils";

export default function ProgressPage() {
  const { state, activeBenchmarkForMetric } = useDashboard();
  const [catFilter, setCatFilter] = useState("all");
  const [selectedMetricKey, setSelectedMetricKey] = useState(
    "local_grammar_errors_per_100"
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const verifiedAssessments = useMemo(() => {
    return [...state.assessments]
      .filter((a) => a.status === "verified" || a.status === "approved")
      .filter((a) => {
        if (dateFrom && a.assessmentDate < dateFrom) return false;
        if (dateTo && a.assessmentDate > dateTo) return false;
        return true;
      })
      .sort((a, b) => a.assessmentDate.localeCompare(b.assessmentDate));
  }, [state.assessments, dateFrom, dateTo]);

  const availableMetrics = useMemo(() => {
    const map = new Map<string, { key: string; name: string; unit: string; categorySlug: string }>();
    for (const m of state.measurements) {
      if (catFilter !== "all" && m.categorySlug !== catFilter) continue;
      if (!map.has(m.metricKey)) {
        map.set(m.metricKey, {
          key: m.metricKey,
          name: m.metricName,
          unit: m.unit,
          categorySlug: m.categorySlug,
        });
      }
    }
    return [...map.values()];
  }, [state.measurements, catFilter]);

  const effectiveMetricKey = availableMetrics.some((m) => m.key === selectedMetricKey)
    ? selectedMetricKey
    : availableMetrics[0]?.key ?? "local_grammar_errors_per_100";

  const chartPoints = useMemo(() => {
    return verifiedAssessments
      .map((a) => {
        const m = state.measurements.find(
          (row) => row.assessmentId === a.id && row.metricKey === effectiveMetricKey
        );
        if (!m || m.numericValue === null) return null;
        return {
          date: a.assessmentDate,
          label: `${formatDate(a.assessmentDate)}`,
          assessmentName: a.name,
          value: m.numericValue,
          raw: formatRawFraction(m.numerator, m.denominator) ?? "—",
          unit: m.unit,
          wordCount: a.totalWordCount,
        };
      })
      .filter(Boolean) as Array<{
      date: string;
      label: string;
      assessmentName: string;
      value: number;
      raw: string;
      unit: string;
      wordCount: number;
    }>;
  }, [verifiedAssessments, state.measurements, effectiveMetricKey]);

  const activeBenchmark = activeBenchmarkForMetric(effectiveMetricKey);
  const resolvedIssues = state.issues.filter((i) => i.status === "resolved");
  const recurringIssues = state.issues.filter((i) => i.status !== "resolved" && i.frequency >= 10);

  // First 10 days vs Last 10 days window check
  const earliestDate = verifiedAssessments[0]?.assessmentDate;
  const latestDate = verifiedAssessments[verifiedAssessments.length - 1]?.assessmentDate;
  const hasMultiWindow =
    earliestDate &&
    latestDate &&
    new Date(latestDate).getTime() - new Date(earliestDate).getTime() >= 10 * 86400000;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Progress Tracking
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Longitudinal comparisons preserving raw numerators, denominators, word counts, and task context. No historical data is ever fabricated.
        </p>
      </div>

      <DemoDataBanner compact />

      <Alert variant="info" className="text-xs">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Interpretation safeguard:</strong> Higher error counts do not automatically indicate deterioration. Always compare word count, task difficulty, sentence complexity, and topic differences alongside raw rates.
        </span>
      </Alert>

      {/* Selectors */}
      <Card>
        <CardContent className="pt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="text-xs font-medium text-slate-300">Category</label>
            <NativeSelect
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="mt-1"
            >
              <option value="all">All categories</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </NativeSelect>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Metric</label>
            <NativeSelect
              value={effectiveMetricKey}
              onChange={(e) => setSelectedMetricKey(e.target.value)}
              className="mt-1"
            >
              {availableMetrics.map((m) => (
                <option key={m.key} value={m.key}>{m.name}</option>
              ))}
            </NativeSelect>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Date from</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-300">Date to</label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Trend Chart (ONLY when >= 2 verified numeric assessments exist) */}
      {chartPoints.length >= 2 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">
                  Metric Trend: {availableMetrics.find((m) => m.key === effectiveMetricKey)?.name}
                </CardTitle>
                <CardDescription>
                  Across {chartPoints.length} verified assessments
                  {activeBenchmark ? ` · Provisional target: ${activeBenchmark.targetDisplay}` : ""}
                </CardDescription>
              </div>
              <Badge variant="success">Verified comparison available</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartPoints} margin={{ top: 10, right: 20, left: -8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "1px solid #334155", fontSize: "12px", color: "#f1f5f9" }}
                    labelStyle={{ color: "#e2e8f0" }}
                    itemStyle={{ color: "#93c5fd" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    name="Measured value"
                    stroke="#60a5fa"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#60a5fa" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="Not enough verified assessments for a trend chart"
          description={
            chartPoints.length === 1
              ? "Only 1 verified assessment point exists for this metric (the Historical Example Baseline). Trend lines appear automatically once you approve a second assessment — zero historical points are invented."
              : "This metric has no verified numeric measurements yet (Not assessed)."
          }
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/assessments">Review or import an assessment</Link>
            </Button>
          }
        />
      )}

      {/* First 10 days vs Last 10 days + Practice Impact */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">First 10 Days vs Last 10 Days</CardTitle>
            <CardDescription>
              Requires verified assessments spanning at least a 10-day window.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-400">
            {hasMultiWindow && chartPoints.length >= 2 ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-800 bg-[#0d1118] p-3">
                  <p className="text-xs text-slate-400">Earliest window</p>
                  <p className="text-xl font-semibold text-slate-50 tabular-nums mt-1">
                    {chartPoints[0].value} {chartPoints[0].unit}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {chartPoints[0].label} · Raw {chartPoints[0].raw}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0d1118] p-3">
                  <p className="text-xs text-slate-400">Latest window</p>
                  <p className="text-xl font-semibold text-slate-50 tabular-nums mt-1">
                    {chartPoints[chartPoints.length - 1].value}{" "}
                    {chartPoints[chartPoints.length - 1].unit}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {chartPoints[chartPoints.length - 1].label} · Raw{" "}
                    {chartPoints[chartPoints.length - 1].raw}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs">
                Not yet available — approve a second verified assessment at least 10 days apart to unlock first-10 vs last-10 window comparisons without fabricated history.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Practice Impact &amp; Issue Status</CardTitle>
            <CardDescription>
              Summary of logged practice sessions, resolved issues, and persistent patterns.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0d1118] p-3">
              <div className="text-xl font-semibold text-blue-400 tabular-nums">
                {state.practiceSessions.length}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Sessions logged</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0d1118] p-3">
              <div className="text-xl font-semibold text-emerald-400 tabular-nums">
                {resolvedIssues.length}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Resolved issues</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0d1118] p-3">
              <div className="text-xl font-semibold text-amber-400 tabular-nums">
                {recurringIssues.length}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">High-freq recurring</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assessment-to-assessment comparison table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assessment-to-Assessment Raw Record</CardTitle>
          <CardDescription>
            Preserves exact numerators, denominators, word counts, and task difficulty notes.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assessment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Words</TableHead>
                <TableHead className="text-right">Measured Value</TableHead>
                <TableHead className="text-right">Raw Numerator / Denom.</TableHead>
                <TableHead>Task Context</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {verifiedAssessments.map((a) => {
                const m = state.measurements.find(
                  (row) => row.assessmentId === a.id && row.metricKey === effectiveMetricKey
                );
                return (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium text-slate-100">
                      {a.name}
                      {a.isDemo && (
                        <Badge variant="neutral" className="ml-2">Example</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {formatDate(a.assessmentDate)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs">
                      {a.totalWordCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium text-slate-100">
                      {m && m.numericValue !== null
                        ? `${m.numericValue} ${m.unit}`
                        : "Not assessed"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs">
                      {formatRawFraction(m?.numerator, m?.denominator) ?? "—"}
                    </TableCell>
                    <TableCell className="text-xs text-slate-400">
                      {a.taskContext.difficulty ?? "—"} · {a.taskContext.register ?? "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
