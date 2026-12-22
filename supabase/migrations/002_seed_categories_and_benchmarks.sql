-- English Progress & B2 Assessment Dashboard
-- Migration 002: Seed 7 Assessment Categories & Initial Provisional B2 Benchmarks
-- All numeric targets are operational/provisional benchmarks, NOT official CEFR thresholds.

insert into public.categories (slug, name, short_name, description, what_it_measures, exclusions_note, display_order)
values
  (
    'grammar-control',
    'Grammar Control',
    'Grammar',
    'Tracks local grammatical accuracy within clauses during real spoken communication.',
    'Articles, prepositions, tense, verb forms, subject-verb agreement, pronouns, modals, plurals, word order, and other local grammatical errors per 100 words.',
    'Excludes multi-clause structural breakdowns (tracked in Sentence Construction) and wrong/unnatural lexical choices (tracked in Vocabulary Precision).',
    1
  ),
  (
    'sentence-construction',
    'Sentence Construction',
    'Sentences',
    'Evaluates structural completeness and control across simple, compound, and complex sentences.',
    'Multi-clause sentence completion rate, structural errors per 100 words, subordination rate (exploratory), relative/conditional/passive clauses, and sentence openings.',
    'Does not reward syntactic complexity for its own sake. Subordination of 15% is exploratory only, not a pass/fail gate.',
    2
  ),
  (
    'vocabulary-activation',
    'Vocabulary Activation',
    'Activation',
    'Measures real-time retrieval of appropriate words and phrases during spontaneous speech.',
    'Separate 40-situation retrieval test without showing target words, tracking successful retrieval % and blocking lexical gaps %, distinguishing lack of knowledge vs retrieval delay.',
    'Generic placeholders such as "something", "stuff", and "whatever" are not automatically classified as errors.',
    3
  ),
  (
    'vocabulary-precision',
    'Vocabulary Precision',
    'Precision',
    'Assesses accuracy and naturalness of chosen words, collocations, and context-dependent expressions.',
    'Incorrect or misleading word choices per 100 words, unnatural collocations, repeated general-purpose expressions, and verb/adjective precision.',
    'Keeps vague-but-appropriate expressions separate from actual lexical errors. Vocabulary range (% B2+ lemmas) remains descriptive and unscored.',
    4
  ),
  (
    'linking-flexibility',
    'Linking Flexibility',
    'Linking',
    'Evaluates how clearly and flexibly ideas are connected across seven logical relationships.',
    'Coverage and expression variety across Addition, Contrast, Cause, Consequence, Condition, Explanation, and Concession, plus correctness and overuse flags.',
    'Does not require formal academic connectors (e.g., "therefore") when natural spoken alternatives fit the register.',
    5
  ),
  (
    'fluency',
    'Fluency',
    'Fluency',
    'Tracks speech continuity, pacing, pausing, and hesitations using audio timestamps alongside behavioral B2 descriptors.',
    'Articulation rate (speaking time only), recording-level rate (total time), speech time %, long pauses (>=2s within a turn), fillers per 100 words, self-corrections, and restarts.',
    'Excludes silence between separate speaking turns. WPM is never treated as the sole fluency indicator; behavioral B2 descriptors are evaluated separately.',
    6
  ),
  (
    'conciseness',
    'Conciseness',
    'Conciseness',
    'Measures economy of expression and ability to tighten explanations without losing meaning.',
    'Unnecessary repetition, redundant sentences, repeated ideas, descriptive and-chain proxy %, manual words-per-idea samples, and meaning-preserving reformulation rate.',
    'The and-chain percentage is strictly a descriptive proxy; true words-per-idea requires manually reviewed samples.',
    7
  )
on conflict (slug) do update set
  name = excluded.name,
  short_name = excluded.short_name,
  description = excluded.description,
  what_it_measures = excluded.what_it_measures,
  exclusions_note = excluded.exclusions_note,
  display_order = excluded.display_order;

