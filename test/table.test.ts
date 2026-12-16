import { describe, expect, test } from "bun:test";
import { validateConfig } from "../src/config.ts";
import { checkTable, findVocabularyTable, renderTable, writeTable } from "../src/table.ts";

const terms = [
  { canonical: "mold", means: "the design unit", retires: ["theme", "template"], notes: "records keep their words" },
  { canonical: "view" },
];

describe("renderTable", () => {
  test("renders the canonical columns with bold names, italic retirements and em dashes", () => {
    expect(renderTable(terms)).toBe(
      [
        "| canonical | means | retires | notes |",
        "| --- | --- | --- | --- |",
        "| **mold** | the design unit | *theme*, *template* | records keep their words |",
        "| **view** | — | — |  |",
        "",
      ].join("\n"),
    );
  });

  test("escapes a pipe in a cell and the parser unescapes it", () => {
    const table = renderTable([{ canonical: "a", means: "x | y" }]);
    expect(table).toContain("x \\| y");
    const block = findVocabularyTable(table)!;
    expect(block.rows[0][1]).toBe("x | y");
  });
});

describe("checkTable", () => {
  const doc = (table: string) => `# Project\n\n## Vocabulary\n\n${table}\nKept on purpose: records.\n`;

  test("passes when the table in the document matches the config", () => {
    expect(checkTable(doc(renderTable(terms).trimEnd()), terms)).toEqual({ ok: true });
  });

  test("fails on a changed cell and names the row", () => {
    const drifted = doc(renderTable(terms).replace("the design unit", "the old name"));
    const result = checkTable(drifted, terms);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("row 1 differs");
  });

  test("fails on a missing or extra row", () => {
    const short = doc(renderTable([terms[0]]).trimEnd());
    const missing = checkTable(short, terms);
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.message).toContain("row 2 is missing");

    const extra = doc(renderTable([...terms, { canonical: "extra" }]).trimEnd());
    const surplus = checkTable(extra, terms);
    expect(surplus.ok).toBe(false);
    if (!surplus.ok) expect(surplus.message).toContain("row 3 is extra");
  });

  test("fails when the document has no vocabulary table or only another table", () => {
    expect(checkTable("# No table here\n", terms).ok).toBe(false);
    expect(checkTable("| a | b |\n| --- | --- |\n| 1 | 2 |\n", terms).ok).toBe(false);
  });

  test("tolerates padded cells on check", () => {
    const padded = [
      "|  canonical  |  means  |  retires  |  notes  |",
      "|  ---  |  ---  |  ---  |  ---  |",
      "|  **mold**  |  the design unit  |  *theme*, *template*  |  records keep their words  |",
      "|  **view**  |  —  |  —  |    |",
    ].join("\n") + "\n";
    expect(checkTable(padded, terms)).toEqual({ ok: true });
    const result = writeTable(padded, terms);
    expect(result).toEqual({ found: true, text: renderTable(terms) });
  });

  test("trimmed padded config cells stay in sync with the rendered table", () => {
    const config = validateConfig(
      {
        corpus: ["a/**"],
        terms: [{ canonical: "  mold  ", means: "  the design unit  ", retires: [" theme "], notes: " keep " }],
      },
      "/x/vocabulary.json",
    );
    expect(checkTable(renderTable(config.terms), config.terms)).toEqual({ ok: true });
  });
});

