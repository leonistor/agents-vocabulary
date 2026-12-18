roadmap_through: 2026-12-18-changelog

# Roadmap

Intent only: what is next, what is waiting, what is refused. What *exists* is generated into
[`STATUS.md`](STATUS.md) from the specs and the archive; behaviour is the specs' business, and neither
file restates it.

`bun run status` fails while `roadmap_through` above is older than the newest archive's date prefix.
When you archive a change, update that line in the same commit and regenerate `STATUS.md`.

## Next

- **Runtime portability (first).** Do not force Bun on users: 0.1.1 is Bun-only, but the next release
  must not require it. Establish what depends on Bun (`Bun.Glob`, `bun:test`, the TypeScript entry,
  the `#!/usr/bin/env bun` bin), what already runs on Node, Deno or another JS runtime, and the
  smallest change or distribution that makes `check`, `table` and `spread` usable without Bun,
  keeping them deterministic and offline. Deliverable: a findings note with options and a
  recommendation; implementation waits for Leo's pick.
- **Separate agent skills (second).** Split agent support into distinct skills: *maintenance* (keeping
  config, generated table and gate healthy), *setup* (adopting `vocab` in a repo), *evaluate-repo*
  (measuring a repo's vocabulary before and after a sweep) and *suggestions* (naming candidates and
  collision checks). Deliverable: a recommended skill set with boundaries and install paths, and
  what, if anything, ships in the package; naming-aid output stays a candidate, never a gate input.
- **Skill-eval follow-up.** Refine the author fixture/rubric so kept senses (`bed`, `account`) are
  scored correctly, strengthen the skill wording for allow entries, make the migrate task harder,
  and decide whether Kimi joins at a longer timeout or a faster model replaces it — then rerun
  only the changed cells after a fresh budget check. Findings:
  `docs/research/2026-12-16-skill-eval.md`.
- **Landscape tasks.** `vocab check --format sarif|github`, `vocab init` from an existing glossary
  or table (the nine-repo demo seeded every first table by hand), `--diff <base>`, an optional
  `corpus` filter for `vocab spread` (it reads the whole tree and ignores `allow`), and optional
  identifier-aware scanning (`camelCase`/`snake_case`). Findings:
  `docs/research/2026-12-17-public-repo-demo.md`.
- **Datamuse alternative research.** Compare alternatives for the naming aid (`synonyms` and
  `neighbours` currently call keyless Datamuse; the deterministic commands must stay offline):
  keyless thesauri or dictionaries, local or bundled data, or another source — on naming-collision
  quality, availability, licensing and setup cost — keeping the "candidate only, never evidence"
  boundary. Deliverable: options, trade-offs and a recommendation.
- **Skills directory submissions.** Find where a `vocab` skill could be submitted among agent skill
  directories and registries; for each candidate assess format, review requirements, effort and
  whether it is live today. Deliverable: a ranked shortlist with a recommended entry and a
  submission checklist.

## Waiting on a measurement

- Per-folder glossaries for monorepos and glossary import from Vale/other tools — only when a real
  consumer asks.
- Autofix for casing or exact retired-to-canonical swaps — the method warns against half-renames.

## Refused

- An LLM or NLP model in the deterministic blocking gate.
- Inline comment suppressions; config allow entries with reasons remain the only exemption home.
- A prose style engine, spell checker or translation database.
