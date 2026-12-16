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
      headers: { Accept: "application/json", "User-Agent": `vocab-cli/${packageJson.version}` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Datamuse lookup failed for "${query}": ${reason}`);
  }
  if (!response.ok) {
    throw new Error(`Datamuse lookup failed for "${query}": HTTP ${response.status}`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`Datamuse lookup failed for "${query}": unexpected response`);
  }
  return data as DatamuseWord[];
}
