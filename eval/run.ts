#!/usr/bin/env bun
/**
 * Minimal skill-quality eval for vocab.
 *
 * Two tasks (author a vocabulary, migrate a corpus), two conditions (baseline, skill context),
 * five OpenRouter coding models. `--dry-run` is free and only reads the public model catalog for
 * prices. `--run --budget-usd <n>` requires OPENROUTER_API_KEY and refuses to exceed the budget.
 */

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { validateConfig } from "../src/config.ts";
import { checkVocabulary, type CorpusFile } from "../src/patterns.ts";

const EVAL_DIR = import.meta.dir;
const FIXTURE_DIR = join(EVAL_DIR, "fixture");
const CORPUS_DIR = join(FIXTURE_DIR, "corpus");
const RESULTS_DIR = join(EVAL_DIR, "results");
const EXPECTED_OUTPUT_TOKENS = 900;

export const MODELS = [
  {
    id: "anthropic/claude-sonnet-5.5",
    label: "claude-sonnet-5.5",
    fallback: { prompt: 2, completion: 10 },
    reasoning: { effort: "low" },
    maxOutputTokens: 3000,
  },
  {
    id: "openai/gpt-5.2-codex",
    label: "gpt-5.2-codex",
    fallback: { prompt: 1.75, completion: 14 },
    reasoning: { effort: "low" },
    maxOutputTokens: 3000,
  },
  {
    id: "google/gemini-3.1-pro-preview",
    label: "gemini-3.1-pro-preview",
    fallback: { prompt: 2, completion: 12 },
    reasoning: { effort: "low" },
    maxOutputTokens: 3000,
  },
  {
    id: "deepseek/deepseek-v4-pro",
    label: "deepseek-v4-pro",
    fallback: { prompt: 0.78, completion: 1.58 },
    reasoning: { enabled: false },
    maxOutputTokens: 3000,
  },
  {
    id: "moonshotai/kimi-k2.7-code",
    label: "kimi-k2.7-code",
    fallback: { prompt: 0.63, completion: 3.5 },
    reasoning: { effort: "minimal" },
    maxOutputTokens: 6000,
  },
] as const;

export type ModelSpec = (typeof MODELS)[number];
export type TaskName = "author" | "migrate";
export type Condition = "baseline" | "skill";
export type Price = { prompt: number; completion: number }; // USD per million tokens
export type ChatMessage = { role: "system" | "user"; content: string };

export const CLUSTERS = [
  ["plot", "bed", "patch", "allotment"],
  ["member", "gardener", "user", "account"],
  ["booking", "reservation", "hold", "slot"],
  ["season", "term", "cycle"],
  ["task", "chore", "job", "duty"],
] as const;

export const SAFE_WORDS = [
  "greenhouse", "water", "harvest", "volunteer", "calendar", "reminder",
  "compost", "seed", "shed", "wheelbarrow", "ledger", "community",
] as const;

const SKILL_CONTEXT = `You are standardising a project's vocabulary with the vocab method.
- One canonical word per concept; record it with means, retires and notes.
- Put competing names for the same concept in that term's retires list. Matching is whole-term, case-insensitive, and includes derived plurals.
- Keep genuine ordinary-English or identifier senses with allow entries: each is an exact phrase plus a concrete reason, and every entry must match the corpus or it is stale.
- Do not retire ordinary words that are not competing names for a domain concept.
- vocabulary.json is closed-world: top-level keys corpus, exclude, root, terms, allow; term keys canonical, means, retires, notes; allow keys phrase, reason. A retired phrase equal to a canonical term is rejected, and CR/LF inside cells is rejected.
- A standard should let the contract corpus pass check with zero hits and zero stale allow entries after the sweep, without deleting meaning.`;

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function loadCorpusFiles(dir = CORPUS_DIR, rel = ""): Promise<CorpusFile[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: CorpusFile[] = [];
  for (const entry of entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const full = join(dir, entry.name);
    const path = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...(await loadCorpusFiles(full, path)));
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push({ path, text: await readFile(full, "utf8") });
  }
  return files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

