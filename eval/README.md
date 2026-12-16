# Skill-quality eval

The unit tests prove `vocab` executes as specified. This eval asks a different question: **does the
method and skill produce good vocabularies?** It is a small, manual, paid-by-model call experiment —
never run in CI.

## What it measures

Synthetic fixture (`eval/fixture/`): four short docs (~550 words) in a community-greenhouse domain
with five ambiguous concepts and competing names:

| Concept | Competing names seen in the corpus |
| --- | --- |
| plot | bed, patch, allotment |
| member | gardener, user, account |
| booking | reservation, hold, slot |
| season | term, cycle |
| task | chore, job, duty |

Two genuine kept phrases ("two-metre-wide bed", "bank account") appear in the corpus, and a list
of ordinary safe words (greenhouse, water, harvest, …) must not be retired.

Two tasks, each in two conditions, for each model:

- **author** (`baseline` vs `skill`): read the corpus and return a `vocabulary.json` body
  (`terms` + `allow`). Scored with the real `validateConfig` and `checkVocabulary`:
  - valid closed-world config;
  - each of the 5 clusters has one canonical among its competing names and all aliases retired
    (14 aliases total);
  - no safe word retired;
  - zero stale allow entries when checked against the corpus;
  - composite `score` = 0.5 × clusters + 0.3 × alias coverage + 0.1 × no safe retirements +
    0.1 × no stale allows.
- **migrate** (`baseline` vs `skill`): given the fixed `eval/fixture/vocabulary.json` (five terms
  + two allow entries), return rewritten corpus files. Scored by running the real
  `checkVocabulary`: all files present, zero hits, zero stale allows, every heading kept, both
  allow phrases kept, word count within 0.8–1.25× of the original.

The **skill** condition prepends compact method rules (one canonical per concept, retire aliases,
reasoned exact allow entries, closed-world config validation, clean sweep without deleting
meaning). The **baseline** condition only sets a neutral editor system prompt. Raw responses and
full score records are saved under `eval/results/<timestamp>/results.json` with a `report.md`.

## Models and cost

Five OpenRouter coding models (approved model set from the roadmap):

| Model | Fallback $/M in/out (2026-12-16) |
| --- | ---: |
| `anthropic/claude-sonnet-5.5` | 2.00 / 10.00 |
| `openai/gpt-5.2-codex` | 1.75 / 14.00 |
| `google/gemini-3.1-pro-preview` | 2.00 / 12.00 |
| `deepseek/deepseek-v4-pro` | 0.78 / 1.58 |
| `moonshotai/kimi-k2.7-code` | 0.63 / 3.50 |

20 calls total (5 models × 2 tasks × 2 conditions). Reasoning is configured per model because
reasoning tokens count against `max_tokens`: `effort: low` for Claude/GPT/Gemini, disabled for
DeepSeek, `effort: minimal` with a 6,000-token cap for Kimi (the first runs with a single 1,200 or
3,000-token limit truncated or emptied responses; the harness now records usage and cost on
failures instead of discarding them). Live OpenRouter catalog prices at the time of writing put
the expected total at **$0.19** and the worst-case at **$0.57**. The script requires an explicit
`--budget-usd` and refuses to run if the worst-case estimate exceeds it; it also rechecks before
each call and stops if the remaining budget would be exceeded. Use `--models id1,id2` for a
targeted rerun.

First-run findings are recorded in
[`docs/research/2026-12-16-skill-eval.md`](../docs/research/2026-12-16-skill-eval.md).

## Run

Requires `OPENROUTER_API_KEY` in the environment for `--run` only (never printed or written).

```sh
# Free: fetch live prices, print the matrix and cost estimate, send no completions
bun run eval --dry-run

# After the owner approves the budget (newest prices may differ slightly)
bun run eval --run --budget-usd 1.00

# Offline estimate using the recorded fallback prices
bun run eval --dry-run --offline
```

**Approval gate:** no `--run` call is made until the owner has reviewed the dry-run numbers and
approved the budget. Results stay local under `eval/results/`; the directory is ignored by git
(`eval/results/` is in `.gitignore`) unless a specific report is promoted.

## What counts as a useful signal

- `skill` should raise author cluster pass rate / alias coverage and migrate pass rate over
  `baseline`, without retiring safe words or leaving stale allows.
- A model that refuses or returns invalid JSON is recorded as a failure with its error, not
  silently dropped.
- Raw responses are kept so a human can spot-check whether deterministic passes reflect genuinely
  sensible words, not just structural coverage.
