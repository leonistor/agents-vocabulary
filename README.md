# vocab

One word per concept, kept true.

`vocab` is a small CLI and a method for **vocabulary standardisation**: a project declares its
canonical terms and the words they retire in one config, a deterministic check keeps the retired
words out of the contract corpus, the markdown table in the agent contract is generated from that
same config, and a spread counter measures a term before and after a sweep. Synonyms and semantic
neighbours from Datamuse are an optional naming aid.

The method — when to use it, the sweep order, packaging, traps — is in [docs/method.md](docs/method.md).
It moved here from the opencode cookbook so it reads outside opencode.

Status: pre-release (`0.1.0`), published as a Bun package. "Released" means the first tagged version
published to the registry; the `siterr` and `servers` guards stay in place until then, and each
carries a note asking to migrate afterwards.

## Requirements

- [Bun](https://bun.sh) ≥ 1.2 (`Bun.Glob`, built-in `fetch`, `bun:test`).
- No runtime dependencies. `typescript` and `@types/bun` are dev dependencies for `bun run typecheck`.

## Use

From this repository:

```sh
bun install
bun link          # optional: puts `vocab` on PATH
vocab check       # or: bun run src/cli.ts check
```

Otherwise run `bun /path/to/vocab/src/cli.ts <command>`.

### Config: `vocabulary.json`

One file at the project root (or pass `--config <file>`; its directory is the project root unless
`root` says otherwise):

```json
{
  "corpus": ["openspec/specs/**/*.md"],
  "exclude": ["openspec/changes/archive/**"],
  "terms": [
    {
      "canonical": "mold",
      "means": "the design-authoring unit: molds/<name>/",
      "retires": ["meta-template", "theme", "design package", "template"],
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
- `exclude` — globs removed from the corpus and from `vocab spread`.
- `root` — optional; relative to the config file (default: the config's directory).
- `terms[]` — `canonical` (required), `means`, `retires`, `notes` (optional). A `retires` entry is
  a singular word or a short phrase; the check also matches the plural of its last word by suffix
  rule (`box` → `boxes`, `story` → `stories`, `template` → `templates`). List irregular plurals
  (`analysis`, `analyses`) explicitly. Overlapping retired phrases report the longest match.
- `allow[]` — `phrase` and a required `reason`. An entry permits exactly that phrase
  (case-insensitive, whitespace runs loosened) and **must match at least once**; a stale entry fails
  the check. A blank reason, a duplicate phrase, a duplicate retired word or a duplicate canonical
  term fails validation.

A worked example lives in `examples/demo/`; run `bun run src/cli.ts check --config examples/demo/vocabulary.json`.

### Commands

| Command | What it does |
| --- | --- |
| `vocab check [--config file] [--json]` | Fails (exit 1) on a retired word in the corpus or a stale allow entry; prints `path:line: word` per hit. `--json` prints `{ ok, files, hits, stale }`. Offline. |
| `vocab table [--config file]` | Prints the markdown table (`canonical \| means \| retires \| notes`) from `terms`. |
| `vocab table --check file` | Exits 0 when the vocabulary table in `file` matches the config; exits 1 naming the first differing row, a missing table included. |
| `vocab table --write file` | Replaces the vocabulary table block in `file` from config; other prose and tables are untouched. Errors if no vocabulary table exists. |
| `vocab spread <word\|phrase>... [--config file] [--json]` | Counts each query across the tree, case-insensitive, word-boundary, with its derived plural, grouped by top-level directory (`(root)` for root files). Skips `.git`, `node_modules`, `dist`, `build`, `.cache`, `.next`, `.astro`, `coverage` and binary files; applies config `exclude`. Works without a config. |
| `vocab synonyms <word> [--limit 1-100] [--json]` | Datamuse synonyms (`rel_syn`), one word per line. Network. |
| `vocab neighbours "<phrase>" [--limit 1-100] [--json]` | Datamuse words with similar meaning (`ml`), one word per line. Network. |
| `vocab help` | Usage. |

Exit codes: `0` success, `1` findings, validation errors, lookup failures or usage errors.

`synonyms` and `neighbours` are naming aids, never gate inputs: Datamuse knows general English and
none of your project's senses. Use them when choosing a canonical word to spot collisions — looking
up `template design artifact` returns `model`, `mold`, `specimen`, which are words the project may
already use for something else.

### Keeping the table honest

Put the generated table in the file every agent loads (`AGENTS.md` § Vocabulary) and fail the test
suite or CI when it drifts:

```sh
vocab check
vocab table --check AGENTS.md
```

`vocab table --write AGENTS.md` updates the table after a config change.

## Development

```sh
bun install
bun test
bun run typecheck
openspec validate vocab-cli --strict
```

Layout: `src/config.ts` (load and validate the config), `src/patterns.ts` (retired patterns and
check engine), `src/corpus.ts` (corpus globs), `src/table.ts` (render/check/write),
`src/spread.ts` (per-tree count), `src/datamuse.ts` (network lookup), `src/cli.ts` (commands).
`openspec/` holds the change record and specs; see `AGENTS.md`.

## License

MIT
