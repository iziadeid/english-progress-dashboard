import type { DashboardState } from "@/types/domain";

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (str.includes('"') || str.includes(",") || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(
  headers: string[],
  rows: Array<Record<string, unknown>>
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) =>
    headers.map((header) => escapeCsvCell(row[header])).join(",")
  );
  return [headerLine, ...bodyLines].join("\n");
}

export function buildFullDatasetExport(
  state: DashboardState,
  exportedAt = new Date().toISOString()
) {
  return {
    exportedAt,
    schemaVersion: state.schemaVersion,
    dataMode: state.isDemoMode ? "local_demo_historical_example" : "supabase_live",
    note: "All numeric B2 benchmarks are operational/provisional targets, not official CEFR thresholds. Missing/unassessed categories are preserved as null/not_assessed.",
    categories: state.categories,
    benchmarks: state.benchmarks,
    assessments: state.assessments,
    assessmentRuns: state.assessmentRuns,
    measurements: state.measurements,
    issues: state.issues,
    issueExamples: state.issueExamples,
    vocabularyEntries: state.vocabularyEntries,
    recommendations: state.recommendations,
    practiceSessions: state.practiceSessions,
    verificationResults: state.verificationResults,
    auditLogs: state.auditLogs,
    categoryDetails: {
      grammarBreakdowns: state.grammarBreakdowns,
      sentenceDetails: state.sentenceDetails,
      activationTestItems: state.activationTestItems,
      linkingRelationships: state.linkingRelationships,
      fluencyDetails: state.fluencyDetails,
      concisenessSamples: state.concisenessSamples,
    },
  };
}

