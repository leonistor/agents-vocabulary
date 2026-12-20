# Design

- **Description.** Use the 152-character line verbatim in both GitHub About and the npm manifest:
  `Deterministic vocabulary linter for AI coding agents: keep one word per concept, fail on retired words, generate the AGENTS.md table and map the spread.`
  It front-loads category (`vocabulary linter`) and audience (`AI coding agents`), then names the
  mechanics (`AGENTS.md`, retired words, table, spread). The poetic line stays in the README
  tagline. GitHub's 350-character About limit is met; the visible search snippet carries the first
  two clauses.
- **Homepage and links.** GitHub `homepageUrl` becomes
  `https://www.npmjs.com/package/agents-vocabulary` (next click is install). `package.json`
  `homepage` is `https://github.com/leonistor/agents-vocabulary#readme`; `repository` is the full
  object `{ "type": "git", "url": "git+https://github.com/leonistor/agents-vocabulary.git" }` so
  npm normalizes it without a publish warning.
- **Topics (20 max; all lowercase, hyphenated, under 50 characters).**
  Agent: `ai-agents`, `agent-skills`, `coding-agents`, `agents-md`, `claude-code`, `codex`,
  `opencode`. Vocabulary/docs: `vocabulary`, `terminology`, `glossary`, `naming-conventions`,
  `style-guide`, `technical-writing`, `documentation`, `docs-as-code`. Tooling/stack: `linter`,
  `static-analysis`, `cli`, `developer-tools`, `typescript`. Apply with one `gh repo edit
  --add-topic` call; remove in Settings or with `--remove-topic`. Niche exact topics
  (`prose-linter`, `controlled-vocabulary`, `documentation-linter`) were rejected as nearly empty
  in the research note.
- **Social preview.** 1280×640 PNG, solid background, under 1 MB at
  `docs/research/assets/2026-12-20-github-marketing/social-preview.png`; wordmark
  `agents-vocabulary`, tagline "One word per concept, kept true.", line "Vocabulary linter for AI
  coding agents" and one four-colour treemap motif. No dense chart labels — legible at 640×320.
  The `docs/research/assets` folder is already excluded by `package.json` `files` and absent from
  `EXPECTED_FILES`. GitHub exposes no API or `gh` flag for this image; Leo uploads it in Settings →
  General → Social preview. Verify with `gh repo view --json usesCustomOpenGraphImage` (`true`)
  after upload; remove the image in Settings to undo.
- **GitHub Release.** Create `v0.3.1` at the existing tag (never move the tag) with notes taken
  from the `## [0.3.1] - 2026-12-20` section of `CHANGELOG.md`. This adds the Releases sidebar and
  watch target without touching npm; undo with `gh release delete v0.3.1 --yes`, leaving the tag.
- **README.** After the tagline, one row of three functional badges:
  `[![npm](https://img.shields.io/npm/v/agents-vocabulary)](https://www.npmjs.com/package/agents-vocabulary)`
  `[![CI](https://github.com/leonistor/agents-vocabulary/actions/workflows/ci.yml/badge.svg)](https://github.com/leonistor/agents-vocabulary/actions/workflows/ci.yml)`
  `[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)`.
  Under the hero caption add `npm install -g agents-vocabulary` (with the Node ≥ 20.18 note from
  `## Requirements`) so the first install command is above the fold. Change the opening sentence
  to "`agents-vocabulary` is a small, deterministic CLI and a method for **vocabulary
  standardisation across code, docs and AI coding agents**."
- **Package metadata.** `keywords` are the 14 npm terms: `vocabulary`, `terminology`, `glossary`,
  `linter`, `static-analysis`, `technical-writing`, `documentation`, `style-guide`,
  `naming-conventions`, `ai-agents`, `coding-agents`, `agents-md`, `agent-skills`, `cli`.
  `bun run build` copies the root manifest into `dist/package.json`; `test/package.test.ts`
  asserts repository, homepage, keywords and description so they cannot silently disappear. No
  version bump or npm publish in this change; `0.3.1` stays immutable and the next release carries
  the metadata.
- **Record and order.** Update the research note status to agreed and link this change. The note
  ships under `docs/`, so add `docs/research/2026-12-20-github-marketing.md` to `EXPECTED_FILES`
  in `scripts/release.ts`; the preview PNG stays outside the tarball under the existing
  `docs/research/assets` exclusion. Apply the GitHub-side metadata and release with `gh`, generate
  the preview asset and hand its upload to Leo, make README/package/test edits, run the repo
  checks, commit and archive; record the manual upload result. `docs/research/2026-12-20-github-marketing.md`
  is committed with the change.
- **Checks.** Repo: `bun test`, `bun run typecheck`, `bun run changelog --check`, `bun run status
  --check`, `openspec validate --all --strict`, `npm pack --dry-run --json`. GitHub:
  `gh repo view --json description,homepageUrl,repositoryTopics,usesCustomOpenGraphImage`, a
  default-search query for `terminology vocabulary repo:leonistor/agents-vocabulary`, and
  `gh release view v0.3.1`.
- **Undo.** Metadata: re-run `gh repo edit` with the old description, `--homepage ""` and
  `--remove-topic` (or edit Settings). Release: `gh release delete v0.3.1 --yes`. Social preview:
  remove in Settings. README/package/test/research-note edits: revert the commit; package metadata
  takes effect on the next npm release.
