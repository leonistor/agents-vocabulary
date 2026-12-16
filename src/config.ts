import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export type Term = {
  canonical: string;
  means?: string;
  /** Singular base forms (or full phrases). The guard also matches a plural of the last word. */
  retires?: string[];
  notes?: string;
};

export type AllowEntry = {
  phrase: string;
  reason: string;
};

export type Config = {
  /** Absolute path of the config file. */
  path: string;
  /** Optional root override, relative to the config file; defaults to the config's directory. */
  root: string;
  corpus: string[];
  exclude: string[];
  terms: Term[];
  allow: AllowEntry[];
};

export class VocabError extends Error {}

const TOP_LEVEL_KEYS = new Set(["corpus", "exclude", "root", "terms", "allow"]);
const TERM_KEYS = new Set(["canonical", "means", "retires", "notes"]);
const ALLOW_KEYS = new Set(["phrase", "reason"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function hasNewline(value: string): boolean {
  return /[\r\n]/.test(value);
}

export function validateConfig(data: unknown, path: string): Config {
  const errors: string[] = [];
  if (!isRecord(data)) {
    throw new VocabError(`invalid vocabulary config (${path}): expected a JSON object`);
  }

  for (const key of Object.keys(data)) {
    if (!TOP_LEVEL_KEYS.has(key)) errors.push(`unknown key "${key}" at top level`);
  }

  const corpus = data.corpus;
  if (!Array.isArray(corpus) || corpus.length === 0 || !corpus.every(nonEmptyString)) {
    errors.push("corpus: expected a non-empty array of glob strings");
  }

  const exclude = data.exclude ?? [];
  if (!Array.isArray(exclude) || !exclude.every(nonEmptyString)) {
    errors.push("exclude: expected an array of glob strings");
  }

  const root = data.root ?? ".";
  if (!nonEmptyString(root)) {
    errors.push("root: expected a non-empty string when present");
  }

  const rawTerms = data.terms;
  const terms: Term[] = [];
  const seenCanonical = new Set<string>();
  const seenRetired = new Set<string>();
  const canonicalKeys = new Set<string>();
  if (Array.isArray(rawTerms)) {
    for (const raw of rawTerms) {
      if (isRecord(raw) && nonEmptyString(raw.canonical)) canonicalKeys.add(normalizeKey(raw.canonical));
    }
  }
  if (!Array.isArray(rawTerms) || rawTerms.length === 0) {
    errors.push("terms: expected a non-empty array of term rows");
  } else {
    rawTerms.forEach((raw, index) => {
      const at = `terms[${index}]`;
      if (!isRecord(raw)) {
        errors.push(`${at}: expected an object`);
        return;
      }
      let ok = true;
      for (const key of Object.keys(raw)) {
        if (!TERM_KEYS.has(key)) {
          errors.push(`${at}.${key}: unknown key`);
          ok = false;
        }
      }
      const { canonical, means, notes } = raw;
      const retires = raw.retires ?? [];
      const canonicalName = nonEmptyString(canonical) ? canonical.trim() : "";
      if (canonicalName.length === 0) {
        errors.push(`${at}.canonical: expected a non-empty string`);
        ok = false;
      } else if (typeof canonical === "string" && hasNewline(canonical)) {
        errors.push(`${at}.canonical: must not contain CR or LF`);
        ok = false;
      } else if (seenCanonical.has(normalizeKey(canonicalName))) {
        errors.push(`${at}.canonical: duplicate term "${canonicalName}"`);
        ok = false;
      } else {
        seenCanonical.add(normalizeKey(canonicalName));
      }
      if (means !== undefined) {
        if (typeof means !== "string") {
          errors.push(`${at}.means: expected a string`);
          ok = false;
        } else if (hasNewline(means)) {
          errors.push(`${at}.means: must not contain CR or LF`);
          ok = false;
        }
      }
      if (notes !== undefined) {
        if (typeof notes !== "string") {
          errors.push(`${at}.notes: expected a string`);
          ok = false;
        } else if (hasNewline(notes)) {
          errors.push(`${at}.notes: must not contain CR or LF`);
          ok = false;
        }
      }
      if (!Array.isArray(retires) || !retires.every(nonEmptyString)) {
        errors.push(`${at}.retires: expected an array of non-empty strings`);
        ok = false;
      } else {
        for (const retired of retires) {
          if (hasNewline(retired)) {
            errors.push(`${at}.retires: "${retired.trim()}" must not contain CR or LF`);
            ok = false;
            continue;
          }
          const key = normalizeKey(retired);
          if (canonicalKeys.has(key)) {
            errors.push(`${at}.retires: "${retired.trim()}" is a canonical term and cannot be retired`);
            ok = false;
          }
          if (seenRetired.has(key)) {
            errors.push(`${at}.retires: "${retired.trim()}" is already retired by another row`);
            ok = false;
          } else {
            seenRetired.add(key);
          }
        }
      }
      if (ok) {
        const term: Term = { canonical: canonicalName };
        if (typeof means === "string") term.means = means.trim();
        if (Array.isArray(retires) && retires.length > 0) term.retires = retires.map((retired) => retired.trim());
        if (typeof notes === "string") term.notes = notes.trim();
        terms.push(term);
      }
    });
  }

  const rawAllow = data.allow ?? [];
  const allow: AllowEntry[] = [];
  if (!Array.isArray(rawAllow)) {
    errors.push("allow: expected an array of { phrase, reason } entries");
  } else {
    const seenPhrase = new Set<string>();
    rawAllow.forEach((raw, index) => {
      const at = `allow[${index}]`;
      if (!isRecord(raw)) {
        errors.push(`${at}: expected an object`);
        return;
      }
      let ok = true;
      for (const key of Object.keys(raw)) {
        if (!ALLOW_KEYS.has(key)) {
          errors.push(`${at}.${key}: unknown key`);
          ok = false;
        }
      }
      const { phrase, reason } = raw;
      if (!nonEmptyString(phrase)) {
        errors.push(`${at}.phrase: expected a non-empty string`);
        ok = false;
      } else {
        if (hasNewline(phrase)) {
          errors.push(`${at}.phrase: must not contain CR or LF`);
          ok = false;
        }
        const key = normalizeKey(phrase);
        if (seenPhrase.has(key)) {
          errors.push(`${at}.phrase: duplicate allow entry "${phrase.trim()}"`);
          ok = false;
        } else {
          seenPhrase.add(key);
        }
      }
      if (!nonEmptyString(reason)) {
        errors.push(`${at}.reason: expected a non-empty reason (an entry is a decision, not an exemption)`);
        ok = false;
      } else if (hasNewline(reason)) {
        errors.push(`${at}.reason: must not contain CR or LF`);
        ok = false;
      }
      if (ok) allow.push({ phrase: (phrase as string).trim(), reason: (reason as string).trim() });
    });
  }

  if (errors.length > 0) {
    throw new VocabError(`invalid vocabulary config (${path}):\n${errors.map((error) => `  - ${error}`).join("\n")}`);
  }

  const configDir = dirname(path);
  return {
    path,
    root: resolve(configDir, nonEmptyString(root) ? root : "."),
    corpus: (corpus as string[]).map((pattern) => pattern.trim()),
    exclude: (exclude as string[]).map((pattern) => pattern.trim()),
    terms,
    allow,
  };
}

export async function loadConfig(pathInput: string): Promise<Config> {
  const path = resolve(pathInput);
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new VocabError(`config not found: ${pathInput}`);
    }
    const reason = error instanceof Error ? error.message : String(error);
    throw new VocabError(`cannot read config ${pathInput}: ${reason}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new VocabError(`config is not valid JSON (${pathInput}): ${(error as Error).message}`);
  }
  return validateConfig(data, path);
}
