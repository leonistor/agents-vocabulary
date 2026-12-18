import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };

const ROOT = join(import.meta.dir, "..");
const BIN = join(ROOT, packageJson.bin.vocab);
const temp = mkdtempSync(join(tmpdir(), "vocab-bin-"));

afterAll(() => rmSync(temp, { recursive: true, force: true }));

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
