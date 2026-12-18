import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { VocabError } from "./config.ts";
import { globToRegExp } from "./glob.ts";
import { boundedSource, phraseSource } from "./patterns.ts";

const DEFAULT_SKIP = new Set([".git", "node_modules", "dist", "build", ".cache", ".next", ".astro", "coverage"]);

export type SpreadResult = { word: string; groups: Record<string, number>; total: number };

type FileRecord = { path: string; text: string };

async function readTree(root: string, exclude: string[]): Promise<FileRecord[]> {
  const excluded = exclude.map(globToRegExp);
  const files: FileRecord[] = [];

  async function visit(dir: string, relDir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (DEFAULT_SKIP.has(entry.name)) continue;
        await visit(join(dir, entry.name), relDir ? `${relDir}/${entry.name}` : entry.name);
      } else if (entry.isFile()) {
        const path = relDir ? `${relDir}/${entry.name}` : entry.name;
        if (excluded.some((glob) => glob.test(path))) continue;
        const buffer = await readFile(join(dir, entry.name));
        if (buffer.includes(0)) continue;
        let text: string;
        try {
          text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
        } catch {
          continue;
        }
        files.push({ path, text });
      }
    }
  }

  await visit(root, "");
  return files;
}

/**
 * Count each word across the tree, case-insensitive, whole-term, singular and derived
 * plural, grouped by the top-level directory (or `(root)` for root files).
 */
export async function spreadWords({
  root,
  words,
  exclude = [],
}: {
  root: string;
  words: string[];
  exclude?: string[];
}): Promise<SpreadResult[]> {
  if (words.length === 0 || words.some((word) => word.trim().length === 0)) {
    throw new VocabError("spread needs at least one non-empty word or phrase");
  }
  const files = await readTree(root, exclude);
  return words.map((word) => {
    const pattern = new RegExp(boundedSource(phraseSource(word)), "giu");
    const counts = new Map<string, number>();
    let total = 0;
    for (const file of files) {
      const count = [...file.text.matchAll(pattern)].length;
      if (count === 0) continue;
      const slash = file.path.indexOf("/");
      const group = slash === -1 ? "(root)" : file.path.slice(0, slash);
      counts.set(group, (counts.get(group) ?? 0) + count);
      total += count;
    }
    const groups = Object.fromEntries(
      [...counts.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
    );
    return { word, groups, total };
  });
}
