roadmap_through: 2026-12-21-skills-directory-submissions

# Roadmap

Intent only: what is next, what is waiting, what is refused. What *exists* is generated into
[`STATUS.md`](STATUS.md) from the specs and the archive; behaviour is the specs' business, and neither
file restates it.

`bun run status` fails while `roadmap_through` above is older than the newest archive's date prefix.
When you archive a change, update that line in the same commit and regenerate `STATUS.md`.

## Next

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
## Waiting on a measurement

- Per-folder glossaries for monorepos and glossary import from Vale/other tools — only when a real
  consumer asks.
- Autofix for casing or exact retired-to-canonical swaps — the method warns against half-renames.

## Wishlist

- **CI guard over `examples/*`.** A step in `.github/workflows/ci.yml` looping over each example's
  `vocabulary.json` to run `vocab check` and `vocab table --check`, so a CLI regression cannot ship
  stale example fixtures. Postponed 2026-12-23; exact step in
  `docs/research/2026-12-23-blood-example-proposal.md`.
- **`vocab` CLI follow-ups from the Blood pilot:** reject an `allow.phrase` identical to a retired
  phrase (or require a path anchor), and carry a target-state guard in generated table `notes` or a
  `status: live | target` column. Findings: `docs/research/2026-12-23-blood-vocab-pilot.md`.

## Refused

- An LLM or NLP model in the deterministic blocking gate.
- Inline comment suppressions; config allow entries with reasons remain the only exemption home.
- A prose style engine, spell checker or translation database.
