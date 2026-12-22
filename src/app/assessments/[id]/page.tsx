"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Upload,
} from "lucide-react";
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
import { AssessmentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ImportAssessmentDialog } from "@/components/assessments/import-assessment-dialog";
import { compareAssessmentRuns } from "@/lib/calculations/metrics";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDate, formatDuration, formatRawFraction } from "@/lib/utils";

function AssessmentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, saveDiscrepancyResolution, approveAssessment } = useDashboard();
  const [importOpen, setImportOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState("Self-review");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [manualVals, setManualVals] = useState<Record<string, string>>({});
  const [manualReasons, setManualReasons] = useState<Record<string, string>>({});

  const assessment = state.assessments.find((a) => a.id === id);
  if (!assessment) {
    return (
      <EmptyState
        title="Assessment not found"
        description="This assessment may have been removed or the link is invalid."
        action={
          <Button asChild size="sm">
            <Link href="/assessments">Back to Assessments</Link>
          </Button>
        }
      />
    );
  }

  const runA = state.assessmentRuns.find(
    (r) => r.assessmentId === id && r.runLabel === "A"
  );
  const runB = state.assessmentRuns.find(
    (r) => r.assessmentId === id && r.runLabel === "B"
  );
  const comparison = compareAssessmentRuns(runA, runB);
  const resolutions = state.pendingDiscrepancyResolutions[id] ?? {};

  const unresolvedCount = comparison.discrepancies.filter(
    (d) => d.needsManualReview && !resolutions[d.metricKey]
  ).length;

  function handleApprove() {
    setFeedback(null);
    const res = approveAssessment(id, reviewerName);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error ?? "Approval blocked." });
    } else {
      setFeedback({
        type: "success",
        text: "Verified dataset saved and recorded in the audit log. Original Run A and Run B remain immutable.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/assessments"
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All assessments
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
              {assessment.name}
            </h1>
            <AssessmentStatusBadge status={assessment.status} />
            {assessment.isDemo && <Badge variant="neutral">Example data</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            {assessment.datasetDescription}
          </p>
        </div>

        {(!runA || !runB) && (
          <Button size="sm" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            Import missing run
          </Button>
        )}
      </div>

      {/* Metadata cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Date &amp; Version</CardDescription>
          </CardHeader>
          <CardContent className="text-sm font-medium">
            {formatDate(assessment.assessmentDate)} · v{assessment.assessmentVersion}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Total Words</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold tabular-nums">
            {assessment.totalWordCount.toLocaleString()}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Recording Duration</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold tabular-nums">
            {formatDuration(assessment.recordingDurationSeconds)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Actual Speaking Time</CardDescription>
          </CardHeader>
          <CardContent className="text-lg font-semibold tabular-nums">
            {formatDuration(assessment.actualSpeakingSeconds)}
          </CardContent>
        </Card>
      </div>

      {/* Dual-run immutability cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {[
          { label: "Run A", run: runA },
          { label: "Run B", run: runB },
        ].map(({ label, run }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{label}</CardTitle>
                {run ? (
                  <Badge variant="info">
                    <Lock className="h-3 w-3" />
                    Immutable snapshot
                  </Badge>
                ) : (
                  <Badge variant="neutral">Not imported</Badge>
                )}
              </div>
              {run ? (
                <CardDescription className="text-xs">
                  {run.analyzerName} v{run.analyzerVersion} · {run.metricsSnapshot.length} metric(s)
                </CardDescription>
              ) : (
                <CardDescription className="text-xs">
                  Import {label} with matching name and date to unlock side-by-side comparison.
                </CardDescription>
              )}
            </CardHeader>
            {run?.notes && (
              <CardContent className="text-xs text-slate-400">{run.notes}</CardContent>
            )}
          </Card>
        ))}
      </div>

      {comparison.agreementStatus === "incomplete" ? (
        <EmptyState
          title="Waiting for both independent analysis runs"
          description="Both Run A and Run B are required before discrepancies can be reviewed and a verified dataset approved."
          action={
            <Button size="sm" onClick={() => setImportOpen(true)}>
              Import Run {runA ? "B" : "A"}
            </Button>
          }
        />
      ) : (
        <>
          <Alert
            variant={
              comparison.agreementStatus === "full_agreement" ? "success" : "warning"
            }
          >
            {comparison.agreementStatus === "full_agreement" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span className="text-xs leading-relaxed">
              <strong>
                {comparison.agreementStatus === "full_agreement"
                  ? "Full Agreement:"
                  : "Manual Review Required:"}
              </strong>{" "}
              {comparison.agreementCount} agreed · {comparison.discrepancyCount} metric difference(s) · {comparison.missingCount} missing value(s) · {comparison.classificationDisagreements.length} classification disagreement(s). Disagreements are <strong>never auto-averaged</strong>.
            </span>
          </Alert>

          {/* Metric comparison table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Run A vs Run B Comparison</CardTitle>
              <CardDescription>
                Resolve every flagged discrepancy by selecting Run A, Run B, or entering a manual override with an audit reason.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Run A</TableHead>
                    <TableHead className="text-right">Run B</TableHead>
                    <TableHead className="text-right">Diff</TableHead>
                    <TableHead>Agreement</TableHead>
                    <TableHead>Resolution (Audit Logged)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparison.discrepancies.map((d) => {
                    const resolved = resolutions[d.metricKey];
                    const fracA = formatRawFraction(d.runANumerator, d.runADenominator);
                    const fracB = formatRawFraction(d.runBNumerator, d.runBDenominator);
                    return (
                      <TableRow key={d.metricKey}>
                        <TableCell>
                          <div className="font-medium text-slate-100 text-xs">{d.metricName}</div>
                          <div className="text-[11px] text-slate-400">{d.unit}</div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-xs">
                          <div>{d.runAValue ?? "Not assessed"}</div>
                          {fracA && <div className="text-[11px] text-slate-500">{fracA}</div>}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-xs">
                          <div>{d.runBValue ?? "Not assessed"}</div>
                          {fracB && <div className="text-[11px] text-slate-500">{fracB}</div>}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-xs">
                          {d.difference !== null ? (d.difference > 0 ? `+${d.difference}` : d.difference) : "Missing"}
                          {d.countDifference !== null && (
                            <div className="text-[11px] text-slate-500">
                              Δn={d.countDifference > 0 ? `+${d.countDifference}` : d.countDifference}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {d.status === "match" ? (
                            <Badge variant="success">Agreed</Badge>
                          ) : d.status === "missing_data" ? (
                            <Badge variant="danger">Missing data</Badge>
                          ) : (
                            <Badge variant="warning">Discrepancy</Badge>
                          )}
                        </TableCell>
                        <TableCell className="min-w-[260px]">
                          {!d.needsManualReview ? (
                            <span className="text-xs text-slate-400">Auto-accepted (exact match)</span>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap gap-1.5">
                                <NativeSelect
                                  value={resolved?.selectedSource ?? ""}
                                  onChange={(e) => {
                                    const src = e.target.value as "A" | "B" | "manual_override" | "";
                                    if (!src) return;
                                    const reason =
                                      manualReasons[d.metricKey]?.trim() ||
                                      `Reviewer selected ${src === "manual_override" ? "manual override" : `Run ${src}`}.`;
                                    if (src === "A") {
                                      saveDiscrepancyResolution(id, {
                                        metricKey: d.metricKey,
                                        selectedSource: "A",
                                        resolvedValue: d.runAValue,
                                        resolvedNumerator: d.runANumerator,
                                        resolvedDenominator: d.runADenominator,
                                        reason,
                                      });
                                    } else if (src === "B") {
                                      saveDiscrepancyResolution(id, {
                                        metricKey: d.metricKey,
                                        selectedSource: "B",
                                        resolvedValue: d.runBValue,
                                        resolvedNumerator: d.runBNumerator,
                                        resolvedDenominator: d.runBDenominator,
                                        reason,
                                      });
                                    } else {
                                      const parsedVal = Number(manualVals[d.metricKey]);
                                      saveDiscrepancyResolution(id, {
                                        metricKey: d.metricKey,
                                        selectedSource: "manual_override",
                                        resolvedValue: Number.isFinite(parsedVal) ? parsedVal : null,
                                        resolvedNumerator: null,
                                        resolvedDenominator: d.runADenominator ?? d.runBDenominator,
                                        reason,
                                      });
                                    }
                                  }}
                                  className="h-8 text-xs"
                                >
                                  <option value="">Choose resolution...</option>
                                  <option value="A">Accept Run A ({d.runAValue ?? "null"})</option>
                                  <option value="B">Accept Run B ({d.runBValue ?? "null"})</option>
                                  <option value="manual_override">Manual override</option>
                                </NativeSelect>
                              </div>
                              {resolved?.selectedSource === "manual_override" && (
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="Manual numeric value"
                                  value={manualVals[d.metricKey] ?? String(resolved.resolvedValue ?? "")}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setManualVals((prev) => ({ ...prev, [d.metricKey]: val }));
                                    const num = val === "" ? null : Number(val);
                                    saveDiscrepancyResolution(id, {
                                      metricKey: d.metricKey,
                                      selectedSource: "manual_override",
                                      resolvedValue: num !== null && Number.isFinite(num) ? num : null,
                                      resolvedNumerator: null,
                                      resolvedDenominator: d.runADenominator ?? d.runBDenominator,
                                      reason: manualReasons[d.metricKey] || "Manual override",
                                    });
                                  }}
                                  className="h-7 text-xs"
                                />
                              )}
                              <Input
                                placeholder="Audit reason (optional)"
                                value={manualReasons[d.metricKey] ?? resolved?.reason ?? ""}
                                onChange={(e) =>
                                  setManualReasons((prev) => ({
                                    ...prev,
                                    [d.metricKey]: e.target.value,
                                  }))
                                }
                                className="h-7 text-xs"
                              />
                              {resolved && (
                                <p className="text-[11px] text-emerald-400 font-medium">
                                  Resolved → {resolved.selectedSource} ({resolved.resolvedValue ?? "Not assessed"})
                                </p>
                              )}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Classification disagreements */}
          {comparison.classificationDisagreements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Classification Disagreements Requiring Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {comparison.classificationDisagreements.map((c) => (
                  <div
                    key={c.itemKey}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1.5"
                  >
                    <p className="font-semibold text-slate-100">{c.label}</p>
                    {c.example && <p className="italic text-slate-300">&ldquo;{c.example}&rdquo;</p>}
                    <div className="grid gap-2 sm:grid-cols-2 pt-1">
                      <div className="rounded-md bg-[#0d1118] border border-slate-800 p-2 text-slate-200">
                        <span className="font-semibold text-slate-400">Run A:</span>{" "}
                        {c.runAClassification ?? "Missing"}
                      </div>
                      <div className="rounded-md bg-[#0d1118] border border-slate-800 p-2 text-slate-200">
                        <span className="font-semibold text-slate-400">Run B:</span>{" "}
                        {c.runBClassification ?? "Missing"}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Approval footer card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Approve &amp; Save Verified Dataset</CardTitle>
              <CardDescription>
                Locks in the verified measurement rows for downstream analytics and logs the approval in the audit trail.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="max-w-xs flex-1">
                  <label className="text-xs font-medium text-slate-300">Reviewer name</label>
                  <Input
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button onClick={handleApprove} disabled={unresolvedCount > 0}>
                  <CheckCircle2 className="h-4 w-4" />
                  {assessment.status === "verified"
                    ? "Re-save verified dataset"
                    : "Approve verified dataset"}
                </Button>
              </div>
              {unresolvedCount > 0 && (
                <p className="text-xs text-amber-300">
                  {unresolvedCount} unresolved discrepancy item(s) remain. Select a resolution above before approving.
                </p>
              )}
              {feedback && (
                <Alert variant={feedback.type === "error" ? "danger" : "success"} className="text-xs">
                  {feedback.type === "error" ? (
                    <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </Alert>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <ImportAssessmentDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}

export default function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-8 text-sm text-slate-400">Loading assessment...</div>}>
      <AssessmentDetailContent params={params} />
    </Suspense>
  );
}
