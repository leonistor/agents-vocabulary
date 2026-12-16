# Design

## Context

See `proposal.md` — Why. The approved roadmap fixed the model set
(`anthropic/claude-sonnet-5.5`, `openai/gpt-5.2-codex`, `google/gemini-3.1-pro-preview`,
`deepseek/deepseek-v4-pro`, `moonshotai/kimi-k2.7-code`), the 2×2 matrix (2 tasks × 2 conditions),
the ~$0.20 expected cost and the $1.00 cap.

## Goals / Non-Goals

**Goals:**

- Measure whether the method/skill improves vocabulary quality, not just whether the CLI works.
- Mostly deterministic scoring that needs no judge model in the loop.
- Zero spend before approval; hard budget enforcement during a run.

**Non-Goals:**

- No live tool-calling loop through the CLI in this minimal pass (the skill context describes the
  rules; Task B's result is still verified by the real `vocab` engine locally).
- No fine-tuning, no production data, no CI usage of the network.

## Decisions

**D1 — Synthetic fixture with five concept clusters.** *plot* (bed/patch/allotment), *member*
(gardener/user/account), *booking* (reservation/hold/slot), *season* (term/cycle), *task*
(chore/job/duty), plus safe ordinary words that must not be retired. The fixture includes two
genuine kept phrases ("two-metre-wide bed", "bank account") that must survive as allow entries.

**D2 — Task A (author) scores the vocabulary itself.** Validate the returned JSON with the real
`validateConfig`; count how many clusters have one canonical among their competing names and at
least two aliases retired; count total aliases retired out of 14; penalise retiring safe words;
check allow entries are non-stale against the corpus using `checkVocabulary`.

**D3 — Task B (migrate) scores a sweep.** The fixed fixture `vocabulary.json` has five canonical
terms and the two kept-phrase allow entries. The model returns full rewritten files; the harness
runs the real `checkVocabulary` locally (zero hits, zero stale), checks all headings survive, both
allow phrases survive, file set complete and word count within 0.8–1.25×. The fixed fixture is
not sent for Task A; Task A sees the raw corpus only.

**D4 — Two conditions.** `baseline` = task instructions + corpus/config only. `skill` = the same
plus a compact method/skill context (one canonical per concept, retire aliases, reasoned exact
allow entries, closed-world config validation, clean sweep without deleting meaning).

**D5 — Cost and safety.** `--dry-run` (default when `--run` is absent) prints the matrix, input
token estimate from the real prompts, max output tokens and per-model cost at live OpenRouter
catalog prices (falling back to the recorded 2026-12-16 price table); it sends no completions.
`--run` requires `OPENROUTER_API_KEY` and `--budget-usd`; before each call the script checks the
worst-case cost (`promptEstimate × promptPrice + maxTokens × completionPrice`) against remaining
budget and stops when it would exceed it. Responses are written incrementally to
`eval/results/<timestamp>/`; the key is never printed or written. Results are not committed by
default (raw model outputs and usage are local evidence); the report can be attached to the Inbox
thread later.

## Risks / Trade-offs

- [Model output schema drift] → JSON extractor accepts fenced or bare JSON and scores parse/shape
  failures explicitly instead of crashing.
- [Deterministic scoring misses prose quality] → metrics focus on structural vocabulary quality;
  raw outputs are saved for a blind human/rubric spot-check.
- [OpenRouter model IDs or prices change] → dry-run uses the live catalog and prints missing IDs;
  the approved run is expected within days of this design.
