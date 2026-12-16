import { describe, expect, test } from "bun:test";
import { extractJson, loadCorpusFiles, scoreAuthor, scoreMigrate } from "../eval/run.ts";
import type { CorpusFile } from "../src/patterns.ts";

const authorConfig = {
  terms: [
    { canonical: "plot", means: "a garden bed", retires: ["bed", "patch", "allotment"] },
    { canonical: "member", means: "a person", retires: ["gardener", "user", "account"] },
    { canonical: "booking", means: "reserved use", retires: ["reservation", "hold", "slot"] },
    { canonical: "season", means: "yearly period", retires: ["term", "cycle"] },
    { canonical: "task", means: "work item", retires: ["chore", "job", "duty"] },
  ],
  allow: [
    { phrase: "two-metre-wide bed", reason: "measurement" },
    { phrase: "bank account", reason: "bank sense" },
  ],
};

describe("eval harness scoring", () => {
  test("extractJson accepts fenced and bare objects and reports failure", () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ ok: true, value: { a: 1 } });
    expect(extractJson('prefix {"a":2} suffix')).toEqual({ ok: true, value: { a: 2 } });
    expect(extractJson("no json here").ok).toBe(false);
  });

  test("scoreAuthor validates a complete vocabulary and reports coverage", async () => {
    const files = await loadCorpusFiles();
    const score = scoreAuthor(JSON.stringify(authorConfig), files);
    expect(score.valid).toBe(true);
    expect(score.clustersPassed).toBe(5);
    expect(score.aliasesRetired).toBe(score.aliasesTotal);
    expect(score.safeRetired).toEqual([]);
    expect(score.staleAllows).toBe(0);
    expect(score.score).toBe(1);
    expect(score.pass).toBe(true);
  });

  test("scoreAuthor rejects an invalid config and penalises safe-word retirements", async () => {
    const files = await loadCorpusFiles();
    const invalid = scoreAuthor(JSON.stringify({ terms: [{ canonical: "plot", retires: ["plot"] }] }), files);
    expect(invalid.valid).toBe(false);
    expect(invalid.pass).toBe(false);

    const broad = JSON.parse(JSON.stringify(authorConfig));
    broad.terms[0].retires.push("greenhouse");
    const score = scoreAuthor(JSON.stringify(broad), files);
    expect(score.valid).toBe(true);
    expect(score.safeRetired).toEqual(["greenhouse"]);
    expect(score.pass).toBe(false);
    expect(score.score).toBeLessThan(1);
  });

  test("scoreMigrate checks shape, cleanliness, headings, allow phrases and length", () => {
    const files: CorpusFile[] = [
      { path: "a.md", text: "# Title\n\nA bed and a plot, bank account, two-metre-wide bed.\n" },
    ];
    const vocabulary = {
      terms: [{ canonical: "plot", retires: ["bed"] }],
      allow: [
        { phrase: "two-metre-wide bed", reason: "measurement" },
        { phrase: "bank account", reason: "bank sense" },
      ],
    };
    const dirty = scoreMigrate(JSON.stringify({ files: { "a.md": files[0].text } }), files, vocabulary);
    expect(dirty.parsed).toBe(true);
    expect(dirty.clean).toBe(false);
    expect(dirty.pass).toBe(false);

    const cleanText = "# Title\n\nA plot and a plot, bank account, two-metre-wide bed.\n";
    const clean = scoreMigrate(JSON.stringify({ files: { "a.md": cleanText } }), files, vocabulary);
    expect(clean.shapeOk).toBe(true);
    expect(clean.clean).toBe(true);
    expect(clean.headingsOk).toBe(true);
    expect(clean.allowPhrasesKept).toBe(true);
    expect(clean.lengthOk).toBe(true);
    expect(clean.pass).toBe(true);

    const missing = scoreMigrate(JSON.stringify({ files: {} }), files, vocabulary);
    expect(missing.shapeOk).toBe(false);
    expect(missing.pass).toBe(false);
  });
});