-- Seed 9 initial provisional B2 operational benchmarks (version 1.0.0)
insert into public.benchmarks (
  category_id,
  benchmark_name,
  metric_key,
  metric_label,
  target_value,
  target_display,
  unit,
  direction,
  version,
  date_introduced,
  justification,
  status,
  is_active,
  is_exploratory
)
select c.id, b.benchmark_name, b.metric_key, b.metric_label, b.target_value, b.target_display,
       b.unit, b.direction, b.version, b.date_introduced::date, b.justification,
       b.status, true, b.is_exploratory
from (
  values
    ('grammar-control', 'Local Grammar Error Ceiling', 'local_grammar_errors_per_100', 'Local grammar errors / 100 words', 0.8, '<= 0.8', 'errors / 100w', 'lower', '1.0.0', '2026-12-01', 'Operational/provisional B2 control target; not an official CEFR threshold.', 'provisional', false),
    ('sentence-construction', 'Multi-Clause Completion Target', 'multi_clause_completion_pct', 'Multi-clause completion rate', 85.0, '>= 85%', '%', 'higher', '1.0.0', '2026-12-01', 'Operational/provisional threshold ensuring complex thoughts finish cleanly without structural abandonment.', 'provisional', false),
    ('sentence-construction', 'Structural Error Ceiling', 'structural_errors_per_100', 'Structural errors / 100 words', 0.5, '<= 0.5', 'errors / 100w', 'lower', '1.0.0', '2026-12-01', 'Operational/provisional B2 structural accuracy target; not an official CEFR threshold.', 'provisional', false),
    ('vocabulary-activation', 'Spontaneous Retrieval Target', 'vocab_activation_retrieval_pct', 'Successful retrieval (40-item test)', 80.0, '>= 80%', '%', 'higher', '1.0.0', '2026-12-01', 'Operational/provisional target measured via separate 40-situation test without showing target words.', 'provisional', false),
    ('vocabulary-activation', 'Blocking Lexical Gap Ceiling', 'vocab_activation_blocking_gap_pct', 'Blocking lexical gaps', 10.0, '<= 10%', '%', 'lower', '1.0.0', '2026-12-01', 'Operational/provisional ceiling for gaps that block or seriously delay spontaneous communication.', 'provisional', false),
    ('vocabulary-precision', 'Incorrect Word Choice Ceiling', 'incorrect_word_choices_per_100', 'Incorrect word choices / 100 words', 0.5, '<= 0.5', 'errors / 100w', 'lower', '1.0.0', '2026-12-01', 'Operational/provisional lexical precision target; excludes acceptable general-purpose phrasing.', 'provisional', false),
    ('linking-flexibility', 'Relationship Coverage Target', 'linking_types_covered', 'Relationship types covered', 5.0, '>= 5/7', 'types (of 7)', 'higher', '1.0.0', '2026-12-01', 'Operational/provisional target across Addition, Contrast, Cause, Consequence, Condition, Explanation, Concession.', 'provisional', false),
    ('linking-flexibility', 'Multi-Structure Variety Target', 'linking_types_multi_form', 'Types with multiple natural structures', 4.0, '>= 4/7', 'types (of 7)', 'higher', '1.0.0', '2026-12-01', 'Operational/provisional target encouraging flexible natural phrasing rather than single overused connectors.', 'provisional', false),
    ('conciseness', 'Meaning-Preserving Reformulation Target', 'conciseness_reformulation_pct', 'Meaning-preserving reformulations', 85.0, '>= 85%', '%', 'higher', '1.0.0', '2026-12-01', 'Operational/provisional target based on manually reviewed shortening samples preserving full meaning.', 'provisional', false)
) as b(category_slug, benchmark_name, metric_key, metric_label, target_value, target_display, unit, direction, version, date_introduced, justification, status, is_exploratory)
join public.categories c on c.slug = b.category_slug
on conflict (metric_key, version) do nothing;
