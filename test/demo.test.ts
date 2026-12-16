import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const REPO = join(import.meta.dir, "..");
const CLI = join(REPO, "src", "cli.ts");

describe("examples/demo", () => {
  test("the demo project passes check and table --check, with the archive excluded", () => {
    const config = join(REPO, "examples", "demo", "vocabulary.json");
    const archive = join(
      REPO,
      "examples",
      "demo",
      "openspec",
      "changes",
      "archive",
      "2026-01-01-old",
      "proposal.md",
    );
    const archiveText = readFileSync(archive, "utf8");
    expect(archiveText).toContain("theme");
    expect(archiveText).toContain("Template");
    expect(archiveText).toContain("sample content");

    const parsedConfig = JSON.parse(readFileSync(config, "utf8"));
    expect(parsedConfig.corpus).toEqual(["openspec/**/*.md"]);
    expect(new Bun.Glob("openspec/**/*.md").match("openspec/changes/archive/2026-01-01-old/proposal.md")).toBe(true);
    expect(parsedConfig.terms.find((term: { canonical: string }) => term.canonical === "mold").retires).not.toContain(
      "meta-template",
    );

    const check = Bun.spawnSync(["bun", CLI, "check", "--config", config], { cwd: REPO, stdout: "pipe", stderr: "pipe" });
    expect(check.exitCode).toBe(0);
    expect(check.stdout.toString()).toContain("clean");

    const json = Bun.spawnSync(["bun", CLI, "check", "--config", config, "--json"], {
      cwd: REPO,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(json.exitCode).toBe(0);
    expect(JSON.parse(json.stdout.toString())).toMatchObject({ ok: true, files: 1, hits: [], stale: [] });

    const table = Bun.spawnSync(
      ["bun", CLI, "table", "--check", join(REPO, "examples", "demo", "AGENTS.md"), "--config", config],
      { cwd: REPO, stdout: "pipe", stderr: "pipe" },
    );
    expect(table.exitCode).toBe(0);
    expect(table.stdout.toString()).toContain("is in sync");
  });
});