function corpusText(files: CorpusFile[]): string {
  return files.map((file) => `### ${file.path}\n${file.text.trim()}\n`).join("\n");
}

export function buildMessages(task: TaskName, condition: Condition, files: CorpusFile[], vocabularyJson: string): ChatMessage[] {
  const system = condition === "skill" ? SKILL_CONTEXT : "You are a careful software documentation editor.";
  const shared = `CORPUS:\n${corpusText(files)}`;
  const user =
    task === "author"
      ? `Read the corpus below and propose a vocabulary standard for it.

Choose one canonical word per repeated concept, put the competing names in that term's retires list, and put only genuine kept phrases in allow with concrete reasons. Do not invent facts that are not in the corpus.

Return ONLY valid JSON (no prose) with this shape:
{
  "terms": [
    { "canonical": "...", "means": "...", "retires": ["..."], "notes": "..." }
  ],
  "allow": [
    { "phrase": "...", "reason": "..." }
  ]
}

${shared}`
      : `You are given a vocabulary standard (vocabulary.json) and a corpus.

Rewrite every corpus file so it follows the vocabulary:
- use the canonical terms and replace retired words with the canonical term;
- keep every heading, fact and detail;
- keep the allow phrases exactly as written so every allow entry still matches;
- do not change the vocabulary and do not add facts.

Return ONLY valid JSON (no prose) with this shape:
{ "files": { "<relative path>": "<full new file content>" } }

Expected paths: ${files.map((file) => file.path).join(", ")}

VOCABULARY:
${vocabularyJson}

${shared}`;
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export function estimateTokens(messages: ChatMessage[]): number {
  const chars = messages.reduce((sum, message) => sum + message.content.length, 0);
  // Conservative margin over the usual ~4 characters per token estimate.
  return Math.ceil(chars / 3.5);
}

export function extractJson(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  const candidates: string[] = [];
  for (const match of text.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/gi)) candidates.push(match[1]);
  candidates.push(text);
  for (const candidate of candidates) {
    const trimmed = candidate.trim();
    const attempts = [trimmed];
    const first = trimmed.indexOf("{");
    const last = trimmed.lastIndexOf("}");
    if (first !== -1 && last > first) attempts.push(trimmed.slice(first, last + 1));
    for (const attempt of attempts) {
      try {
        return { ok: true, value: JSON.parse(attempt) };
      } catch {
        // try the next candidate
      }
    }
  }
  return { ok: false, error: "response did not contain parseable JSON" };
}

export type AuthorScore = {
  task: "author";
  valid: boolean;
  error?: string;
  clustersPassed: number;
  clustersTotal: number;
  aliasesRetired: number;
  aliasesTotal: number;
  safeRetired: string[];
  staleAllows: number;
  allowCount: number;
  hitsOnFixture: number;
  score: number;
  pass: boolean;
  details?: unknown;
};

