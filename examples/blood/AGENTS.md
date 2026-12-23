# Blood vocabulary pilot (excerpt)

Generated from `vocabulary.json` with `vocab table --write AGENTS.md`; `vocab check` and
`vocab table --check AGENTS.md` guard the corpus and this table. Keep exceptions as reasoned
`allow` entries in `vocabulary.json`, never as exemptions here. This file is excluded from
`corpus` because it names the retired words. Until a rename lands, call today's API name;
Blood's `docs/lexicon.md` pairs live APIs with planned ones.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **options** | defaulted, per-call choices; spelled out in public APIs | *opts* | lexicon §7: spell out Options, never Opts |
| **config** | long-lived operational settings; spelled out in public APIs | *cfg* | lexicon §7: spell out Config, never Cfg |
| **context** | explicit request-scoped information, never hidden services | *ctx* | lexicon §7: spell out Context, never Ctx; not covered by blood lint today |
