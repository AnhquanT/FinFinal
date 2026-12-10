# Exam Studio V1 · BUS1 170

An account-free, browser-local practice final grounded in the supplied 107-page final review. Full sets have 30 conceptual questions (150 points) and 15 written groups (150 points). Written groups reproduce the practice final's format: five TVM, five bonds, ratios, FCF, WACC, IRR, and NPV.

## Run and publish

`dist/` is the complete static website. Publish its contents at a static host; no build, API key, database, or server-side execution is required. `node dev-server.mjs` starts a local development server. `node build-portable.mjs` builds a self-contained HTML copy without external dependencies.

Progress is saved in localStorage, separately for each browser and origin. A share URL stores a reproducible recipe: seed, bank version, individual replacements, and focused question indices. It contains no student responses. Backups include complete question snapshots, answer options, answers, confidence, hint usage, and first-check results. Import a backup to transfer progress across browsers/devices/origins.

Practice mode allows per-question checks, two hints, and worked solutions. Exam mode runs 120 minutes and releases feedback on submission; the timer continues across reloads. Reports preserve latest and first-check scores, help usage, study priorities, module/page references, all questions/options, and numerical setups. Retry exact sets, topics, or mistakes. Printable exam/report views and offline caching are included.

Written partial credit is divided equally across a group's fields as a practice rubric, not the professor's detailed rubric. Equivalent arithmetic is evaluated by a restricted parser with no eval/Function. TVM checks accept a consistent sign reversal. IRR requires the full timeline; NPV requires the correct future series and separate Year 0 treatment. Blank unknowns earn no free points in an entirely unanswered group.

## Content and future subjects

- `bank.js`: course identity, module metadata/study guidance, conceptual items, distractor explanations, and the exam blueprint.
- `finance.js`: reproducible finance-specific numerical factories and source-page metadata.
- `engine.js`: subject-independent arithmetic parsing, grading, scoring, randomization, and report aggregation.
- `app.js`: question views, browser-local attempt management, feedback, reference drawer, report, print, and backup/restore.
- `cheat.js`: faithful transcription of the supplied two-sided cheat sheet for on-screen use.
- `styles.css`: spacing/type tokens, consistent grid padding, responsive navigation/reference drawer, dark theme, and print styles.

To adapt to another course, create a new course bank/blueprint and generators with the same question schema; replace reference content and study metadata. The renderer supports MC/TF and labeled numeric/expression/formula inputs. Subjective essays would need a separate rubric-based self-assessment workflow. Automatic PDF upload-to-question generation is not included in V1.

Preserve the V1 generators for old share links if introducing a V2 bank. Full snapshots in backups remain authoritative for imported attempts.

## Validation

`node --test qa/engine.test.mjs` validates 500 generated exams, all answer keys, balanced statements, equivalent expressions, sign conventions, blank handling, safe parsing, NPV/IRR semantics, exact replay, isolated replacements, and snapshot restoration. Run `node build-portable.mjs` then `node --test qa/ui.test.mjs` for UI-state integration tests using a small DOM harness. These tests do not substitute for live browser/layout verification. Browser automation in the creation session was unavailable.

V1 is one user-facing version. Internal fixes during preparation are part of its validation, not separate releases.
