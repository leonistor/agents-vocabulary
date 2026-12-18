/**
 * Publishes OpenSpec's own facts as STATUS.md and keeps the hand-written ROADMAP.md seal honest.
 *
 * `bun run status` regenerates STATUS.md and exits 1 while the roadmap is behind the newest
 * archive, 2 when an input cannot be gathered, 0 when clean. `bun run status --check` is the
 * read-only form used by the pre-commit guard.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SUMMARY_LIMIT = 120;
const CLI_TIMEOUT_MS = 60_000;

export type Runner = (args: string[]) => string;

export type Options = {
  root?: string;
  run?: Runner;
  now?: () => Date;
  write?: (path: string, text: string) => void;
  log?: (message: string) => void;
  error?: (message: string) => void;
  check?: boolean;
};

type ListedChange = {
  name: string;
  archived: boolean;
  status?: string;
  completedTasks?: number;
  totalTasks?: number;
};

type StatusChange = {
  changeName: string;
  nextSteps?: string[];
};

export type Facts = {
  active: ListedChange[];
  archives: ListedChange[];
  specs: { id: string; requirements: number; summary: string }[];
  summaries: Record<string, string>;
  statuses: StatusChange[];
  validation: { items: number; passed: number; failed: number };
  roadmap: string;
  seal: string | null;
  newestArchive: string | null;
};

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** A stable first sentence, capped at a word boundary. No model: a slice of what was written. */
export function firstSentence(text: string): string {
  const line = (text || "").replace(/\s+/g, " ").trim();
  if (!line) return "";
  const stop = line.indexOf(". ");
  let out = stop === -1 ? line : line.slice(0, stop + 1);
  if (out.length > SUMMARY_LIMIT) {
    const head = out.slice(0, SUMMARY_LIMIT + 1);
    const cut = head.lastIndexOf(" ");
    out = `${(cut > 0 ? head.slice(0, cut) : head).replace(/[\s,.;:]+$/, "")}…`;
  }
  return out;
}

/** Body of the first level-two section with the given heading. */
export function section(text: string, heading: string): string {
  const lines = text.split(/\r?\n/);
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const title = new RegExp(`^##\\s+${escaped}\\s*$`);
  const start = lines.findIndex((line) => title.test(line.trim()));
  if (start === -1) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s/.test(line.trim()));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
}

function bullets(text: string, heading: string): string[] {
  return section(text, heading)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, ""));
}

function dateOf(name: string | null): string | null {
  if (!name) return null;
  return name.match(/^(\d{4}-\d{2}-\d{2})-/)?.[1] ?? null;
}

function cell(text: string): string {
  return text.replace(/\|/g, "\\|");
}

function parseJson(raw: string, field: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || !Array.isArray((parsed as Record<string, unknown>)[field])) {
    throw new Error(`openspec --json did not return a ${field} array`);
  }
  return parsed as Record<string, unknown>;
}

/** Collect every input; throw on any failure so no partial STATUS.md is published. */
export function gather(root: string, run: Runner): Facts {
  const listed = parseJson(run(["list", "--all", "--json"]), "changes").changes as ListedChange[];
  const specList = parseJson(run(["list", "--specs", "--json"]), "specs").specs as {
    id: string;
    requirementCount: number;
  }[];
  const statusList = parseJson(run(["status", "--all", "--json"]), "changes").changes as StatusChange[];
  const validationJson: unknown = JSON.parse(run(["validate", "--all", "--strict", "--json"]));
  const totals = (validationJson as { summary?: { totals?: Record<string, number> } })?.summary?.totals;
  if (!totals || typeof totals.items !== "number") {
    throw new Error("openspec validate --all --strict --json did not return summary.totals");
  }

  const roadmapPath = join(root, "ROADMAP.md");
  if (!existsSync(roadmapPath)) throw new Error("ROADMAP.md is missing");
  const roadmap = readFileSync(roadmapPath, "utf8");
  const seal = roadmap.match(/^roadmap_through:\s*(\S+)\s*$/m)?.[1] ?? null;

  const archives = listed
    .filter((change) => change.archived)
    .sort((a, b) => compare(dateOf(b.name) ?? "", dateOf(a.name) ?? "") || compare(b.name, a.name));
  const active = listed.filter((change) => !change.archived);

  const readWhy = (name: string, archived: boolean): string => {
    const path = archived
      ? join(root, "openspec", "changes", "archive", name, "proposal.md")
      : join(root, "openspec", "changes", name, "proposal.md");
    return existsSync(path) ? firstSentence(section(readFileSync(path, "utf8"), "Why")) : "";
  };
  const summaries: Record<string, string> = {};
  for (const change of [...active, ...archives]) summaries[change.name] = readWhy(change.name, change.archived);

  const specs = specList.map((spec) => {
    const path = join(root, "openspec", "specs", spec.id, "spec.md");
    const purpose = existsSync(path) ? firstSentence(section(readFileSync(path, "utf8"), "Purpose")) : "";
    return { id: spec.id, requirements: spec.requirementCount, summary: purpose };
  });

  return {
    active,
    archives,
    specs,
    summaries,
    statuses: statusList,
    validation: { items: totals.items, passed: totals.passed ?? 0, failed: totals.failed ?? 0 },
    roadmap,
    seal,
    newestArchive: archives[0]?.name ?? null,
  };
}

