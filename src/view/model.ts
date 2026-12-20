import type { Config } from "../config.ts";
import type { CorpusFile } from "../patterns.ts";
import { boundedSource, phraseSource, scanVocabulary } from "../patterns.ts";

export const MAX_GROUPS = 16;

export type RetiredStat = {
  phrase: string;
  count: number;
  kept: number;
  drift: number;
  files: number;
};

export type TermGroupStat = {
  label: string;
  mentions: number;
  canonical: number;
  kept: number;
  drift: number;
  files: number;
};

export type AllowStat = {
  phrase: string;
  reason: string;
  matches: number;
  files: number;
  retiredPhrases: string[];
  terms: string[];
};

export type TermStat = {
  canonical: string;
  means?: string;
  notes?: string;
  canonicalCount: number;
  retired: RetiredStat[];
  mentions: number;
  files: number;
  kept: number;
  drift: number;
  groups: TermGroupStat[];
  allow: AllowStat[];
};

export type VocabularyAnalysis = {
  scope: { files: number; words: number; bytes: number; mentions: number };
  grouping: { prefix: string; depth: number };
  terms: TermStat[];
  allow: AllowStat[];
};

function compareCodeUnit(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function countMatches(text: string, pattern: RegExp): number {
  let count = 0;
  for (const _ of text.matchAll(pattern)) count++;
  return count;
}

function commonDirectoryPrefix(files: CorpusFile[]): string[] {
  const directories = files.map((file) => file.path.split("/").slice(0, -1));
  if (directories.length === 0) return [];
  let prefix = [...directories[0]];
  for (const directory of directories) {
    let index = 0;
    while (index < prefix.length && index < directory.length && prefix[index] === directory[index]) index++;
    prefix = prefix.slice(0, index);
  }
  return prefix;
}

/** Directory segments after the shared prefix, first remaining segment; `(root)` if none remain. */
export function groupKey(path: string, prefix: string[]): string {
  const relative = path.split("/").slice(0, -1).slice(prefix.length);
  return relative.length > 0 ? relative[0] : "(root)";
}

function foldGroups(groups: TermGroupStat[]): TermGroupStat[] {
  const sorted = [...groups].sort(
    (a, b) => b.mentions - a.mentions || compareCodeUnit(a.label, b.label),
  );
  if (sorted.length <= MAX_GROUPS) return sorted;
  const shown = sorted.slice(0, MAX_GROUPS);
  const folded: TermGroupStat = { label: "other", mentions: 0, canonical: 0, kept: 0, drift: 0, files: 0 };
  for (const group of sorted.slice(MAX_GROUPS)) {
    folded.mentions += group.mentions;
    folded.canonical += group.canonical;
    folded.kept += group.kept;
    folded.drift += group.drift;
    folded.files += group.files;
  }
  shown.push(folded);
  return shown;
}

/**
 * Derive the view model from the config and the corpus the gate sees. Read-only: counts mirror
 * `vocab check` through the shared scan; retired occurrences split into kept (inside an allow
 * match) and drift (uncovered); terms keep config order and colours, groups sort by mentions.
 */
export function analyzeVocabulary(config: Config, files: CorpusFile[]): VocabularyAnalysis {
  const scan = scanVocabulary({ files, terms: config.terms, allow: config.allow });
  const fileIndex = new Map(files.map((file, index) => [file.path, index]));
  const canonicalPatterns = config.terms.map(
    (term) => new RegExp(boundedSource(phraseSource(term.canonical)), "giu"),
  );
  const canonicalByFile = files.map((file) =>
    canonicalPatterns.map((pattern) => countMatches(file.text, pattern)),
  );

  type PhraseAccumulator = { count: number; kept: number; drift: number; files: Set<number> };
  const retiredByFile = files.map(() => config.terms.map(() => ({ count: 0, kept: 0, drift: 0 })));
  const retiredAcc = config.terms.map(
    (term) =>
      new Map<string, PhraseAccumulator>(
        (term.retires ?? []).map((phrase) => [
          phrase.trim(),
          { count: 0, kept: 0, drift: 0, files: new Set<number>() },
        ]),
      ),
  );
  for (const match of scan.retired) {
    const index = fileIndex.get(match.path);
    if (index === undefined) continue;
    const bucket = retiredByFile[index][match.termIndex];
    bucket.count++;
    if (match.covered) bucket.kept++;
    else bucket.drift++;
    const accumulator = retiredAcc[match.termIndex]?.get(match.phrase);
    if (accumulator) {
      accumulator.count++;
      if (match.covered) accumulator.kept++;
      else accumulator.drift++;
      accumulator.files.add(index);
    }
  }

  const allowStats: AllowStat[] = config.allow.map((entry, entryIndex) => {
    const matches = scan.allow.filter((match) => match.entryIndex === entryIndex);
    const retiredPhrases: string[] = [];
    const terms: string[] = [];
    for (const term of config.terms) {
      let linked = false;
      for (const phrase of term.retires ?? []) {
        const key = phrase.trim();
        if (new RegExp(boundedSource(phraseSource(key)), "iu").test(entry.phrase)) {
          if (!retiredPhrases.includes(key)) retiredPhrases.push(key);
          linked = true;
        }
      }
      if (linked && !terms.includes(term.canonical)) terms.push(term.canonical);
    }
    return {
      phrase: entry.phrase,
      reason: entry.reason,
      matches: matches.length,
      files: new Set(matches.map((match) => match.path)).size,
      retiredPhrases,
      terms,
    };
  });

  const prefix = commonDirectoryPrefix(files);
  const groupKeys = files.map((file) => groupKey(file.path, prefix));

  const terms: TermStat[] = config.terms.map((term, termIndex) => {
    const retired: RetiredStat[] = (term.retires ?? []).map((phrase) => {
      const accumulator = retiredAcc[termIndex].get(phrase.trim())!;
      return {
        phrase: phrase.trim(),
        count: accumulator.count,
        kept: accumulator.kept,
        drift: accumulator.drift,
        files: accumulator.files.size,
      };
    });
    let canonicalCount = 0;
    let kept = 0;
    let drift = 0;
    let retiredTotal = 0;
    let fileCount = 0;
    const groupMap = new Map<string, TermGroupStat>();
    files.forEach((_, index) => {
      const canonical = canonicalByFile[index][termIndex];
      const retiredCounts = retiredByFile[index][termIndex];
      canonicalCount += canonical;
      kept += retiredCounts.kept;
      drift += retiredCounts.drift;
      retiredTotal += retiredCounts.count;
      if (canonical + retiredCounts.count === 0) return;
      fileCount++;
      const label = groupKeys[index];
      const group = groupMap.get(label) ?? {
        label,
        mentions: 0,
        canonical: 0,
        kept: 0,
        drift: 0,
        files: 0,
      };
      group.canonical += canonical;
      group.mentions += canonical + retiredCounts.count;
      group.kept += retiredCounts.kept;
      group.drift += retiredCounts.drift;
      group.files++;
      groupMap.set(label, group);
    });
    const stat: TermStat = {
      canonical: term.canonical,
      canonicalCount,
      retired,
      mentions: canonicalCount + retiredTotal,
      files: fileCount,
      kept,
      drift,
      groups: foldGroups([...groupMap.values()]),
      allow: allowStats.filter((entry) => entry.terms.includes(term.canonical)),
    };
    if (term.means !== undefined) stat.means = term.means;
    if (term.notes !== undefined) stat.notes = term.notes;
    return stat;
  });

  const words = files.reduce(
    (total, file) => total + (file.text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0),
    0,
  );
  const bytes = files.reduce((total, file) => total + Buffer.byteLength(file.text, "utf8"), 0);
  return {
    scope: {
      files: files.length,
      words,
      bytes,
      mentions: terms.reduce((total, term) => total + term.mentions, 0),
    },
    grouping: { prefix: prefix.join("/"), depth: 1 },
    terms,
    allow: allowStats,
  };
}
