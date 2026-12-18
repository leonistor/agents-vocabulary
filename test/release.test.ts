import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };
import { EXPECTED_FILES, changelogFindings, fileFindings, manifestFindings, parsePackFiles } from "../scripts/release.ts";

const ROOT = join(import.meta.dir, "..");
const BIN = readFileSync(join(ROOT, "bin", "vocab.js"), "utf8");
const CHANGELOG = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");

describe("release gate", () => {
  test("reads the packed file list from npm pack output", () => {
    const json = JSON.stringify({
      "agents-vocabulary@0.1.0": { files: [{ path: "bin/vocab.js" }, { path: "src/cli.ts" }] },
    });
    expect(parsePackFiles(json)).toEqual(["bin/vocab.js", "src/cli.ts"]);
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
    expect(manifestFindings(packageJson, "// no shebang\n")).toContain("bin/vocab.js must start with #!/usr/bin/env bun");
  });

  test("requires a released changelog section for the package version", () => {
    expect(changelogFindings(CHANGELOG, packageJson.version)).toEqual([]);
    expect(changelogFindings(CHANGELOG, "9.9.9")).toContain("no released section for version 9.9.9");
  });
});