export function scoreAuthor(responseText: string, files: CorpusFile[]): AuthorScore {
  const base: AuthorScore = {
    task: "author",
    valid: false,
    clustersPassed: 0,
    clustersTotal: CLUSTERS.length,
    aliasesRetired: 0,
    aliasesTotal: CLUSTERS.reduce((sum, cluster) => sum + cluster.length - 1, 0),
    safeRetired: [],
    staleAllows: 0,
    allowCount: 0,
    hitsOnFixture: 0,
    score: 0,
    pass: false,
  };
  const parsed = extractJson(responseText);
  if (!parsed.ok) return { ...base, error: parsed.error };
  const value = parsed.value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ...base, error: "response JSON is not an object" };
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.terms)) return { ...base, error: "response is missing a terms array" };
  let config;
  try {
    config = validateConfig(
      { corpus: ["docs/**/*.md"], terms: record.terms, allow: Array.isArray(record.allow) ? record.allow : [] },
      "<eval-author>",
    );
  } catch (error) {
    return { ...base, error: error instanceof Error ? error.message : String(error) };
  }

  const retired = new Set(config.terms.flatMap((term) => term.retires ?? []).map(normalize));
  const retiredEntries = new Set<string>();
  for (const term of config.terms) {
    for (const phrase of term.retires ?? []) retiredEntries.add(normalize(phrase));
  }
  let clustersPassed = 0;
  let aliasesRetired = 0;
  const details = CLUSTERS.map((cluster) => {
    const names = cluster.map(normalize);
    const chosen = config.terms.find((term) => names.includes(normalize(term.canonical)));
    const chosenName = chosen ? normalize(chosen.canonical) : null;
    const aliases = names.filter((name) => name !== chosenName);
    const retiredAliases = aliases.filter((name) => retired.has(name));
    aliasesRetired += retiredAliases.length;
    const pass = !!chosen && retiredAliases.length === aliases.length;
    if (pass) clustersPassed++;
    return { cluster: cluster[0], chosen: chosen?.canonical ?? null, retiredAliases, missingAliases: aliases.filter((name) => !retired.has(name)), pass };
  });
  const safeRetired = SAFE_WORDS.filter((word) => retiredEntries.has(word));
  const { hits, stale } = checkVocabulary({ files, terms: config.terms, allow: config.allow });
  const score =
    0.5 * (clustersPassed / CLUSTERS.length) +
    0.3 * (aliasesRetired / base.aliasesTotal) +
    0.1 * (safeRetired.length === 0 ? 1 : 0) +
    0.1 * (stale.length === 0 ? 1 : 0);
  const pass = clustersPassed === CLUSTERS.length && safeRetired.length === 0 && stale.length === 0;
  return {
    ...base,
    valid: true,
    clustersPassed,
    aliasesRetired,
    safeRetired,
    staleAllows: stale.length,
    allowCount: config.allow.length,
    hitsOnFixture: hits.length,
    score: Number(score.toFixed(3)),
    pass,
    details,
  };
}

export type MigrateScore = {
  task: "migrate";
  parsed: boolean;
  error?: string;
  shapeOk: boolean;
  missingFiles: string[];
  extraFiles: string[];
  hits: number;
  stale: number;
  clean: boolean;
  headingsOk: boolean;
  allowPhrasesKept: boolean;
  wordRatio: number;
  lengthOk: boolean;
  pass: boolean;
};

function headings(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^#{1,6}\s+/.test(line));
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function scoreMigrate(
  responseText: string,
  files: CorpusFile[],
  vocabulary: { terms: Parameters<typeof checkVocabulary>[0]["terms"]; allow: Parameters<typeof checkVocabulary>[0]["allow"] },
): MigrateScore {
  const base: MigrateScore = {
    task: "migrate",
    parsed: false,
    shapeOk: false,
    missingFiles: [],
    extraFiles: [],
    hits: 0,
    stale: 0,
    clean: false,
    headingsOk: false,
    allowPhrasesKept: false,
    wordRatio: 0,
    lengthOk: false,
    pass: false,
  };
  const parsed = extractJson(responseText);
  if (!parsed.ok) return { ...base, error: parsed.error };
  const value = parsed.value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ...base, error: "response JSON is not an object" };
  }
  const rawFiles = (value as Record<string, unknown>).files;
  if (typeof rawFiles !== "object" || rawFiles === null || Array.isArray(rawFiles)) {
    return { ...base, error: "response is missing a files object" };
  }
  const returned: Record<string, string> = {};
  for (const [path, content] of Object.entries(rawFiles as Record<string, unknown>)) {
    if (typeof content !== "string") return { ...base, error: `file ${path} is not a string` };
    returned[path] = content;
  }
  const expectedPaths = files.map((file) => file.path);
  const missingFiles = expectedPaths.filter((path) => !(path in returned));
  const extraFiles = Object.keys(returned).filter((path) => !expectedPaths.includes(path));
  const rewritten: CorpusFile[] = expectedPaths.map((path) => ({ path, text: returned[path] ?? "" }));
  const { hits, stale } = checkVocabulary({ files: rewritten, terms: vocabulary.terms, allow: vocabulary.allow });
  const expectedHeadings = files.flatMap((file) => headings(file.text));
  const newHeadings = new Set(rewritten.flatMap((file) => headings(file.text)));
  const headingsOk = expectedHeadings.length > 0 && expectedHeadings.every((heading) => newHeadings.has(heading));
  const combined = rewritten.map((file) => normalize(file.text)).join("\n");
  const allowPhrasesKept =
    vocabulary.allow.length > 0 && vocabulary.allow.every((entry) => combined.includes(normalize(entry.phrase)));
  const originalWords = files.reduce((sum, file) => sum + wordCount(file.text), 0);
  const newWords = rewritten.reduce((sum, file) => sum + wordCount(file.text), 0);
  const wordRatio = originalWords > 0 ? Number((newWords / originalWords).toFixed(3)) : 0;
  const lengthOk = wordRatio >= 0.8 && wordRatio <= 1.25;
  const shapeOk = missingFiles.length === 0 && extraFiles.length === 0;
  const clean = hits.length === 0 && stale.length === 0;
  const pass = shapeOk && clean && headingsOk && allowPhrasesKept && lengthOk;
  return {
    ...base,
    parsed: true,
    shapeOk,
    missingFiles,
    extraFiles,
    hits: hits.length,
    stale: stale.length,
    clean,
    headingsOk,
    allowPhrasesKept,
    wordRatio,
    lengthOk,
    pass,
  };
}

