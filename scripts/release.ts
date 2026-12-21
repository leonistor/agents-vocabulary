/**
 * Pre-publish gate for agents-vocabulary. Fail-closed, read-only on the repository.
 * It never publishes and never edits package.json. Exit codes: 0 clean, 1 findings, 2 unexpected error.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };
import { validate } from "./changelog.ts";

const ROOT = join(import.meta.dir, "..");

/** The only paths allowed in the published tarball. Adding a file means updating this list on purpose. */
export const EXPECTED_FILES = [
  "LICENSE",
  "README.md",
  "bin/vocab.js",
  "docs/agents.md",
  "docs/demo.md",
  "docs/images/vocab-view-layouts.png",
  "docs/images/vocab-view-servers-bars.png",
  "docs/method.md",
  "docs/release.md",
  "docs/research/2026-12-16-skill-eval.md",
  "docs/research/2026-12-17-public-repo-demo.md",
  "docs/research/2026-12-18-runtime-portability.md",
  "docs/research/2026-12-18-separate-skills.md",
  "docs/research/2026-12-20-github-marketing.md",
  "docs/research/2026-12-20-presentation-website.md",
  "docs/research/2026-12-20-vocabulary-visualization.md",
  "docs/research/2026-12-21-skills-directory-submissions.md",
  "dist/package.json",
  "dist/src/cli.js",
  "dist/src/config.js",
  "dist/src/corpus.js",
  "dist/src/datamuse.js",
  "dist/src/glob.js",
  "dist/src/patterns.js",
  "dist/src/spread.js",
  "dist/src/table.js",
  "dist/src/view/layout.js",
  "dist/src/view/model.js",
  "dist/src/view/render.js",
  "package.json",
  "skills/vocab-maintenance/SKILL.md",
  "skills/vocab-maintenance/references/gate-rules.md",
  "skills/vocab-view/SKILL.md",
];

export function parsePackFiles(stdout: string): string[] {
  const parsed = JSON.parse(stdout) as Record<string, { files?: Array<{ path: string }> }>;
  const entry = Object.values(parsed)[0];
  return (entry?.files ?? []).map((file) => file.path);
}

export function fileFindings(files: string[]): string[] {
  const actual = new Set(files);
  const expected = new Set(EXPECTED_FILES);
  return [
    ...[...actual].filter((path) => !expected.has(path)).map((path) => `unexpected file: ${path}`),
    ...[...expected].filter((path) => !actual.has(path)).map((path) => `missing file: ${path}`),
  ];
}

/** The package ships exactly one runtime dependency, pinned; the layout port stays out. */
export function dependencyFindings(dependencies: Record<string, string> | undefined): string[] {
  const entries = Object.entries(dependencies ?? {});
  if (entries.length === 1 && entries[0][0] === "d3-hierarchy" && entries[0][1] === "3.1.3") return [];
  return [`dependencies must be exactly { "d3-hierarchy": "3.1.3" }, got ${JSON.stringify(dependencies ?? {})}`];
}

export function manifestFindings(pkg: typeof packageJson, binSource: string): string[] {
  const findings: string[] = [];
  if (pkg.name !== "agents-vocabulary") findings.push(`package name is ${pkg.name}`);
  if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) findings.push(`invalid version ${pkg.version}`);
  if (pkg.bin.vocab !== "bin/vocab.js") findings.push(`bin.vocab must be "bin/vocab.js", got ${JSON.stringify(pkg.bin.vocab)}`);
  if (!pkg.files.includes("bin") || !pkg.files.includes("dist")) findings.push("files must include bin and dist");
  if (binSource.split(/\r?\n/)[0] !== "#!/usr/bin/env node") findings.push("bin/vocab.js must start with #!/usr/bin/env node");
  const engines = pkg.engines as Record<string, string>;
  if (engines.node !== ">=20.18.0") findings.push(`engines.node must be >=20.18.0, got ${JSON.stringify(engines.node)}`);
  if (engines.bun) findings.push("engines.bun must not pin users to Bun");
  findings.push(...dependencyFindings((pkg as { dependencies?: Record<string, string> }).dependencies));
  return findings;
}

function listFiles(dir: string, base = dir): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full, base));
    else if (entry.isFile()) files.push(full.slice(base.length + 1).split("\\").join("/"));
  }
  return files.sort();
}

/** Compare a fresh build with the committed dist so a stale or missing artifact cannot ship. */
export function buildFindings(generated: string, committed: string): string[] {
  const fresh = listFiles(generated);
  const shipped = listFiles(committed);
  const findings: string[] = [];
  for (const path of fresh) if (!shipped.includes(path)) findings.push(`unexpected build file: ${path}`);
  for (const path of shipped) {
    if (!fresh.includes(path)) {
      findings.push(`missing build file: ${path}`);
      continue;
    }
    if (readFileSync(join(generated, path), "utf8") !== readFileSync(join(committed, path), "utf8")) {
      findings.push(`stale build file: ${path}`);
    }
  }
  return findings;
}

