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
  await writeFile(join(root, "docs", "words.md"), "café and caféine and C++ and C++20\n");
  await writeFile(join(root, "README.md"), "template and templates\n");

  for (const dir of ["node_modules", ".git", "dist", "build", ".cache", ".next", ".astro", "coverage"]) {
    await mkdir(join(root, dir), { recursive: true });
    await writeFile(join(root, dir, "skipped.txt"), "template onlyindefaults\n");
  }
  await mkdir(join(root, "src", "node_modules"), { recursive: true });
  await writeFile(join(root, "src", "node_modules", "nested.ts"), "template onlyinnested\n");

  await writeFile(
    join(root, "src", "nul.bin"),
    Buffer.concat([Buffer.from("template onlyinnul\n"), Buffer.from([0])]),
  );
  await writeFile(
    join(root, "src", "bad-utf8.txt"),
    Buffer.concat([Buffer.from("template onlyinbadutf8 "), Buffer.from([0xff, 0xfe])]),
  );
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

  test("skips default generated directories, including nested ones", async () => {
    const [dirs, nested] = await spreadWords({ root, words: ["onlyindefaults", "onlyinnested"] });
    expect(dirs).toEqual({ word: "onlyindefaults", groups: {}, total: 0 });
    expect(nested).toEqual({ word: "onlyinnested", groups: {}, total: 0 });
  });

  test("skips binary files with NUL or NUL-less invalid UTF-8", async () => {
    const [nul, invalid] = await spreadWords({ root, words: ["onlyinnul", "onlyinbadutf8"] });
    expect(nul).toEqual({ word: "onlyinnul", groups: {}, total: 0 });
    expect(invalid).toEqual({ word: "onlyinbadutf8", groups: {}, total: 0 });
  });

  test("counts non-ASCII and symbol queries as whole terms", async () => {
    const [cafe, cpp] = await spreadWords({ root, words: ["café", "C++"] });
    expect(cafe).toEqual({ word: "café", groups: { docs: 1 }, total: 1 });
    expect(cpp).toEqual({ word: "C++", groups: { docs: 1 }, total: 1 });
  });

  test("rejects empty and whitespace-only queries", async () => {
    await expect(spreadWords({ root, words: [] })).rejects.toThrow(/non-empty word or phrase/);
    await expect(spreadWords({ root, words: [""] })).rejects.toThrow(/non-empty word or phrase/);
    await expect(spreadWords({ root, words: ["   "] })).rejects.toThrow(/non-empty word or phrase/);
  });
});