export function buildReportRows(
  state: DashboardState,
  reportType:
    | "full"
    | "category"
    | "issue"
    | "vocabulary"
    | "progress"
    | "practice",
  generatedAt?: string
): { headers: string[]; rows: Array<Record<string, unknown>>; jsonData: unknown } {
  const ts = generatedAt ?? "";
  switch (reportType) {
    case "category": {
      const headers = [
        "category",
        "metricKey",
        "metricName",
        "numericValue",
        "unit",
        "numerator",
        "denominator",
        "verificationStatus",
        "benchmarkVersion",
        "isDescriptiveOnly",
        "sourceRunLabel",
      ];
      const rows = state.measurements.map((m) => ({
        category: m.categorySlug,
        metricKey: m.metricKey,
        metricName: m.metricName,
        numericValue: m.numericValue ?? "Not assessed",
        unit: m.unit,
        numerator: m.numerator ?? "",
        denominator: m.denominator ?? "",
        verificationStatus: m.verificationStatus,
        benchmarkVersion: m.benchmarkVersion ?? "",
        isDescriptiveOnly: m.isDescriptiveOnly,
        sourceRunLabel: m.sourceRunLabel,
      }));
      return {
        headers,
        rows,
        jsonData: {
          reportType: "category",
          generatedAt: ts,
          categories: state.categories,
          measurements: state.measurements,
          benchmarks: state.benchmarks,
        },
      };
    }
    case "issue": {
      const headers = [
        "issueCode",
        "category",
        "subcategory",
        "title",
        "priority",
        "status",
        "frequency",
        "errorRate",
        "errorRateUnit",
        "firstDetectedDate",
        "lastDetectedDate",
        "originalExample",
        "correctedExample",
      ];
      const rows = state.issues.map((i) => ({
        issueCode: i.issueCode,
        category: i.categorySlug,
        subcategory: i.subcategory,
        title: i.title,
        priority: i.priority,
        status: i.status,
        frequency: i.frequency,
        errorRate: i.errorRate ?? "",
        errorRateUnit: i.errorRateUnit ?? "",
        firstDetectedDate: i.firstDetectedDate,
        lastDetectedDate: i.lastDetectedDate,
        originalExample: i.originalExample,
        correctedExample: i.correctedExample,
      }));
      return {
        headers,
        rows,
        jsonData: {
          reportType: "issue",
          generatedAt: ts,
          issues: state.issues,
          issueExamples: state.issueExamples,
        },
      };
    }
    case "vocabulary": {
      const headers = [
        "bankType",
        "expression",
        "meaning",
        "arabicTranslation",
        "category",
        "practiceStatus",
        "spontaneousUseVerified",
        "spontaneousUseDate",
        "originalExpression",
        "context",
        "dateAdded",
      ];
      const rows = state.vocabularyEntries.map((v) => ({
        bankType: v.bankType,
        expression: v.expression,
        meaning: v.meaning,
        arabicTranslation: v.arabicTranslation ?? "",
        category: v.categorySlug,
        practiceStatus: v.practiceStatus,
        spontaneousUseVerified: v.spontaneousUseVerified,
        spontaneousUseDate: v.spontaneousUseDate ?? "",
        originalExpression: v.originalExpression ?? "",
        context: v.context,
        dateAdded: v.dateAdded,
      }));
      return {
        headers,
        rows,
        jsonData: {
          reportType: "vocabulary",
          generatedAt: ts,
          vocabularyEntries: state.vocabularyEntries,
        },
      };
    }
    case "progress": {
      const headers = [
        "assessmentName",
        "assessmentDate",
        "status",
        "totalWordCount",
        "recordingDurationSeconds",
        "actualSpeakingSeconds",
        "isDemo",
        "metricKey",
        "numericValue",
        "numerator",
        "denominator",
        "unit",
      ];
      const rows = state.assessments.flatMap((a) => {
        const ms = state.measurements.filter((m) => m.assessmentId === a.id);
        if (ms.length === 0) {
          return [
            {
              assessmentName: a.name,
              assessmentDate: a.assessmentDate,
              status: a.status,
              totalWordCount: a.totalWordCount,
              recordingDurationSeconds: a.recordingDurationSeconds,
              actualSpeakingSeconds: a.actualSpeakingSeconds,
              isDemo: a.isDemo,
              metricKey: "none",
              numericValue: "Not assessed",
              numerator: "",
              denominator: "",
              unit: "",
            },
          ];
        }
        return ms.map((m) => ({
          assessmentName: a.name,
          assessmentDate: a.assessmentDate,
          status: a.status,
          totalWordCount: a.totalWordCount,
          recordingDurationSeconds: a.recordingDurationSeconds,
          actualSpeakingSeconds: a.actualSpeakingSeconds,
          isDemo: a.isDemo,
          metricKey: m.metricKey,
          numericValue: m.numericValue ?? "Not assessed",
          numerator: m.numerator ?? "",
          denominator: m.denominator ?? "",
          unit: m.unit,
        }));
      });
      return {
        headers,
        rows,
        jsonData: {
          reportType: "progress",
          generatedAt: ts,
          assessments: state.assessments,
          measurements: state.measurements,
          verificationResults: state.verificationResults,
        },
      };
    }
    case "practice": {
      const headers = [
        "sessionDate",
        "recommendationTitle",
        "durationMinutes",
        "reviewCompleted",
        "targetedExerciseCompleted",
        "spontaneousSpeakingCompleted",
        "verificationCompleted",
        "selfRating",
        "notes",
      ];
      const recMap = new Map(state.recommendations.map((r) => [r.id, r.title]));
      const rows = state.practiceSessions.map((p) => ({
        sessionDate: p.sessionDate,
        recommendationTitle: recMap.get(p.recommendationId) ?? p.recommendationId,
        durationMinutes: p.durationMinutes,
        reviewCompleted: p.reviewCompleted,
        targetedExerciseCompleted: p.targetedExerciseCompleted,
        spontaneousSpeakingCompleted: p.spontaneousSpeakingCompleted,
        verificationCompleted: p.verificationCompleted,
        selfRating: p.selfRating ?? "",
        notes: p.notes ?? "",
      }));
      return {
        headers,
        rows,
        jsonData: {
          reportType: "practice",
          generatedAt: ts,
          recommendations: state.recommendations,
          practiceSessions: state.practiceSessions,
          verificationResults: state.verificationResults,
        },
      };
    }
    case "full":
    default: {
      const headers = [
        "assessmentId",
        "assessmentDate",
        "category",
        "metricKey",
        "metricName",
        "numericValue",
        "numerator",
        "denominator",
        "unit",
        "verificationStatus",
        "sourceRunLabel",
      ];
      const dateMap = new Map(state.assessments.map((a) => [a.id, a.assessmentDate]));
      const rows = state.measurements.map((m) => ({
        assessmentId: m.assessmentId,
        assessmentDate: dateMap.get(m.assessmentId) ?? "",
        category: m.categorySlug,
        metricKey: m.metricKey,
        metricName: m.metricName,
        numericValue: m.numericValue ?? "Not assessed",
        numerator: m.numerator ?? "",
        denominator: m.denominator ?? "",
        unit: m.unit,
        verificationStatus: m.verificationStatus,
        sourceRunLabel: m.sourceRunLabel,
      }));
      return {
        headers,
        rows,
        jsonData: buildFullDatasetExport(state, ts),
      };
    }
  }
}

export function triggerDownload(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
