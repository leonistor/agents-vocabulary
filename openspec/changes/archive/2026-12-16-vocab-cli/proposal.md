# Proposal: vocab-cli

## Why

The vocabulary recipe has been applied twice — in `servers` (Python guard) and `siterr` (JS guard) —
and both re-implemented the same retired-word check by hand, with the retired list living twice: in
the prose table and in a hand-written regex. Extracting the method and the machinery into a
standalone repo gives later projects one tool instead of a copy-paste, and makes the method readable
outside the opencode cookbook.

## What Changes

- Create a Bun/TypeScript CLI `vocab` with zero runtime dependencies: `check`, `table`, `spread`,
  `synonyms`, `neighbours`.
- A per-project `vocabulary.json` is the single home for canonical terms, retired words and allowed
  phrases (each with a required reason); `vocab table` renders, checks and writes the markdown table
  in a project's agent contract so the prose table and the guard cannot drift.
- Move the vocabulary standardisation method from the opencode cookbook into `docs/method.md`; the
  cookbook entry becomes a pointer and the naming lookup gets a thin opencode skill.
- Leave the existing `siterr` and `servers` guards in place with a note asking to migrate after
  vocab is released.

## Capabilities

### New Capabilities

- `vocabulary-gate`: config-driven retired-word check over a corpus with a reasoned allow-list.
- `vocabulary-table`: render, check and write the canonical vocabulary table.
- `term-spread`: per-tree count of a term before and after a sweep.
- `thesaurus-lookup`: on-demand synonyms and semantic neighbours via Datamuse.

### Modified Capabilities

None.

## Impact

New repository `~/work/vocab`. No existing repo behaviour changes except a note in `siterr` and
`servers` AGENTS.md and the opencode cookbook pointer. No runtime dependency; no package published
yet.
