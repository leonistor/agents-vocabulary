import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { VocabError } from "./config.js";
import { globToRegExp, scanFiles } from "./glob.js";
export async function readCorpus(config) {
    const excluded = config.exclude.map(globToRegExp);
    const paths = new Set();
    for (const path of await scanFiles(config.root, config.corpus, { skipDot: true })) {
        if (excluded.some((glob) => glob.test(path)))
            continue;
        paths.add(path);
    }
    if (paths.size === 0) {
        throw new VocabError(`corpus matched no files under ${config.root} (corpus: ${config.corpus.join(", ")}${config.exclude.length > 0 ? `; exclude: ${config.exclude.join(", ")}` : ""})`);
    }
    const sorted = [...paths].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return Promise.all(sorted.map(async (path) => ({ path, text: await readFile(join(config.root, path), "utf8") })));
}
