import assert from "node:assert/strict";
import {
  calculateArticulationRate,
  calculatePercentage,
  calculateRatePer100,
  calculateRecordingRate,
  calculateSpeechTimePct,
  compareAssessmentRuns,
  evaluateBenchmark,
} from "../src/lib/calculations/metrics";
import { INITIAL_DEMO_STATE } from "../src/lib/data/seed-data";
import {
  InstinctImportPayloadSchema,
  VocabularyEntrySchema,
} from "../src/lib/validation/schemas";
import { buildReportRows, rowsToCsv } from "../src/lib/export/exporters";

// 1. Historical Example Baseline exact math checks
assert.equal(calculateRatePer100(128, 10000), 1.28, "Local grammar rate should be 1.28");
assert.equal(calculateRatePer100(120, 10000), 1.2, "Structural error rate should be 1.20");
assert.equal(calculatePercentage(156, 250), 62.4, "Multi-clause completion should be 62.4%");
assert.equal(calculatePercentage(83, 1000), 8.3, "Subordination / vocab range should be 8.3%");
assert.equal(calculateRecordingRate(10000, 5803), 103.4, "Recording rate should be 103.4 WPM");
assert.equal(calculateArticulationRate(10000, 3920), 153.1, "Articulation rate should be 153.1 WPM");
assert.equal(calculateSpeechTimePct(3920, 5803), 67.6, "Speech time should be 67.6%");
assert.equal(calculateRatePer100(135, 10000), 1.35, "Fillers rate should be 1.35");
assert.equal(calculatePercentage(18, 180), 10.0, "And-chain proxy should be 10.0%");

// 2. Grammar subtype sum equals exact total numerator (128)
const grammarSum = INITIAL_DEMO_STATE.grammarBreakdowns["assess-baseline-2026-11"].reduce(
  (sum, r) => sum + r.count,
  0
);
assert.equal(grammarSum, 128, "Grammar subtypes must sum exactly to 128");

// 3. Linking flexibility: 6/7 covered, 4 single-form, 2 multi-form
const links = INITIAL_DEMO_STATE.linkingRelationships["assess-baseline-2026-11"];
assert.equal(links.filter((l) => l.expressionsUsed.length > 0).length, 6, "6/7 covered");
assert.equal(links.filter((l) => l.expressionsUsed.length === 1).length, 4, "4/7 single form");
assert.equal(links.filter((l) => l.expressionsUsed.length >= 2).length, 2, "2/7 multi form");

// 4. Benchmark evaluator checks
const grammarBm = INITIAL_DEMO_STATE.benchmarks.find((b) => b.metricKey === "local_grammar_errors_per_100")!;
const evalSerious = evaluateBenchmark(
  { numericValue: 1.28, verificationStatus: "verified", isDescriptiveOnly: false },
  grammarBm
);
assert.equal(evalSerious.status, "serious_problem", "1.28 vs <=0.8 should be serious_problem");
assert.equal(evalSerious.meetsTarget, false);

const evalPass = evaluateBenchmark(
  { numericValue: 0.75, verificationStatus: "verified", isDescriptiveOnly: false },
  grammarBm
);
assert.equal(evalPass.status, "meets_target", "0.75 vs <=0.8 should meet target");
assert.equal(evalPass.attainmentPct, 100);

const evalUnassessed = evaluateBenchmark(
  { numericValue: null, verificationStatus: "not_assessed", isDescriptiveOnly: false },
  grammarBm
);
assert.equal(evalUnassessed.status, "not_assessed");
assert.equal(evalUnassessed.attainmentPct, null);

const evalDesc = evaluateBenchmark(
  { numericValue: 8.3, verificationStatus: "descriptive_only", isDescriptiveOnly: true },
  null
);
assert.equal(evalDesc.status, "descriptive");
assert.equal(evalDesc.attainmentPct, null);

// 5. Dual-run discrepancy comparison (must NOT auto-average)
const revRunA = INITIAL_DEMO_STATE.assessmentRuns.find((r) => r.id === "run-rev-a")!;
const revRunB = INITIAL_DEMO_STATE.assessmentRuns.find((r) => r.id === "run-rev-b")!;
const cmp = compareAssessmentRuns(revRunA, revRunB);
assert.equal(cmp.agreementStatus, "review_required");
assert.equal(cmp.discrepancyCount, 3, "Should detect 3 metric differences");
assert.equal(cmp.missingCount, 1, "Should detect 1 missing value");
assert.equal(cmp.classificationDisagreements.length, 2, "Should detect 2 classification disagreements");

// 6. Zod validation: Instinct contract
const validPayload = {
  contractVersion: "1.0.0",
  source: "instinct",
  assessment: {
    name: "Test Assessment",
    assessmentDate: "2026-12-22",
    datasetDescription: "Unit test speaking sample.",
    totalWordCount: 500,
    recordingDurationSeconds: 300,
    actualSpeakingSeconds: 210,
    assessmentVersion: "1.0.0",
  },
  run: { runLabel: "A", analyzerName: "Test Analyzer", analyzerVersion: "1.0.0" },
  measurements: [
    {
      categorySlug: "grammar-control",
      metricKey: "local_grammar_errors_per_100",
      metricName: "Local grammar errors / 100 words",
      numericValue: 0.8,
      unit: "errors / 100w",
      numerator: 4,
      denominator: 500,
    },
  ],
};
assert.equal(InstinctImportPayloadSchema.safeParse(validPayload).success, true);

const badPayload = { ...validPayload, contractVersion: "9.9.9" };
assert.equal(InstinctImportPayloadSchema.safeParse(badPayload).success, false);

// 7. Vocabulary spontaneous-use gate
const badActiveVocab = VocabularyEntrySchema.safeParse({
  bankType: "activation",
  expression: "narrow down",
  meaning: "reduce options",
  example: "Let's narrow down the list.",
  context: "Meetings",
  categorySlug: "vocabulary-activation",
  practiceStatus: "active",
  spontaneousUseVerified: false,
});
assert.equal(badActiveVocab.success, false, "Active vocab without spontaneous use must be rejected");

const goodActiveVocab = VocabularyEntrySchema.safeParse({
  bankType: "activation",
  expression: "narrow down",
  meaning: "reduce options",
  example: "Let's narrow down the list.",
  context: "Meetings",
  categorySlug: "vocabulary-activation",
  practiceStatus: "active",
  spontaneousUseVerified: true,
  spontaneousUseDate: "2026-12-22",
  spontaneousUseContext: "Used spontaneously in client call without prompting.",
});
assert.equal(goodActiveVocab.success, true);

// 8. CSV and JSON export generation
const { headers, rows } = buildReportRows(INITIAL_DEMO_STATE, "issue");
const csv = rowsToCsv(headers, rows);
assert.ok(csv.includes("issueCode"), "CSV should include header");
assert.ok(csv.includes("ISS-001"), "CSV should include seeded issue");

console.log("ALL VERIFICATION ASSERTIONS PASSED");
