# Proposal

## Why

The existing tests prove the CLI executes as specified, not whether the method and skill help an
agent produce a *good* vocabulary. Leo asked for a minimal eval across five OpenRouter coding
models that measures the quality of the vocabulary produced, estimates token cost up front and
gets budget approval before any model call.

## What Changes

- Add a synthetic fixture corpus with five deliberately ambiguous domain concepts and competing
  names, plus a fixed standard vocabulary and a small corpus with planted retired words.
- Add two tasks — **author** a standard vocabulary from the corpus, and **migrate** a corpus
  against a fixed vocabulary — each run in a baseline condition and a with-method/skill condition.
- Add deterministic scoring (config validity, ambiguity coverage, alias retirement, safe-word
  restraint, stale allows, clean sweep, heading/length/allow-phrase preservation).
- Add `eval/run.ts` with a free `--dry-run` estimate, a required explicit budget for `--run`,
  sequential calls, capped spend, saved raw responses and a Markdown report; use the five coding
  models from the approved roadmap via OpenRouter (key from `OPENROUTER_API_KEY`, never logged).
- No behavior change to the `vocab` CLI; this is an internal tooling change (`skip_specs: true`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Internal evaluation tooling; no product spec change.

## Impact

`eval/**`, `test/eval.test.ts`, `package.json` (eval script), `tsconfig.json` include. No runtime
dependencies; network only when explicitly run with `--run` (or the free catalog lookup for
`--dry-run`). No call is made until the owner approves the estimated budget.
