import packageJson from "../package.json" with { type: "json" };

export type DatamuseWord = { word: string; score?: number; tags?: string[] };
export type LookupMode = "synonyms" | "neighbours";

const BASE = "https://api.datamuse.com/words";

export function datamuseUrl(mode: LookupMode, query: string, limit: number): string {
  const params = new URLSearchParams();
  if (mode === "synonyms") params.set("rel_syn", query);
  else params.set("ml", query);
  params.set("max", String(limit));
  return `${BASE}?${params.toString()}`;
}

/** Datamuse: `rel_syn` for synonyms, `ml` for words with a similar meaning. Keyless, no SDK. */
export async function lookupWords(mode: LookupMode, query: string, limit = 20): Promise<DatamuseWord[]> {
  let response: Response;
  try {
    response = await fetch(datamuseUrl(mode, query, limit), {
      headers: { Accept: "application/json", "User-Agent": `agents-vocabulary/${packageJson.version}` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Datamuse lookup failed for "${query}": ${reason}`);
  }
  if (!response.ok) {
    throw new Error(`Datamuse lookup failed for "${query}": HTTP ${response.status}`);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Datamuse lookup failed for "${query}": invalid JSON (${reason})`);
  }
  if (!Array.isArray(data)) {
    throw new Error(`Datamuse lookup failed for "${query}": unexpected response (expected an array)`);
  }
  const words: DatamuseWord[] = [];
  for (let index = 0; index < data.length; index++) {
    const item: unknown = data[index];
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      throw new Error(`Datamuse lookup failed for "${query}": item ${index} is not an object`);
    }
    const record = item as Record<string, unknown>;
    if (typeof record.word !== "string" || record.word.trim().length === 0) {
      throw new Error(`Datamuse lookup failed for "${query}": item ${index} has no word`);
    }
    const word: DatamuseWord = { word: record.word };
    if (record.score !== undefined) {
      if (typeof record.score !== "number" || !Number.isFinite(record.score)) {
        throw new Error(`Datamuse lookup failed for "${query}": item ${index} has an invalid score`);
      }
      word.score = record.score;
    }
    if (record.tags !== undefined) {
      if (!Array.isArray(record.tags) || !record.tags.every((tag): tag is string => typeof tag === "string")) {
        throw new Error(`Datamuse lookup failed for "${query}": item ${index} has invalid tags`);
      }
      word.tags = record.tags;
    }
    words.push(word);
  }
  return words;
}
