# Design

- One research lane read the existing global skill, the Agent Skills spec and the per-agent docs, then
  mapped each of the four jobs to triggers, allowed edits, never-do rules and CLI commands.
- The skill-eval findings are used as evidence for wording, not as a target: the rubric still conflates
  kept senses with competing names, so a skill tuned to today's score would encode the bug.
- Distribution is deliberately deferred: npm has no install hook for three agent roots, releases are
  immutable, and the tarball has an exact allowlist. Keeping skills as repo source leaves the choice
  reversible until the skills-directory submissions work decides otherwise.
- Portability is cross-cutting: all skills invoke `vocab` on PATH rather than a hard-coded checkout,
  so they keep working after the runtime-portability change.