describe("code blocks", () => {
  test("ignores a fenced decoy table for check and write", () => {
    const decoy = [
      "```markdown",
      "| canonical | means | retires | notes |",
      "| --- | --- | --- | --- |",
      "| **old** | old | old | old |",
      "```",
      "",
      renderTable(terms).trimEnd(),
      "",
    ].join("\n");
    expect(checkTable(decoy, terms)).toEqual({ ok: true });

    const drifted = decoy.replace("| **view** | — | — |  |", "| **view** | stale | — |  |");
    expect(checkTable(drifted, terms).ok).toBe(false);
    const result = writeTable(drifted, terms);
    expect(result.found).toBe(true);
    if (!result.found) return;
    expect(result.text).toContain(
      "```markdown\n| canonical | means | retires | notes |\n| --- | --- | --- | --- |\n| **old** | old | old | old |\n```",
    );
    expect(result.text).toContain("| **view** | — | — |  |");
    expect(result.text).not.toContain("| **view** | stale |");
    expect(checkTable(result.text, terms)).toEqual({ ok: true });
  });

  test("skips tilde fences with up to three spaces of indent and a longer closing fence", () => {
    const doc = [
      "   ~~~~",
      "| canonical | means | retires | notes |",
      "| --- | --- | --- | --- |",
      "| **old** | old | old | old |",
      "  ~~~~~",
      "",
      renderTable(terms).trimEnd(),
      "",
    ].join("\n");
    const block = findVocabularyTable(doc);
    expect(block?.rows[0][0]).toBe("**mold**");
    expect(checkTable(doc, terms)).toEqual({ ok: true });
  });

  test("does not find a table that exists only inside a fence or indented code", () => {
    const fenced =
      "```\n| canonical | means | retires | notes |\n| --- | --- | --- | --- |\n| **old** | old | old | old |\n```\n";
    expect(checkTable(fenced, terms).ok).toBe(false);
    expect(writeTable(fenced, terms)).toEqual({ found: false });

    const indented = [
      "    | canonical | means | retires | notes |",
      "    | --- | --- | --- | --- |",
      "    | **old** | old | old | old |",
    ].join("\n");
    expect(checkTable(indented, terms).ok).toBe(false);
    expect(findVocabularyTable(indented)).toBeNull();

    const tabbed = [
      "\t| canonical | means | retires | notes |",
      "\t| --- | --- | --- | --- |",
      "\t| **old** | old | old | old |",
    ].join("\n");
    expect(findVocabularyTable(tabbed)).toBeNull();
  });

  test("skips an indented decoy before the real table", () => {
    const doc = [
      "    | canonical | means | retires | notes |",
      "    | --- | --- | --- | --- |",
      "    | **old** | old | old | old |",
      "",
      renderTable(terms).trimEnd(),
      "",
    ].join("\n");
    const block = findVocabularyTable(doc);
    expect(block?.rows[0][0]).toBe("**mold**");
    expect(checkTable(doc, terms)).toEqual({ ok: true });
  });
});

describe("writeTable", () => {
  test("replaces only the vocabulary table and leaves surrounding prose intact", () => {
    const before = "# Project\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n\n## Vocabulary\n\n| canonical | means | retires | notes |\n| --- | --- | --- | --- |\n| **old** | old | old | old |\n\nKept on purpose.\n";
    const result = writeTable(before, terms);
    expect(result.found).toBe(true);
    if (!result.found) return;
    expect(result.text).toContain("| a | b |\n| --- | --- |\n| 1 | 2 |");
    expect(result.text).toContain("| **mold** | the design unit | *theme*, *template* | records keep their words |");
    expect(result.text).not.toContain("**old**");
    expect(result.text.endsWith("Kept on purpose.\n")).toBe(true);
    expect(checkTable(result.text, terms)).toEqual({ ok: true });
  });

  test("reports no table instead of inventing one", () => {
    expect(writeTable("nothing here\n", terms)).toEqual({ found: false });
  });

  test("returns the original text when the table already matches", () => {
    const inSync = `# Project\n\n${renderTable(terms)}After prose.\n`;
    expect(writeTable(inSync, terms)).toEqual({ found: true, text: inSync });
  });

  test("preserves CRLF line endings and is idempotent", () => {
    const before = [
      "# Project",
      "",
      "| canonical | means | retires | notes |",
      "| --- | --- | --- | --- |",
      "| **old** | old | old | old |",
      "",
      "Kept.",
      "",
    ].join("\r\n");
    const result = writeTable(before, terms);
    expect(result.found).toBe(true);
    if (!result.found) return;
    expect(result.text).toContain("| **mold** | the design unit | *theme*, *template* | records keep their words |");
    expect(result.text).toContain("# Project\r\n\r\n");
    expect(result.text.endsWith("Kept.\r\n")).toBe(true);
    for (const line of result.text.split("\n").slice(0, -1)) {
      expect(line.endsWith("\r")).toBe(true);
    }
    expect(checkTable(result.text, terms)).toEqual({ ok: true });

    const again = writeTable(result.text, terms);
    expect(again).toEqual({ found: true, text: result.text });
  });
});
