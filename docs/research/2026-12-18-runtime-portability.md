# Runtime portability: stop forcing Bun on users

Leo's decision 2026-12-18: "forcing bun on users would be a mistake". Published `0.1.1` is Bun-only
and immutable; the next release must not require Bun. This note is the first roadmap task. It ends
with a recommendation, not an implementation — the build/Node-floor choice is Leo's.

## Observed today

- The npm-installed bin (`bin/vocab.js`) starts with `#!/usr/bin/env bun`. Without Bun on PATH the
  installed symlink exits **127** (`env: bun: No such file or directory`). `engines.bun` is advisory:
  npm does not install Bun and gives no install-time warning.
- `src/corpus.ts:8,12,14` and `src/spread.ts:13,24` use `Bun.Glob`; `src/cli.ts:227` uses
  `Bun.file(...).exists()`. With a real config, `check` and `spread` fail under Node and Deno with
  `ReferenceError: Bun is not defined`. `help`, `table`, `synonyms` and `neighbours` already run on
  Node 26 and Deno 2.9 from the source tree.
- Everything else in shipped `src/` uses `node:` builtins and Web APIs (`fetch`, `AbortSignal`,
  `TextDecoder`, Unicode regexes). No `bun:test`, `Bun.spawn*` or `Bun.Glob` lives in shipped `src/`
  outside the three call sites above; `bun:test` is dev-only.
- The tarball ships `src/*.ts` and no compiled JS. A `.js` bin with a `node` shebang is not enough:
  I patched the shebang in an installed copy and Node failed with
  `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` on `node_modules/agents-vocabulary/src/cli.ts`.
  The same source runs outside `node_modules` (`node src/cli.ts help` → 0). Deno fails identically
  on the installed package. This decisive experiment settles a disagreement between the two
  research lanes: **native TS on Node is not a viable distribution for an npm package**.
  Official confirmation: <https://nodejs.org/api/typescript.html> ("Node.js refuses to handle
  TypeScript files inside folders under a `node_modules` path").

## Options

| Option | User command | Zero runtime deps | Effort | Verdict |
| --- | --- | --- | --- | --- |
| Native TS on Node ≥22.18 | `vocab check …` | yes | low | **Rejected**: works in a checkout, fails once installed under `node_modules` (observed). |
| `tsc` emit to `.js`, `rewriteRelativeImportExtensions`, node shebang | `vocab check …` | yes | medium | **Recommended** below. |
| `Bun.build --target=node` single bundle | `vocab check …` | yes | medium | Viable but needs a separate wrapper entry: bundling `src/cli.ts` directly produced `__require is not defined` under Node. Opaque artifact, Bun required at build time. |
| Dual TS + JS entries | `vocab check …` | yes | high | Drift risk, little upside once a JS build exists. |
| Keep Bun-only | install Bun first | yes | none | Rejected by the 2026-12-18 decision. |

## Recommended direction (for Leo's pick)

1. Replace the three Bun call sites with a small shared stdlib helper: `node:fs/promises` glob/walk
   for the corpus and spread patterns (filter directories explicitly — Bun's `onlyFiles: true` is
   not the default there), and `stat`/`access` for the config check. Pin observed Bun semantics with
   scenario tests (dotfiles, `archive/**`, nested `**/*.md`).
2. Add a build config using TypeScript 7's `rewriteRelativeImportExtensions` — verified locally:
   `./config.ts` → `./config.js`, the JSON import attribute survives, and `node dist/src/cli.js help`
   works. Ship compiled `dist/**/*.js` plus `package.json`; point `bin.vocab` at a `node` shebang
   launcher importing the compiled entry. Keep Bun as the dev/test runner.
3. Set `engines.node` (Node 20+ is achievable with a JS build; Node 22.18 is only needed for native
   TS), drop `engines.bun`, and keep `check`/`table`/`spread` offline and deterministic.
4. Update `scripts/release.ts` and `test/package.test.ts`: assert the `node` shebang, allowlist the
   compiled files instead of `src/*.ts`, and add a smoke test that runs the installed bin with
   `node` explicitly so a Bun-only shebang cannot ship again.
5. Update `README.md`, `docs/release.md`, `docs/agents.md`, the CI example and the changelog.
   `@types/node` is currently present transitively; decide whether to declare it as an explicit dev
   dependency (runtime dependencies stay at zero).

Trade-off: a build step and a `dist/` that must never go stale, versus a CLI that works for users who
have Node but not Bun. The alternative Bun bundle removes `dist/` but adds a permanent wrapper-entry
convention and a less inspectable artifact.

## Sources

- Node TS support and the `node_modules` restriction: <https://nodejs.org/api/typescript.html>
- Node package entry points / exports: <https://nodejs.org/api/packages.html#package-entry-points>
- npm `bin` shebang and `engines`: <https://docs.npmjs.com/cli/v11/configuring-npm/package-json/>
- Bun bundler, `--target=node` and shebang default: <https://bun.sh/docs/bundler>,
  <https://bun.sh/docs/compiler/libraries>
- Deno TS and npm packages: <https://docs.deno.com/runtime/fundamentals/typescript/>,
  <https://docs.deno.com/runtime/fundamentals/node/>

Everything labelled "observed" above was reproduced on this machine with Node 26.15.1, Bun 1.4.5,
Deno 2.9.9 and TypeScript 7.0.2; exact commands are in the research transcript.
