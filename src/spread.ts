import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { phraseSource } from "./patterns.ts";

const DEFAULT_SKIP = new Set([".git", "node_modules", "dist", "build", ".cache", ".next", ".astro", "coverage"]);

export type SpreadResult = { word: string; groups: Record<string, number>; total: number };

type FileRecord = { path: string; text: string };

async function readTree(root: string, exclude: string[]): Promise<FileRecord[]> {
  const excluded = exclude.map((pattern) => new Bun.Glob(pattern));
  const files: FileRecord[] = [];

  async function visit(dir: string, relDir: string): Promise<void> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (DEFAULT_SKIP.has(entry.name)) continue;
        await visit(join(dir, entry.name), relDir ? `${relDir}/${entry.name}` : entry.name);
      } else if (entry.isFile()) {
        const path = relDir ? `${relDir}/${entry.name}` : entry.name;
        if (excluded.some((glob) => glob.match(path))) continue;
        const buffer = await readFile(join(dir, entry.name));
        if (buffer.includes(0)) continue;
        files.push({ path, text: buffer.toString("utf8") });
      }
    }
  }

  await visit(root, "");
  return files;
}

/**
 * Count each word across the tree, case-insensitive, word-boundary, singular and derived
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
  const files = await readTree(root, exclude);
  return words.map((word) => {
    const pattern = new RegExp(`\\b${phraseSource(word)}\\b`, "gi");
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
    const groups = Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b)));
    return { word, groups, total };
  });
}
