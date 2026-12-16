import { describe, expect, test } from "bun:test";
import { join } from "node:path";

const REPO = join(import.meta.dir, "..");
const CLI = join(REPO, "src", "cli.ts");

describe("examples/demo", () => {
  test("the demo project passes check and table --check", () => {
    const config = join(REPO, "examples", "demo", "vocabulary.json");
    const check = Bun.spawnSync(["bun", CLI, "check", "--config", config], { cwd: REPO, stdout: "pipe", stderr: "pipe" });
    expect(check.exitCode).toBe(0);
    expect(check.stdout.toString()).toContain("clean");

    const table = Bun.spawnSync(
      ["bun", CLI, "table", "--check", join(REPO, "examples", "demo", "AGENTS.md"), "--config", config],
      { cwd: REPO, stdout: "pipe", stderr: "pipe" },
    );
    expect(table.exitCode).toBe(0);
    expect(table.stdout.toString()).toContain("is in sync");
  });
});
