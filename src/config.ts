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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateConfig(data: unknown, path: string): Config {
  const errors: string[] = [];
  if (!isRecord(data)) {
    throw new VocabError(`invalid vocabulary config (${path}): expected a JSON object`);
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
  if (!Array.isArray(rawTerms) || rawTerms.length === 0) {
    errors.push("terms: expected a non-empty array of term rows");
  } else {
    rawTerms.forEach((raw, index) => {
      const at = `terms[${index}]`;
      if (!isRecord(raw)) {
        errors.push(`${at}: expected an object`);
        return;
      }
      const { canonical, means, notes } = raw;
      const retires = raw.retires ?? [];
      const canonicalName = nonEmptyString(canonical) ? canonical.trim() : "";
      let ok = true;
      if (canonicalName.length === 0) {
        errors.push(`${at}.canonical: expected a non-empty string`);
        ok = false;
      } else if (seenCanonical.has(canonicalName.toLowerCase())) {
        errors.push(`${at}.canonical: duplicate term "${canonicalName}"`);
        ok = false;
      } else {
        seenCanonical.add(canonicalName.toLowerCase());
      }
      if (means !== undefined && typeof means !== "string") {
        errors.push(`${at}.means: expected a string`);
        ok = false;
      }
      if (notes !== undefined && typeof notes !== "string") {
        errors.push(`${at}.notes: expected a string`);
        ok = false;
      }
      if (!Array.isArray(retires) || !retires.every(nonEmptyString)) {
        errors.push(`${at}.retires: expected an array of non-empty strings`);
        ok = false;
      } else {
        for (const retired of retires) {
          const key = retired.trim().toLowerCase().replace(/\s+/g, " ");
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
        if (typeof means === "string") term.means = means;
        if (Array.isArray(retires) && retires.length > 0) term.retires = retires.map((retired) => retired.trim());
        if (typeof notes === "string") term.notes = notes;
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
      const { phrase, reason } = raw;
      let ok = true;
      if (!nonEmptyString(phrase)) {
        errors.push(`${at}.phrase: expected a non-empty string`);
        ok = false;
      } else {
        const key = phrase.trim().toLowerCase().replace(/\s+/g, " ");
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
  } catch {
    throw new VocabError(`config not found: ${pathInput}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new VocabError(`config is not valid JSON (${pathInput}): ${(error as Error).message}`);
  }
  return validateConfig(data, path);
}
