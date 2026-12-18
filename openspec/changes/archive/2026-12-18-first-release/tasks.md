# Tasks

- [x] 1.1 Package identity — layer: repo. Set `name` in `package.json` to `agents-vocabulary`; verify: `bun pm pack --dry-run` shows the new name.
- [x] 1.2 Network identity — layer: src/test. Derive the Datamuse User-Agent prefix from the new package name and update its test; verify: `bun test test/datamuse.test.ts`.
- [x] 2.1 Human-facing headings — layer: docs. Rename the README title, intro and install section, the generated status title in `scripts/status.ts` and the eval report title in `eval/run.ts`; keep `vocab <command>` references; verify: `bun run status` and a grep for stale headings.
- [x] 2.2 Changelog — layer: docs. Record the rename under `[Unreleased]`, retitle it `[0.1.0] - 2026-12-18` and add a fresh `[Unreleased]`; verify: `bun run changelog --check`.
- [x] 3.1 Full verification — layer: repo. Run tests, typecheck, changelog, status, OpenSpec validation and a pack dry run; verify: all exit 0.
- [x] 3.2 Record and archive — layer: openspec. Archive this same-day change with `--skip-specs`; verify: `openspec validate --all --strict` and `bun run status --check`.
- [x] 3.3 Handover — layer: repo. Commit on `main` and create the local `v0.1.0` tag; document the exact `npm login`, `npm publish`, `git push --follow-tags` and optional repo-rename commands for Leo; verify: the summary lists them and nothing external was run.
