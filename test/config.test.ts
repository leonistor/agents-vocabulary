import { describe, expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig, validateConfig, VocabError } from "../src/config.ts";

const valid = {
  corpus: ["openspec/specs/**/*.md"],
  exclude: ["openspec/changes/archive/**"],
  terms: [
    { canonical: "mold", means: "the design unit", retires: ["theme", "template"], notes: "records keep their words" },
    { canonical: "view" },
  ],
  allow: [{ phrase: "not from a template literal", reason: "JavaScript term" }],
};

const base = { corpus: ["a/**"], terms: [{ canonical: "mold" }] };

describe("validateConfig", () => {
  test("accepts a valid config and fills defaults", () => {
    const config = validateConfig(valid, "/tmp/vocab/vocabulary.json");
    expect(config.root).toBe("/tmp/vocab");
    expect(config.corpus).toEqual(["openspec/specs/**/*.md"]);
    expect(config.terms[1]).toEqual({ canonical: "view" });
    expect(validateConfig({ corpus: ["a/**"], terms: [{ canonical: "a" }] }, "/x/vocabulary.json")).toMatchObject({
      exclude: [],
      allow: [],
    });
    expect(
      validateConfig({ root: "../repo", corpus: ["a/**"], terms: [{ canonical: "a" }] }, "/x/vocab/vocabulary.json").root,
    ).toBe("/x/repo");
  });

  test("rejects a non-object", () => {
    expect(() => validateConfig([], "/x/vocabulary.json")).toThrow(VocabError);
  });

  test("collects multiple schema errors in one message", () => {
    expect(() =>
      validateConfig({ corpus: [], terms: [{ canonical: "" }], allow: [{ phrase: "x", reason: "  " }] }, "/x/vocab.json"),
    ).toThrow(/corpus: expected[\s\S]*terms\[0\]\.canonical[\s\S]*allow\[0\]\.reason/);
  });

  test("rejects duplicate canonical terms and duplicate retired phrases", () => {
    expect(() =>
      validateConfig(
        {
          corpus: ["a/**"],
          terms: [
            { canonical: "mold", retires: ["theme"] },
            { canonical: "Mold", retires: ["Theme"] },
          ],
        },
        "/x/vocab.json",
      ),
    ).toThrow(/duplicate term[\s\S]*already retired/);
  });

  test("requires a non-empty reason on every allow entry", () => {
    expect(() =>
      validateConfig(
        {
          corpus: ["a/**"],
          terms: [{ canonical: "mold" }],
          allow: [{ phrase: "a template literal", reason: "" }],
        },
        "/x/vocab.json",
      ),
    ).toThrow(/allow\[0\]\.reason/);
  });

  test("rejects unknown keys at top level, in terms and in allow entries", () => {
    expect(() => validateConfig({ ...base, retire: ["theme"] }, "/x/vocab.json")).toThrow(
      /unknown key "retire" at top level/,
    );
    expect(() =>
      validateConfig({ ...base, terms: [{ canonical: "mold", retire: ["theme"] }] }, "/x/vocab.json"),
    ).toThrow(/terms\[0\]\.retire: unknown key/);
    expect(() =>
      validateConfig(
        {
          ...base,
          allow: [{ phrase: "a template literal", reason: "JavaScript term", note: "extra" }],
        },
        "/x/vocab.json",
      ),
    ).toThrow(/allow\[0\]\.note: unknown key/);
  });

  test("rejects a retired phrase equal to any canonical term", () => {
    expect(() =>
      validateConfig(
        {
          corpus: ["a/**"],
          terms: [
            { canonical: "Mold", retires: ["  mold "] },
            { canonical: "view", retires: ["MOLD"] },
            { canonical: "design unit", retires: ["design   unit"] },
          ],
        },
        "/x/vocab.json",
      ),
    ).toThrow(
      /terms\[0\]\.retires: "mold" is a canonical term[\s\S]*terms\[1\]\.retires: "MOLD" is a canonical term[\s\S]*terms\[2\]\.retires: "design   unit" is a canonical term/,
    );
  });

  test("rejects CR or LF inside any cell", () => {
    const cases: Array<[unknown, RegExp]> = [
      [{ ...base, terms: [{ canonical: "a\nb" }] }, /terms\[0\]\.canonical: must not contain CR or LF/],
      [{ ...base, terms: [{ canonical: "mold", means: "line\r\nbreak" }] }, /terms\[0\]\.means: must not contain CR or LF/],
      [{ ...base, terms: [{ canonical: "mold", notes: "note\n" }] }, /terms\[0\]\.notes: must not contain CR or LF/],
      [{ ...base, terms: [{ canonical: "mold", retires: ["theme\nword"] }] }, /terms\[0\]\.retires: [\s\S]*must not contain CR or LF/],
      [{ ...base, allow: [{ phrase: "a\nphrase", reason: "ok" }] }, /allow\[0\]\.phrase: must not contain CR or LF/],
      [{ ...base, allow: [{ phrase: "a phrase", reason: "a\rreason" }] }, /allow\[0\]\.reason: must not contain CR or LF/],
    ];
    for (const [data, pattern] of cases) {
      expect(() => validateConfig(data, "/x/vocab.json")).toThrow(pattern);
    }
  });

  test("trims cell text so padded config values are normalized", () => {
    const config = validateConfig(
      {
        corpus: ["a/**"],
        terms: [
          {
            canonical: "  mold  ",
            means: "  the design unit  ",
            retires: [" theme ", "  template  "],
            notes: "  keep  ",
          },
        ],
        allow: [{ phrase: "  a template literal  ", reason: "  JavaScript term  " }],
      },
      "/x/vocab.json",
    );
    expect(config.terms).toEqual([
      {
        canonical: "mold",
        means: "the design unit",
        retires: ["theme", "template"],
        notes: "keep",
      },
    ]);
    expect(config.allow).toEqual([{ phrase: "a template literal", reason: "JavaScript term" }]);
  });

  test("rejects duplicate allow phrases across case and whitespace", () => {
    expect(() =>
      validateConfig(
        {
          ...base,
          allow: [
            { phrase: "a template literal", reason: "one" },
            { phrase: "  A   Template Literal ", reason: "two" },
          ],
        },
        "/x/vocab.json",
      ),
    ).toThrow(/allow\[1\]\.phrase: duplicate allow entry/);
  });

  test("rejects malformed retires arrays", () => {
    for (const retires of ["theme", [1], [""], ["   "]]) {
      expect(() =>
        validateConfig({ ...base, terms: [{ canonical: "mold", retires }] }, "/x/vocab.json"),
      ).toThrow(/terms\[0\]\.retires: expected an array of non-empty strings/);
    }
  });
});

describe("loadConfig", () => {
  test("reports a missing config and invalid JSON in its own words", async () => {
    await expect(loadConfig("/definitely/not/here/vocabulary.json")).rejects.toThrow("config not found");
  });

  test("reports invalid JSON from a real file with its path", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vocab-config-"));
    try {
      const file = join(dir, "bad.json");
      await writeFile(file, "{ not json");
      await expect(loadConfig(file)).rejects.toThrow(/config is not valid JSON[\s\S]*bad\.json/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("reports other read errors with the real message and path instead of not found", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vocab-config-"));
    try {
      const file = join(dir, "plain");
      await writeFile(file, "not a directory");
      const pathInput = join(file, "vocabulary.json");
      let message = "";
      try {
        await loadConfig(pathInput);
      } catch (error) {
        message = (error as Error).message;
      }
      expect(message).toContain("cannot read config");
      expect(message).toContain(pathInput);
      expect(message).toContain("ENOTDIR");
      expect(message).not.toContain("config not found");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
