# Releasing to npm

Publishing is a one-way door. This page records what cannot be corrected, what can, and the check
that must pass before `npm publish`.

## What becomes permanent

- `name@version` is burned. Registry data is immutable: once `agents-vocabulary@0.1.0` exists, that
  exact name and version combination can never be used again, even if it is unpublished. Publishing
  an existing pair fails. — <https://docs.npmjs.com/policies/unpublish>,
  <https://docs.npmjs.com/cli/v11/commands/npm-publish>
- The tarball bytes are pinned by the sha1sum and sha512 integrity submitted at publish. A bad
  tarball cannot be replaced at the same version. — <https://docs.npmjs.com/cli/v11/commands/npm-publish>
- Unpublish is not a reset. It cannot be undone, the version stays burned, and removing every version
  bars new publishes for 24 hours. — <https://docs.npmjs.com/policies/unpublish>

## Recovery ladder, safest first

1. **Publish a patch.** `npm version patch` updates the manifest, commit and tag in a clean tree;
   publish the new version. This is the normal fix. — <https://docs.npmjs.com/cli/v11/commands/npm-version>
2. **Deprecate.** `npm deprecate agents-vocabulary@0.1.0 "reason"` warns installers without breaking
   builds; an empty message (`""`) un-deprecates. npm recommends this over unpublishing. —
   <https://docs.npmjs.com/cli/v11/commands/npm-deprecate>, <https://docs.npmjs.com/policies/unpublish>
3. **Move a tag.** `npm dist-tag add agents-vocabulary@0.1.0 <tag>` or `npm dist-tag rm`. `latest`
   is set automatically by `npm publish` unless `--tag` is used; tags that parse as semver ranges
   are rejected. — <https://docs.npmjs.com/cli/v11/commands/npm-dist-tag>
4. **Unpublish, last resort.** Within 72 hours it is allowed while nothing depends on the package;
   afterwards it needs no dependents, fewer than 300 downloads in the last week and a single owner.
   — <https://docs.npmjs.com/policies/unpublish>, <https://docs.npmjs.com/cli/v11/commands/npm-unpublish>

## This package is Bun-only

- npm's `engines` documentation covers `node` and `npm`; `engines.bun` is advisory only and gives an
  npm user no install-time warning. Bun does not check `engines` on install either. —
  <https://docs.npmjs.com/cli/v11/configuring-npm/package-json#engines>, <https://bun.sh/docs/pm/cli/install>
- npm's `bin` documentation expects `#!/usr/bin/env node`. `bin/vocab.js` uses `#!/usr/bin/env bun`
  because it imports TypeScript that Node cannot run. `npm install -g agents-vocabulary` succeeds,
  but `vocab` fails when Bun is not on PATH; npm shims and Windows with a non-node shebang are an
  additional unverified risk. — <https://docs.npmjs.com/cli/v11/configuring-npm/package-json#bin>,
  <https://bun.sh/docs/pm/bunx#shebangs>
- **Decision (2026-12-18): 0.1.0/0.1.1 ship Bun-only.** Leo chose to keep the Bun launcher as-is for
  those published versions. That stance is now reversed for future releases: forcing Bun on users
  would be a mistake, and runtime portability is the first roadmap item. 0.1.1 is immutable.

## Before you publish

`bun run release:check` is the fail-closed local gate. It checks a clean tree, a matching version tag
and changelog entry, the exact tarball file list, and that a packed tarball installs into a clean
prefix and runs `vocab help`. It never publishes and never edits `package.json`.

These steps need a person and are printed by the gate rather than run by it:

```sh
npm login                                  # or: bunx npm login
npm whoami
npm view agents-vocabulary versions --json # list published versions
npm publish                                # sets `latest`; unscoped packages are public
git push origin main --follow-tags
```

- Decide the version and tag before publishing: `npm publish --tag <name>` for a prerelease instead
  of `latest`. 2FA/OTP is prompted at publish time when enabled.
- Verify afterwards with `npm view agents-vocabulary@<version> bin` and a scratch install.
- `--dry-run` protects `pack` and `publish` only; it is not honored by `dist-tag`, `owner` or other
  network commands. Never rehearse a recovery command with `--dry-run`. —
  <https://docs.npmjs.com/cli/v11/using-npm/config#dry-run>
- `npm publish --provenance` needs npm ≥ 9.5 and a supported CI runner; `bun publish` cannot emit
  provenance at all. — <https://docs.npmjs.com/generating-provenance-statements>,
  <https://bun.sh/docs/pm/cli/publish>

## Release log

- **0.1.1 — 2026-12-18**: published to npm as `agents-vocabulary@0.1.1`; git tag `v0.1.1` at
  `84d8a9d`; integrity
  `sha512-pHEXV/NvxhG3S07/IhU67OLo5ya09nbuJaEfEYj9kssckz7G06i7LezHXyu81qyT3pgs0uNxpMdHIkdEpvIrkg==`.
  Verified by installing the published tarball and running `vocab help`.
- **0.1.0 — 2026-12-18**: first publish to npm as `agents-vocabulary@0.1.0` with the `latest` tag; git
  tag `v0.1.0` at `2a9f184`; integrity
  `sha512-naLpLx4FZ7848mv0BaplsDDKHoHvlwEOeODaawxMXcj2RtIJNqSUHninXRBnsocG14UiTiJyrF0aPppbOuAZjg==`.
  Verified by installing from the registry and running `vocab help`.
