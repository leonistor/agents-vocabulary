# GitHub repository marketing — audit and proposal

Date: 2026-12-20. Status: agreed 2026-12-20; applied by the
[`github-marketing` change](../../openspec/changes/archive/2026-12-20-github-marketing/proposal.md).

## Current state (observed 2026-12-20)

- Repository: `github.com/leonistor/agents-vocabulary` (public, MIT, TypeScript, issues on,
  discussions off, no Pages). The old `/leonistor/vocab` URL 301-redirects here.
- About box: description is the slogan "One canonical word makes agents, code, docs and human talk
  agree."; **no website**, **no topics**, default GitHub social preview
  (`usesCustomOpenGraphImage: false`).
- **No GitHub Releases** (`gh release list` is empty) although tags `v0.1.0`–`v0.3.1` exist and
  `docs/release.md` tracks npm publishes. CI is green.
- npm: `agents-vocabulary@0.3.1` is published; its registry manifest has **no `repository`, no
  `homepage`, no `keywords`**, and its description lacks the agents/AGENTS.md framing.
- README: now opens with the 2×2 four-layout hero and sits at the top of "Why it helps" — a strong
  first screen — but there are no badges and `## Install` is down at line 175 after the method and
  real glossaries.

## What discovery actually reads

- GitHub's default repository search compares the repository **name, description and topics**;
  the README is only searched with `in:readme` — [GitHub Docs](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories).
  Today `terminology`, `linter`, `AGENTS.md` and `retired words` are not in any of those three
  fields, so searches for them miss the repo unless the searcher adds `in:readme`.
- Topics are lowercase letters, numbers and hyphens, at most 50 characters each and at most 20 per
  repository — [GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics).
  Each topic links to a browsable topic page and is searchable with `topic:<name>`.
- A custom social preview is recommended at **1280×640** (minimum 640×320), PNG/JPG/GIF under
  1 MB; without one, links show GitHub's generated card — [GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview).
