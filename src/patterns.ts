import type { AllowEntry, Term } from "./config.ts";

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Plural of an English word, sufficient for the nouns a vocabulary retires. Irregular
 * plurals (`analysis` -> `analyses`) are listed explicitly in `retires` beside the base.
 */
export function pluralizeWord(word: string): string {
  if (!/[a-zA-Z]$/.test(word)) return word;
  const lower = word.toLowerCase();
  if (/(?:s|x|z|ch|sh)$/.test(lower)) return `${word}es`;
  if (/[^aeiou]y$/.test(lower)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

/** One retired phrase as regex source: literal words, whitespace runs loosened, plural included. */
export function phraseSource(phrase: string): string {
  const tokens = phrase.trim().split(/\s+/);
  const last = tokens.pop() ?? "";
  const head = tokens.map(escapeRegExp).join("\\s+");
  const forms = [escapeRegExp(last)];
  const plural = pluralizeWord(last);
  if (plural !== last) forms.push(escapeRegExp(plural));
  const tail = forms.length > 1 ? `(?:${forms.join("|")})` : forms[0];
  return head ? `${head}\\s+${tail}` : tail;
}

/** Case-insensitive, word-boundary regex matching any retired term; longest phrases first. */
export function retiredRegex(terms: Term[]): RegExp | null {
  const phrases = [
    ...new Set(
      terms
        .flatMap((term) => term.retires ?? [])
        .map((phrase) => phrase.trim())
        .filter(Boolean),
    ),
  ];
  if (phrases.length === 0) return null;
  phrases.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return new RegExp(`\\b(?:${phrases.map(phraseSource).join("|")})\\b`, "gi");
}

/** One allowed phrase: whitespace-insensitive, case-insensitive, no word boundary. */
export function allowPattern(phrase: string): RegExp {
  return new RegExp(
    phrase
      .trim()
      .split(/\s+/)
      .map(escapeRegExp)
      .join("\\s+"),
    "gi",
  );
}

export type CorpusFile = { path: string; text: string };
export type Hit = { path: string; line: number; word: string };

function lineOf(text: string, offset: number): number {
  let line = 1;
  for (let i = 0; i < offset; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

/**
 * Check a corpus of `{ path, text }` files against the retired words and a reasoned allow-list.
 * An allow entry permits the exact phrase it names (whitespace-insensitive) and must match at
 * least once; an entry that matches nothing is stale. Returns every unrecorded hit and every
 * stale entry.
 */
export function checkVocabulary({
  files,
  terms,
  allow,
}: {
  files: CorpusFile[];
  terms: Term[];
  allow: AllowEntry[];
}): { hits: Hit[]; stale: AllowEntry[] } {
  const ranges: Array<Array<[number, number]>> = files.map(() => []);
  const stale: AllowEntry[] = [];

  for (const entry of allow) {
    const pattern = allowPattern(entry.phrase);
    let matches = 0;
    files.forEach((file, index) => {
      for (const match of file.text.matchAll(pattern)) {
        matches++;
        const start = match.index ?? 0;
        ranges[index].push([start, start + match[0].length]);
      }
    });
    if (matches === 0) stale.push(entry);
  }

  const retired = retiredRegex(terms);
  const hits: Hit[] = [];
  if (retired) {
    files.forEach((file, index) => {
      for (const match of file.text.matchAll(retired)) {
        const start = match.index ?? 0;
        const end = start + match[0].length;
        const permitted = ranges[index].some(([from, to]) => start >= from && end <= to);
        if (!permitted) hits.push({ path: file.path, line: lineOf(file.text, start), word: match[0] });
      }
    });
  }

  return { hits, stale };
}
