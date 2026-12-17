# Public-repo demo — the method on nine repositories

Date: 2026-12-17. Change: `public-repo-demo`. Workspace: `/Users/leo/work/vocab-demo/<repo>/`.
Each repo is cloned on a `vocab-demo` branch, swept, and pushed to `leonistor/<repo>` (personal
forks for the six external repos) for a compare link.

**Status:** complete — all nine repos swept, pushed and recorded; examples and docs fixes landed.

## Method used on every repo

1. Pick one concept cluster the repo genuinely has to agree on and write `vocabulary.json`: corpus
   prose globs, excludes, terms (`canonical`, `means`, `retires`, `notes`) and reasoned `allow`
   entries for kept senses and code identifiers.
2. Add the generated vocabulary table to the repo's contract file (`AGENTS.md` / `CONTRIBUTING.md`)
   with `vocab table --write`; check it with `vocab table --check`.
3. Add a guard script (`vocab-guard.sh`) running `vocab check` and `vocab table --check`. The CLI is
   pre-release, so the script calls the local CLI (`bun ~/work/vocab/src/cli.ts`); no CI workflow is
   changed, so the fork's own CI is not reddened.
4. Measure `vocab spread` before the sweep, sweep deepest-first, re-measure after, review the diff.
5. Push `vocab-demo` to the fork and record the compare URL and base/head SHAs.

## Wave 1

| Repo | Slot | Cluster | Before → after (spread) | Base → head | Compare |
| --- | --- | --- | --- | --- | --- |
| Twenty CRM (`twentyhq/twenty`) | TS, required | company (retires account); opportunity (retires deal) | deal 11 → 0; account 10 → 2 (allow-listed `connected account(s)`) | `d602f55` → `528e49a` | https://github.com/leonistor/twenty/compare/main...vocab-demo |
| Yazi (`sxyazi/yazi`) | Rust, required | folder (retires directory) | directory 133 → 55 (allow-listed OS terms and Rust identifiers) | `2e93ed7` → `c4ee8b7` | https://github.com/leonistor/yazi/compare/main...vocab-demo |
| ripgrep (`BurntSushi/ripgrep`) | Rust, small loop-proof | include glob (retires whitelist); exclude glob (retires blacklist) | whitelist 4 → 0; blacklist 4 → 0 | `3e85c6c` → `5df1940` | https://github.com/leonistor/ripgrep/compare/master...vocab-demo |

### Twenty CRM

- **Workspace:** blobless/sparse clone of `twentyhq/twenty`, scoped to
  `packages/twenty-docs/getting-started/core-concepts` and `.../user-guide/data-model` (19 corpus
  files). The initial docs checkout was 213 MB; after narrowing the sparse paths the tree is 95 MB
  including `.git`.
- **Cluster:** from `packages/twenty-ui/src/icon/icon-dictionary.md` and the docs glossary — the
  canonical product concepts are **Company** and **Opportunity**, while the docs still said
  *account* and *deal*. Corpus = the two `.mdx` directories.
- **Before:** `vocab check` found 20 hits on 13 lines across 9 files (`deal` ×11, `account` ×10 on
  spread; `allow` hid the two kept "connected account(s)" occurrences from `check`).
  `vocab spread deal account` = deal 11, account 10 (packages tree).
- **Sweep:** 9 `.mdx` files; examples: "Deal Amount (USD)" → "Opportunity Amount (USD)", "Average
  deal size" → "Average opportunity size", the glossary's "potential deals or sales with accounts
  or contacts" → "potential sales involving companies or people", account hierarchies → company
  hierarchies. Table appended to `AGENTS.md` (a symlink to `CLAUDE.md`, so that file carries the
  diff) and `vocab-guard.sh` added at the repo root.
