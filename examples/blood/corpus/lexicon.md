# Excerpt: Blood Lexicon §7 and §10

Adapted from `docs/lexicon.md` in [anomalyco/blood](https://github.com/anomalyco/blood) (MIT).

Ambient capabilities belong in `needs`, not `Context`. Prefer `service Fs` over `service FsService`.
Spell out `Options`, `Config`, and `Context` in new names; never `Opts`, `Cfg`, or `Ctx`.

Setting `{"lexicon": true}` in the manifest-root `blood-lint.json` opts a repository into ten of the
eleven rules across all paths, including tests.
