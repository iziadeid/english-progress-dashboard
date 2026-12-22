"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Trash2, Upload } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DemoDataBanner } from "@/components/shared/demo-data-banner";
import { AssessmentStatusBadge } from "@/components/shared/status-badge";
import { ImportAssessmentDialog } from "@/components/assessments/import-assessment-dialog";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDate, formatDuration } from "@/lib/utils";

export default function AssessmentsPage() {
  const { state, deleteAssessment } = useDashboard();
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const workflowSteps = [
    "1. Import Run A",
    "2. Import Run B",
    "3. Compare Both",
    "4. Review Discrepancies",
    "5. Approve Final Results",
    "6. Save Verified Dataset",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Assessments
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Dual-run verification pipeline. Original Run A and Run B snapshots stay immutable, and disagreements are never averaged automatically.
          </p>
        </div>
        <Button onClick={() => setImportOpen(true)} size="sm">
          <Upload className="h-4 w-4" />
          Import Run A / B
        </Button>
      </div>

      <DemoDataBanner compact />

      {/* 6-step workflow overview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Approval Workflow</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {workflowSteps.map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs py-1">
                  {step}
                </Badge>
                {i < workflowSteps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assessments table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Assessment Datasets ({state.assessments.length})
          </CardTitle>
          <CardDescription>
            Click any assessment to compare immutable Run A vs Run B outputs and approve verified measurements.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Assessment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Words</TableHead>
                <TableHead className="text-right">Recording / Speaking</TableHead>
                <TableHead>Runs</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.assessments.map((a) => {
                const hasA = state.assessmentRuns.some(
                  (r) => r.assessmentId === a.id && r.runLabel === "A"
                );
                const hasB = state.assessmentRuns.some(
                  (r) => r.assessmentId === a.id && r.runLabel === "B"
                );

                return (
                  <TableRow key={a.id}>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/assessments/${a.id}`}
                          className="font-semibold text-slate-900 hover:text-blue-700 hover:underline"
                        >
                          {a.name}
                        </Link>
                        {a.isDemo && <Badge variant="neutral">Example</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 max-w-md line-clamp-2">
                        {a.datasetDescription}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {formatDate(a.assessmentDate)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs">
                      {a.totalWordCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs whitespace-nowrap">
                      {formatDuration(a.recordingDurationSeconds)} /{" "}
                      {formatDuration(a.actualSpeakingSeconds)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Badge variant={hasA ? "info" : "neutral"}>
                          Run A {hasA ? "✓" : "—"}
                        </Badge>
                        <Badge variant={hasB ? "info" : "neutral"}>
                          Run B {hasB ? "✓" : "—"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <AssessmentStatusBadge status={a.status} />
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/assessments/${a.id}`}>
                            Compare / Review
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${a.name}`}
                          onClick={() => setDeleteTarget({ id: a.id, name: a.name })}
                        >
                          <Trash2 className="h-4 w-4 text-slate-500 hover:text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ImportAssessmentDialog open={importOpen} onOpenChange={setImportOpen} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete assessment?"
        description={`This will permanently remove "${deleteTarget?.name ?? ""}" and its linked runs and measurements from local state.`}
        confirmLabel="Delete assessment"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteAssessment(deleteTarget.id);
        }}
      />
    </div>
  );
}
