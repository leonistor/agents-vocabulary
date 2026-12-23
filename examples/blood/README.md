# Example: Blood

**Blood** is a self-hosting systems language with its own [Lexicon](https://github.com/anomalyco/blood/blob/dev/docs/lexicon.md): "one meaning, one word. One word, one promise." Its operation vocabulary is closed and enforced by 11 declaration-level `blood lint` rules, path gates, and shrink-only ratchets; its domain vocabulary is open.

This pilot asks where a `vocab` prose standard complements that machinery rather than duplicating it. Three abbreviation terms from lexicon §7 pass `vocab check` over 19 normative prose files in Blood's repository: **options** retires *opts*, **config** retires *cfg*, and **context** retires *ctx*. Six phrase-level `allow` entries with reasons keep the ordinary English verb ("opts in", "opts into") and sentences that quote the ban. `ctx`/`Ctx` is otherwise linted nowhere: `BannedKnobName` covers only `Opts`/`Cfg`, at advice tier, in `std/` and `pkg/`.

- This example: `vocabulary.json`, `corpus/` (five short MIT-licensed excerpts from Blood's docs, so the fixture is self-contained), and the generated table in `AGENTS.md`.
- The live pilot is on public fork [`leonistor/blood`](https://github.com/leonistor/blood) branch `vocab-pilot` at `01327ac`: [compare `dev...vocab-pilot`](https://github.com/anomalyco/blood/compare/dev...leonistor:vocab-pilot). Wiring `vocab check` into Blood's CI was declined as adding no value, so it remains a local prose contract.

## Verdict

`vocab` is useful on Blood as a **narrow prose-contract complement**, not as a replacement for Blood's Lexicon or lints. `vocab spread` measured the whole-tree debt behind those three terms at `opts` 10,647, `cfg` 30,201, `ctx` 18,093 — mostly `_`-compound identifiers (`ctx_ptr`, `opts_map`) that whole-term word boundaries do not match and that Blood's own lints and ratchets govern. Both gate-failure directions were probed: inserting a retired word in the corpus failed with `path:line: word`, and a non-matching allow entry failed as stale.

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **options** | defaulted, per-call choices; spelled out in public APIs | *opts* | lexicon §7: spell out Options, never Opts |
| **config** | long-lived operational settings; spelled out in public APIs | *cfg* | lexicon §7: spell out Config, never Cfg |
| **context** | explicit request-scoped information, never hidden services | *ctx* | lexicon §7: spell out Context, never Ctx; not covered by blood lint today |

## `vocabulary.json`

```json
{
  "corpus": ["corpus/*.md"],
  "exclude": ["AGENTS.md"],
  "terms": [
    {
      "canonical": "options",
      "means": "defaulted, per-call choices; spelled out in public APIs",
      "retires": ["opts"],
      "notes": "lexicon §7: spell out Options, never Opts"
    },
    {
      "canonical": "config",
      "means": "long-lived operational settings; spelled out in public APIs",
      "retires": ["cfg"],
      "notes": "lexicon §7: spell out Config, never Cfg"
    },
    {
      "canonical": "context",
      "means": "explicit request-scoped information, never hidden services",
      "retires": ["ctx"],
      "notes": "lexicon §7: spell out Context, never Ctx; not covered by blood lint today"
    }
  ],
  "allow": [
    { "phrase": "opts in", "reason": "ordinary English verb in prose, not the abbreviated Options type" },
    { "phrase": "opts into", "reason": "ordinary English verb in prose, not the abbreviated Options type" },
    { "phrase": "opts a repository into", "reason": "ordinary English verb in prose, not the abbreviated Options type" },
    { "phrase": "caps, cfg", "reason": "live tui.Runtime.new parameter name in the UI guide card; rename when the API lands" },
    { "phrase": "not `Opts`, `Cfg`, or `Ctx`", "reason": "guide card quoting the banned abbreviations as a warning, not using them as names" },
    { "phrase": "never `Opts`, `Cfg`, or `Ctx`", "reason": "lexicon stating the ban on the abbreviations, not using them as names" }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/blood/vocabulary.json
bun run src/cli.ts table      --config examples/blood/vocabulary.json
bun run src/cli.ts table --check examples/blood/AGENTS.md --config examples/blood/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/blood/vocabulary.json --out blood-view.html
```

`blood-view.html` is a self-contained page; open it in a browser.

## Records

- [Comparison: Blood Lexicon vs. `vocab`](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-lexicon-comparison.md)
- [Pilot, measurements and `oracle` review](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-vocab-pilot.md)
- [Example proposal and public-fork steps](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-example-proposal.md)
