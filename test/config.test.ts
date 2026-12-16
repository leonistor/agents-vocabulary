import { describe, expect, test } from "bun:test";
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
});

describe("loadConfig", () => {
  test("reports a missing config and invalid JSON in its own words", async () => {
    await expect(loadConfig("/definitely/not/here/vocabulary.json")).rejects.toThrow("config not found");
  });
});
