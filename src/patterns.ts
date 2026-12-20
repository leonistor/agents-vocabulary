import type { AllowEntry, Term } from "./config.ts";

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const LEFT_BOUNDARY = "(?<![\\p{L}\\p{N}\\p{M}_])";
const RIGHT_BOUNDARY = "(?![\\p{L}\\p{N}\\p{M}_])";

/** Wrap a regex source in Unicode-aware whole-term boundaries. Use with the `u` flag. */
export function boundedSource(source: string): string {
  return `${LEFT_BOUNDARY}(?:${source})${RIGHT_BOUNDARY}`;
}

/**
 * Plural of an English word, sufficient for the nouns a vocabulary retires. Irregular
 * plurals (`analysis` -> `analyses`) are listed explicitly in `retires` beside the base.
 */
export function pluralizeWord(word: string): string {
  if (!/\p{L}$/u.test(word)) return word;
  const lower = word.toLowerCase();
  if (/(?:s|x|z|ch|sh)$/u.test(lower)) return `${word}es`;
  if (/[^aeiou]y$/u.test(lower)) return `${word.slice(0, -1)}ies`;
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

/** Case-insensitive, whole-term regex matching any retired term; longest phrases first. */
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
  phrases.sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0));
  return new RegExp(boundedSource(phrases.map(phraseSource).join("|")), "giu");
}

/** One allowed phrase: whitespace-insensitive, case-insensitive, boundary-delimited. */
export function allowPattern(phrase: string): RegExp {
  const source = phrase
    .trim()
    .split(/\s+/)
    .map(escapeRegExp)
    .join("\\s+");
  return new RegExp(boundedSource(source), "giu");
}

export type CorpusFile = { path: string; text: string };
export type Hit = { path: string; line: number; word: string };

export type RetiredMatch = {
  path: string;
  termIndex: number;
  phrase: string;
  start: number;
  end: number;
  line: number;
  word: string;
  covered: boolean;
};

export type AllowMatch = {
  path: string;
  entryIndex: number;
  phrase: string;
  start: number;
  end: number;
};

/**
 * One scan shared by the gate and the view: retired matches carry their term, phrase, line and
 * whether an allow-entry match covers them; allow matches carry their entry. Matching rules are
 * the gate's own (Unicode whole-term boundaries, derived plurals, longest phrase wins, allow
 * phrases matched across whitespace runs).
 */
export function scanVocabulary({
  files,
  terms,
  allow,
}: {
  files: CorpusFile[];
  terms: Term[];
  allow: AllowEntry[];
}): { retired: RetiredMatch[]; allow: AllowMatch[] } {
  const entryByPhrase = new Map<string, { termIndex: number; phrase: string }>();
  terms.forEach((term, termIndex) => {
    for (const phrase of term.retires ?? []) {
      const trimmed = phrase.trim();
      if (!entryByPhrase.has(trimmed)) entryByPhrase.set(trimmed, { termIndex, phrase: trimmed });
    }
  });
  const phrases = [...entryByPhrase.keys()].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0));
  const anchored = new Map<string, RegExp>();
  for (const phrase of phrases) anchored.set(phrase, new RegExp(`^${boundedSource(phraseSource(phrase))}$`, "iu"));
  const retired = retiredRegex(terms);
  const allowPatterns = allow.map((entry) => allowPattern(entry.phrase));
  const retiredMatches: RetiredMatch[] = [];
  const allowMatches: AllowMatch[] = [];

  for (const file of files) {
    const ranges: Array<[number, number]> = [];
    allowPatterns.forEach((pattern, entryIndex) => {
      for (const match of file.text.matchAll(pattern)) {
        const start = match.index ?? 0;
        const end = start + match[0].length;
        ranges.push([start, end]);
        allowMatches.push({ path: file.path, entryIndex, phrase: allow[entryIndex].phrase, start, end });
      }
    });
    if (!retired) continue;
    let line = 1;
    let cursor = 0;
    for (const match of file.text.matchAll(retired)) {
      const start = match.index ?? 0;
      for (let i = cursor; i < start; i++) if (file.text.charCodeAt(i) === 10) line++;
      cursor = start;
      const word = match[0];
      const end = start + word.length;
      let phrase = "";
      for (const candidate of phrases) {
        if (anchored.get(candidate)!.test(word)) {
          phrase = candidate;
          break;
        }
      }
      const entry = entryByPhrase.get(phrase);
      if (!entry) continue;
      const covered = ranges.some(([from, to]) => start >= from && end <= to);
      retiredMatches.push({
        path: file.path,
        termIndex: entry.termIndex,
        phrase: entry.phrase,
        start,
        end,
        line,
        word,
        covered,
      });
    }
  }

  return { retired: retiredMatches, allow: allowMatches };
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
  const scan = scanVocabulary({ files, terms, allow });
  const matched = new Set(scan.allow.map((match) => match.entryIndex));
  const stale = allow.filter((_, index) => !matched.has(index));
  const hits = scan.retired
    .filter((match) => !match.covered)
    .map(({ path, line, word }) => ({ path, line, word }));
  return { hits, stale };
}
