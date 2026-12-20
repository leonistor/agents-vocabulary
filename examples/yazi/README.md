# Example: yazi

**Yazi** is a terminal file manager. Its Rust types and Lua API say `Folder`, while its README,
preset docs and parts of the Rust comments and strings still said *directory*.

The run gated `**/*.md` and `**/*.rs` (excluding `CHANGELOG.md`, assets, snapshots and the table
file). `vocab check` found 110 hits on 1495 files; `vocab spread` counted 133. The sweep edited 40
files and 74 lines — comments, doc comments and user-facing error strings ("Cannot overwrite a
folder", "No parent folder") — then appended the table to `AGENTS.md` and added the guard. After
the sweep `vocab check` was clean and spread was 55: the OS and Rust senses kept through the
twelve reasoned allow entries below.

- Full narrative and compare link: `docs/research/2026-12-17-public-repo-demo.md` in the main
  repository.
- This example: `vocabulary.json` (one term, twelve allow entries), a small sample contract under
  `openspec/`, and the generated table in `AGENTS.md`. The archive record keeps its retired word
  on purpose and is excluded by config.

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **folder** | a directory as Yazi presents and manipulates it: the entries of a path in the listing (Folder), the mgr, the tab and the Lua API | *directory* | standard OS phrases and Rust identifiers keep directory through allow entries; CHANGELOG is a record |

Kept on purpose: OS path terms (current working directory, config/cache/state/home/trash directory), the OS error `nonempty-directory`, and Rust identifiers (`FileType::Directory`, `OFlags::DIRECTORY`, `CmpKey::Directory`, `Directory(UrlBuf)`, `Self::Directory`). Each is an allow entry with a reason, not an exemption. `directory` stays in the archive record, which the config excludes.

## `vocabulary.json`

```json
{
  "corpus": [
    "openspec/**/*.md"
  ],
  "exclude": [
    "openspec/changes/archive/**"
  ],
  "terms": [
    {
      "canonical": "folder",
      "means": "a directory as Yazi presents and manipulates it: the entries of a path in the listing (Folder), the mgr, the tab and the Lua API",
      "retires": [
        "directory"
      ],
      "notes": "standard OS phrases and Rust identifiers keep directory through allow entries; CHANGELOG is a record"
    }
  ],
  "allow": [
    {
      "phrase": "current working directory",
      "reason": "POSIX process working-directory term, not Yazi's Folder concept"
    },
    {
      "phrase": "config directory",
      "reason": "XDG configuration path term"
    },
    {
      "phrase": "cache directory",
      "reason": "XDG cache path term"
    },
    {
      "phrase": "state directory",
      "reason": "XDG state path term"
    },
    {
      "phrase": "home directory",
      "reason": "OS home path term"
    },
    {
      "phrase": "trash directory",
      "reason": "freedesktop.org trash spec location"
    },
    {
      "phrase": "nonempty-directory",
      "reason": "OS error phrase (ENOTEMPTY) in a comment"
    },
    {
      "phrase": "FileType::Directory",
      "reason": "Rust std FileType variant"
    },
    {
      "phrase": "OFlags::DIRECTORY",
      "reason": "libc open(2) flag name"
    },
    {
      "phrase": "CmpKey::Directory",
      "reason": "completer key variant name"
    },
    {
      "phrase": "Directory(UrlBuf)",
      "reason": "completer key variant declaration"
    },
    {
      "phrase": "Self::Directory",
      "reason": "completer key variant pattern"
    }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/yazi/vocabulary.json
bun run src/cli.ts table      --config examples/yazi/vocabulary.json
bun run src/cli.ts table --check examples/yazi/AGENTS.md --config examples/yazi/vocabulary.json
bun run src/cli.ts spread directory --config examples/yazi/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/yazi/vocabulary.json --out yazi-view.html
```

`yazi-view.html` is a self-contained page; open it in a browser.
