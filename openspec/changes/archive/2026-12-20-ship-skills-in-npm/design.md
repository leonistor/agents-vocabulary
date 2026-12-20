# Design

- **Both skill folders.** `package.json` `files` adds `"skills"` as a directory entry, matching
  how `docs` and `dist` are listed. `scripts/release.ts` `EXPECTED_FILES` adds the three concrete
  paths in sorted order: `skills/vocab-maintenance/SKILL.md`,
  `skills/vocab-maintenance/references/gate-rules.md`, `skills/vocab-view/SKILL.md`.
- **Installed copy path.** `docs/agents.md` documents a local dependency
  (`node_modules/agents-vocabulary/skills/`) and a global install
  (`$(npm root -g)/agents-vocabulary/skills/`). npm installs package files but never copies skills
  into an agent's skill root, so the copy step and the "keep one copy across roots" rule stay.
- **No new install mechanism.** No postinstall script, symlink or registry submission in this
  change; shipping only makes the files available inside the installed package.
- **Tests.** `test/release.test.ts` asserts the three skill paths are in `EXPECTED_FILES`;
  `fileFindings` already rejects unexpected files, and `release:check` reads the real
  `npm pack --dry-run --json` list. A real `npm pack --dry-run --json` check during this change
  confirms the files are packed.
- **Changelog.** Add a `### Changed` bullet under `[Unreleased]`: both skills now ship in the npm
  package and are copied from the installed package. `bun run changelog --check` validates it.
- **Release order.** Version bump to `0.3.1`, the CI pin and the tag stay in the release change;
  this change leaves `version` at `0.3.0`.
