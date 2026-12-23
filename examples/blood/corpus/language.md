# Excerpt: Blood guide — Language

Adapted from `docs/guide/language.md` in [anomalyco/blood](https://github.com/anomalyco/blood) (MIT).

Plain `<T>` on `fn`/`impl`/`trait` requires `Discard`; `?Discard` opts in. `.clone()` is built in:
never derive it, and never `impl` a structural trait (`std.Clone`, `std.Copy`, `Discard`).
