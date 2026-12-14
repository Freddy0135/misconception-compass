# Misconception Compass

A static web app that diagnoses *why* a student got a maths question wrong,
not just *that* they got it wrong. Every wrong option in the question bank is
tagged with the misconception it most likely reveals, so feedback, variant
practice, and teacher reteaching can target the actual misunderstanding.

Built for ConstructEd 2026. Zero backend, zero paid APIs, no accounts —
everything runs in the browser and no data leaves the page. The teacher
heatmap uses a clearly labelled SAMPLE class of 24 fictional students
generated deterministically; there is no real student, school, or outcome
data anywhere in this project.

## Run locally

Open `index.html` in any modern browser — no build step, no server needed.
(If your browser blocks local scripts, serve the folder instead:
`python3 -m http.server` then visit `http://localhost:8000`.)

## Test

```sh
node --test test/engine.test.js
```

10 unit tests cover the diagnostic engine: distractor→misconception mapping,
confidence-weighted prioritisation, variant-practice answer keys, sample-class
determinism, heatmap aggregation, and heat-level bucketing.

## Files

- `index.html` — page structure (student diagnostic + teacher heatmap tabs)
- `styles.css` — styling, including heatmap colours
- `engine.js` — pure diagnostic logic shared by UI and tests: question bank,
  misconception catalogue, `diagnose()`, `recommendPractice()`,
  `aggregateClass()`, deterministic SAMPLE class
- `app.js` — DOM rendering and interactions (quiz, results, practice,
  heatmap, CSV export)
- `test/engine.test.js` — unit tests (Node's built-in test runner)
- `SUBMISSION.md` — ConstructEd 2026 project write-up

## AI disclosure

Built with AI assistance (Muse, a coding agent), as explicitly permitted and
encouraged to disclose by the ConstructEd 2026 rules. Question content,
misconception explanations, and worked examples were reviewed for correctness;
all demo data is fictional and labelled SAMPLE.