- **After:** `vocab check` 0 hits, 0 stale, 19 files; `vocab spread` deal 0, account 2 (both
  allow-listed `connected account` / `connected accounts` with the reason "a linked mailbox or
  service account, not a CRM company").
- **Surprises / findings:** the glossary itself defined Opportunity using *deals* and Record using
  *account or contact*, while the icon dictionary names those concepts Opportunity/Company; the
  kept connected-account sense is a clean allow-list example; `vocab spread` counted the config file
  and out-of-corpus docs until they were added to `exclude` (spread has no corpus filter).
- **Commit:** `528e49a docs: standardize CRM terms on company and opportunity` (1 commit, 12 files,
  +82/−15).

### Yazi

- **Cluster:** **folder** retires *directory*. Yazi's own type and Lua API use `Folder`, while its
  README, preset README and Rust comments/strings used *directory* for the same concept.
- **Corpus:** `**/*.md` + `**/*.rs`, excluding `CHANGELOG.md`, `.github/**`, `assets/**`, `snap/**`,
  `scripts/**`, `AGENTS.md` (holds the table) and `vocabulary.json` (spread only).
- **Before:** `vocab check` 110 hits across 1496 files (94 directory, 7 Directory, 5 DIRECTORY, 4
  directories); `vocab spread directory` = 133 (yazi-fs 48, yazi-config 25, yazi-scheduler 11,
  yazi-shim 9, yazi-vfs 8, yazi-plugin 7, yazi-cli 6, yazi-actor 5, yazi-core 3, yazi-tty 3,
  yazi-shared 2, yazi-widgets 2, root 2, yazi-build 1, yazi-fm 1).
- **Sweep:** 40 files, 74 lines — comments, doc comments and user-facing error strings changed to
  *folder* ("Cannot overwrite a folder", "No parent folder", "This folder contains…"). Twelve allow
  entries keep OS/std phrases and Rust identifiers: `current working directory`, `config directory`,
  `cache directory`, `state directory`, `home directory`, `trash directory`, `nonempty-directory`,
  `FileType::Directory`, `OFlags::DIRECTORY`, `CmpKey::Directory`, `Directory(UrlBuf)`,
  `Self::Directory`. Table appended to `AGENTS.md`; `scripts/vocab-guard.sh` added.
- **After:** `vocab check` 0 hits, 0 stale, 1495 files, 12 allow entries; `vocab spread directory`
  = 55 (the allowed OS terms and identifiers; no file edits for them).
- **Surprises / findings:** Yazi's docs site lives in another repo, so the real prose surface here
  is README/AGENTS + Rust comments and strings; *directory* is heavily overloaded by OS and Rust
  terminology, which makes the allow list the bulk of the standard; `AGENTS.md` cannot be in the
  corpus because the generated table names the retired word; Yazi's `AGENTS.md` forbids
  issues/PRs/comments — only the `vocab-demo` branch on the fork was pushed.
- **Commit:** `c4ee8b7 docs: standardize on folder for Yazi's folder concept` (1 commit, 43 files,
  +172/−74).

### ripgrep

- **Cluster:** **include glob** retires *whitelist*; **exclude glob** retires *blacklist*. ripgrep's
  docs described the same glob selection rules with the older pair.
- **Corpus:** `**/*.md`, excluding `CHANGELOG.md`, `.github/**`, `benchsuite/**`, `**/*.rs`,
  `vocabulary.json`, `CONTRIBUTING.md` (holds the table).
- **Before:** `vocab check` 8 hits across 19 files (GUIDE.md 5, README.md 1, crates/ignore/benches/
  README.md 2); `vocab spread whitelist blacklist` = 4 + 4 (root 2+4, crates 2).
- **Sweep:** GUIDE.md ("include rule", "include glob", "exclude glob", "exclude file types"),
  README.md benchmark sentence ("explicit include list") and benches README (include list). Table
  appended to `CONTRIBUTING.md`; `scripts/vocab-guard.sh` added.
- **After:** `vocab check` 0 hits, 0 stale, 18 files, 0 allow entries; `vocab spread` whitelist 0,
  blacklist 0.
- **Surprises / findings:** ripgrep's docs were already very consistent — *directory* 355 vs
  *folder* only in 2 test fixture strings, *color* 199 vs *colour* 1 — so the standard picked the
  one genuinely competing pair and needed no allow entries. Scoping to markdown kept the code's
  `Match::Whitelist` identifiers out of the gate. No `AGENTS.md` exists, so `CONTRIBUTING.md` is the
  contract file.
- **Commit:** `5df1940 docs: standardize on include/exclude glob wording` (1 commit, 6 files,
  +63/−7).

## Wave 2

| Repo | Slot | Cluster | Before → after (spread) | Base → head | Compare |
| --- | --- | --- | --- | --- | --- |
| FastAPI (`fastapi/fastapi`) | Python, required | path operation (retires endpoint) | endpoint 24 → 4 (kept synonym mentions + external URL) | `fa94265` → `b6cdef8` | https://github.com/leonistor/fastapi/compare/master...vocab-demo |
| Excalidraw (`excalidraw/excalidraw`) | TS, required | element (retires shape) | shape 11 → 3 (geometric senses) | `0d01218` → `5142f35` | https://github.com/leonistor/excalidraw/compare/master...vocab-demo |
| Traefik (`traefik/traefik`) | Go, required | install configuration (retires static configuration); routing configuration (retires dynamic configuration) | static configuration 63 → 1; dynamic configuration 114 → 1 (style-guide quote) | `65afa7e` → `7d99d8b` | https://github.com/leonistor/traefik/compare/master...vocab-demo |
| servers-fleet (`leonistor/servers-fleet`) | Python, own repo | target (retires server, machine, box); stack (retires tool) | server 52 → 52; machine 18 → 18; box 19 → 18; tool 13 → 13 | `8dc1063` → `d8b047c` (two commits) | https://github.com/leonistor/servers-fleet/compare/main...vocab-demo |
| grimoire (`leonistor/grimoire`) | TS, own repo | sheet (retires drawer) | drawer 4 → 1 (allowed negative sentence) | `dd0db16` → `6adfb1e` | https://github.com/leonistor/grimoire/compare/main...vocab-demo |
| remindit-app-pwa (`leonistor/remindit-app-pwa`) | TS, own repo | sign in (retires login); sign out (retires logout) | login 19 → 15; logout 3 → 3 | `a97ecd4` → `34d2f97` | https://github.com/leonistor/remindit-app-pwa/compare/main...vocab-demo |

### FastAPI

- **Cluster:** **path operation** retires *endpoint*. FastAPI's tutorial and feature pages call a
  handler declared for a path plus an HTTP method a path operation, while release notes, OTLP
  telemetry docs and several tutorial lines still said endpoint.
- **Corpus:** `docs/en/docs/**/*.md` (157 files), excluding `release-notes.md`,
  `advanced/opentelemetry.md`, the other language trees, `.github/**`, `README.md` and the code
  tree. English docs only; release notes and telemetry docs describe external OTLP endpoints.
- **Before:** `vocab check` found 20 hits on 11 files; with the corpus mirrored into `exclude`,
  `vocab spread endpoint` was 24 (docs only). Without mirroring, spread counted 193 across
  `.github` and `docs` (all language trees).
- **Sweep:** 11 docs files edited — `endpoint` → `path operation`, and redundant
  "(*path operations*)" parentheticals removed where the sentence already used the canonical term;
  new `AGENTS.md` with the generated table, `scripts/vocab-guard.sh`. Four allow entries keep
  the deliberate synonym mentions (`also known as: endpoints, routes`, `routes, endpoints`,
  `commonly called an "endpoint" or a "route"`) and the external Starlette URL.
- **After:** `vocab check` 0 hits, 0 stale, 157 files, 4 allow entries; spread endpoint 4 (the
  allowed mentions). Commit `b6cdef8` (14 files, +104/−20).
- **Surprises / findings:** the docs are translated into 14 locales; gating `**/*.md` would have
  caught every translation and tripled the spread — scoping to `docs/en/docs` was the real
  corpus decision. FastAPI had no `AGENTS.md`, so the contract file was created. The tutorial's
  own parenthetical synonyms ("also known as: endpoints, routes") are good examples of allow
  entries that document a deliberate translation for readers.

### Excalidraw

- **Cluster:** **element** retires *shape* — a drawn object in an Excalidraw scene is an
  `ExcalidrawElement`; *shape* in the docs meant either an element or a geometric outline.
- **Corpus:** `**/*.md` + `dev-docs/**/*.mdx` (41 files), excluding `**/CHANGELOG.md`,
  `dev-docs/docs/@excalidraw/mermaid-to-excalidraw/**` (its README describes Mermaid node shapes),
  `AGENTS.md`, `CLAUDE.md` and non-prose assets.
- **Before:** `vocab check` found 8 hits on 2 files; spread shape 11 (root 5, dev-docs 4,
  packages 2 — `packages/sloppy/README.md` "shape generation" is geometric).
- **Sweep:** `README.md` (4 lines: hand-drawn "elements", arrows that follow elements, "element
  libraries", Mermaid "elements") and `dev-docs/.../excalidraw-element-skeleton.mdx` (2 lines:
  "create these elements", "decorate the elements", bind an arrow to an element). Table appended to
  `AGENTS.md`; `scripts/vocab-guard.sh` added. Three allow entries keep the geometric senses
  ("shape generation", "sketchy shapes", "element's shape").
- **After:** `vocab check` 0 hits, 41 files, 3 allow entries; spread shape 3 (the allowed geometric
  uses, plus the out-of-corpus mermaid docs are not counted). Commit `5142f35` (5 files, +83/−7).
- **Surprises / findings:** the developer docs website was retired in favour of
  `plus.excalidraw.com/docs/sdk`; `dev-docs/README.md` says changes there are no longer published,
  yet the SDK skeleton page was still the only stale file in that tree. Excalidraw's code identifiers
  (`ExcalidrawElement`, `element`, `shape` in geometry helpers) are not matched by whole-term
  `vocab`; the corpus stayed prose-first for that reason.

### Traefik

- **Cluster:** **install configuration** retires *static configuration*; **routing configuration**
  retires *dynamic configuration*. Traefik's own `contributing/documentation-style-guide.md`
  already states the rule — "Write **install configuration** and **routing configuration**. Don't
  write 'static configuration' or 'dynamic configuration' in new text." — while 57 pages still
  used the older pair.
- **Corpus:** `docs/content/**/*.md` (175 files), excluding `AGENTS.md`, `CLAUDE.md`, the repo
  root docs, non-markdown assets and `Makefile` for spread.
- **Before:** `vocab check` found 177 hits across 57 files (`Dynamic configuration` 56,
  `dynamic configuration` 34, `static configuration` 33, `Static configuration` 27,
  `Dynamic Configuration` 23, `Static Configuration` 3, `dynamic configurations` 1); spread
  63 + 114.
- **Sweep:** replaced the pair across 57 docs files / 174 lines (headings, table cells and prose),
  including the page titled "Static Configuration" spelling → Install Configuration; added the
  generated table to `AGENTS.md` and `script/vocab-guard.sh`. The style guide's rule quoting both
  retired terms is the single allow entry.
- **After:** `vocab check` 0 hits, 0 stale, 175 files, 1 allow entry; spread 1 + 1 (the style
  guide rule). Commit `7d99d8b` (60 files, +256/−174).
- **Surprises / findings:** this was the cleanest cluster of the nine — the project had already
  decided the words and written the rule; only the sweep lagged. The blanket replacement also
  touched page titles and table cells, so the diff is larger than a line audit would suggest;
  review before pushing is essential. The obvious replacement also left a trailing space
  in one gateway-api line, fixed before commit.

### servers-fleet

- **Cluster:** the repo's existing standard — **target** retires *server, machine, box*; **stack**
  retires *tool*; *server, machine, box* and *tool* survive as English, software roles and
  `/srv/tools` paths. The existing `tests/test_vocabulary.py` hard-coded 36 allow phrases and
  scanned only `openspec/specs/**`.
- **Corpus:** `**/*.md` (36 files), excluding `docs/research/**` (external product memos),
  `openspec/changes/**`, `STATUS.md`, `AGENTS.md` (holds the table), `vocabulary.json`, and
  non-markdown files mirrored into `exclude` for spread.
- **Before:** the custom suite passed; with the config's corpus, `vocab check` found 2 hits —
  README's "What is in the box" heading and the skill's stale `cd /Users/operator/work/servers`
  path. Spread over the corpus: server 52, machine 18, box 19, tool 13.
- **Sweep:** two commits: `faeb6e1` added the config (36 existing allow entries carried over as
  reasoned entries + 10 new ones for docs, runbooks, skill and onboarding), appended the generated
  table to `AGENTS.md`, replaced the README heading ("What is in the repository") and the skill
  path (`~/work/servers-fleet`), and swept two AGENTS.md lines ("on the box" → "on the target",
  "staging box" → "staging target") outside the corpus; `d8b047c` rewrote `tests/test_vocabulary.py`
  to call `vocab check` and `vocab table --check` (skipping only when the pre-release CLI is
  absent) and added `scripts/vocab-guard.sh`, removing the hand-rolled regex/allow-list.
- **After:** `vocab check` 0 hits, 36 files, 46 allow entries; spread server 52, machine 18,
  box 18, tool 13 — the allowed senses dominate the counts, exactly as the existing rule intended.
  `python3 -m unittest tests.test_vocabulary` passes locally (2 tests).
- **Surprises / findings:** the repo's rule was already sound; the exercise was mostly import into
  `vocabulary.json` and widening the corpus beyond specs to docs, runbooks, skill and onboarding
  templates. The 10 new allow entries were all identifiers or names (`server-inventory`,
  `server.shell`, `server.reboot`, `~/work/servers`, `/srv/git/servers.git`,
  `servers-fleet`, `tool-stacks`, `name: servers`, `# servers`) or the DNS label `` `server` ``.
  The 46-entry allow list shows the config is the right single home for the existing list,
  but the pile also shows why generic retirements are expensive.

### grimoire

- **Cluster:** **sheet** retires *drawer*, following the repo's own
  `openspec/changes/replace-drawer-with-sheet` correction: bookmark detail and mobile navigation
  use the shadcn Sheet; the vaul Drawer primitive was removed. Three comments still called the
  sheet a drawer.
- **Corpus:** `**/*.md` + `**/*.ts` + `**/*.tsx` (456 files), excluding `CHANGELOG.md`,
  `docs/research/**` (historical review memos), `openspec/**` (the change records that
  legitimately describe removing Drawer), `AGENTS.md` (table), `vocabulary.json` and non-prose
  assets.
- **Before:** `vocab check` found 3 hits: `src/pages/Index.tsx:50` ("the drawer" in the lazy-load
  comment), `src/pages/Index.tsx:84` ("drawers, menus, selects, popovers") and
  `e2e/core-journey.spec.ts:189` ("Detail panel/drawer should open"). Spread drawer 4 (docs 1,
  e2e 1, src 2).
- **Sweep:** both comments in `src/pages/Index.tsx` and the e2e comment changed to "sheet"/"sheets";
  table appended to `AGENTS.md`; `scripts/vocab-guard.sh` added. One allow entry keeps the
  development guide's sentence "The vaul Drawer primitive is not part of the app".
- **After:** `vocab check` 0 hits, 456 files, 1 allow entry; spread drawer 1 (the allowed sentence).
  Commit `6adfb1e` (5 files, +70/−3).
- **Surprises / findings:** the naming decision was already recorded in the repo's change history
  but the mechanical cleanup missed comments and tests. The existing `src/components/ui` tree
  (`sheet.tsx`, no `drawer.tsx`) is the source of truth; the corpus could include TS/TSX comments
  without pulling in identifiers because no `drawer` identifiers remain.

### remindit-app-pwa

- **Cluster:** **sign in** retires *login*; **sign out** retires *logout* in docs prose. The app's
  i18n strings and buttons say "Sign in" / "Sign out" (`syncSignInButton`, `syncSignOutButton`)
  while the BFF docs and admin README still described the action as "login".
- **Corpus:** `**/*.md` (30 files), excluding `.opencode/skills/**` (vendored skill references),
  `**/node_modules/**`, `**/CHANGELOG.md`, `AGENTS.md`, hidden `.hive/**`/`.zed/**` for spread and
  non-markdown assets.
- **Before:** `vocab check` found 4 prose hits (after allow-listing the API/route paths and
  endpoint shorthand): `bff/README.md:107` "Login as any username", `admin/README.md:36` "after
  login is", `docs/ARCHITECTURE.md:277` "post-login navigation" and `pwa/docs/SYNC.md:103`
  "login identity". Spread login 19, logout 3.
- **Sweep:** the four lines rewritten to "Sign in as any username", "after sign-in is",
  "post-sign-in navigation" and "sign-in identity"; table appended to `AGENTS.md`;
  `scripts/vocab-guard.sh` added. Nine allow entries keep `/api/auth/login`, `/api/auth/logout`,
  `/login`, backticked endpoint names, `register/login` and `register/login/logout/me` shorthand,
  the OS "login session" and the historical "login-link" feature name.
- **After:** `vocab check` 0 hits, 30 files, 9 allow entries; spread login 15, logout 3 — all in
  API paths, the admin route or the OS/historical senses. Commit `34d2f97` (7 files, +122/−4).
- **Surprises / findings:** `.opencode/skills/**` alone contains 190 vendored markdown files of
  component references; an unscoped `**/*.md` corpus would have been dominated by Tailwind/Ark API
  docs, not this repository's prose. The docs already linked identity to the auth layer (the
  "login identity" line), so the sweep was small and the allow list does the real work.

