import type { Term } from "./config.ts";

const HEADER = ["canonical", "means", "retires", "notes"] as const;

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|");
}

export function tableRows(terms: Term[]): string[][] {
  return terms.map((term) => [
    `**${term.canonical}**`,
    term.means ?? "—",
    term.retires && term.retires.length > 0 ? term.retires.map((retired) => `*${retired}*`).join(", ") : "—",
    term.notes ?? "",
  ]);
}

export function renderTable(terms: Term[]): string {
  const rows = tableRows(terms);
  const lines = [
    `| ${HEADER.join(" | ")} |`,
    `| ${HEADER.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`),
  ];
  return `${lines.join("\n")}\n`;
}

function splitRow(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && line[i + 1] === "|") {
      current += "\\|";
      i++;
    } else if (ch === "|") {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  const trimmed = cells.map((cell) => cell.trim());
  if (trimmed[0] === "") trimmed.shift();
  if (trimmed[trimmed.length - 1] === "") trimmed.pop();
  return trimmed.map((cell) => cell.replace(/\\\|/g, "|"));
}

function isDelimiter(cells: string[]): boolean {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

export type TableBlock = { startLine: number; endLine: number; rows: string[][] };

/** Find the first markdown table whose header is the vocabulary table. */
export function findVocabularyTable(text: string): TableBlock | null {
  const lines = text.split("\n");
  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    if (!line.startsWith("|")) continue;
    const header = splitRow(line);
    if (header.length !== HEADER.length || !HEADER.every((name, index) => header[index]?.toLowerCase() === name)) continue;
    const delimiterLine = lines[i + 1].trim();
    if (!delimiterLine.startsWith("|")) continue;
    const delimiter = splitRow(delimiterLine);
    if (delimiter.length !== HEADER.length || !isDelimiter(delimiter)) continue;
    let j = i + 2;
    const rows: string[][] = [];
    while (j < lines.length && lines[j].trim().startsWith("|")) {
      rows.push(splitRow(lines[j].trim()));
      j++;
    }
    return { startLine: i, endLine: j, rows };
  }
  return null;
}

export type TableCheck = { ok: true } | { ok: false; message: string };

export function checkTable(text: string, terms: Term[]): TableCheck {
  const block = findVocabularyTable(text);
  if (!block) {
    return { ok: false, message: "no vocabulary table found (expected header: | canonical | means | retires | notes |)" };
  }
  const expected = tableRows(terms);
  const actual = block.rows;
  const count = Math.max(expected.length, actual.length);
  for (let i = 0; i < count; i++) {
    const want = expected[i];
    const got = actual[i];
    if (!want) return { ok: false, message: `row ${i + 1} is extra: | ${got.join(" | ")} |` };
    if (!got) return { ok: false, message: `row ${i + 1} is missing: expected | ${want.join(" | ")} |` };
    if (want.length !== got.length || want.some((cell, index) => cell !== got[index])) {
      return {
        ok: false,
        message: `row ${i + 1} differs:\n    file:   | ${got.join(" | ")} |\n    config: | ${want.join(" | ")} |`,
      };
    }
  }
  return { ok: true };
}

export function writeTable(text: string, terms: Term[]): { found: true; text: string } | { found: false } {
  const block = findVocabularyTable(text);
  if (!block) return { found: false };
  const lines = text.split("\n");
  const rendered = renderTable(terms).trimEnd().split("\n");
  const next = [...lines.slice(0, block.startLine), ...rendered, ...lines.slice(block.endLine)];
  return { found: true, text: next.join("\n") };
}
