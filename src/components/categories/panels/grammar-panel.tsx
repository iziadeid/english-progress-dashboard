"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useDashboard } from "@/lib/store/dashboard-store";

export function GrammarPanel({ assessmentId }: { assessmentId: string }) {
  const { state } = useDashboard();
  const rows = state.grammarBreakdowns[assessmentId] ?? [];
  const totalCount = rows.reduce((sum, r) => sum + r.count, 0);
  const totalSelfCorrected = rows.reduce((sum, r) => sum + r.selfCorrectedCount, 0);

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-slate-400">
          No local grammar subtype breakdown is attached to this assessment yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Local Grammar Error Breakdown (10 Subtypes)</CardTitle>
          <CardDescription>
            Local grammatical errors only (total: {totalCount} · self-corrected: {totalSelfCorrected}). Excludes structural breakdowns and vocabulary errors.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[305px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 8, right: 12, left: -12, bottom: 56 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={{ stroke: "#334155" }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={{ stroke: "#334155" }}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderRadius: "8px",
                    border: "1px solid #334155",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                  labelStyle={{ color: "#e2e8f0" }}
                  itemStyle={{ color: "#93c5fd" }}
                />
                <Bar dataKey="count" name="Error count" fill="#60a5fa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Error Types, Examples & Rule Notes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subtype</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead className="text-right">Rate / 100w</TableHead>
                <TableHead className="text-right">Self-corrected</TableHead>
                <TableHead>Original → Corrected</TableHead>
                <TableHead>Rule Explanation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.subtype}>
                  <TableCell className="font-medium text-slate-100 whitespace-nowrap">
                    {r.label}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{r.count}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.ratePer100Words.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    <Badge variant="neutral">{r.selfCorrectedCount}</Badge>
                  </TableCell>
                  <TableCell className="text-xs max-w-[260px]">
                    <div className="line-through text-red-400/90">{r.exampleOriginal}</div>
                    <div className="text-emerald-400 mt-0.5">{r.exampleCorrected}</div>
                  </TableCell>
                  <TableCell className="text-xs text-slate-400 max-w-[240px]">
                    {r.rule}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