export function changelogFindings(text: string, version: string): string[] {
  const findings = validate(text).map((finding) => `CHANGELOG.md:${finding.line}: ${finding.message}`);
  const heading = new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\] - \\d{4}-\\d{2}-\\d{2}$`, "m");
  if (!heading.test(text)) findings.push(`no released section for version ${version}`);
  return findings;
}

function run(command: string[], cwd = ROOT) {
  const result = spawnSync(command[0], command.slice(1), { cwd, encoding: "utf8" });
  return { code: result.status ?? 1, out: result.stdout ?? "", err: result.stderr ?? "" };
}

export function main(): number {
  const findings: string[] = [];
  const report = (name: string, ok: boolean, detail = "") => {
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
    if (!ok) findings.push(`${name}: ${detail || "failed"}`);
  };

  const status = run(["git", "status", "--porcelain"]);
  report("clean tree", status.code === 0 && status.out.trim() === "", status.out.trim());

  const binSource = readFileSync(join(ROOT, "bin", "vocab.js"), "utf8");
  const manifest = manifestFindings(packageJson, binSource);
  for (const finding of manifest) report("manifest", false, finding);
  if (manifest.length === 0) report("manifest", true);

  const buildDir = mkdtempSync(join(tmpdir(), "vocab-build-"));
  try {
    const build = run(["bun", "run", "build", "--", "--outDir", buildDir]);
    if (build.code !== 0) {
      report("build", false, (build.err || build.out).trim().split("\n").slice(-3).join(" "));
    } else {
      const defects = buildFindings(buildDir, join(ROOT, "dist"));
      for (const defect of defects) report("build", false, defect);
      if (defects.length === 0) report("build", true);
    }
  } finally {
    rmSync(buildDir, { recursive: true, force: true });
  }

  const changelog = changelogFindings(readFileSync(join(ROOT, "CHANGELOG.md"), "utf8"), packageJson.version);
  for (const finding of changelog) report("changelog", false, finding);
  if (changelog.length === 0) report("changelog", true);

  const tag = run(["git", "tag", "-l", `v${packageJson.version}`]);
  report("version tag", tag.code === 0 && tag.out.trim() === `v${packageJson.version}`, `v${packageJson.version}`);

  for (const command of [
    ["bun", "test"],
    ["bun", "run", "typecheck"],
    ["bun", "run", "changelog", "--check"],
    ["bun", "run", "status", "--check"],
  ]) {
    const result = run(command);
    report(command.join(" "), result.code === 0, result.code === 0 ? "" : (result.err || result.out).trim().split("\n").slice(-3).join(" "));
  }

  const packed = run(["npm", "pack", "--dry-run", "--json"]);
  if (packed.code !== 0) {
    report("tarball", false, (packed.err || packed.out).trim().split("\n").slice(-3).join(" "));
  } else {
    let files: string[] = [];
    try {
      files = parsePackFiles(packed.out);
    } catch (error) {
      report("tarball", false, error instanceof Error ? error.message : String(error));
    }
    const defects = fileFindings(files);
    for (const defect of defects) report("tarball", false, defect);
    if (defects.length === 0 && files.length > 0) report("tarball", true, `${files.length} files`);
  }

  const temp = mkdtempSync(join(tmpdir(), "vocab-release-"));
  try {
    const tarball = join(temp, `agents-vocabulary-${packageJson.version}.tgz`);
    const pack = run(["npm", "pack", "--pack-destination", temp, "--silent"]);
    report("pack tarball", pack.code === 0 && existsSync(tarball), pack.code === 0 ? "" : (pack.err || pack.out).trim());
    if (existsSync(tarball)) {
      const prefix = join(temp, "prefix");
      const install = run(["npm", "install", "--prefix", prefix, tarball, "--no-audit", "--no-fund"]);
      report("install tarball", install.code === 0, install.code === 0 ? "" : (install.err || install.out).trim().split("\n").slice(-3).join(" "));
      if (install.code === 0) {
        const bin = join(prefix, "node_modules", ".bin", "vocab");
        const smoke = run([bin, "help"], temp);
        const nodeSmoke = run(["node", bin, "help"], temp);
        const ok = smoke.code === 0 && nodeSmoke.code === 0 && smoke.out.includes("vocab check");
        report(
          "installed vocab help under node",
          ok,
          ok ? "" : (nodeSmoke.err || nodeSmoke.out || smoke.err || smoke.out).trim().split("\n").slice(-3).join(" "),
        );
      }
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }

  if (findings.length > 0) {
    console.error(`\nrelease:check failed with ${findings.length} finding(s). Nothing was published.`);
    return 1;
  }

  console.log("\nrelease:check passed. Human steps remain (printed, not run):");
  console.log("  npm login                                  # or: bunx npm login");
  console.log("  npm whoami");
  console.log("  npm view agents-vocabulary versions --json # list published versions");
  console.log("  npm publish                                # sets `latest` by default");
  console.log("  git push origin main --follow-tags");
  console.log("  npm view agents-vocabulary@" + packageJson.version + " bin");
  console.log("Node >=20.18 is required; the bin uses #!/usr/bin/env node. See docs/release.md.");
  return 0;
}

if (import.meta.main) {
  try {
    process.exit(main());
  } catch (error) {
    console.error(`release:check: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(2);
  }
}
