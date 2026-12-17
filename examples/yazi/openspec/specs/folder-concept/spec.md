# Folder concept (sample)

Yazi calls the entries of a path a **folder**: the listing, the manager, the tab and the Lua API
all use Folder. The OS keeps its own names: the current working directory comes from the process,
and the config directory, cache directory, state directory, home directory and trash directory
name XDG and OS locations. `nonempty-directory` is an OS error phrase in a comment.

Rust identifiers keep their spelling: `FileType::Directory`, `OFlags::DIRECTORY`,
`CmpKey::Directory`, `Directory(UrlBuf)` and `Self::Directory` are code, not the Yazi concept.

#### Scenario: Listing a folder

- **WHEN** a user opens a folder
- **THEN** the listing shows its entries
