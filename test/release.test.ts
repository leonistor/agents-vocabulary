import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };
import { EXPECTED_FILES, buildFindings, changelogFindings, fileFindings, manifestFindings, parsePackFiles } from "../scripts/release.ts";

const ROOT = join(import.meta.dir, "..");
const BIN = readFileSync(join(ROOT, "bin", "vocab.js"), "utf8");
const CHANGELOG = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");

describe("release gate", () => {
  test("reads the packed file list from npm pack output", () => {
    const json = JSON.stringify({
      "agents-vocabulary@0.2.0": { files: [{ path: "bin/vocab.js" }, { path: "dist/src/cli.js" }] },
    });
    expect(parsePackFiles(json)).toEqual(["bin/vocab.js", "dist/src/cli.js"]);
  });

  test("allowlists the compiled view modules", () => {
    expect(EXPECTED_FILES).toContain("dist/src/view/layout.js");
    expect(EXPECTED_FILES).toContain("dist/src/view/model.js");
    expect(EXPECTED_FILES).toContain("dist/src/view/render.js");
  });

  test("allowlists the optional skills in the tarball", () => {
    expect(EXPECTED_FILES).toContain("skills/vocab-maintenance/SKILL.md");
    expect(EXPECTED_FILES).toContain("skills/vocab-maintenance/references/gate-rules.md");
    expect(EXPECTED_FILES).toContain("skills/vocab-view/SKILL.md");
  });

  test("allowlists the shipped view images", () => {
    expect(EXPECTED_FILES).toContain("docs/images/vocab-view-servers-bars.png");
    expect(EXPECTED_FILES).toContain("docs/images/vocab-view-layouts.png");
  });

  test("allowlists the presentation website research note but not its assets", () => {
    expect(EXPECTED_FILES).toContain("docs/research/2026-12-20-presentation-website.md");
    expect(EXPECTED_FILES.some((path) => path.startsWith("docs/research/assets/"))).toBe(false);
  });

  test("accepts the allowlist and rejects an unexpected or missing tarball file", () => {
    expect(fileFindings(EXPECTED_FILES)).toEqual([]);
    expect(fileFindings([...EXPECTED_FILES, ".env"])).toContain("unexpected file: .env");
    expect(fileFindings(EXPECTED_FILES.slice(1))).toContain(`missing file: ${EXPECTED_FILES[0]}`);
  });

  test("blocks a bin path npm would normalize or strip", () => {
    expect(manifestFindings(packageJson, BIN)).toEqual([]);
    expect(manifestFindings({ ...packageJson, bin: { vocab: "./bin/vocab.js" } }, BIN)).toContain(
      'bin.vocab must be "bin/vocab.js", got "./bin/vocab.js"',
    );
    expect(manifestFindings({ ...packageJson, bin: { vocab: "bin/vocab.ts" } }, BIN)).toContain(
      'bin.vocab must be "bin/vocab.js", got "bin/vocab.ts"',
    );
    expect(manifestFindings(packageJson, "// no shebang\n")).toContain("bin/vocab.js must start with #!/usr/bin/env node");
    expect(manifestFindings({ ...packageJson, engines: { bun: ">=1.2.0" } } as unknown as typeof packageJson, BIN)).toContain(
      "engines.bun must not pin users to Bun",
    );
  });

  test("detects a stale or missing compiled build", () => {
    const dir = mkdtempSync(join(tmpdir(), "vocab-build-check-"));
    try {
      const fresh = join(dir, "fresh");
      const shipped = join(dir, "shipped");
      mkdirSync(fresh);
      mkdirSync(shipped);
      writeFileSync(join(fresh, "cli.js"), "new\n");
      writeFileSync(join(shipped, "cli.js"), "old\n");
      writeFileSync(join(shipped, "extra.js"), "x\n");
      expect(buildFindings(fresh, shipped)).toEqual(["stale build file: cli.js", "missing build file: extra.js"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("requires a released changelog section for the package version", () => {
    expect(changelogFindings(CHANGELOG, packageJson.version)).toEqual([]);
    expect(changelogFindings(CHANGELOG, "9.9.9")).toContain("no released section for version 9.9.9");
  });
});
