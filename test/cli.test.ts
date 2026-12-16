import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CLI = join(import.meta.dir, "..", "src", "cli.ts");
let root: string;

function run(...args: string[]) {
  const result = Bun.spawnSync(["bun", CLI, ...args], { cwd: root, stdout: "pipe", stderr: "pipe" });
  return {
    code: result.exitCode,
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString(),
  };
}

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), "vocab-cli-"));
  await mkdir(join(root, "openspec", "specs", "demo"), { recursive: true });
  await writeFile(
    join(root, "vocabulary.json"),
    JSON.stringify(
      {
        corpus: ["openspec/specs/**/*.md"],
        terms: [
          { canonical: "mold", means: "the design unit", retires: ["theme", "template"] },
          { canonical: "view" },
        ],
        allow: [{ phrase: "not from a template literal", reason: "JavaScript term" }],
      },
      null,
      2,
    ),
  );
  await writeFile(
    join(root, "openspec", "specs", "demo", "spec.md"),
    "# Demo\n\nIt is not from a template literal. The mold SHALL ship.\n",
  );
  await writeFile(
    join(root, "AGENTS.md"),
    [
      "# Agents",
      "",
      "## Vocabulary",
      "",
      "| canonical | means | retires | notes |",
      "| --- | --- | --- | --- |",
      "| **mold** | the design unit | *theme*, *template* |  |",
      "| **view** | — | — |  |",
      "",
      "Kept on purpose: records.",
      "",
    ].join("\n"),
  );
  await writeFile(join(root, "docs.md"), "A theme here and a template there.\n");
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("vocab CLI", () => {
  test("check is clean when the only retired words are inside an allowed phrase", () => {
    const result = run("check");
    expect(result.code).toBe(0);
    expect(result.stdout).toContain("vocab check:");
    expect(result.stdout).toContain("clean");
    const json = run("check", "--json");
    expect(json.code).toBe(0);
    expect(JSON.parse(json.stdout)).toMatchObject({ ok: true, files: 1, hits: [], stale: [] });
  });

  test("check fails on an unrecorded retired word with path:line: word and leaves no report of a clean run", async () => {
    await writeFile(join(root, "openspec", "specs", "demo", "bad.md"), "line one\nThe templates SHALL grow.\n");
    const result = run("check");
    expect(result.code).toBe(1);
    expect(result.stdout).toContain("openspec/specs/demo/bad.md:2: templates");
    expect(result.stdout).toContain("1 unrecorded hit(s)");
    expect(result.stdout).not.toContain("clean");
    await rm(join(root, "openspec", "specs", "demo", "bad.md"));
  });

  test("check fails on a stale allow entry", async () => {
    const configPath = join(root, "vocabulary.json");
    const config = JSON.parse(await readFile(configPath, "utf8"));
    config.allow.push({ phrase: "a phrase that never appears", reason: "kept for a test" });
    await writeFile(configPath, JSON.stringify(config));
    const result = run("check");
    expect(result.code).toBe(1);
    expect(result.stdout).toContain('stale allow entry: "a phrase that never appears"');
    config.allow.pop();
    await writeFile(configPath, JSON.stringify(config));
  });

  test("check fails when the corpus matches no files", async () => {
    const otherDir = await mkdtemp(join(tmpdir(), "vocab-empty-"));
    await writeFile(
      join(otherDir, "vocabulary.json"),
      JSON.stringify({ corpus: ["nowhere/**/*.md"], terms: [{ canonical: "mold" }] }),
    );
    const result = Bun.spawnSync(["bun", CLI, "check"], { cwd: otherDir, stdout: "pipe", stderr: "pipe" });
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain("corpus matched no files");
    await rm(otherDir, { recursive: true, force: true });
  });

  test("table prints the table, checks a file, and reports drift", async () => {
    const printed = run("table");
    expect(printed.code).toBe(0);
    expect(printed.stdout).toContain("| **mold** | the design unit | *theme*, *template* |  |");

    const synced = run("table", "--check", "AGENTS.md");
    expect(synced.code).toBe(0);
    expect(synced.stdout).toContain("is in sync");

    await writeFile(join(root, "AGENTS.md"), (await readFile(join(root, "AGENTS.md"), "utf8")).replace("the design unit", "old"));
    const drifted = run("table", "--check", "AGENTS.md");
    expect(drifted.code).toBe(1);
    expect(drifted.stderr).toContain("out of sync");
  });

  test("table --write repairs the table in place", async () => {
    const written = run("table", "--write", "AGENTS.md");
    expect(written.code).toBe(0);
    expect(run("table", "--check", "AGENTS.md").code).toBe(0);
    const text = await readFile(join(root, "AGENTS.md"), "utf8");
    expect(text).toContain("Kept on purpose: records.");
  });

  test("spread counts per tree with --json", () => {
    const result = run("spread", "theme", "--json");
    expect(result.code).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed[0].word).toBe("theme");
    expect(parsed[0].total).toBeGreaterThan(0);
  });

  test("usage and unknown commands fail clearly", () => {
    const help = run("help");
    expect(help.code).toBe(0);
    expect(help.stdout).toContain("vocab check");
    const unknown = run("nonsense");
    expect(unknown.code).toBe(1);
    expect(unknown.stderr).toContain("unknown command");
    const badLimit = run("synonyms", "x", "--limit", "0");
    expect(badLimit.code).toBe(1);
    expect(badLimit.stderr).toContain("--limit");
  });
});
