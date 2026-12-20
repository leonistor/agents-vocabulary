import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };
import { dependencyFindings } from "../scripts/release.ts";

const ROOT = join(import.meta.dir, "..");
const BIN = join(ROOT, packageJson.bin.vocab);
const temp = mkdtempSync(join(tmpdir(), "vocab-bin-"));

afterAll(() => rmSync(temp, { recursive: true, force: true }));

describe("package dependencies", () => {
  test("pins d3-hierarchy as the only runtime dependency", () => {
    expect(packageJson.dependencies).toEqual({ "d3-hierarchy": "3.1.3" });
    expect(dependencyFindings(packageJson.dependencies)).toEqual([]);
  });

  test("rejects a drifted or second runtime dependency", () => {
    expect(dependencyFindings({ "d3-hierarchy": "^3.1.3" })).toEqual([
      'dependencies must be exactly { "d3-hierarchy": "3.1.3" }, got {"d3-hierarchy":"^3.1.3"}',
    ]);
    expect(dependencyFindings({ "d3-hierarchy": "3.1.3", "left-pad": "1.3.0" })).toHaveLength(1);
    expect(dependencyFindings({})).toHaveLength(1);
  });
});

describe("package metadata", () => {
  test("exposes the repository, homepage and search keywords", () => {
    expect(packageJson.description).toBe(
      "Deterministic vocabulary linter for AI coding agents: keep one word per concept, fail on retired words, generate the AGENTS.md table and map the spread.",
    );
    expect(packageJson.homepage).toBe("https://github.com/leonistor/agents-vocabulary#readme");
    expect(packageJson.repository).toEqual({
      type: "git",
      url: "git+https://github.com/leonistor/agents-vocabulary.git",
    });
    expect(packageJson.keywords).toEqual([
      "vocabulary",
      "terminology",
      "glossary",
      "linter",
      "static-analysis",
      "technical-writing",
      "documentation",
      "style-guide",
      "naming-conventions",
      "ai-agents",
      "coding-agents",
      "agents-md",
      "agent-skills",
      "cli",
    ]);
  });
});

describe("package files", () => {
  test("ships the optional skill folders", () => {
    expect(packageJson.files).toContain("skills");
  });
});

describe("package bin", () => {
  test("points npm at a published executable JavaScript launcher", () => {
    expect(packageJson.bin.vocab).toMatch(/^bin\/.*\.js$/);
    const source = readFileSync(BIN, "utf8");
    expect(packageJson.files).toContain("bin");
    expect(packageJson.files).toContain("dist");
    expect(source.startsWith("#!/usr/bin/env node\n")).toBe(true);
    expect(source).toContain("../dist/src/cli.js");
    expect(existsSync(join(ROOT, "dist", "src", "cli.js"))).toBe(true);
    expect(statSync(BIN).mode & 0o111).not.toBe(0);
  });

  test("runs through an installed-style symlink", () => {
    const link = join(temp, "vocab");
    symlinkSync(BIN, link);
    const result = Bun.spawnSync([link, "help"], { stdout: "pipe", stderr: "pipe" });
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toContain("vocab check");
  });
});
