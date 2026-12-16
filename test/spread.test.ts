import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spreadWords } from "../src/spread.ts";

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), "vocab-spread-"));
  await mkdir(join(root, "src"), { recursive: true });
  await mkdir(join(root, "docs"), { recursive: true });
  await writeFile(join(root, "src", "a.ts"), "const template = 1; // templates\nconst themed = 2;\n");
  await writeFile(join(root, "docs", "spec.md"), "A Template here.\n");
  await writeFile(join(root, "README.md"), "template and templates\n");
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("spreadWords", () => {
  test("counts whole words case-insensitively with the derived plural, grouped by top-level tree", async () => {
    const [result] = await spreadWords({ root, words: ["template"] });
    expect(result).toEqual({
      word: "template",
      groups: { "(root)": 2, docs: 1, src: 2 },
      total: 5,
    });
  });

  test("counts phrases and returns zero groups for a word not present", async () => {
    const [hit, miss] = await spreadWords({ root, words: ["A Template", "absent"] });
    expect(hit.total).toBe(1);
    expect(hit.groups).toEqual({ docs: 1 });
    expect(miss).toEqual({ word: "absent", groups: {}, total: 0 });
  });

  test("respects exclude globs", async () => {
    const [result] = await spreadWords({ root, words: ["template"], exclude: ["docs/**"] });
    expect(result.groups).toEqual({ "(root)": 2, src: 2 });
    expect(result.total).toBe(4);
  });
});
