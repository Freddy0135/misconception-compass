# ConstructEd 2026 — Project Write-up

## Project name
Misconception Compass

## Tagline
Diagnose why a student is wrong, not just that they are wrong.

## The education problem and inspiration

A score of 5/8 tells a teacher almost nothing. Two students can miss the same
two questions for completely different reasons: one guessed, one holds a
confident, systematic misconception — for example that a bigger denominator
means a bigger fraction, or that a 50% rise followed by a 50% fall returns to
the starting price. Generic quiz tools report the score and move on, so the
teacher reteaches the whole topic to everyone, the confident misconception
survives, and the student who merely slipped sits through material they
already know.

The inspiration is how good teachers actually mark: they read the wrong
answer, not just the cross. A wrong answer is evidence — choosing 2/5 for
1/2 + 1/3 is a fingerprint of "adding straight across", while choosing $10 for
"20% off $50" fingerprints "percent of vs percent off". Misconception Compass
automates that reading. Every distractor in its question bank is authored
backwards from a named misconception, so each wrong answer maps to a specific,
teachable misunderstanding instead of a generic "incorrect".

## The solution

Misconception Compass is a zero-backend static web app (plain HTML/CSS/JS, no
accounts, no paid APIs, nothing leaves the browser) with two views:

**Student diagnostic.** Eight questions across four concepts (fractions,
percent, negative numbers, area & perimeter). For each question the student
also reports confidence (guessing / fairly sure / certain). On submission the
engine returns, per detected misconception: a plain-language explanation of
the faulty reasoning, a worked example that confronts it, a one-line "fix"
strategy, and two variant practice questions — same misconception, new
surface numbers — with instant feedback. Diagnoses are prioritised by a
confidence-weighted score: a misconception held with certainty is flagged
"held with confidence — fix this first", because confident errors are the
ones that persist, while guessed errors may be slips.

**Teacher heatmap.** The same engine aggregates a class into a concept ×
misconception heatmap: how many students show each misconception, what share
of the class that is, and a "reteach first" recommendation naming the single
misconception worth a 10-minute targeted mini-lesson and the group who needs
it — instead of reteaching everyone everything. The heatmap exports to CSV.
In this prototype the class is a clearly labelled SAMPLE of 24 fictional
students generated deterministically (fixed seed, stable across runs); no
real student, school, or outcome data is used or claimed.

The diagnostic core (`engine.js`) is pure, deterministic logic shared between
the UI and the test suite: distractor→misconception mapping,
confidence-weighted prioritisation, variant-practice recommendation and
checking, and class aggregation. It is covered by 10 unit tests
(`node --test test/engine.test.js`, all passing).

## How it was created

The misconception catalogue came first: eight well-documented middle-school
maths misconceptions, two per concept, each with an explanation, a worked
example, and a fix strategy. Questions were then written backwards so that
every wrong option is the answer a student holding that misconception would
plausibly choose. Variant practice items were authored per misconception so
remediation tests transfer, not memorisation of the original item. The engine
was built test-first around the mapping and prioritisation rules; the UI is a
thin rendering layer over it.

**AI disclosure:** this project was built with AI assistance (Muse, a coding
agent), as explicitly permitted by the ConstructEd 2026 rules, which state
that disclosure does not affect scoring. Content was reviewed for
mathematical correctness; all demo data is fictional and labelled SAMPLE.

## Challenges

- **Distractors that actually diagnose.** A wrong option only carries signal
  if it is the specific answer a misconception produces. Several first-draft
  distractors were merely "wrong numbers" and had to be rewritten until each
  one fingerprinted exactly one misconception.
- **Confidence as signal, not noise.** Weighting priority by self-reported
  confidence risks rewarding bravado; the compromise is to use confidence
  only to order reteaching and flag entrenched errors, never to change
  whether an answer counts as wrong.
- **Honest demo data.** A teacher heatmap needs a class, but inventing
  plausible-looking "results" would be fabrication. The sample class is
  generated from a fixed seed, labelled SAMPLE in the UI, the CSV, and this
  write-up, and tuned only for a readable spread of misconceptions.

## Evaluation

No classroom trial has been run, and no learning gains are claimed. The
prototype is evaluated on three honest axes:

1. **Correctness of the instrument** — unit tests verify every distractor maps
   to its intended misconception, confident errors outrank guessed ones,
   practice answer keys are valid, and aggregation counts students (not just
   hits) correctly.
2. **Face validity of diagnoses** — each explanation, worked example, and fix
   was checked against the misconception it claims to address; the variant
   items change surface numbers while preserving the underlying trap, so
   passing them is evidence of transfer rather than recall.
3. **A concrete next evaluation step** — a small teacher pilot: one class
   takes the diagnostic before and after a targeted mini-lesson on the
   heatmap's top misconception, comparing misconception incidence (not just
   scores) pre/post, plus teacher interviews on whether the grouping
   recommendation matched their own judgement. Success would be a drop in the
   targeted misconception specifically, not a generic score rise.

## Future plans

- Authoring tool so teachers can tag their own questions' distractors with
  misconceptions (the catalogue format already supports this).
- More subjects and misconception libraries (science, reading comprehension),
  contributed as data files rather than code.
- Longitudinal view: does a flagged misconception recur on later variant
  items, and after how long?
- Optional classroom mode with join codes and real aggregation — deliberately
  out of scope for this prototype to keep it zero-backend and privacy-trivial:
  currently no student data is collected, stored, or transmitted at all.
