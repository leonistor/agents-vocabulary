# Excerpt: Blood guide — Naming

Adapted from `docs/guide/naming.md` in [anomalyco/blood](https://github.com/anomalyco/blood) (MIT).

`Error` is a typed recoverable failure, `Options` holds defaulted per-call choices, `Config` holds
long-lived settings, and `Context` carries request-scoped information, not hidden services. Spell
out `Options`, `Config`, and `Context` in new names, not `Opts`, `Cfg`, or `Ctx`.
