# Demo: the method on nine public repositories

On 2026-12-17 the method was run end to end on nine real repositories — six popular
open-source projects and three of Leo's public repositories — as the `public-repo-demo`
change. Each repo was cloned onto a `vocab-demo` branch under `/Users/leo/work/vocab-demo/`,
given a `vocabulary.json`, a generated table in its agent contract, a `vocab-guard.sh`, and a
before/after `vocab spread`; the swept branch was then pushed to a personal fork or personal
repository for a compare link. No upstream branches, issues, PRs or comments were touched.

The full record — base/head SHAs, commits, corpus decisions and per-repo surprises — is
[`docs/research/2026-12-17-public-repo-demo.md`](research/2026-12-17-public-repo-demo.md).

| Repo | Cluster | Spread before → after | Compare |
| --- | --- | --- | --- |
| Twenty CRM | **company** (retires *account*); **opportunity** (retires *deal*) | deal 11 → 0; account 10 → 2 | [compare](https://github.com/leonistor/twenty/compare/main...vocab-demo) |
| Yazi | **folder** (retires *directory*) | directory 133 → 55 | [compare](https://github.com/leonistor/yazi/compare/main...vocab-demo) |
| ripgrep | **include glob** (retires *whitelist*); **exclude glob** (retires *blacklist*) | whitelist 4 → 0; blacklist 4 → 0 | [compare](https://github.com/leonistor/ripgrep/compare/master...vocab-demo) |
| FastAPI | **path operation** (retires *endpoint*) | endpoint 24 → 4 | [compare](https://github.com/leonistor/fastapi/compare/master...vocab-demo) |
| Excalidraw | **element** (retires *shape*) | shape 11 → 3 | [compare](https://github.com/leonistor/excalidraw/compare/master...vocab-demo) |
| Traefik | **install configuration** (retires *static configuration*); **routing configuration** (retires *dynamic configuration*) | static configuration 63 → 1; dynamic configuration 114 → 1 | [compare](https://github.com/leonistor/traefik/compare/master...vocab-demo) |
| servers-fleet | **target** (retires *server*, *machine*, *box*); **stack** (retires *tool*) | server 52 → 52; machine 18 → 18; box 19 → 18; tool 13 → 13 | [compare](https://github.com/leonistor/servers-fleet/compare/main...vocab-demo) |
| grimoire | **sheet** (retires *drawer*) | drawer 4 → 1 | [compare](https://github.com/leonistor/grimoire/compare/main...vocab-demo) |
| remindit-app-pwa | **sign in** (retires *login*); **sign out** (retires *logout*) | login 19 → 15; logout 3 → 3 | [compare](https://github.com/leonistor/remindit-app-pwa/compare/main...vocab-demo) |

After counts are the allow-listed senses, not leftovers: for example Yazi keeps OS terms and
Rust identifiers such as `FileType::Directory`, servers-fleet keeps software roles, paths and
capability names, and Traefik keeps its style-guide rule that quotes the retired pair.

## What the runs showed

- **The repository's own docs are the best source of a cluster.** Traefik's style guide already
  told writers to use *install configuration* and *routing configuration*; FastAPI's tutorial
  defines *path operation*; Yazi's types use `Folder`; grimoire's change record had removed the
  vaul Drawer primitive. The cluster exists because the project already decided it once.
- **Scope the corpus before measuring.** `vocab spread` has no `corpus` filter and does not
  subtract allow entries, so each run mirrored its corpus exclusions into `exclude`. Scoping also
  mattered in its own right: FastAPI has 14 translated doc trees, Excalidraw's dev-docs site is
  retired, and remindit's `.opencode/skills/` vendors 190 component reference files.
- **Generic nouns make long allow lists.** Yazi keeps 55 of 133 *directory* occurrences and
  servers-fleet carries 46 reasoned allow entries; the allow list becomes the bulk of the
  standard. Narrow clusters (ripgrep retired two glob terms with no allow entries) sweep almost
  entirely.
- **Generated tables must stay out of the corpus.** The table names every retired word, so all
  nine configs exclude the contract file that holds it; `vocab table --check` guards it instead.
- **Whole-word matching does not see identifiers.** camelCase and snake_case names such as
  `ExcalidrawElement`, `Match::Whitelist` or `group-actions.ts` are outside `vocab check`; the
  corpus stayed prose-first and identifier-aware scanning remains a roadmap item.
- **Demo guards still use a local checkout.** Each repo's `vocab-guard.sh` calls `VOCAB_REPO`
  (default `~/work/vocab`); no repository CI was changed, and servers-fleet's suite test skips when
  the local CLI is absent. The two source projects (`servers`, `siterr`) moved to the published CLI
  on 2026-12-18.

## Examples and next steps

Four configs from the runs are committed as real-glossary examples:
[`examples/twenty/`](../examples/twenty/), [`examples/yazi/`](../examples/yazi/),
[`examples/fastapi/`](../examples/fastapi/) and [`examples/traefik/`](../examples/traefik/),
alongside the earlier [`examples/servers/`](../examples/servers/), the
[`examples/blood/`](../examples/blood/) pilot (a prose-contract complement to Blood's own Lexicon
and lints) and the runnable [`examples/demo/`](../examples/demo/) fixture. Each has a README,
`vocabulary.json`, a sample corpus and the generated `AGENTS.md` table; each README inlines the
table and config, and each passes `vocab check` and `vocab table --check`.

The demo also proved three documentation gaps that are now fixed in this repo: seeding the first
table block (there is no `vocab init` yet), `spread` ignoring `corpus` and `allow`, and keeping the
contract file out of `corpus`.