export function derive(facts: Facts): { state: string; stale: boolean } {
  const sealDate = dateOf(facts.seal);
  const newestDate = dateOf(facts.newestArchive);
  const stale = !sealDate || (!!newestDate && sealDate < newestDate);
  if (stale) return { state: "roadmap-stale", stale };
  if (facts.active.length > 0) return { state: "in-flight", stale };
  if (bullets(facts.roadmap, "Next").length > 0) return { state: "ready-to-open", stale };
  if (bullets(facts.roadmap, "Waiting on a measurement").length > 0) {
    return { state: "awaiting-owner-decision", stale };
  }
  return { state: "nothing-active", stale };
}

export function render(facts: Facts, state: string, generated: string): string {
  const requirements = facts.specs.reduce((sum, spec) => sum + spec.requirements, 0);
  const lines: string[] = [
    "<!-- Generated by `bun run status`. Do not edit: change the inputs or the generator. -->",
    "",
    "# agents-vocabulary — status",
    "",
    `**State: \`${state}\`** — ${facts.active.length} active change(s): ${facts.active.map((c) => `\`${c.name}\``).join(", ") || "none"}. Run \`openspec status --all\`.`,
    "",
    `Generated ${generated}; regenerate with \`bun run status\`.`,
    "",
  ];
  if (state === "roadmap-stale") {
    lines.push(
      `Seal \`roadmap_through: ${facts.seal ?? "(missing)"}\` is behind newest archive \`${facts.newestArchive ?? "(none)"}\`.`,
      "",
    );
  }

  lines.push(`## Capabilities — ${facts.specs.length} specs, ${requirements} requirements`, "");
  if (facts.specs.length) {
    lines.push("| Spec | What it is | Requirements |", "| --- | --- | --- |");
    for (const spec of [...facts.specs].sort((a, b) => compare(a.id, b.id))) {
      lines.push(`| \`${spec.id}\` | ${cell(spec.summary)} | ${spec.requirements} |`);
    }
  } else {
    lines.push("_No specs._");
  }

  lines.push("", `## In flight — ${facts.active.length}`, "");
  for (const change of facts.active) {
    const status = facts.statuses.find((entry) => entry.changeName === change.name);
    const tasks = `${change.completedTasks ?? 0}/${change.totalTasks ?? 0}`;
    const next = status?.nextSteps?.[0] ?? "";
    lines.push(
      `- \`${change.name}\` — ${cell(facts.summaries[change.name] ?? "")} Tasks ${tasks}.${next ? ` Next: ${cell(firstSentence(next))}` : ""}`,
    );
  }
  if (!facts.active.length) lines.push("_None._");

  lines.push("", `## Shipped — ${facts.archives.length} archives, newest first`, "");
  if (facts.archives.length) {
    lines.push("| Date | Change | Tasks | Why |", "| --- | --- | --- | --- |");
    for (const archive of facts.archives) {
      lines.push(
        `| ${dateOf(archive.name) ?? "?"} | \`${archive.name}\` | ${archive.completedTasks ?? 0}/${archive.totalTasks ?? 0} | ${cell(facts.summaries[archive.name] ?? "")} |`,
      );
    }
  } else {
    lines.push("_No archives._");
  }

  lines.push(
    "",
    "## Validation",
    "",
    `${facts.validation.passed}/${facts.validation.items} items pass \`openspec validate --all --strict\` (${facts.validation.failed} failed).`,
    "",
  );
  return lines.join("\n");
}

/** The generated-on line is the only volatile text; exclude it from idempotence comparison. */
export function withoutGenerated(text: string): string {
  return text
    .split(/\r?\n/)
    .filter((line) => !/^Generated\s/.test(line))
    .join("\n");
}

function productionRun(root: string): Runner {
  return (args) => {
    const result = spawnSync("openspec", args, { cwd: root, encoding: "utf8", timeout: CLI_TIMEOUT_MS });
    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(`openspec ${args.join(" ")} failed (${result.status}): ${(result.stderr || "").trim()}`);
    }
    return result.stdout;
  };
}

export function main(options: Options = {}): number {
  const root = options.root ?? process.cwd();
  const run = options.run ?? productionRun(root);
  const now = options.now ?? (() => new Date());
  const write = options.write ?? ((path: string, text: string) => writeFileSync(path, text));
  const log = options.log ?? console.log;
  const error = options.error ?? console.error;
  const check = options.check ?? process.argv.includes("--check");

  let facts: Facts;
  try {
    facts = gather(root, run);
  } catch (cause) {
    error(`status: cannot gather OpenSpec inputs: ${cause instanceof Error ? cause.message : String(cause)}`);
    return 2;
  }

  const { state, stale } = derive(facts);
  const document = render(facts, state, now().toISOString());
  const target = join(root, "STATUS.md");
  const previous = existsSync(target) ? readFileSync(target, "utf8") : "";
  if (!check && withoutGenerated(previous) !== withoutGenerated(document)) write(target, document);
  log(
    stale
      ? `status: ${state} — seal ${facts.seal ?? "(missing)"} behind newest archive ${facts.newestArchive ?? "(none)"}`
      : `status: ${state}`,
  );
  return stale ? 1 : 0;
}

if (import.meta.main) process.exit(main());
