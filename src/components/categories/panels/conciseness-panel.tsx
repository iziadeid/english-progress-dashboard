"use client";

import { useState } from "react";
import { Info, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricTooltip } from "@/components/shared/metric-tooltip";
import { calculatePercentage } from "@/lib/calculations/metrics";
import { useDashboard } from "@/lib/store/dashboard-store";

export function ConcisenessPanel({ assessmentId }: { assessmentId: string }) {
  const { state, addConcisenessSample, updateConcisenessSample } = useDashboard();
  const proxyMetric = state.measurements.find(
    (m) => m.assessmentId === assessmentId && m.metricKey === "and_chain_proxy_pct"
  );

  const [showAdd, setShowAdd] = useState(false);
  const [topic, setTopic] = useState("");
  const [originalExcerpt, setOriginalExcerpt] = useState("");
  const [ideaCount, setIdeaCount] = useState(2);

  const samples = state.concisenessSamples;
  const reviewed = samples.filter((s) => s.meaningPreserved !== null);
  const preserved = reviewed.filter((s) => s.meaningPreserved === true);
  const reformulationPct = calculatePercentage(preserved.length, reviewed.length);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const words = originalExcerpt.trim().split(/\s+/).filter(Boolean).length;
    if (!topic.trim() || words === 0) return;
    addConcisenessSample({
      topic: topic.trim(),
      originalExcerpt: originalExcerpt.trim(),
      originalWords: words,
      ideaCount: Math.max(1, ideaCount),
      reformulatedWords: null,
      meaningPreserved: null,
      note: "Awaiting shortened version and meaning-preservation review.",
    });
    setTopic("");
    setOriginalExcerpt("");
    setIdeaCount(2);
    setShowAdd(false);
  }

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span className="text-xs">
          The <strong>and-chain percentage</strong> is strictly a descriptive proxy — not a standalone score. True words-per-idea and meaning-preserving reformulation (&ge; 85% provisional target) rely on manually reviewed samples below.
        </span>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-1">
            <div className="flex items-center gap-1.5">
              <CardDescription className="text-xs uppercase">And-Chain Proxy</CardDescription>
              <MetricTooltip glossaryKey="and_chain_proxy" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-50 tabular-nums">
                {proxyMetric?.numericValue ?? "—"}%
              </span>
              <Badge variant="neutral">Descriptive proxy only</Badge>
            </div>
            {proxyMetric?.numerator !== null && proxyMetric?.denominator !== null && proxyMetric && (
              <p className="text-xs text-slate-400 mt-1 tabular-nums">
                Raw: {proxyMetric.numerator} / {proxyMetric.denominator} sampled turns
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">
              Meaning-Preserving Reformulations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {reformulationPct !== null ? `${reformulationPct}%` : "Not assessed"}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Provisional target: &gt;= 85% ({preserved.length} / {reviewed.length} reviewed samples)
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Manual Words-per-Idea &amp; Reformulation Samples</CardTitle>
            <CardDescription>
              Shorten an explanation without losing key facts, then verify meaning preservation.
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            Add sample
          </Button>
        </CardHeader>

        {showAdd && (
          <CardContent className="border-t border-slate-800 bg-[#0d1118]/80 pt-4">
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-slate-300">Topic / turn label</label>
                  <Input
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Explaining why release slipped"
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Distinct idea count</label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={ideaCount}
                    onChange={(e) => setIdeaCount(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Original spoken excerpt</label>
                <Textarea
                  value={originalExcerpt}
                  onChange={(e) => setOriginalExcerpt(e.target.value)}
                  placeholder="Paste raw spoken turn..."
                  className="mt-1"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">Save sample</Button>
              </div>
            </form>
          </CardContent>
        )}

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sample &amp; Original</TableHead>
                <TableHead className="text-right">Words / Idea</TableHead>
                <TableHead>Shortened Version</TableHead>
                <TableHead>Meaning Preserved?</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {samples.map((s) => {
                const wpi = (s.originalWords / Math.max(1, s.ideaCount)).toFixed(1);
                return (
                  <TableRow key={s.id}>
                    <TableCell className="max-w-[300px]">
                      <p className="text-xs font-semibold text-slate-100">{s.topic}</p>
                      <p className="mt-1 text-xs text-slate-400">{s.originalExcerpt}</p>
                      <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                        {s.originalWords} words · {s.ideaCount} ideas
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap font-medium text-slate-100">
                      {wpi}
                    </TableCell>
                    <TableCell className="min-w-[220px]">
                      <Textarea
                        value={s.shortenedExcerpt ?? ""}
                        onChange={(e) => {
                          const txt = e.target.value;
                          const wc = txt.trim() ? txt.trim().split(/\s+/).length : null;
                          updateConcisenessSample(s.id, {
                            shortenedExcerpt: txt,
                            reformulatedWords: wc,
                          });
                        }}
                        placeholder="Write tighter version..."
                        className="min-h-[60px] text-xs"
                      />
                      {s.reformulatedWords !== null && (
                        <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                          {s.reformulatedWords} words (
                          {Math.round(((s.originalWords - s.reformulatedWords) / s.originalWords) * 100)}% shorter)
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="min-w-[140px]">
                      <NativeSelect
                        value={
                          s.meaningPreserved === null
                            ? "pending"
                            : s.meaningPreserved
                            ? "yes"
                            : "no"
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          updateConcisenessSample(s.id, {
                            meaningPreserved: v === "pending" ? null : v === "yes",
                          });
                        }}
                        className="h-8 text-xs"
                      >
                        <option value="pending">Pending review</option>
                        <option value="yes">Yes — preserved</option>
                        <option value="no">No — meaning lost</option>
                      </NativeSelect>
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