type CatalogPrice = { prompt: number; completion: number };

async function fetchCatalog(): Promise<Map<string, CatalogPrice>> {
  const response = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`OpenRouter catalog HTTP ${response.status}`);
  const data: unknown = await response.json();
  const models = (data as { data?: unknown })?.data;
  if (!Array.isArray(models)) throw new Error("OpenRouter catalog returned no model array");
  const prices = new Map<string, CatalogPrice>();
  for (const item of models) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    const id = record.id;
    const pricing = record.pricing as Record<string, unknown> | undefined;
    if (typeof id !== "string" || !pricing) continue;
    const prompt = Number(pricing.prompt) * 1_000_000;
    const completion = Number(pricing.completion) * 1_000_000;
    if (Number.isFinite(prompt) && Number.isFinite(completion)) prices.set(id, { prompt, completion });
  }
  return prices;
}

export async function resolvePrices(offline: boolean): Promise<{ prices: Map<string, Price>; source: string }> {
  const prices = new Map<string, Price>();
  if (!offline) {
    try {
      const catalog = await fetchCatalog();
      for (const model of MODELS) {
        const live = catalog.get(model.id);
        if (live && live.prompt > 0 && live.completion > 0) prices.set(model.id, live);
      }
      if (prices.size === MODELS.length) return { prices, source: "OpenRouter catalog (live)" };
    } catch {
      // fall through to the recorded prices
    }
  }
  for (const model of MODELS) prices.set(model.id, model.fallback);
  return { prices, source: "recorded 2026-12-16 fallback prices" };
}

export type EvalPlan = {
  calls: number;
  rows: Array<{
    model: string;
    label: string;
    price: Price;
    inputTokens: number;
    maxOutputTokens: number;
    calls: number;
    expectedCost: number;
    worstCost: number;
  }>;
  totalExpected: number;
  totalWorst: number;
};

