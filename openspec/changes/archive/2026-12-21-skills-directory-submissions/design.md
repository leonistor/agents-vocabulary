# Design

- Context: see `proposal.md` — both skills ship in npm but npm never places them in an agent skill
  root, and the separate-skills research deferred registry distribution here. No spec changes.
- Three read-only web-research lanes cover disjoint candidate groups: (1) CLI-install catalogs
  (skills.sh / vercel-labs skills, agentskills.io), (2) vendor venues (Claude Code marketplace,
  Codex skills, other official lists), (3) community curated lists and adjacent marketplaces.
  The coordinator reconciles them into one note; lanes never edit repo files.
- Every candidate is assessed on the same four axes the roadmap asks for: **format**, **review
  requirements**, **effort** and **live today**. A fifth axis — scope fit for a CLI-backed
  vocabulary skill — is included because a venue can be live and easy but wrong for `vocab`.
- Ranking uses evidence, not popularity: a candidate ranks high only when its submission path,
  required metadata, review gate and recent activity are all verifiable from a primary URL. Claims
  that cannot be verified are marked as such and do not support the recommendation.
- Boundary: this research notes venues and a checklist; it does not create registry accounts, open
  PRs, publish listings, or edit `skills/`, `package.json` or the release allowlist. Submission is a
  later, separate change after Leo's pick. The `vocab` skill's existing npm distribution is treated
  as the baseline that any venue must beat, not as a candidate to re-decide.
- Risk: registry formats and review policies change faster than a checked-in note. Mitigation:
  each row carries a source URL and the research date, so the note is a snapshot to re-verify at
  submission time rather than a durable contract.
