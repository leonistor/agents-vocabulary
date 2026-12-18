/**
 * Keeps CHANGELOG.md in Keep a Changelog shape.
 *
 * `bun run changelog --check` validates CHANGELOG.md and is deterministic, offline and read-only.
 * Exit codes: 0 valid, 1 structure findings, 2 CHANGELOG.md cannot be read.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Finding = {
  line: number;
  message: string;
};

export type Options = {
  root?: string;
  read?: (path: string) => string;
  log?: (message: string) => void;
  error?: (message: string) => void;
};

const CATEGORIES = ["Added", "Changed", "Deprecated", "Removed", "Fixed", "Security"] as const;
const ALLOWED = new Set<string>(CATEGORIES);

type Version = [number, number, number];

type Section = {
  kind: "unreleased" | "release" | "other";
  line: number;
  label: string;
  categories: number;
  names: Set<string>;
};

type Category = {
  name: string;
  line: number;
  bullets: number;
};

function stripCR(line: string): string {
  return line.endsWith("\r") ? line.slice(0, -1) : line;
}

/** Mark lines inside fenced code blocks (``` or ~~~) so heading-like lines there are ignored. */
function codeLines(lines: string[]): boolean[] {
  const code = new Array<boolean>(lines.length).fill(false);
  let fence: { char: string; length: number } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const raw = stripCR(lines[i]);

    if (fence) {
      code[i] = true;
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(raw);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }

    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(raw);
    if (open) {
      const marker = open[1];
      fence = { char: marker[0], length: marker.length };
      code[i] = true;
    }
  }
  return code;
}

function validDate(year: string, month: string, day: string): boolean {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const date = new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function parseRelease(text: string): { version: Version | null; key: string | null; message: string | null } {
  const shape = /^\[([^\]]+)\] - (.+)$/.exec(text);
  if (!shape) {
    return { version: null, key: null, message: 'release heading must be "## [MAJOR.MINOR.PATCH] - YYYY-MM-DD"' };
  }
  const label = shape[1].trim();
  const date = shape[2].trim();
  const versionMatch = /^(\d+)\.(\d+)\.(\d+)$/.exec(label);
  if (!versionMatch) {
    return { version: null, key: null, message: `invalid version "${label}" (expected MAJOR.MINOR.PATCH)` };
  }
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!dateMatch || !validDate(dateMatch[1], dateMatch[2], dateMatch[3])) {
    return { version: null, key: null, message: `invalid date "${date}" (expected a real YYYY-MM-DD day)` };
  }
  const version: Version = [Number(versionMatch[1]), Number(versionMatch[2]), Number(versionMatch[3])];
  return { version, key: version.join("."), message: null };
}

function compareVersion(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** Validate the text of CHANGELOG.md; pure and deterministic. */
export function validate(text: string): Finding[] {
  const lines = text.split(/\r?\n/);
  const code = codeLines(lines);
  const findings: Finding[] = [];

  let h1Count = 0;
  let h2Count = 0;
  let unreleasedCount = 0;
  let section: Section | null = null;
  let category: Category | null = null;
  const seenVersions = new Set<string>();
  let previous: { version: Version; key: string } | null = null;

  const finishCategory = () => {
    if (!category) return;
    if (category.bullets === 0) {
      findings.push({
        line: category.line,
        message: `category "${category.name}" has no "- " bullet entry`,
      });
    }
    category = null;
  };

  const finishSection = () => {
    finishCategory();
    if (section && section.kind === "release" && section.categories === 0) {
      findings.push({
        line: section.line,
        message: `released version ${section.label} has no category sections`,
      });
    }
    section = null;
  };

  for (let i = 0; i < lines.length; i++) {
    if (code[i]) continue;
    const raw = stripCR(lines[i]);
    const line = i + 1;

    if (/^- \S/.test(raw) && category) {
      category.bullets += 1;
      continue;
    }

    const h3 = /^ {0,3}###\s+(.*)$/.exec(raw);
    if (h3) {
      finishCategory();
      const name = h3[1].trim();
      if (!section) {
        findings.push({ line, message: `category "${name}" appears outside a version section` });
      } else if (!ALLOWED.has(name)) {
        findings.push({
          line,
          message: `unknown category "${name}" (allowed: ${CATEGORIES.join(", ")})`,
        });
      } else {
        if (section.names.has(name)) {
          findings.push({ line, message: `duplicate category "${name}" in this section` });
        }
        section.names.add(name);
        section.categories += 1;
        category = { name, line, bullets: 0 };
      }
      continue;
    }

    const h2 = /^ {0,3}##\s+(.*)$/.exec(raw);
    if (h2) {
      finishSection();
      h2Count += 1;
      const text = h2[1].trim();
      if (text === "[Unreleased]") {
        unreleasedCount += 1;
        if (h2Count > 1) {
          findings.push({ line, message: '"[Unreleased]" must be the first section' });
        }
        if (unreleasedCount > 1) {
          findings.push({ line, message: 'duplicate "[Unreleased]" section' });
        }
        section = { kind: "unreleased", line, label: "[Unreleased]", categories: 0, names: new Set() };
        continue;
      }

      const release = parseRelease(text);
      if (release.message) findings.push({ line, message: release.message });
      if (release.version && release.key) {
        if (seenVersions.has(release.key)) {
          findings.push({ line, message: `duplicate version "${release.key}"` });
        } else {
          if (previous && compareVersion(release.version, previous.version) >= 0) {
            findings.push({
              line,
              message: `released versions must be in strictly descending SemVer order (${release.key} after ${previous.key})`,
            });
          }
          seenVersions.add(release.key);
          previous = { version: release.version, key: release.key };
        }
      }
      section = {
        kind: release.version && release.key ? "release" : "other",
        line,
        label: release.key ? `[${release.key}]` : `[${text}]`,
        categories: 0,
        names: new Set(),
      };
      continue;
    }

    const h1 = /^ {0,3}#\s+(.*)$/.exec(raw);
    if (h1) {
      h1Count += 1;
      const title = h1[1].trim();
      if (title !== "Changelog") {
        findings.push({ line, message: 'title must be "# Changelog"' });
      }
      if (h1Count > 1) {
        findings.push({ line, message: 'duplicate "# Changelog" title' });
      }
    }
  }

  finishSection();
  if (h1Count === 0) findings.push({ line: 1, message: 'missing "# Changelog" title' });
  if (unreleasedCount === 0) findings.push({ line: 1, message: 'missing "## [Unreleased]" section' });

  return findings.sort((a, b) => a.line - b.line);
}

export function main(options: Options = {}): number {
  const root = options.root ?? process.cwd();
  const read = options.read ?? ((path: string) => readFileSync(path, "utf8"));
  const log = options.log ?? console.log;
  const error = options.error ?? console.error;
  const path = join(root, "CHANGELOG.md");

  let text: string;
  try {
    text = read(path);
  } catch (cause) {
    error(`changelog: cannot read ${path}: ${cause instanceof Error ? cause.message : String(cause)}`);
    return 2;
  }

  const findings = validate(text);
  if (findings.length > 0) {
    for (const finding of findings) error(`CHANGELOG.md:${finding.line}: ${finding.message}`);
    return 1;
  }

  log("changelog: ok");
  return 0;
}

if (import.meta.main) process.exit(main());
