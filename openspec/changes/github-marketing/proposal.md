# Proposal

## Why

The GitHub repository's discovery surfaces are mostly empty: the About description is a slogan
with no category or audience, there are no topics, no homepage, no custom social preview and no
GitHub Releases, while the npm manifest lacks `repository`, `homepage` and `keywords`. GitHub's
default repository search reads the name, description and topics (the README only with
`in:readme`), so searches for terminology, linter or AGENTS.md words miss the repo. The research
note
[`docs/research/2026-12-20-github-marketing.md`](../../../docs/research/2026-12-20-github-marketing.md)
compares comparable repositories and measures candidate topics; its recommendations were reviewed
and agreed on 2026-12-20.

## What Changes

- Set the GitHub About description to the 152-character search-facing line
  `Deterministic vocabulary linter for AI coding agents: keep one word per concept, fail on retired words, generate the AGENTS.md table and map the spread.`
  and the website field to `https://www.npmjs.com/package/agents-vocabulary`.
- Add the agreed 20 topics: `ai-agents`, `agent-skills`, `coding-agents`, `agents-md`,
  `claude-code`, `codex`, `opencode`, `vocabulary`, `terminology`, `glossary`,
  `naming-conventions`, `style-guide`, `technical-writing`, `documentation`, `docs-as-code`,
  `linter`, `static-analysis`, `cli`, `developer-tools`, `typescript`.
- Create the GitHub Release `v0.3.1` at the existing tag with the `[0.3.1]` changelog section;
  older tags stay unreleased (backfill out of scope).
- Add a custom social preview asset: a 1280×640 PNG under
  `docs/research/assets/2026-12-20-github-marketing/` (kept out of the npm tarball by the
  existing `!docs/research/assets` exclusion), and hand its upload to Leo because GitHub has no
  API/`gh` command for the social preview.
- Update the README first screen: three functional badges (npm version, CI, MIT license) after
  the tagline, a one-line `npm install -g agents-vocabulary` command under the hero caption, and
  "across code, docs and AI coding agents" in the opening sentence.
- Align `package.json` metadata for the next npm release: description, `homepage` (GitHub README),
  `repository` (full `type`/`url` object) and the agreed keywords; rebuild `dist/package.json` and
  assert the fields in `test/package.test.ts`.
- Record the agreed research note in `docs/research/` as part of the change.

## Capabilities

No spec delta (`skip_specs: true`): repository metadata, README copy, package manifest fields and
a GitHub release do not change CLI, config or method behaviour. Out of scope: a GitHub Pages site
or custom domain, skill-directory submissions, backfilling older GitHub Releases, any npm version
bump or publish (the next release carries the package metadata), and changes to CLI code, specs or
dependencies.

## Impact

`README.md`, `package.json`, `dist/package.json`, `test/package.test.ts`,
`docs/research/2026-12-20-github-marketing.md`, this change and regenerated `STATUS.md`; GitHub
About metadata, topics, release objects and social preview settings through `gh repo edit` and
the GitHub UI. Verification and undo paths are recorded in `design.md`.
