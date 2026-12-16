import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { VocabError } from "./config.ts";
import type { Config } from "./config.ts";
import type { CorpusFile } from "./patterns.ts";

export async function readCorpus(config: Config): Promise<CorpusFile[]> {
  const excluded = config.exclude.map((pattern) => new Bun.Glob(pattern));
  const paths = new Set<string>();

  for (const pattern of config.corpus) {
    for await (const file of new Bun.Glob(pattern).scan({ cwd: config.root, onlyFiles: true, dot: false })) {
      const rel = file.split("\\").join("/");
      if (excluded.some((glob) => glob.match(rel))) continue;
      paths.add(rel);
    }
  }

  if (paths.size === 0) {
    throw new VocabError(
      `corpus matched no files under ${config.root} (corpus: ${config.corpus.join(", ")}${
        config.exclude.length > 0 ? `; exclude: ${config.exclude.join(", ")}` : ""
      })`,
    );
  }

  const sorted = [...paths].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return Promise.all(sorted.map(async (path) => ({ path, text: await readFile(join(config.root, path), "utf8") })));
}
