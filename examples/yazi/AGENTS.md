# yazi — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **folder** | a directory as Yazi presents and manipulates it: the entries of a path in the listing (Folder), the mgr, the tab and the Lua API | *directory* | standard OS phrases and Rust identifiers keep directory through allow entries; CHANGELOG is a record |

Kept on purpose: OS path terms (current working directory, config/cache/state/home/trash directory), the OS error `nonempty-directory`, and Rust identifiers (`FileType::Directory`, `OFlags::DIRECTORY`, `CmpKey::Directory`, `Directory(UrlBuf)`, `Self::Directory`). Each is an allow entry with a reason, not an exemption. `directory` stays in the archive record, which the config excludes.
