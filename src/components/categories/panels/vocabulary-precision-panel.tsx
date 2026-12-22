"use client";

import { Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricTooltip } from "@/components/shared/metric-tooltip";
import { useDashboard } from "@/lib/store/dashboard-store";

export function VocabularyPrecisionPanel({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { state } = useDashboard();
  const rangeMetric = state.measurements.find(
    (m) =>
      m.assessmentId === assessmentId &&
      m.metricKey === "vocab_range_b2_plus_pct"
  );
  const precisionMetric = state.measurements.find(
    (m) =>
      m.assessmentId === assessmentId &&
      m.metricKey === "incorrect_word_choices_per_100"
  );

  const precisionVocab = state.vocabularyEntries.filter(
    (v) => v.bankType === "precision"
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <CardTitle className="text-base">Incorrect Word Choices</CardTitle>
                <MetricTooltip glossaryKey="vocabulary_precision" />
              </div>
              <Badge variant="neutral">
                {precisionMetric?.numericValue !== null && precisionMetric?.numericValue !== undefined
                  ? "Assessed"
                  : "Not assessed"}
              </Badge>
            </div>
            <CardDescription>
              Provisional B2 target: &lt;= 0.5 incorrect or misleading word choices / 100 words.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-slate-400">
            {precisionMetric?.numericValue !== null && precisionMetric?.numericValue !== undefined ? (
              <div className="text-2xl font-semibold text-slate-50 tabular-nums">
                {precisionMetric.numericValue} {precisionMetric.unit}
              </div>
            ) : (
              <p>
                <strong className="text-slate-200">Not assessed yet.</strong> No precision error rate has been invented from the historical baseline corpus. Import a Run A / Run B lexical precision pass to populate this metric.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <CardTitle className="text-base">Vocabulary Range (Descriptive)</CardTitle>
                <MetricTooltip glossaryKey="vocabulary_range" />
              </div>
              <Badge variant="neutral">Unscored</Badge>
            </div>
            <CardDescription>
              Share of B2+ lemmas — kept strictly descriptive until a defensible benchmark exists.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {rangeMetric && rangeMetric.numericValue !== null ? (
              <div>
                <div className="text-2xl font-semibold text-slate-50 tabular-nums">
                  {rangeMetric.numericValue}%
                </div>
                <p className="text-xs text-slate-400 mt-1 tabular-nums">
                  Raw sample: {rangeMetric.numerator} / {rangeMetric.denominator} lemmas (historical example)
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">Not assessed</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span className="text-xs">
          Vague-but-appropriate spoken phrasing (e.g., &ldquo;do a check&rdquo; in informal chat) is separated from genuine semantic or collocation errors (e.g., &ldquo;depend of&rdquo;).
        </span>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tracked Precision Bank Items ({precisionVocab.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          {precisionVocab.length === 0 ? (
            <p className="text-slate-400">No precision vocabulary items logged yet.</p>
          ) : (
            precisionVocab.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#0d1118] p-3"
              >
                <div>
                  <span className="line-through text-red-400/90 mr-2">
                    {item.originalExpression ?? "general wording"}
                  </span>
                  <span className="font-semibold text-emerald-400">{item.expression}</span>
                  <p className="text-slate-400 mt-0.5">{item.meaning}</p>
                </div>
                <Badge variant="neutral">{item.practiceStatus}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
