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

  test("rejects inapplicable, unknown and empty flags", () => {
    const tableJson = run("table", "--json");
    expect(tableJson.code).toBe(1);
    expect(tableJson.stderr).toContain("table does not accept --json");
    expect(tableJson.stderr).toContain("Usage:");

    const checkWrite = run("check", "--write", "x");
    expect(checkWrite.code).toBe(1);
    expect(checkWrite.stderr).toContain("check does not accept --write");

    const spreadLimit = run("spread", "theme", "--limit", "5");
    expect(spreadLimit.code).toBe(1);
    expect(spreadLimit.stderr).toContain("spread does not accept --limit");

    const lookupConfig = run("synonyms", "x", "--config", "x");
    expect(lookupConfig.code).toBe(1);
    expect(lookupConfig.stderr).toContain("synonyms does not accept --config");

    const helpJson = run("help", "--json");
    expect(helpJson.code).toBe(1);
    expect(helpJson.stderr).toContain("help does not accept --json");

    const unknown = run("check", "--bogus");
    expect(unknown.code).toBe(1);
    expect(unknown.stderr).toContain("unknown option: --bogus");

    const unknownShort = run("check", "-x");
    expect(unknownShort.code).toBe(1);
    expect(unknownShort.stderr).toContain("unknown option: -x");

    const unknownEquals = run("check", "--bogus=1");
    expect(unknownEquals.code).toBe(1);
    expect(unknownEquals.stderr).toContain("unknown option: --bogus=1");

    const emptyEquals = run("check", "--config=");
    expect(emptyEquals.code).toBe(1);
    expect(emptyEquals.stderr).toContain("--config needs a value");

    const emptyValue = run("check", "--config", "");
    expect(emptyValue.code).toBe(1);
    expect(emptyValue.stderr).toContain("--config needs a value");

    const missingValue = run("check", "--config");
    expect(missingValue.code).toBe(1);
    expect(missingValue.stderr).toContain("--config needs a value");
  });

  test("accepts --flag=value, rejects extra positionals, and keeps global help", () => {
    const configPath = join(root, "vocabulary.json");
    const check = run("check", `--config=${configPath}`);
    expect(check.code).toBe(0);
    expect(check.stdout).toContain("clean");

    const table = run("table", "--check=AGENTS.md", `--config=${configPath}`);
    expect(table.code).toBe(0);
    expect(table.stdout).toContain("is in sync");

    const badLimit = run("synonyms", "x", "--limit=0");
    expect(badLimit.code).toBe(1);
    expect(badLimit.stderr).toContain("--limit must be an integer from 1 to 100");

    const helpExtra = run("help", "foo");
    expect(helpExtra.code).toBe(1);
    expect(helpExtra.stderr).toContain("help takes no positional arguments");

    const checkExtra = run("check", "extra");
    expect(checkExtra.code).toBe(1);
    expect(checkExtra.stderr).toContain("check takes no positional arguments");

    const tableExtra = run("table", "extra");
    expect(tableExtra.code).toBe(1);
    expect(tableExtra.stderr).toContain("table takes no positional arguments");

    const lookupExtra = run("neighbours", "a", "b");
    expect(lookupExtra.code).toBe(1);
    expect(lookupExtra.stderr).toContain("neighbours needs exactly one word or quoted phrase");

    const lookupMissing = run("synonyms");
    expect(lookupMissing.code).toBe(1);
    expect(lookupMissing.stderr).toContain("synonyms needs exactly one word or quoted phrase");

    const globalHelp = run("table", "--help");
    expect(globalHelp.code).toBe(0);
    expect(globalHelp.stdout).toContain("Usage:");
    const shortHelp = run("check", "-h");
    expect(shortHelp.code).toBe(0);
    expect(shortHelp.stdout).toContain("Usage:");
  });

  test("spread rejects missing, empty and whitespace-only queries", () => {
    for (const args of [[], [""], ["   "]]) {
      const result = run("spread", ...args);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain("spread needs at least one non-empty word or phrase");
    }
  });

  test("failed check --json keeps the JSON shape", async () => {
    const bad = join(root, "openspec", "specs", "demo", "bad-json.md");
    await writeFile(bad, "line one\nThe templates SHALL grow.\n");
    try {
      const result = run("check", "--json");
      expect(result.code).toBe(1);
      const parsed = JSON.parse(result.stdout);
      expect(parsed.ok).toBe(false);
      expect(parsed.hits).toEqual([{ path: "openspec/specs/demo/bad-json.md", line: 2, word: "templates" }]);
      expect(parsed.stale).toEqual([]);
    } finally {
      await rm(bad, { force: true });
    }
  });

  test("check text output collapses whitespace in a matched phrase while JSON keeps it raw", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vocab-cli-wrap-"));
    try {
      await writeFile(
        join(dir, "vocabulary.json"),
        JSON.stringify({ corpus: ["spec.md"], terms: [{ canonical: "mold", retires: ["design package"] }] }),
      );
      await writeFile(join(dir, "spec.md"), "The design\npackage SHALL stay.\n");
      const text = Bun.spawnSync(["bun", CLI, "check"], { cwd: dir, stdout: "pipe", stderr: "pipe" });
      expect(text.exitCode).toBe(1);
      expect(text.stdout.toString()).toContain("spec.md:1: design package");
      const json = Bun.spawnSync(["bun", CLI, "check", "--json"], { cwd: dir, stdout: "pipe", stderr: "pipe" });
      expect(json.exitCode).toBe(1);
      expect(JSON.parse(json.stdout.toString()).hits[0]).toEqual({
        path: "spec.md",
        line: 1,
        word: "design\npackage",
      });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("table reports a missing target file clearly", () => {
    const check = run("table", "--check", "missing.md");
    expect(check.code).toBe(1);
    expect(check.stderr).toContain("cannot read missing.md");
    expect(check.stderr).not.toContain("config not found");

    const write = run("table", "--write", "missing.md");
    expect(write.code).toBe(1);
    expect(write.stderr).toContain("cannot read missing.md");
  });

  test("table --write does not modify a file without a vocabulary table", async () => {
    const file = join(root, "no-table.md");
    const original = "# Nothing\n\nJust prose.\n";
    await writeFile(file, original);
    try {
      const result = run("table", "--write", "no-table.md");
      expect(result.code).toBe(1);
      expect(result.stderr).toContain("no vocabulary table found");
      expect(await readFile(file, "utf8")).toBe(original);
    } finally {
      await rm(file, { force: true });
    }
  });

  test("table --write skips an already synchronised file", async () => {
    const before = await readFile(join(root, "AGENTS.md"), "utf8");
    const result = run("table", "--write", "AGENTS.md");
    expect(result.code).toBe(0);
    expect(result.stdout).toContain("is already in sync");
    expect(await readFile(join(root, "AGENTS.md"), "utf8")).toBe(before);
  });
});
