import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { globToRegExp, matchesGlob, scanFiles } from "../src/glob.ts";

describe("portable glob", () => {
  test("matches root and nested markdown with **/ and zero directories", () => {
    const pattern = globToRegExp("openspec/**/*.md");
    expect(pattern.test("openspec/specs/a.md")).toBe(true);
    expect(pattern.test("openspec/a.md")).toBe(true);
    expect(pattern.test("openspec/specs/deep/a.md")).toBe(true);
    expect(pattern.test("openspec/a.txt")).toBe(false);
  });

  test("archive/** matches files below the archive but not sibling changes", () => {
    const pattern = globToRegExp("openspec/changes/archive/**");
    expect(pattern.test("openspec/changes/archive/2026-01-01-old/proposal.md")).toBe(true);
    expect(pattern.test("openspec/changes/active/proposal.md")).toBe(false);
  });

  test("a single segment matches only the root file", () => {
    expect(matchesGlob("spec.md", "spec.md")).toBe(true);
    expect(matchesGlob("spec.md", "docs/spec.md")).toBe(false);
  });

  test("scan returns files only, excludes dot entries, and sorts by code unit", async () => {
    const root = await mkdtemp(join(tmpdir(), "vocab-glob-"));
    try {
      await mkdir(join(root, "docs", "deep"), { recursive: true });
      await mkdir(join(root, ".hidden"), { recursive: true });
      await writeFile(join(root, "docs", "b.md"), "B\n");
      await writeFile(join(root, "docs", "a.md"), "A\n");
      await writeFile(join(root, "docs", "deep", "c.md"), "C\n");
      await writeFile(join(root, ".hidden", "skip.md"), "S\n");
      await writeFile(join(root, "docs", ".dot.md"), "D\n");
      const files = await scanFiles(root, ["docs/**/*.md"], { skipDot: true });
      expect(files).toEqual(["docs/a.md", "docs/b.md", "docs/deep/c.md"]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
