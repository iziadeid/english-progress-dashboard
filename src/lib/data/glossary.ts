export interface GlossaryEntry {
  term: string;
  shortDefinition: string;
  detail: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  articulation_rate: {
    term: "Articulation Rate",
    shortDefinition: "Words divided by actual speaking time (excluding pauses).",
    detail:
      "Measures how fast you produce syllables and words while actively speaking. Calculated as total words ÷ (actual speaking seconds ÷ 60).",
  },
  recording_rate: {
    term: "Recording-Level Speaking Rate",
    shortDefinition: "Words divided by total recording time (including pauses).",
    detail:
      "Reflects overall output pace across the full recording turn, including within-turn pauses and hesitations. Calculated as total words ÷ (total recording seconds ÷ 60).",
  },
  long_pause: {
    term: "Long Pause",
    shortDefinition: "Silence lasting 2 seconds or more inside a speaking turn.",
    detail:
      "Silence between separate turns (waiting for a listener or turn transition) is strictly excluded from within-turn pause counts.",
  },
  subordination: {
    term: "Subordination Rate",
    shortDefinition: "Share of clauses linked with subordinating connectors.",
    detail:
      "The 15% figure is exploratory only — not a mandatory pass/fail gate. Complex sentences should serve clarity, never complexity for its own sake.",
  },
  structural_errors: {
    term: "Structural Errors",
    shortDefinition: "Clause-level breakdowns, fragments, or unfinished multi-clause sentences.",
    detail:
      "Tracked separately from local grammar errors (like articles or tense). High structural error rates signal planning overload when building complex ideas.",
  },
  vocabulary_activation: {
    term: "Vocabulary Activation",
    shortDefinition: "Ability to retrieve the right word spontaneously while speaking.",
    detail:
      "Tested via a separate 40-situation prompt set without showing target words. Generic placeholders such as 'something', 'stuff', or 'whatever' are not automatically errors.",
  },
  vocabulary_precision: {
    term: "Vocabulary Precision",
    shortDefinition: "Semantic accuracy and naturalness of chosen words and collocations.",
    detail:
      "Tracks incorrect or misleading word choices per 100 words. Keeps vague-but-acceptable phrases separate from genuine lexical errors.",
  },
  vocabulary_range: {
    term: "Vocabulary Range (Descriptive Only)",
    shortDefinition: "Percentage of B2+ lemmas used — currently unscored.",
    detail:
      "Reported for descriptive visibility only until a defensible benchmark is established. High-frequency words are often perfectly appropriate in speech.",
  },
  benchmark_attainment: {
    term: "Benchmark Attainment",
    shortDefinition: "Proximity to an operational/provisional B2 target.",
    detail:
      "Shown only when mathematically justified (numeric measurement + active benchmark). Never averaged across unrelated categories.",
  },
  and_chain_proxy: {
    term: "And-Chain Proxy",
    shortDefinition: "Descriptive share of turns chained together using repeated 'and'.",
    detail:
      "Used purely as a surface signal for potential wordiness. True conciseness and words-per-idea require manually reviewed speaking samples.",
  },
  operational_benchmark: {
    term: "Operational / Provisional Benchmark",
    shortDefinition: "A working internal target — not an official CEFR threshold.",
    detail:
      "CEFR descriptors are qualitative. Numeric targets here provide transparent, versioned checkpoints that can evolve without altering historical assessments.",
  },
  multi_clause_completion: {
    term: "Multi-Clause Completion Rate",
    shortDefinition: "Share of multi-clause sentences finished cleanly without abandoning syntax.",
    detail:
      "Numerator = cleanly completed multi-clause sentences; Denominator = total attempted multi-clause sentences.",
  },
};