## Candidates not run

These remain candidates only; none was cloned, edited or pushed for this demo:

| Candidate | Status |
| --- | --- |
| Click | Not run — candidate only |
| Payload | Not run — candidate only |
| Immich | Not run — candidate only |
| Zellij | Not run — candidate only |
| Syncthing | Not run — candidate only |
| Cobra | Not run — candidate only |
| al-yo-bo | Not run — candidate only |
| my-opencode-config | Not run — candidate only |

## Docs gaps found

The runs proved three documentation gaps in the method, now fixed in README.md and
docs/method.md, plus one tool limitation that stays on the roadmap:

1. **Seeding the first table.** Every repo needed a manual first table block because
   `vocab table --write` updates an existing table and errors when none exists; the docs described
   `--write` without saying how to seed one. Fixed: paste the output of `vocab table` under a
   `## Vocabulary` heading once, then let `--write` maintain it.
2. **Spread ignores `corpus` and `allow`.** All nine runs had to mirror the corpus exclusions
   into `exclude` (or accept counts from out-of-corpus dirs: FastAPI's 14 other locales,
   Excalidraw's `.scss`/`.snap`/lockfiles, Traefik's `Makefile`/root markdown, remindit's hidden
   `.hive`). After counts are the allow-listed kept senses, never zero (except ripgrep, which has
   no allow entries). Fixed: the config/command docs now say so.
3. **The contract file carrying the table cannot be in the corpus.** The generated table names
   every retired word, so all nine configs exclude `AGENTS.md` (or `CONTRIBUTING.md`) from
   `corpus`; `vocab table --check` guards that file. Fixed: documented in README and method §6.
4. **Tool limitation — whole-word matching does not see identifiers.** camelCase / snake_case
   names (`ExcalidrawElement`, `Match::Whitelist`, `ListEntry`, `Group`/`Team`,
   `group-actions.ts`, `Directory(UrlBuf)`) are invisible to `vocab check` unless listed
   explicitly in `allow` or swept by hand; the roadmap's identifier-aware scanning item remains
   open.

Two operational notes for future demo runs: scope `**/*.md` away from vendored skill directories
(remindit) and translated docs (FastAPI), and remember the pre-release CLI guard only runs
locally — no repo's CI was wired to it, and servers-fleet's suite test skips when the local CLI is
absent.
