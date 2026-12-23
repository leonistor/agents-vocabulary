# agents-vocabulary

> "The limits of my language mean the limits of my world." — Ludwig Wittgenstein, Tractatus Logico-Philosophicus (Proposition 5.6, 1921/1922)

**One word per concept, kept true.**

[![npm](https://img.shields.io/npm/v/agents-vocabulary)](https://www.npmjs.com/package/agents-vocabulary)
[![CI](https://github.com/leonistor/agents-vocabulary/actions/workflows/ci.yml/badge.svg)](https://github.com/leonistor/agents-vocabulary/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Listed in Awesome Agent Skills](https://sagargupta.online/awesome-skills/badge.svg)](https://github.com/Sagargupta16/awesome-skills)

**[Docs and live demo →](https://leonistor.github.io/agents-vocabulary/)**

`agents-vocabulary` is a small, deterministic CLI and a method for **vocabulary standardisation
across code, docs and AI coding agents**. A project declares its canonical terms and the words
they retire in one config file; `vocab check` keeps
retired words out of the contract corpus, `vocab table` keeps the vocabulary table in `AGENTS.md`
generated from that same config, and `vocab spread` measures a term across the tree before and
after a sweep. Synonyms and semantic neighbours from Datamuse are an optional naming aid.

It exists because naming drift is load-bearing once a concept crosses surfaces: a spec, a payload
key, a UI label, an agent instruction. One canonical word makes code, docs and human talk agree.

![Four vocab view layouts for the servers vocabulary: treemap, circle packing, stacked bars and heatmap](docs/images/vocab-view-layouts.png)

*`vocab view` on the `servers` vocabulary (22 files, 5 terms, 847 mentions): treemap (default),
circle packing, stacked bars and heatmap — offline, deterministic HTML.
[Commands and reading guide](#viewing-the-vocabulary).*

```sh
npm install -g agents-vocabulary   # Node ≥ 20.18
```

## Latest examples

- **[Blood](examples/blood/)** — *options* retires *opts*, *config* retires *cfg*, *context* retires
  *ctx*: a prose-contract pilot beside Blood's own Lexicon and lints, with measured whole-tree
  spread and both gate-failure directions probed.
  [Comparison and `oracle` review →](docs/research/2026-12-23-blood-vocab-pilot.md)
- **[Yazi](examples/yazi/)** — *folder* retires *directory*, keeping 12 OS phrases and Rust
  identifiers through reasoned allow entries.
- **[Traefik](examples/traefik/)** — *install configuration* and *routing configuration* retire
  *static* and *dynamic configuration* across 57 docs pages while code keeps its names.

[All examples →](#real-glossaries)

## Why it helps

- **One home per term.** Canonical words, retirements and the reasoning behind exceptions live in
  `vocabulary.json`; the markdown table every agent loads is generated from it, never hand-edited.
- **A check that fails in both directions.** A retired word in the corpus fails, an `allow` entry
  that matches nothing fails as stale, a blank reason fails validation, and an empty corpus is an
  error rather than a silent pass.
- **Decisions are visible.** Every exception is an exact phrase with a reason; there are no
  file-level exemptions and no hand-written regex to drift out of step with the table.
- **Measured, not guessed.** `vocab spread` reports per-tree counts (before and after a sweep)
  with derived plurals, so proposals quote numbers instead of handoff guesses.
- **A read-only picture.** `vocab view` draws the vocabulary from one corpus-scoped pass — a
  treemap (default), circle packing, stacked bars or heatmap — with kept retired senses separated
  from drift.
- **Small and quiet.** One pinned runtime dependency (`d3-hierarchy`, zero transitive deps) for the
  optional view, no network for `check`/`table`/`spread`/`view`, and the same input always gives the
  same output.
- **Built for agent contracts.** Put the generated table in `AGENTS.md` and run
  `vocab check` + `vocab table --check AGENTS.md` in the test suite or CI.

## How the method works

The standard flows from one config to the table agents load, the gate that enforces it and the
measurement that sizes the sweep. The diagram uses [`examples/twenty/`](examples/twenty/), where
**company** retires *account* and **opportunity** retires *deal*:

```mermaid
flowchart LR
  aid["<b>Naming aid</b><br/>synonyms / neighbours<br/>account → company, opportunity"]
  std["<b>Standard</b><br/>vocabulary.json<br/>company retires account<br/>opportunity retires deal<br/>allow connected account + reason"]
  corpus["<b>Corpus</b><br/>docs/**/*.mdx<br/>minus excluded records"]
  table["<b>Table</b><br/>AGENTS.md<br/>company retires account<br/>opportunity retires deal"]
  gate["<b>Gate</b><br/>vocab check<br/>data-model.md:12: account<br/>a stale allow entry fails too"]
  spread["<b>Measure</b><br/>vocab spread account deal<br/>before 10/11 · after 2/0"]

  aid -.->|"candidate only, never evidence"| std
  std -->|"vocab table --write"| table
  table -->|"vocab table --check"| gate
  std -->|"vocab check"| gate
  corpus --> gate
  std -->|"vocab spread"| spread
  corpus --> spread
```

The full recipe — when to use it, the sweep order, packaging, traps and real runs — is
[`docs/method.md`](docs/method.md). Its shape:

1. **Write the standard** in one `vocabulary.json`: `canonical | means | retires | notes`, plus the
   corpus globs and reasoned `allow` entries. Generate the table into the contract file.
2. **Measure the old term's spread** with `vocab spread` so the proposal carries real numbers.
3. **Pick the packaging** (one change when behaviour is identical; a contract change when
   requirement wording is the contract; a separate guard change when the words must stay true).
4. **Sweep deepest first**: module move, identifiers, wire keys, tests, client, spec prose, docs.
   Never touch archive or research records.
5. **Guard it** from the test suite or CI with `vocab check` and `vocab table --check`.
6. **Review the prose a rename did not re-read**, then archive and record the refusals.

The normative requirements and scenarios for the CLI live in [`openspec/specs/`](openspec/specs/);
the proposals, decisions and archived change records live in [`openspec/`](openspec/).

The method originated in the opencode cookbook; the cookbook index lives in the public
[my-opencode-config profile](https://github.com/leonistor/my-opencode-config/tree/main/cookbook),
whose [vocabulary recipe](https://github.com/leonistor/my-opencode-config/blob/main/cookbook/vocabulary-standardization.md)
now points here as the single source.

## Real glossaries

The [`examples/`](examples/) folder carries six vocabularies adapted from public projects plus a
tiny runnable fixture. Each example directory has a project summary, `vocabulary.json`, a sample
corpus under `openspec/`, and the generated `AGENTS.md` table — shown below and in the example's
README — and each passes `vocab check` and `vocab table --check` from the repository root.

### [`examples/twenty/`](examples/twenty/) — Twenty CRM

**company** retires *account*; **opportunity** retires *deal*. The docs standardised on the names
the icon dictionary and object model use, keeping the linked-mailbox sense of "connected account"
through allow entries with reasons.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **company** | a CRM record of a business or organization; the Companies object holds them | *account* | a connected mailbox or service account keeps its name through the allow entry |
| **opportunity** | a CRM record of a potential sale; the Opportunities object holds them | *deal* | use opportunity in docs and examples |

### [`examples/yazi/`](examples/yazi/) — Yazi

**folder** retires *directory*. The README and Rust comments and strings moved to Yazi's own
`Folder` word, while OS path terms and Rust identifiers such as `FileType::Directory` keep
*directory* through twelve reasoned allow entries.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **folder** | a directory as Yazi presents and manipulates it: the entries of a path in the listing (Folder), the mgr, the tab and the Lua API | *directory* | standard OS phrases and Rust identifiers keep directory through allow entries; CHANGELOG is a record |

### [`examples/fastapi/`](examples/fastapi/) — FastAPI

**path operation** retires *endpoint*. Eleven tutorial and how-to pages moved to FastAPI's own
term, keeping deliberate synonym mentions for readers and an external Starlette URL as allow
entries.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **path operation** | a FastAPI handler declared for a path plus an HTTP method (or a WebSocket), with a path operation decorator | *endpoint* | kept synonym mentions and external URLs are allow entries; the release notes and OTLP telemetry docs are out of corpus |

### [`examples/traefik/`](examples/traefik/) — Traefik

**install configuration** retires *static configuration*; **routing configuration** retires
*dynamic configuration*. The docs already had the rule in their style guide; the sweep applied it
to 57 pages and keeps only the style guide's quotation of the retired pair.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **install configuration** | the startup configuration set before Traefik runs (entrypoints, providers, global options); the code calls it static configuration | *static configuration* | user-facing docs use install configuration; code keeps static |
| **routing configuration** | the configuration produced at runtime by providers (routers, services, middlewares); the code calls it dynamic configuration | *dynamic configuration* | user-facing docs use routing configuration; code keeps dynamic |

### [`examples/servers/`](examples/servers/) — servers fleet

**target** retires *server*, *machine* and *box*; **stack** retires *tool*. The five-term
fleet vocabulary keeps English senses, software roles, hostnames, paths and frozen scenario names
through reasoned allow entries.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **target** | one machine in the fleet; its risk class decides what an agent may do | *server*, *machine*, *box* | server, machine and box survive as English, not as the fleet's noun |
| **stack** | a self-hosted compose app on a stacks host | *tool* | tool survives for an agent's tool call and tooling |
| **app** | a project's deployed surface on a target | — | not one-to-one with a deployment entry |
| **instrument** | a workstation utility beside the fleet | — | declared for visibility only |
| **subject** | the umbrella over target, stack, app and instrument | — | used by the console inventory |

### [`examples/blood/`](examples/blood/) — Blood

**options** retires *opts*; **config** retires *cfg*; **context** retires *ctx*. A prose-contract
pilot on the Blood language repo, which has its own closed API naming grammar and compiler lints;
`ctx` was otherwise unguarded in prose. Six reasoned allow entries keep the English verb "opts in"
and sentences that quote the ban, while `vocab spread` measures the whole-tree debt. Blood's CI
gate was declined, so the pilot stays a local prose complement.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **options** | defaulted, per-call choices; spelled out in public APIs | *opts* | lexicon §7: spell out Options, never Opts |
| **config** | long-lived operational settings; spelled out in public APIs | *cfg* | lexicon §7: spell out Config, never Cfg |
| **context** | explicit request-scoped information, never hidden services | *ctx* | lexicon §7: spell out Context, never Ctx; not covered by blood lint today |

### [`examples/demo/`](examples/demo/) — demo fixture

A tiny runnable fixture for the CLI: four terms (**blueprint**, **mold**, **specimen**,
**view**) with one allow entry and a sample contract.

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **blueprint** | the third-party design artifact a mold is morphed from | *design source* | upstream names survive in paths and records |
| **mold** | the design-authoring unit: molds/<name>/ | *theme*, *design package*, *template* | records keep their words |
| **specimen** | a mold's synthetic content | *demo content*, *sample content* |  |
| **view** | a mapping's renderer for one realm page | — |  |

The method has also been run end to end on nine public repositories — six popular open-source
projects and three of Leo's own public repos, each on a pushed `vocab-demo` branch with
before/after spread and a compare link. The short write-up is [`docs/demo.md`](docs/demo.md); the complete
record is [`docs/research/2026-12-17-public-repo-demo.md`](docs/research/2026-12-17-public-repo-demo.md).

## Requirements

- [Node](https://nodejs.org) ≥ 20.18 for the published CLI. Bun is only a development tool
  (`bun:test`, `bun run`), not a requirement for users.
- One runtime dependency, `d3-hierarchy` (exact-pinned, zero transitive dependencies), used by
  `vocab view`; `typescript`, `@types/bun` and `@types/d3-hierarchy` are dev dependencies. The
  published JS is built from `src/` with `bun run build`.

## Install

From npm (the CLI command stays `vocab`):

```sh
npm install -g agents-vocabulary
vocab check
```

From this repository:

```sh
bun install
bun run build     # regenerate dist/ from src/
bun run vocab <command>
```

The package is published as `agents-vocabulary` with a `node` shebang and compiled JS in `dist/`.
Versions up to 0.1.1 were Bun-only and are immutable; see [`docs/release.md`](docs/release.md).
The hand-written guards in the two source projects (`servers`, `siterr`) were migrated to it on
2026-12-18.

## Config: `vocabulary.json`

One file at the project root (or pass `--config <file>`; its directory is the project root unless
`root` says otherwise):

```json
{
  "corpus": ["openspec/**/*.md"],
  "exclude": ["openspec/changes/archive/**"],
  "terms": [
    {
      "canonical": "mold",
      "means": "the design-authoring unit: molds/<name>/",
      "retires": ["theme", "design package", "template"],
      "notes": "records keep their words"
    },
    {
      "canonical": "view",
      "means": "a mapping's renderer for one realm page"
    }
  ],
  "allow": [
    {
      "phrase": "not from a template literal",
      "reason": "JavaScript term, not the retired design concept"
    }
  ]
}
```

- `corpus` — globs read by `vocab check`; a run that matches no files is an error, not a pass.
- `exclude` — globs removed from the corpus and from `vocab spread`. Keep the contract file that
  carries the generated table out of `corpus` — the table names the retired words — and let
  `vocab table --check` guard it. `vocab spread` has no `corpus` filter and does not subtract
  allow entries, so repeat the corpus exclusions in `exclude` when comparing before and after.
- `root` — optional; relative to the config file (default: the config's directory).
- `terms[]` — `canonical` (required), `means`, `retires`, `notes` (optional). A `retires` entry is
  a singular word or a short phrase; the check also matches the plural of its last word by suffix
  rule (`box` → `boxes`, `story` → `stories`, `template` → `templates`). List irregular plurals
  (`analysis`, `analyses`) explicitly.
- `allow[]` — `phrase` and a required `reason`. An entry permits only that boundary-delimited
  phrase (case-insensitive, whitespace runs loosened) and **must match at least once**; a stale
  entry fails the check.

Matching is case-insensitive and Unicode-aware on whole terms (so `café`, `C++` and accented
suffixes work; `cat` does not match inside `caté`). Overlapping retired phrases report the longest
match. Validation is closed-world: unknown keys, duplicate canonical terms, duplicate retired
phrases, a retired phrase equal to a canonical term, a blank allow reason and CR/LF inside table
cells all fail. `means`, `notes` and `retires` are trimmed.

## Commands

| Command | What it does |
| --- | --- |
| `vocab check [--config file] [--json]` | Fails (exit 1) on a retired word in the corpus or a stale allow entry; prints `path:line: word` per hit. `--json` prints `{ ok, files, hits, stale }`. Offline. |
| `vocab table [--config file]` | Prints the markdown table (`canonical \| means \| retires \| notes`) from `terms`. |
| `vocab table --check file` | Exits 0 when the vocabulary table in `file` matches the config; exits 1 naming the first differing row, a missing table included. Ignores vocabulary-shaped tables in fenced or indented code. |
| `vocab table --write file` | Replaces the vocabulary table block in `file` from config; other prose, tables and code examples are untouched, line endings are preserved, and the write is atomic. Errors if no vocabulary table exists. |
| `vocab spread <word\|phrase>... [--config file] [--json]` | Counts each query across the tree, case-insensitive, whole-term, with its derived plural, grouped by top-level directory (`(root)` for root files). Skips `.git`, `node_modules`, `dist`, `build`, `.cache`, `.next`, `.astro`, `coverage`, binary files (NUL byte or invalid UTF-8), and config `exclude`. Works without a config. |
| `vocab view [--config file] [--layout treemap\|pack\|bars\|heatmap] [--by term\|group\|retired] [--out file] [--json]` | Prints a self-contained, offline HTML page of the vocabulary (inline CSS/SVG, no scripts); `--out` writes it atomically and `--json` prints the derived model. Corpus-scoped like `check`. Offline. |
| `vocab synonyms <word> [--limit 1-100] [--json]` | Datamuse synonyms (`rel_syn`), one word per line. Network. |
| `vocab neighbours "<phrase>" [--limit 1-100] [--json]` | Datamuse words with similar meaning (`ml`), one word per line. Network. |
| `vocab help` | Usage. |

Flags accept `--flag value` or `--flag=value`; flags not valid for the chosen command and extra
positionals are rejected. Exit codes: `0` success, `1` findings, validation errors, lookup
failures or usage errors.

### Viewing the vocabulary

`vocab view` derives a read-only model from the same corpus and matching rules as `vocab check`
and prints one self-contained HTML page to stdout, or writes it atomically with `--out`:

```sh
vocab view --out vocab-view.html
vocab view --layout pack --out pack.html
vocab view --layout heatmap --out map.html
vocab view --layout bars
```

- **Layouts:** `treemap` (default) splits term blocks into directory groups; `pack` is nested
  circle packing; `bars` ranks terms with canonical, kept-by-allow and drift segments; `heatmap`
  shows terms × directory groups. `--by term|group|retired` applies to `treemap` and `pack` only.
- **Counts:** corpus-scoped like `check` (not whole-tree like `spread`); a retired occurrence
  inside an allow match is **kept**, anything uncovered is **drift**. Zero-mention terms and
  unlinked allow entries are listed in notes, and a visible data table carries the numbers.
- **`--json`** prints the derived model (`scope`, `grouping`, `terms`, `allow`) instead of HTML.
- Directory groups strip the prefix shared by the corpus files and use the next segment (`(root)`
  for files without one), keeping the 16 largest groups per term and folding the rest into `other`.
- `view` adds `d3-hierarchy@3.1.3` (exact pin, zero transitive dependencies) as the package's one
  runtime dependency; the command is offline and deterministic. An optional
  [`vocab-view` skill](skills/vocab-view/SKILL.md), shipped in the package under `skills/`,
  explains how to run and read it.

**Example — `examples/servers` with the bars layout.** From a checkout of this repository:

```sh
bun run src/cli.ts view --layout bars --config examples/servers/vocabulary.json --out servers-view.html
```

![Vocabulary view page for examples/servers in the bars layout](docs/images/vocab-view-servers-bars.png)

The page has 5 terms and 24 mentions (9 canonical, 15 kept retired, 0 drift). Look at `target`:
13 of its 17 mentions are retired senses kept by reasoned allow entries, not drift; `app`,
`instrument` and `subject` carry canonical mentions only. The legend and data table under the
chart repeat the counts, and the footer notes the page is read-only.

`synonyms` and `neighbours` are naming aids, never gate inputs: Datamuse knows general English and
none of your project's senses. Use them when choosing a canonical word to spot collisions — looking
up `template design artifact` returns `model`, `mold`, `specimen`, which may be words your project
already uses for something else. Network failures (including malformed responses) exit 1 with an
error naming the query.

### Keeping the table honest

Put the generated table in the file every agent loads (`AGENTS.md` § Vocabulary) and fail the test
suite or CI when it drifts:

```sh
vocab check
vocab table --check AGENTS.md
```

`vocab table --write AGENTS.md` updates the table after a config change; it errors when no table
exists, so on the first run paste the output of `vocab table` under `## Vocabulary` and then let
`--write` maintain it. Both commands are offline and deterministic — put them in CI on every change.
For agent-specific setup (Claude Code, Codex, OpenCode) see [`docs/agents.md`](docs/agents.md).

## Changelog

User-facing changes are recorded in [`CHANGELOG.md`](CHANGELOG.md) under `[Unreleased]`, following
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and Semantic Versioning. A change with a
user-facing effect updates `[Unreleased]` in the same commit; refactors, tests, chores and docs-only
edits stay out. `bun run changelog --check` validates the file's shape and runs in the pre-commit
hook and CI. To cut a release, retitle `[Unreleased]` as `## [x.y.z] - YYYY-MM-DD`, add a fresh
`[Unreleased]` section, and set `package.json`'s version to match; drafting release notes from
commit history uses the project `changelog-generator` skill. Publishing is irreversible — read
[`docs/release.md`](docs/release.md) and run `bun run release:check` first.

## Development

```sh
bun install
bun test
bun run typecheck
openspec validate --all --strict
bun run status --check
bun run changelog --check
```

Layout: `src/config.ts` (load and validate config), `src/patterns.ts` (boundaries, retired
patterns, shared match scan and check engine), `src/corpus.ts` (corpus globs), `src/table.ts`
(render/check/write), `src/spread.ts` (per-tree count), `src/datamuse.ts` (network lookup),
`src/view/` (model, layouts and HTML rendering for `vocab view`), `src/cli.ts` (commands),
`scripts/status.ts` (generated `STATUS.md` and roadmap seal). [`openspec/`](openspec/) holds the specs
and archived change records; `ROADMAP.md` is hand-written intent and `STATUS.md` is generated — see
[`AGENTS.md`](AGENTS.md).

## License

MIT
