# Design

- The guide's unique content is how each agent discovers the contract and where the check runs; it
  links to README and `docs/method.md` instead of restating the config schema or word-choice method.
- `docs/agents.md` ships automatically because `package.json` already includes `docs` in `files`.
  The exact tarball allowlist in `scripts/release.ts` must list the new doc, or the release gate
  would treat it as an unexpected file.
- The CI snippet installs Bun and pins `agents-vocabulary`, because `npm install -g` can succeed
  without Bun and leave `vocab` unusable. A skill is described as judgement support only; MCP is
  explicitly refused by `openspec/config.yaml` and would add a runtime dependency.
- No spec delta: documentation only, no new behaviour for the CLI to satisfy.
