"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InstinctImportPayloadSchema } from "@/lib/validation/schemas";
import { useDashboard } from "@/lib/store/dashboard-store";

const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    contractVersion: "1.0.0",
    source: "instinct",
    isDemo: false,
    assessment: {
      name: "Speaking Check-in Example",
      assessmentDate: "2026-12-22",
      datasetDescription: "Three unscripted workplace explanation recordings.",
      totalWordCount: 1500,
      recordingDurationSeconds: 870,
      actualSpeakingSeconds: 615,
      assessmentVersion: "1.0.0",
      taskContext: {
        topics: ["project updates", "trade-offs"],
        difficulty: "B2 operational",
        register: "semi-formal",
      },
    },
    run: {
      runLabel: "A",
      analyzerName: "Instinct Export",
      analyzerVersion: "1.0.0",
      notes: "Sample validated JSON payload.",
    },
    measurements: [
      {
        categorySlug: "grammar-control",
        metricKey: "local_grammar_errors_per_100",
        metricName: "Local grammar errors / 100 words",
        numericValue: 1.0,
        unit: "errors / 100w",
        numerator: 15,
        denominator: 1500,
        isPrimary: true,
        isDescriptiveOnly: false,
      },
      {
        categorySlug: "sentence-construction",
        metricKey: "multi_clause_completion_pct",
        metricName: "Multi-clause completion rate",
        numericValue: 75.0,
        unit: "%",
        numerator: 30,
        denominator: 40,
        isPrimary: true,
        isDescriptiveOnly: false,
      },
    ],
  },
  null,
  2
);

export function ImportAssessmentDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported?: (assessmentId: string) => void;
}) {
  const { importAssessmentRun } = useDashboard();
  const [jsonText, setJsonText] = useState("");
  const [csvText, setCsvText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function resetMessages() {
    setErrorMsg(null);
    setSuccessMsg(null);
  }

  function handleJsonImport() {
    resetMessages();
    let raw: unknown;
    try {
      raw = JSON.parse(jsonText);
    } catch {
      setErrorMsg("Invalid JSON syntax. Please check commas, quotes, and brackets.");
      return;
    }

    const parsed = InstinctImportPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .slice(0, 4)
        .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
        .join(" | ");
      setErrorMsg(`Validation failed — ${issues}`);
      return;
    }

    const res = importAssessmentRun(parsed.data);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Import failed.");
      return;
    }

    setSuccessMsg(
      `Imported immutable Run ${parsed.data.run.runLabel} for "${parsed.data.assessment.name}".`
    );
    setJsonText("");
    if (res.id) onImported?.(res.id);
  }

  function handleCsvImport() {
    resetMessages();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setErrorMsg(
        "Provide a CSV header row plus at least one measurement row: assessmentName,assessmentDate,runLabel,categorySlug,metricKey,metricName,numericValue,unit,numerator,denominator"
      );
      return;
    }
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(",").map((v) => v.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = vals[idx] ?? "";
      });
      return obj;
    });

    const first = rows[0];
    const payload = {
      contractVersion: "1.0.0" as const,
      source: "csv" as const,
      isDemo: false,
      assessment: {
        name: first.assessmentName || "CSV Imported Assessment",
        assessmentDate: first.assessmentDate || new Date().toISOString().slice(0, 10),
        datasetDescription: "Imported via CSV upload.",
        totalWordCount: Number(first.denominator) || 0,
        recordingDurationSeconds: 0,
        actualSpeakingSeconds: 0,
        assessmentVersion: "1.0.0",
        sourceRecordings: [],
        transcripts: [],
        taskContext: {},
      },
      run: {
        runLabel: first.runLabel === "B" ? ("B" as const) : ("A" as const),
        analyzerName: "CSV Import",
        analyzerVersion: "1.0.0",
      },
      measurements: rows.map((r) => ({
        categorySlug: r.categorySlug,
        metricKey: r.metricKey,
        metricName: r.metricName || r.metricKey,
        numericValue: r.numericValue === "" ? null : Number(r.numericValue),
        unit: r.unit || "unit",
        numerator: r.numerator === "" ? null : Number(r.numerator),
        denominator: r.denominator === "" ? null : Number(r.denominator),
        isPrimary: true,
        isDescriptiveOnly: false,
        verificationStatus: "pending" as const,
      })),
      classifications: [],
      issues: [],
      vocabularyCandidates: [],
    };

    const parsed = InstinctImportPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      setErrorMsg(
        `CSV validation failed — ${parsed.error.issues[0]?.path.join(".")}: ${parsed.error.issues[0]?.message}`
      );
      return;
    }

    const res = importAssessmentRun(parsed.data);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Import failed.");
      return;
    }

    setSuccessMsg(`Imported ${parsed.data.measurements.length} measurement(s) as Run ${parsed.data.run.runLabel}.`);
    setCsvText("");
    if (res.id) onImported?.(res.id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import Assessment Run (A or B)</DialogTitle>
          <DialogDescription>
            Incoming payloads are validated against the Instinct JSON Import Contract (`v1.0.0`) before saving. Original runs remain immutable.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="json" onValueChange={resetMessages}>
          <TabsList>
            <TabsTrigger value="json">JSON (Instinct / n8n)</TabsTrigger>
            <TabsTrigger value="csv">CSV Rows</TabsTrigger>
          </TabsList>

          <TabsContent value="json" className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-400">
                Paste JSON matching the documented contract.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setJsonText(SAMPLE_IMPORT_JSON);
                  resetMessages();
                }}
              >
                Load sample Run A payload
              </Button>
            </div>
            <Textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='{"contractVersion":"1.0.0", ...}'
              className="min-h-[220px] font-mono text-xs"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button onClick={handleJsonImport}>
                <Upload className="h-4 w-4" />
                Validate &amp; Import JSON
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="csv" className="space-y-3">
            <p className="text-xs text-slate-400">
              Expected columns:{" "}
              <code className="rounded bg-slate-800 border border-slate-700 px-1 py-0.5 text-[11px] text-slate-200">
                assessmentName,assessmentDate,runLabel,categorySlug,metricKey,metricName,numericValue,unit,numerator,denominator
              </code>
            </p>
            <Textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`assessmentName,assessmentDate,runLabel,categorySlug,metricKey,metricName,numericValue,unit,numerator,denominator\nWeekly Check,2026-12-22,A,grammar-control,local_grammar_errors_per_100,Local grammar errors / 100 words,1.1,errors / 100w,11,1000`}
              className="min-h-[180px] font-mono text-xs"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <Button onClick={handleCsvImport}>
                <Upload className="h-4 w-4" />
                Validate &amp; Import CSV
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {errorMsg && (
          <Alert variant="danger" className="mt-4 text-xs">
            <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </Alert>
        )}
        {successMsg && (
          <Alert variant="success" className="mt-4 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </Alert>
        )}
      </DialogContent>
    </Dialog>
  );
}
