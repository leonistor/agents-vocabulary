import { describe, expect, test } from "bun:test";
import { join } from "node:path";

const REPO = join(import.meta.dir, "..");
const CLI = join(REPO, "src", "cli.ts");

function run(...args: string[]) {
  return Bun.spawnSync(["bun", CLI, ...args], { cwd: REPO, stdout: "pipe", stderr: "pipe" });
}

describe("real-glossary examples", () => {
  for (const name of ["servers", "twenty", "yazi", "fastapi", "traefik", "demo"]) {
    test(`examples/${name} passes check and table --check`, () => {
      const config = join(REPO, "examples", name, "vocabulary.json");
      const check = run("check", "--config", config);
      expect(check.exitCode).toBe(0);
      expect(check.stdout.toString()).toContain("clean");

      const table = run("table", "--check", join(REPO, "examples", name, "AGENTS.md"), "--config", config);
      expect(table.exitCode).toBe(0);
      expect(table.stdout.toString()).toContain("is in sync");

      const view = run("view", "--layout", "bars", "--config", config);
      expect(view.exitCode).toBe(0);
      expect(view.stdout.toString()).toContain("<svg");
      expect(view.stdout.toString()).toContain("<table");
      expect(view.stdout.toString()).not.toContain("<script");
    });
  }
});