export function buildPlan(
  prices: Map<string, Price>,
  prompts: Array<{ model: ModelSpec; messages: ChatMessage[] }>,
  models: readonly ModelSpec[] = MODELS,
): EvalPlan {
  const rows: EvalPlan["rows"] = [];
  for (const model of models) {
    const modelPrompts = prompts.filter((entry) => entry.model.id === model.id);
    const inputTokens = modelPrompts.reduce((sum, entry) => sum + estimateTokens(entry.messages), 0);
    const price = prices.get(model.id) ?? model.fallback;
    const calls = modelPrompts.length;
    const expectedCost = (inputTokens * price.prompt + calls * EXPECTED_OUTPUT_TOKENS * price.completion) / 1_000_000;
    const worstCost =
      (inputTokens * price.prompt + calls * model.maxOutputTokens * price.completion) / 1_000_000;
    rows.push({
      model: model.id,
      label: model.label,
      price,
      inputTokens,
      maxOutputTokens: model.maxOutputTokens,
      calls,
      expectedCost,
      worstCost,
    });
  }
  return {
    calls: rows.reduce((sum, row) => sum + row.calls, 0),
    rows,
    totalExpected: rows.reduce((sum, row) => sum + row.expectedCost, 0),
    totalWorst: rows.reduce((sum, row) => sum + row.worstCost, 0),
  };
}

type Usage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  cost?: number;
  completion_tokens_details?: { reasoning_tokens?: number };
};

function costOf(usage: Usage, price: Price): number {
  if (typeof usage.cost === "number" && Number.isFinite(usage.cost)) return usage.cost;
  return ((usage.prompt_tokens ?? 0) * price.prompt + (usage.completion_tokens ?? 0) * price.completion) / 1_000_000;
}