- npm search uses the package **title, description, README and keywords** — [npm Docs](https://docs.npmjs.com/searching-for-and-choosing-packages-to-download/);
  `repository` and `homepage` give the package page its source link — [package.json reference](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/).

### What comparable projects do

- `errata-ai/vale`: starts "A markup-aware linter for prose…"; topics `linter`, `linting`, `vale`;
  homepage `vale.sh`.
- `textlint/textlint`: "the pluggable linter for natural language text"; topics mix `linter`,
  `markdown`, `natural-language`, `nlp`.
- `Fission-AI/OpenSpec`: "Spec-driven development (SDD) for AI coding assistants."; ten topics
  combining `ai`, `sdd`, `spec`, `planning`; homepage `openspec.dev`.
- `addyosmani/agent-skills`: "Production-grade engineering skills for AI coding agents."; topics
  `agent-skills`, `claude-code`, `codex`, `cursor`, `skills`.
- `pbakaus/impeccable`: "The design vocabulary for your coding agent."; topics `agent-skills`, `ai`,
  `design`. "Vocabulary for your coding agent" is proved positioning; ours is the enforcement and
  table side of the same idea.

The pattern: name the category and audience in the description, use a mix of focused and broad
topics (not one or twenty loose ones), cross-link the homepage, and keep the README's first screen
to value + proof + install.

## Recommended changes

### 1. Description (current is 65 characters; proposed is 152)

```
Deterministic vocabulary linter for AI coding agents: keep one word per concept, fail on retired words, generate the AGENTS.md table and map the spread.
```

Why: opens with the category (`vocabulary linter`) and audience (`AI coding agents`) inside the
first search-snippet window, then names `AGENTS.md`, retired words, table and spread. The poetic
line stays as the README tagline "One word per concept, kept true." Shorter alternative if needed
(141 characters):

```
Vocabulary and terminology linter for AI coding agents: fail on retired words, generate the AGENTS.md table, measure spread and view the map.
```

### 2. Homepage

Set the GitHub website field to `https://www.npmjs.com/package/agents-vocabulary`: it makes
`npm install -g agents-vocabulary` the next click. Point `package.json` `homepage` at the GitHub
README instead (`https://github.com/leonistor/agents-vocabulary#readme`) so npm's Homepage action
does not just loop to itself.

### 3. Topics — all 20 are relevant; counts are repositories matching `topic:<name>` via GitHub's
search API on 2026-12-20 (noisy reach signal, not a ranking promise)

**Agent ecosystem (7)**
`ai-agents` (556k), `agent-skills` (65k), `coding-agents` (13.6k), `agents-md` (4.1k),
`claude-code` (157k), `codex` (68k), `opencode` (16k)

**Vocabulary and documentation (8)**
`vocabulary` (2.5k), `terminology` (357), `glossary` (704), `naming-conventions` (262),
`style-guide` (929), `technical-writing` (2.1k), `documentation` (33.8k), `docs-as-code` (810)

**Tooling and stack (5)**
`linter` (7.8k), `static-analysis` (15.7k), `cli` (191k), `developer-tools` (112k),
`typescript` (592k)

If a shorter list is wanted, the first 12 signals are: `ai-agents`, `agent-skills`, `coding-agents`,
`agents-md`, `vocabulary`, `terminology`, `naming-conventions`, `style-guide`, `technical-writing`,
`linter`, `static-analysis`, `cli`. The other eight buy reach (`claude-code`, `codex`,
`typescript`, `developer-tools`, `documentation`) or exact-intent niche pages (`glossary`,
`docs-as-code`, `opencode`).

Considered and left out: `prose-linter` (75) and `controlled-vocabulary` (51) are exact but nearly
empty; `documentation-tools` (79), `documentation-linter` (4), `terminology-management` (42) are
too small; `markdown` (52k) and `writing` (5.4k) are broad and less specific; `awesome` would be
unrelated.

### 4. Social preview

GitHub has no API/`gh` command for the social preview — it is a manual upload in Settings →
Social preview. Use a 1280×640 solid-background PNG under 1 MB. Rather than shrinking the 2×2 README
hero (its labels vanish at 320px), make a wordmark card: `agents-vocabulary` large, "One word per
concept, kept true.", one line "Vocabulary linter for AI coding agents", and a single four-colour
treemap motif. Can generate a draft to review once the direction is chosen.

### 5. GitHub Releases

Create a release at the existing `v0.3.1` tag with the `[0.3.1]` section from `CHANGELOG.md`;
optionally backfill `v0.3.0` and `v0.2.0`. Releases put a Releases block in the sidebar, give
watchers a subscribe target and give npm readers a changelog link — the tags already exist, so
only the release objects are new.

### 6. README top (small)

- Add only three functional badges after the tagline: npm version, CI status, MIT license.
  Skip stars/downloads/Node badges (the README already states Node ≥ 20.18).
- Put `npm install -g agents-vocabulary` next to the hero caption (or move `## Install` above
  `## Why it helps`); currently the first install command is line 175.
- Add "AI coding agents" to the first sentence: "…vocabulary standardisation across code, docs and
  AI coding agents." The rest of the README already carries `AGENTS.md`, examples and the method.

### 7. `package.json` for the next release

Add the same description framing, `repository` (`git+https://github.com/leonistor/agents-vocabulary.git`),
`homepage` (GitHub README URL) and `keywords`:
`vocabulary, terminology, glossary, linter, static-analysis, technical-writing, documentation, style-guide, naming-conventions, ai-agents, coding-agents, agents-md, agent-skills, cli`.
`0.3.1` is immutable, so this reaches npm search only at the next patch/minor release.

## Suggested order, verification and undo

| Step | Change | Verify | Undo |
| --- | --- | --- | --- |
| 1 | About description, homepage, 20 topics via `gh repo edit` | `gh repo view --json description,homepageUrl,repositoryTopics`; search `repo:leonistor/agents-vocabulary vocabulary terminology` returns it | Re-run `gh repo edit` with old description, empty `--homepage ""`, and `--remove-topic` (or edit in Settings) |
| 2 | Social preview upload (manual) | Settings preview and a shared link card at 1280×640 | Remove image in Settings |
| 3 | GitHub Release `v0.3.1` | `gh release view v0.3.1`; Releases appears in sidebar | `gh release delete v0.3.1 --yes`; tag remains |
| 4 | README badges/install line + `package.json` metadata | Local Markdown render and `npm pack --dry-run`; metadata on registry after next publish | Revert the commit; package metadata waits for next release |
| 5 | Skill directories / awesome lists | Separate roadmap research | Separate change |

Steps 1–3 need no repository edit. Step 4 is a normal docs/chore commit (with an OpenSpec change);
nothing changes the published `0.3.1` tarball.

## Sources

- GitHub Docs — [Searching for repositories](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories),
  [Classifying your repository with topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics),
  [Customizing your repository's social media preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview).
- npm Docs — [Searching for and choosing packages](https://docs.npmjs.com/searching-for-and-choosing-packages-to-download/),
  [package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/).
- GitHub REST search API queried on 2026-12-20 for `topic:<name>` repository counts; repository
  metadata from `gh repo view`/`gh api`; registry manifest from `registry.npmjs.org`.
- Comparable repositories' About boxes: `errata-ai/vale`, `textlint/textlint`, `Fission-AI/OpenSpec`,
  `addyosmani/agent-skills`, `pbakaus/impeccable`.
