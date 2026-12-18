import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main, validate } from "../scripts/changelog.ts";

const roots: string[] = [];

function tempFile(text: string): { root: string; path: string } {
  const root = mkdtempSync(join(tmpdir(), "vocab-changelog-"));
  roots.push(root);
  const path = join(root, "CHANGELOG.md");
  writeFileSync(path, text);
  return { root, path };
}

function run(root: string) {
  const out: string[] = [];
  const errs: string[] = [];
  const code = main({ root, log: (message) => out.push(message), error: (message) => errs.push(message) });
  return { code, out, errs };
}

const VALID = `# Changelog

All notable changes are documented here.

## [Unreleased]

### Added

- A new command.

## [0.2.0] - 2026-12-17

### Changed

- Something changed.

## [0.1.0] - 2026-12-16

### Fixed

- A bug fixed.
`;

const text = (findings: { message: string }[]) => findings.map((finding) => finding.message).join("\n");

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("changelog validator", () => {
  test("accepts valid Keep a Changelog structure and exits 0", () => {
    const { root, path } = tempFile(VALID);
    expect(validate(VALID)).toEqual([]);
    const result = run(root);
    expect(result.code).toBe(0);
    expect(result.errs).toEqual([]);
    expect(readFileSync(path, "utf8")).toBe(VALID);
  });

  test("allows an empty unreleased section and skips fenced heading-like lines", () => {
    const empty = `# Changelog

## [Unreleased]

## [0.1.0] - 2026-12-17

### Added

- A command.
`;
    expect(validate(empty)).toEqual([]);

    const fenced = `# Changelog

## [Unreleased]

### Added

- Example:

~~~md
## [9.9.9] - not-a-date
### Unknown
~~~

- Another.
`;
    expect(validate(fenced)).toEqual([]);
  });

  test("requires one Changelog title", () => {
    expect(text(validate(`## [Unreleased]\n`))).toContain('missing "# Changelog" title');
    const duplicate = VALID.replace("## [Unreleased]", "# Changelog\n\n## [Unreleased]");
    expect(text(validate(duplicate))).toContain('duplicate "# Changelog" title');
    expect(text(validate(VALID.replace("# Changelog", "# Notes")))).toContain('title must be "# Changelog"');
  });

  test("requires one first unreleased section", () => {
    const missing = `# Changelog

## [0.1.0] - 2026-12-16

### Added

- A command.
`;
    expect(text(validate(missing))).toContain('missing "## [Unreleased]" section');

    const duplicate = `# Changelog

## [Unreleased]

## [Unreleased]
`;
    const repeated = text(validate(duplicate));
    expect(repeated).toContain('duplicate "[Unreleased]" section');
    expect(repeated).toContain('"[Unreleased]" must be the first section');

    const late = `# Changelog

## [0.1.0] - 2026-12-16

### Added

- A command.

## [Unreleased]
`;
    expect(text(validate(late))).toContain('"[Unreleased]" must be the first section');
  });

  test("rejects malformed, duplicate and out-of-order release headings", () => {
    expect(text(validate(VALID.replace("[0.2.0]", "[v0.2.0]")))).toContain('invalid version "v0.2.0"');
    expect(text(validate(VALID.replace("2026-12-16", "2026-02-30")))).toContain('invalid date "2026-02-30"');
    expect(text(validate(VALID.replace("## [0.2.0] - 2026-12-17", "## Notes")))).toContain(
      'release heading must be "## [MAJOR.MINOR.PATCH] - YYYY-MM-DD"',
    );

    const duplicate = `# Changelog

## [Unreleased]

## [0.2.0] - 2026-12-17

### Added

- One.

## [0.2.0] - 2026-12-16

### Added

- Two.
`;
    expect(text(validate(duplicate))).toContain('duplicate version "0.2.0"');

    const outOfOrder = `# Changelog

## [Unreleased]

## [0.1.0] - 2026-12-16

### Added

- One.

## [0.2.0] - 2026-12-17

### Added

- Two.
`;
    expect(text(validate(outOfOrder))).toContain("strictly descending SemVer order");
  });

  test("rejects unknown, duplicate and empty categories", () => {
    const unknown = VALID.replace("### Added", "### Misc");
    expect(text(validate(unknown))).toContain('unknown category "Misc"');

    const duplicate = VALID.replace(
      "### Changed\n\n- Something changed.",
      "### Changed\n\n- One change.\n\n### Changed\n\n- A second change.",
    );
    expect(text(validate(duplicate))).toContain('duplicate category "Changed" in this section');

    const empty = `# Changelog

## [Unreleased]

### Added

### Fixed

- A fix.
`;
    expect(text(validate(empty))).toContain('category "Added" has no "- " bullet entry');
  });

  test("rejects a released version without categories", () => {
    const emptyRelease = `# Changelog

## [Unreleased]

## [0.1.0] - 2026-12-16
`;
    expect(text(validate(emptyRelease))).toContain("released version [0.1.0] has no category sections");
  });

  test("prints findings with locations and exits 1 without writing", () => {
    const bad = `# Changelog

## [Unreleased]

### Added

### Fixed

- A fix.
`;
    const { root, path } = tempFile(bad);
    const result = run(root);
    expect(result.code).toBe(1);
    expect(result.errs.join("\n")).toMatch(/CHANGELOG\.md:\d+: category "Added" has no "- " bullet entry/);
    expect(readFileSync(path, "utf8")).toBe(bad);
  });

  test("exits 2 when CHANGELOG.md cannot be read", () => {
    const root = mkdtempSync(join(tmpdir(), "vocab-changelog-"));
    roots.push(root);
    const result = run(root);
    expect(result.code).toBe(2);
    expect(result.errs.join("\n")).toContain("CHANGELOG.md");
    expect(result.errs.join("\n")).toContain("cannot read");
  });
});
