# vocab

**One word per concept, kept true.**

`vocab` is a small, deterministic CLI and a method for **vocabulary standardisation**. A project
declares its canonical terms and the words they retire in one config file; `vocab check` keeps
retired words out of the contract corpus, `vocab table` keeps the vocabulary table in `AGENTS.md`
generated from that same config, and `vocab spread` measures a term across the tree before and
after a sweep. Synonyms and semantic neighbours from Datamuse are an optional naming aid.

It exists because naming drift is load-bearing once a concept crosses surfaces: a spec, a payload
key, a UI label, an agent instruction. One canonical word makes code, docs and human talk agree.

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
- **Small and quiet.** Zero runtime dependencies, no network for `check`/`table`/`spread`, and the
  same input always gives the same output.
- **Built for agent contracts.** Put the generated table in `AGENTS.md` and run
  `vocab check` + `vocab table --check AGENTS.md` in the test suite or CI.

## How the method works

The standard flows from one config to the table agents load, the gate that enforces it and the
measurement that sizes the sweep. The examples use [`examples/siterr/`](examples/siterr/), where
**mold** retires *template* and *theme*:

```mermaid
flowchart LR
  aid["<b>Naming aid</b><br/>synonyms / neighbours<br/>template design artifact → mold, specimen"]
  std["<b>Standard</b><br/>vocabulary.json<br/>mold retires template, theme<br/>allow template literal + reason"]
  corpus["<b>Corpus</b><br/>specs, src, docs<br/>minus excluded records"]
  table["<b>Table</b><br/>AGENTS.md<br/>mold retires template, theme"]
  gate["<b>Gate</b><br/>vocab check<br/>design.md:12: template<br/>a stale allow entry fails too"]
  spread["<b>Measure</b><br/>vocab spread template<br/>handoff 32/13 · real 44/15"]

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

The [`examples/`](examples/) folder carries the minimal fixture plus six vocabularies adapted from
real projects:

- [`examples/siterr/`](examples/siterr/) — a site generator that retired *template*, *theme*,
  *design package* and *meta-template* in favour of **blueprint**, **mold**, **morphing**,
  **specimen**, **catalogue**, **mapping** and friends, while keeping records and the JavaScript
  term "template literal" through allow entries.
- [`examples/servers/`](examples/servers/) — a self-hosted fleet control plane that fixed five
  terms (**target**, **stack**, **app**, **instrument**, **subject**) and retired *server*,
  *machine*, *box* and *tool* for the fleet senses while keeping English senses, software roles
  and hostnames allowed with reasons.
- [`examples/twenty/`](examples/twenty/) — Twenty CRM's docs standardised on **company** and
  **opportunity**, keeping the linked-mailbox sense of "connected account" through allow entries.
- [`examples/yazi/`](examples/yazi/) — Yazi's **folder** concept, with OS terms and Rust
  identifiers such as `FileType::Directory` kept through allow entries.
- [`examples/fastapi/`](examples/fastapi/) — FastAPI's **path operation** over *endpoint*, keeping
  deliberate synonym mentions and an external URL.
- [`examples/traefik/`](examples/traefik/) — Traefik's **install configuration** and **routing
  configuration** over *static configuration* and *dynamic configuration*, matching its style
  guide.
- [`examples/demo/`](examples/demo/) — a tiny runnable fixture for the CLI.

Each example directory has a project summary, `vocabulary.json`, a sample corpus under
`openspec/`, and the generated `AGENTS.md` table; each passes `vocab check` and `vocab table
--check` from the repository root.

The method has also been run end to end on nine public repositories — six popular open-source
projects plus three of Leo's public repos, each on a pushed `vocab-demo` branch with before/after
spread and a compare link. The short write-up is [`docs/demo.md`](docs/demo.md); the complete
record is [`docs/research/2026-12-17-public-repo-demo.md`](docs/research/2026-12-17-public-repo-demo.md).

## Requirements

- [Bun](https://bun.sh) ≥ 1.2 (`Bun.Glob`, built-in `fetch`, `bun:test`).
- No runtime dependencies. `typescript` and `@types/bun` are dev dependencies for typechecking.

## Install

From this repository while pre-release (`0.1.0`):

```sh
bun install
bun link          # optional: puts `vocab` on PATH
vocab check       # or: bun run src/cli.ts check
bun run src/cli.ts <command>
```

The package shape is a Bun package (`bun pm pack`); "released" means the first tagged version
published to the registry. The `siterr` and `servers` hand-written guards stay in place until then,
and each carries a migration note.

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
| `vocab synonyms <word> [--limit 1-100] [--json]` | Datamuse synonyms (`rel_syn`), one word per line. Network. |
| `vocab neighbours "<phrase>" [--limit 1-100] [--json]` | Datamuse words with similar meaning (`ml`), one word per line. Network. |
| `vocab help` | Usage. |

Flags accept `--flag value` or `--flag=value`; flags not valid for the chosen command and extra
positionals are rejected. Exit codes: `0` success, `1` findings, validation errors, lookup
failures or usage errors.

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

## Development

```sh
bun install
bun test
bun run typecheck
openspec validate --all --strict
bun run status --check
```

Layout: `src/config.ts` (load and validate config), `src/patterns.ts` (boundaries, retired
patterns and check engine), `src/corpus.ts` (corpus globs), `src/table.ts` (render/check/write),
`src/spread.ts` (per-tree count), `src/datamuse.ts` (network lookup), `src/cli.ts` (commands),
`scripts/status.ts` (generated `STATUS.md` and roadmap seal). [`openspec/`](openspec/) holds the specs
and archived change records; `ROADMAP.md` is hand-written intent and `STATUS.md` is generated — see
[`AGENTS.md`](AGENTS.md).

## License

MIT
