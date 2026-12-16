roadmap_through: 2026-12-16-vocab-cli

# Roadmap

Intent only: what is next, what is waiting, what is refused. What *exists* is generated into
[`STATUS.md`](STATUS.md) from the specs and the archive; behaviour is the specs' business, and neither
file restates it.

`bun run status` fails while `roadmap_through` above is older than the newest archive's date prefix.
When you archive a change, update that line in the same commit and regenerate `STATUS.md`.

## Next

- **Correctness hardening.** Unicode-safe word boundaries (or reject terms that cannot match),
  allow-phrase boundaries, blank spread queries, config strictness (unknown keys, canonical =
  retired, cell whitespace/newlines), fence-aware table targeting, CRLF/atomic writes, binary
  detection, Datamuse error wrapping, per-command flag validation, and regression tests.
- **Human-facing README and examples.** Summarise the method and benefits for a first-time
  GitHub reader; add real glossaries from `siterr` and `servers` as `examples/siterr` and
  `examples/servers`; link the cookbook in the public opencode profile.
- **Skill quality eval.** Measure whether the method/skill produces good vocabularies — a minimal
  OpenRouter matrix (5 coding models, 2 tasks, with/without method context), cost estimated and
  approved before any call.
- **Landscape tasks.** `vocab check --format sarif|github`, `vocab init` from an existing glossary
  or table, `--diff <base>`, and optional identifier-aware scanning (`camelCase`/`snake_case`).

## Waiting on a measurement

- Per-folder glossaries for monorepos and glossary import from Vale/other tools — only when a real
  consumer asks.
- Autofix for casing or exact retired-to-canonical swaps — the method warns against half-renames.

## Refused

- An LLM or NLP model in the deterministic blocking gate.
- Inline comment suppressions; config allow entries with reasons remain the only exemption home.
- A prose style engine, spell checker or translation database.
