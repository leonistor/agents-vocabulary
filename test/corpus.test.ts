import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateConfig } from "../src/config.ts";
import { readCorpus } from "../src/corpus.ts";

describe("readCorpus", () => {
  test("deduplicates overlapping globs and sorts paths by code unit", async () => {
    const root = await mkdtemp(join(tmpdir(), "vocab-corpus-"));
    try {
      await mkdir(join(root, "docs"), { recursive: true });
      await writeFile(join(root, "docs", "b.md"), "B\n");
      await writeFile(join(root, "docs", "a.md"), "A\n");
      await writeFile(join(root, "docs", "c.md"), "C\n");
      await writeFile(join(root, "docs", "skip.md"), "skip\n");
      const config = validateConfig(
        {
          corpus: ["docs/**/*.md", "docs/*.md", "**/*.md"],
          exclude: ["docs/skip.md"],
          terms: [{ canonical: "mold" }],
        },
        join(root, "vocabulary.json"),
      );
      const files = await readCorpus(config);
      expect(files.map((file) => file.path)).toEqual(["docs/a.md", "docs/b.md", "docs/c.md"]);
      expect(files.map((file) => file.text)).toEqual(["A\n", "B\n", "C\n"]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