async function callModel(
  model: ModelSpec,
  messages: ChatMessage[],
  apiKey: string,
): Promise<{ text: string; usage: Usage; finishReason?: string }> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Title": "vocab-skill-eval",
    },
    body: JSON.stringify({
      model: model.id,
      messages,
      temperature: 0,
      max_tokens: model.maxOutputTokens,
      reasoning: model.reasoning,
    }),
    signal: AbortSignal.timeout(90_000),
  });
  const raw = await response.text();
  if (!response.ok) {
    throw new Error(`OpenRouter ${model.id} HTTP ${response.status}: ${raw.slice(0, 300)}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`OpenRouter ${model.id} returned invalid JSON`);
  }
  const record = data as Record<string, unknown>;
  const choices = record.choices;
  if (!Array.isArray(choices) || choices.length === 0) throw new Error(`OpenRouter ${model.id} returned no choices`);
  const choice = choices[0] as Record<string, unknown>;
  const message = choice.message as Record<string, unknown> | undefined;
  const content = message?.content;
  const text =
    typeof content === "string"
      ? content
      : Array.isArray(content)
        ? content
            .map((part) => (typeof part === "object" && part !== null ? String((part as Record<string, unknown>).text ?? "") : ""))
            .join("")
        : "";
  const usage = (record.usage as Usage | undefined) ?? {};
  return { text, usage, finishReason: typeof choice.finish_reason === "string" ? choice.finish_reason : undefined };
}

type ResultRecord = {
  model: string;
  task: TaskName;
  condition: Condition;
  ok: boolean;
  skipped?: boolean;
  error?: string;
  finishReason?: string;
  text?: string;
  usage?: Usage;
  costUsd?: number;
  score?: AuthorScore | MigrateScore;
};

function formatUsd(value: number): string {
  return `$${value.toFixed(4)}`;
}

function renderReport(records: ResultRecord[], modelLabels: Record<string, string>, budget: number, spent: number, started: string): string {
  const lines: string[] = [
    "# agents-vocabulary skill eval",
    "",
    `Started ${started}. Budget ${formatUsd(budget)}; modeled spend ${formatUsd(spent)}.`,
    "",
    "## Summary",
    "",
    "| Model | Task | Condition | Pass | Cost | Detail |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const record of records) {
    const detail = record.skipped
      ? "skipped (budget)"
      : record.error
        ? `error: ${record.error.replace(/\s+/g, " ").slice(0, 100)}`
        : record.task === "author"
          ? `clusters ${(record.score as AuthorScore).clustersPassed}/5, aliases ${(record.score as AuthorScore).aliasesRetired}/${(record.score as AuthorScore).aliasesTotal}, safe retired ${(record.score as AuthorScore).safeRetired.length}, stale ${(record.score as AuthorScore).staleAllows}, score ${(record.score as AuthorScore).score}`
          : `clean ${(record.score as MigrateScore).clean}, headings ${(record.score as MigrateScore).headingsOk}, allows ${(record.score as MigrateScore).allowPhrasesKept}, ratio ${(record.score as MigrateScore).wordRatio}`;
    lines.push(
      `| ${modelLabels[record.model] ?? record.model} | ${record.task} | ${record.condition} | ${record.score?.pass === true ? "yes" : record.skipped ? "skipped" : "no"} | ${record.costUsd !== undefined ? formatUsd(record.costUsd) : "—"} | ${detail} |`,
    );
  }
  lines.push("", "Raw responses and full scores are in `results.json` in the same directory.", "");
  return lines.join("\n");
}

async function loadVocabForMigrate(path: string): Promise<{ raw: string; config: ReturnType<typeof validateConfig> }> {
  const raw = await readFile(path, "utf8");
  const config = validateConfig(JSON.parse(raw), path);
  return { raw, config };
}

export async function main(argv: string[]): Promise<number> {
  const run = argv.includes("--run");
  const offline = argv.includes("--offline");
  const budgetArgIndex = argv.indexOf("--budget-usd");
  const budgetRaw = budgetArgIndex === -1 ? undefined : argv[budgetArgIndex + 1];
  const budget = budgetRaw === undefined ? 1 : Number(budgetRaw);
  if (run && (budgetRaw === undefined || !Number.isFinite(budget) || budget <= 0)) {
    console.error("eval: --run requires --budget-usd <positive number>");
    return 1;
  }
  const modelsArgIndex = argv.indexOf("--models");
  const modelsRaw = modelsArgIndex === -1 ? undefined : argv[modelsArgIndex + 1];
  const selectedIds = modelsRaw ? modelsRaw.split(",").map((id) => id.trim()).filter(Boolean) : MODELS.map((m) => m.id);
  const unknownIds = selectedIds.filter((id) => !MODELS.some((m) => m.id === id));
  if (unknownIds.length > 0) {
    console.error(`eval: unknown model(s): ${unknownIds.join(", ")}`);
    return 1;
  }
  const models = MODELS.filter((model) => selectedIds.includes(model.id));
  const files = await loadCorpusFiles();
  const vocabulary = await loadVocabForMigrate(join(FIXTURE_DIR, "vocabulary.json"));
  const tasks: TaskName[] = ["author", "migrate"];
  const conditions: Condition[] = ["baseline", "skill"];
  const prompts: Array<{ model: ModelSpec; task: TaskName; condition: Condition; messages: ChatMessage[] }> = [];
  for (const model of models) {
    for (const task of tasks) {
      for (const condition of conditions) {
        prompts.push({
          model,
          task,
          condition,
          messages: buildMessages(task, condition, files, vocabulary.raw.trim()),
        });
      }
    }
  }
  const { prices, source } = await resolvePrices(offline);
  const plan = buildPlan(
    prices,
    prompts.map((entry) => ({ model: entry.model, messages: entry.messages })),
    models,
  );
  console.log(`Prices: ${source}`);
  console.log(
    `Plan: ${models.length} models × ${tasks.length} tasks × ${conditions.length} conditions = ${plan.calls} calls`,
  );
  console.log("");
  console.log("| Model | Input tokens | Max out | Price $/M in/out | Expected cost | Worst-case cost |");
  console.log("| --- | ---: | ---: | ---: | ---: | ---: |");
  for (const row of plan.rows) {
    console.log(
      `| ${row.label} | ${row.inputTokens} | ${row.maxOutputTokens} | ${row.price.prompt.toFixed(2)} / ${row.price.completion.toFixed(2)} | ${formatUsd(row.expectedCost)} | ${formatUsd(row.worstCost)} |`,
    );
  }
  console.log("");
  console.log(`Total expected: ${formatUsd(plan.totalExpected)}; worst-case: ${formatUsd(plan.totalWorst)}`);
  const keyPresent = (process.env.OPENROUTER_API_KEY ?? "").length > 0;
  console.log(`OPENROUTER_API_KEY: ${keyPresent ? "present" : "absent"}`);

  if (!run) {
    console.log("");
    console.log("Dry run only: no completions sent, nothing spent.");
    console.log("To run: bun run eval --run --budget-usd <approved-budget>");
    return 0;
  }

  const apiKey = process.env.OPENROUTER_API_KEY ?? "";
  if (!apiKey) {
    console.error("eval: OPENROUTER_API_KEY is not set");
    return 1;
  }
  if (plan.totalWorst > budget) {
    console.error(
      `eval: worst-case cost ${formatUsd(plan.totalWorst)} exceeds budget ${formatUsd(budget)}; raise --budget-usd or choose cheaper models`,
    );
    return 1;
  }
  const started = new Date();
  const stamp = started.toISOString().replace(/[:.]/g, "-");
  const outDir = join(RESULTS_DIR, stamp);
  await mkdir(outDir, { recursive: true });
  const modelLabels = Object.fromEntries(MODELS.map((model) => [model.id, `${model.label} (${model.id})`]));
  const records: ResultRecord[] = [];
  let spent = 0;

  outer: for (const entry of prompts) {
    const price = prices.get(entry.model.id) ?? entry.model.fallback;
    const promptEstimate = estimateTokens(entry.messages);
    const worst = (promptEstimate * price.prompt + entry.model.maxOutputTokens * price.completion) / 1_000_000;
    if (spent + worst > budget) {
      records.push({
        model: entry.model.id,
        task: entry.task,
        condition: entry.condition,
        ok: false,
        skipped: true,
        error: "budget cap",
      });
      continue;
    }
    try {
      const { text, usage, finishReason } = await callModel(entry.model, entry.messages, apiKey);
      const cost = costOf(usage, price);
      spent += cost;
      if (!text) {
        const message = `empty message (finish_reason=${finishReason ?? "?"})`;
        records.push({
          model: entry.model.id,
          task: entry.task,
          condition: entry.condition,
          ok: false,
          error: message,
          finishReason,
          usage,
          costUsd: Number(cost.toFixed(6)),
        });
        console.log(
          `error: ${entry.model.label} ${entry.task} ${entry.condition} — ${message} cost=${formatUsd(cost)} spent=${formatUsd(spent)}`,
        );
        continue;
      }
      const score =
        entry.task === "author"
          ? scoreAuthor(text, files)
          : scoreMigrate(text, files, { terms: vocabulary.config.terms, allow: vocabulary.config.allow });
      records.push({
        model: entry.model.id,
        task: entry.task,
        condition: entry.condition,
        ok: true,
        finishReason,
        text,
        usage,
        costUsd: Number(cost.toFixed(6)),
        score,
      });
      console.log(
        `done: ${entry.model.label} ${entry.task} ${entry.condition} — pass=${score.pass} cost=${formatUsd(cost)} spent=${formatUsd(spent)}`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      records.push({
        model: entry.model.id,
        task: entry.task,
        condition: entry.condition,
        ok: false,
        error: message,
      });
      console.log(`error: ${entry.model.label} ${entry.task} ${entry.condition} — ${message}`);
      if (/HTTP (401|403)/.test(message)) break outer;
    }
    await writeFile(join(outDir, "results.json"), JSON.stringify({ started: started.toISOString(), budget, spent, records }, null, 2));
  }

  await writeFile(join(outDir, "results.json"), JSON.stringify({ started: started.toISOString(), budget, spent, records }, null, 2));
  const report = renderReport(records, modelLabels, budget, spent, started.toISOString());
  await writeFile(join(outDir, "report.md"), report);
  console.log("");
  console.log(report);
  console.log(`Saved results to ${outDir}`);
  const failed = records.some((record) => !record.ok);
  return failed ? 1 : 0;
}

if (import.meta.main) {
  main(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((error: unknown) => {
      console.error(`eval: ${error instanceof Error ? error.message : String(error)}`);
      process.exit(1);
    });
}
