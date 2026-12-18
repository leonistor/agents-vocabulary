# Tasks

- [x] 1.1 Source map — layer: research. Locate every Bun API and dev-only Bun usage with paths and lines, and run each command under Node and Deno; verify: findings note lists observed results.
- [x] 1.2 Official docs — layer: research. Read Node TS docs, npm bin/engines, Bun bundler and Deno docs; verify: every documented claim has a source URL.
- [x] 1.3 Conflict probe — layer: research. Patch an installed bin to a node shebang and run it; verify: `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` observed, settling the native-TS option.
- [x] 1.4 Findings note — layer: docs. Write `docs/research/2026-12-18-runtime-portability.md` with options, trade-offs and a recommendation; verify: note distinguishes observed facts from documented facts.
- [x] 1.5 Roadmap and release guide — layer: docs. Put portability first in `ROADMAP.md` and record the reversed Bun decision in `docs/release.md`; verify: both read coherently.
- [x] 2.1 Verification — layer: repo. Run `bun run status --check`, `openspec validate --all --strict` and `bun run changelog --check`; verify: all exit 0.
- [x] 2.2 Archive — layer: openspec. Archive this same-day research change and regenerate `STATUS.md`; verify: status is ready-to-open.
