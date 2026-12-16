# Design

## Context

See `proposal.md` — Why. The CLI reference already lives in README and `docs/method.md`; this is
the presentation layer and two worked glossaries.

## Goals / Non-Goals

**Goals:**

- A reader sees the problem, the method, proof and the first command within two screens.
- Both example configs pass `vocab check` and `vocab table --check` from the repo root.
- The cookbook in the public opencode profile is linked as the method's origin and wider index.

**Non-Goals:**

- No new CLI feature, no rewrite of `docs/method.md` beyond the boundary wording fixed in hardening.
- No links to private project repositories; the examples describe the projects and carry their
  adapted glossaries.

## Decisions

**D1 — Keep the method summary short and link `docs/method.md`.** The README states the six-step
shape and the benefits; the recipe remains the long form.

**D2 — Examples are adapted, runnable glossaries.** Each example keeps the project's terms and
retirements, folds duplicate senses into one config, includes representative allow entries and a
small sample corpus, and excludes its archive record to prove exclusion. The servers example keeps
a representative subset of the original 35 allow entries and says so.

**D3 — Generated tables are checked, not swashbuckled.** Example `AGENTS.md` tables are written
with the same `vocab table` format and verified by `vocab table --check` in the demo test pattern.

## Risks / Trade-offs

- [Example drift from the real project tables] → each example README names its source and keeps the
  full term list; configs are the authority for the example.
- [Real project glossaries may change later] → examples are snapshots, explicitly labelled.
