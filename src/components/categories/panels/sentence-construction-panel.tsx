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
import { Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricTooltip } from "@/components/shared/metric-tooltip";
import { useDashboard } from "@/lib/store/dashboard-store";

export function SentenceConstructionPanel({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { state } = useDashboard();
  const details = state.sentenceDetails[assessmentId];

  if (!details) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-slate-400">
          No detailed sentence construction distribution is attached to this assessment yet.
        </CardContent>
      </Card>
    );
  }

  const distData = [
    { name: "Simple", count: details.sentenceTypes.simple },
    { name: "Compound", count: details.sentenceTypes.compound },
    { name: "Complex", count: details.sentenceTypes.complex },
  ];

  const clauseData = [
    { name: "Relative clauses", count: details.clauses.relativeClauses },
    { name: "Conditional clauses", count: details.clauses.conditionalClauses },
    { name: "Passive constructions", count: details.clauses.passiveConstructions },
  ];

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span className="text-xs">
          <strong>Important interpretive note:</strong> The subordination rate of 15% is strictly exploratory — NOT a mandatory pass/fail criterion. Clear, accurate sentences beat unnecessary complexity.
        </span>
      </Alert>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sentence Type Distribution</CardTitle>
            <CardDescription>
              Simple, compound, and complex sentence counts across sampled turns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <Tooltip
                    cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                    contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "1px solid #334155", fontSize: "12px", color: "#f1f5f9" }}
                    labelStyle={{ color: "#e2e8f0" }}
                    itemStyle={{ color: "#93c5fd" }}
                  />
                  <Bar dataKey="count" name="Sentences" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-1.5">
              <CardTitle>Clause Structures</CardTitle>
              <MetricTooltip glossaryKey="subordination" />
            </div>
            <CardDescription>
              Relative, conditional, and passive constructions observed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clauseData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={{ stroke: "#334155" }} tickLine={{ stroke: "#334155" }} />
                  <Tooltip
                    cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                    contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "1px solid #334155", fontSize: "12px", color: "#f1f5f9" }}
                    labelStyle={{ color: "#e2e8f0" }}
                    itemStyle={{ color: "#a5b4fc" }}
                  />
                  <Bar dataKey="count" name="Count" fill="#818cf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Structural Error Breakdown</CardTitle>
          <CardDescription>
            Clause-level breakdowns tracked separately from local grammar errors.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pattern</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead>Representative Example</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {details.structuralBreakdown.map((item) => (
                <TableRow key={item.label}>
                  <TableCell className="font-medium text-slate-100">{item.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{item.count}</TableCell>
                  <TableCell className="text-xs text-slate-400">{item.example}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Sentence Openings Variety</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-400 leading-relaxed">
            {details.openingsVarietyNote}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Clause Combinations</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-400 leading-relaxed">
            {details.clauseCombinationsNote}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
