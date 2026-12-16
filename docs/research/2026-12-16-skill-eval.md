# Skill-quality eval — first run (2026-12-16)

Status: first minimal eval, budget-approved at $1.00. Tooling: `eval/run.ts`, design in
[`eval/README.md`](../../eval/README.md). Raw responses and per-run reports stay local under
`eval/results/` (gitignored); this note records the findings.

## What ran

- 5 coding models from OpenRouter: `claude-sonnet-5.5`, `gpt-5.2-codex`,
  `gemini-3.1-pro-preview`, `deepseek-v4-pro`, `kimi-k2.7-code`.
- 2 tasks (`author` a vocabulary, `migrate` a corpus) × 2 conditions (`baseline`, `skill`) = 20
  planned calls, sequential, `temperature: 0`.
- Three runs were needed: the first used `max_tokens: 1200` and lost responses to mandatory
  reasoning tokens (empty or truncated); the second used 3000 tokens with per-model reasoning at
  `low` (DeepSeek/Kimi still exhausted it); the third fixed DeepSeek to `reasoning.enabled: false`
  and gave Kimi `effort: minimal`, 6000 tokens.

Recorded spend across the three runs: **$0.4897** ($0.1597 first run's completed calls, $0.3002
second run, $0.0298 third run), plus unrecorded usage on failed calls and timed-out Kimi requests,
still below the approved $1.00 cap. Each run's `results.json` and `report.md` are saved under
`eval/results/<timestamp>/`.

## Results

### Author (vocabulary quality)

| Model | Baseline clusters / aliases / score | Skill clusters / aliases / score |
| --- | --- | --- |
| claude-sonnet-5.5 | 3/5 · 10/14 · 0.714 | 3/5 · 11/14 · 0.736 |
| gpt-5.2-codex | 3/5 · 10/14 · 0.714 | 3/5 · 11/14 · 0.736 |
| gemini-3.1-pro-preview | 3/5 · 12/14 · 0.757 | 3/5 · 12/14 · 0.757 |
| deepseek-v4-pro | 3/5 · 12/14 · 0.757 | 3/5 · 11/14 · 0.736 |
| kimi-k2.7-code | error (timeout) | error (timeout) |

All working runs: valid config, zero safe-word retirements, zero stale allow entries. Skill
condition produced **cleaner, smaller configs** for three models (Claude/GPT/Gemini added no extra
canonical terms and emptied `allow`; baseline had 3–4 allow entries); DeepSeek remained noisy
(10–12 allow entries, extra canonical words like `calendar`, `treasurer`). Alias coverage was
effectively flat: 44/56 baseline → 45/56 skill (+1.8 pp), composite means 0.736 → 0.741.

**Consistent misses:** every working run failed the *plot* cluster because it did not retire
`bed` (models read "raised bed" / "two-metre-wide bed" as a physical kept sense), and the
*member* cluster because it did not retire `account` (bank account kept sense) — sometimes also
`user` or choosing `member record`/`gardener` as canonical. Those misses look partly
**method-correct kept-sense decisions** rather than bad vocabulary; the deterministic rubric
conflates "kept ordinary sense" with "competing name".

### Migrate (sweep correctness)

Claude, GPT, Gemini, and DeepSeek each **passed both baseline and skill** (8/8): all files
returned, zero hits, zero stale allows, headings and allow phrases kept, word ratio 0.98–1.02.
The migration task is currently too easy to separate the skill condition. Kimi returned
unparseable/truncated JSON once and timed out on the other three calls at the 90 s per-call
timeout.

### Reliability and cost lessons

- Reasoning tokens count against `max_tokens`. Claude/GPT/Gemini accept `reasoning.effort`; DeepSeek
  accepts `reasoning.enabled: false`; Kimi requires reasoning and stayed too slow/long at 90 s,
  `effort: minimal`, 6000 tokens.
- The first failed run discarded usage metadata when a response was empty; the harness now records
  usage/cost for empty and HTTP-error responses and never spends past `--budget-usd`.
- Per-model reasoning settings and an optional `--models` filter now exist for targeted reruns;
  default dry-run shows the per-model cap.

## Interpretation and next steps

1. **Refine the author fixture/rubric before treating it as a skill gate.** Either remove the
   `bed`/`account` ambiguity from the cluster ground truth or score kept-sense handling explicitly
   (credit a matching allow phrase with a reason; do not require retiring a word whose ordinary
   use is kept). Current scores under-credit arguably correct method behaviour.
2. **Make migrate harder** (more files / a stale allow entry / wrapped phrases) so it can
   discriminate skill vs baseline; today it has a ceiling for four models.
3. **Strengthen the skill context on kept senses.** Skill runs often emitted `allow: []` and simply
   avoided retiring kept words; the method expects kept phrases with reasons when a retired word
   appears. Decide wording and re-test.
4. **Decide on Kimi** (raise timeout/output cap and keep the five-model set, or replace it with a
   faster coding model) and re-run only the changed cells after a fresh budget check.

No skill-guidance or fixture change was made in this run; this note is the record for the next
change.
