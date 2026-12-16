# Tasks

## 1. Fixture and prompts

- [x] 1.1 Synthetic corpus — layer: eval. Add `eval/fixture/corpus/docs/{overview,booking,tasks,operations}.md` with five ambiguous concept clusters, safe words and two genuine kept phrases. Verify: fixture prose contains every seeded alias and both keep phrases.
- [x] 1.2 Fixed vocabulary for Task B — layer: eval. Add `eval/fixture/vocabulary.json` (five canonical terms, aliases, two reasoned allow entries) and verify it validates with `validateConfig` and `checkVocabulary` on the messy corpus reports hits plus zero stale entries.
- [x] 1.3 Prompts — layer: eval. Add author and migrate prompts for baseline and skill conditions with strict output JSON shapes. Verify: dry-run input-token estimate reflects the real prompt lengths.

## 2. Harness and scoring

- [x] 2.1 `eval/run.ts` — layer: eval. Implement `--dry-run` cost estimate, `--run --budget-usd` with key requirement and cap enforcement, sequential OpenRouter chat calls, incremental result saving, report rendering. Verify: dry-run prints matrix and costs without needing a key or sending completions.
- [x] 2.2 Scoring — layer: eval. Implement author and migrate deterministic scoring and unit tests in `test/eval.test.ts` (JSON extraction, valid/invalid author config, clean/dirty migrate result, length/heading/allow checks). Verify: `bun test` and typecheck pass.
- [x] 2.3 Docs and script — layer: docs. Add `eval/README.md` (design, metrics, cost, approval gate) and `eval` script + tsconfig include. Verify: `bun run eval --dry-run` exits 0 and reports the estimated cost.

## 3. Approval and run

- [x] 3.1 Budget approval — layer: eval. Send the dry-run cost summary and model list to the owner for approval; make no OpenRouter completion call before approval.
- [x] 3.2 Run and report — layer: eval. After approval run `bun run eval --run --budget-usd <approved>`, verify the cap was respected and the report/results are saved, and record the outcome in the change (`docs/research/2026-12-16-skill-eval.md`; recorded spend $0.4897 plus unrecorded failed-call usage, below the $1 cap).
- [x] 3.3 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`. Verify: all exit 0.

## Workflow follow-up

- Archive after checks; regenerate `STATUS.md` and commit archive + status together.
