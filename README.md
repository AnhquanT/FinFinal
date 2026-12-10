# Exam Studio V2 · BUS1 170

Live app: https://anhquant.github.io/FinFinal/ . Source lives on `main`; GitHub Pages publishes `gh-pages` from `/(root)`. The website stays available when the owner's PC is off.

V2 adds Quick Study: 5 random questions (1–3 conceptual and the rest written setups), hints/checks, detailed reports, and exact-set retries. New codes use `QS5-AB12-CD34`; previous QS- codes keep their original ten-question sets, with a separate `m=quick` URL recipe. Short-set reports identify their limited topic coverage. V1 full-exam recipes and browser-local progress remain compatible.

Phone layouts use tap-sized controls, consistent icon boxes, safe-area spacing, local table scrolling, and a floating hint/check bar. `prism.js` and `liquid.css` supply an SVG prism lens with displacement, chromatic rims, desktop pointer movement, and staggered entrances. Reduced-motion settings disable animation. Dark mode uses neutral charcoal. Question text and controls remain undistorted.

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

`npm test` builds the portable HTML and runs 34 checks: 500 full exams, 200 legacy Quick Study sets, 200 five-question sets, and 200 full setup-only finals, answer keys, balanced statements, equivalent expressions, sign conventions, blank handling, safe parsing, NPV/IRR semantics, replay, replacements, backups, and UI state flows. SHA-256 fixtures protect V1 full-exam compatibility. UI integration tests use a small DOM harness and are supplemented by live responsive browser checks.

V2 is the second user-facing version. Internal fixes during preparation are part of its validation, not separate releases.

V2 control fixes add explicit flag/confidence states, optional confidence deselection, a working navigator disclosure, Home above the left navigator, and Finish & review in the floating dock. All current questions are conceptual or setup-only; unevaluated arithmetic is accepted. The periodic-rate MC item now presents expressions. Existing saved questions are adapted to the same setup-only instructions on load.

## Cross-device profiles

The hosted build uses the same Exam Studio frontend as the GitHub Pages app, plus a D1-backed Worker API. Profiles are 26 original monochrome animal glyphs; internal A–Z IDs are retained for compatibility (A = Monkey). No account signup or password is required. A browser generates a random private device link, and the same link restores that group of profiles on another device. Ordinary exam/share links never include that private token. The old browser-local registry and attempts are migrated once on the same origin.

Cloud writes use revision checks and three-way merges. Deletion is synced to linked devices. Keep the private link secret; it grants access to the corresponding group. Browser-cache and backup exports remain available for interrupted connections; per-account cloud snapshots have an 8 MB request cap.

Build the Worker: `node scripts/build-worker.mjs`.
Test the sync layer: `node --test qa/cloud-sync.test.mjs`.
