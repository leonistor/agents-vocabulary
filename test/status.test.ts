import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main, withoutGenerated, type Runner } from "../scripts/status.ts";

const roots: string[] = [];

function fixture(options: { seal?: string | null; active?: boolean; fail?: boolean; waiting?: boolean } = {}) {
  const root = mkdtempSync(join(tmpdir(), "vocab-status-"));
  roots.push(root);
  const seal =
    options.seal === null ? "" : `roadmap_through: ${options.seal ?? "2026-12-16-old"}\n\n`;
  const waiting = options.waiting ? "\n## Waiting on a measurement\n\n- A measurement.\n" : "";
  writeFileSync(
    join(root, "ROADMAP.md"),
    `${seal}# Roadmap\n\n## Next\n\n- Do the next thing.\n${waiting}`,
  );
  const archive = join(root, "openspec", "changes", "archive", "2026-12-16-old");
  const spec = join(root, "openspec", "specs", "demo");
  const dirs = [archive, spec];
  if (options.active) dirs.push(join(root, "openspec", "changes", "active-change"));
  for (const dir of dirs) mkdirSync(dir, { recursive: true });
  writeFileSync(join(archive, "proposal.md"), "## Why\n\nAn archived change that proved the layer.\n");
  writeFileSync(join(spec, "spec.md"), "## Purpose\n\nKeeps the status view honest.\n");
  if (options.active) {
    writeFileSync(join(root, "openspec", "changes", "active-change", "proposal.md"), "## Why\n\nA change currently in flight.\n");
  }

  const run: Runner = (args) => {
    if (options.fail) throw new Error("openspec unavailable");
    if (args[0] === "list" && args[1] === "--specs") {
      return JSON.stringify({ specs: [{ id: "demo", requirementCount: 2 }] });
    }
    if (args[0] === "list") {
      const archived = { name: "2026-12-16-old", archived: true, completedTasks: 3, totalTasks: 3 };
      const active = { name: "active-change", archived: false, completedTasks: 1, totalTasks: 4 };
      return JSON.stringify({ changes: options.active ? [active, archived] : [archived] });
    }
    if (args[0] === "status") {
      const changes = options.active
        ? [{ changeName: "active-change", nextSteps: ["All planning artifacts are complete."] }]
        : [];
      return JSON.stringify({ changes });
    }
    if (args[0] === "validate") {
      return JSON.stringify({ summary: { totals: { items: 3, passed: 3, failed: 0 } } });
    }
    throw new Error(`unexpected command: ${args.join(" ")}`);
  };
  return { root, run };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("status generator", () => {
  test("current seal exits 0 and reports the shipped change", () => {
    const { root, run } = fixture();
    const messages: string[] = [];
    expect(main({ root, run, log: (m) => messages.push(m), error: (m) => messages.push(m) })).toBe(0);
    const document = readFileSync(join(root, "STATUS.md"), "utf8");
    expect(document).toContain("**State: `ready-to-open`**");
    expect(document).toContain("`2026-12-16-old`");
    expect(document).toContain("An archived change that proved the layer.");
    expect(document).toContain("3/3 items pass");
    expect(messages.join("\n")).toContain("ready-to-open");
  });

  test("same-day archive does not stale the seal", () => {
    const { root, run } = fixture({ seal: "2026-12-16-vocab-cli" });
    expect(main({ root, run, log: () => {}, error: () => {} })).toBe(0);
    expect(readFileSync(join(root, "STATUS.md"), "utf8")).toContain("**State: `ready-to-open`**");
  });

  test("stale or missing seal exits 1 and names both archives", () => {
    for (const seal of ["2026-12-15-older", null]) {
      const { root, run } = fixture({ seal });
      const messages: string[] = [];
      expect(main({ root, run, log: (m) => messages.push(m), error: (m) => messages.push(m) })).toBe(1);
      const document = readFileSync(join(root, "STATUS.md"), "utf8");
      expect(document).toContain("**State: `roadmap-stale`**");
      expect(document).toContain("2026-12-16-old");
      expect(messages.join("\n")).toContain("roadmap-stale");
    }
  });

  test("unparseable inputs exit 2 and publish nothing", () => {
    const { root, run } = fixture({ fail: true });
    const errors: string[] = [];
    const writes: string[] = [];
    expect(
      main({
        root,
        run,
        error: (m) => errors.push(m),
        write: (path) => writes.push(path),
      }),
    ).toBe(2);
    expect(errors.join("\n")).toContain("cannot gather");
    expect(writes).toEqual([]);
    expect(existsSync(join(root, "STATUS.md"))).toBe(false);
  });

  test("an unchanged run writes nothing and --check is read-only", () => {
    const { root, run } = fixture({ active: true });
    const writes: string[] = [];
    const options = {
      root,
      run,
      log: () => {},
      write: (path: string, text: string) => writes.push(path) && writeFileSync(path, text),
    };
    expect(main({ ...options, now: () => new Date("2026-12-16T10:00:00Z") })).toBe(0);
    expect(main({ ...options, now: () => new Date("2026-12-16T11:00:00Z") })).toBe(0);
    expect(main({ ...options, check: true, now: () => new Date("2026-12-16T12:00:00Z") })).toBe(0);
    expect(writes).toHaveLength(1);
    const document = readFileSync(join(root, "STATUS.md"), "utf8");
    expect(document).toContain("**State: `in-flight`**");
    expect(document).toContain("active-change");
    expect(withoutGenerated(document)).not.toMatch(/^Generated /m);
  });

  test("a roadmap with only waiting work reports awaiting-owner-decision", () => {
    const { root, run } = fixture({ waiting: true });
    const roadmap = join(root, "ROADMAP.md");
    writeFileSync(roadmap, readFileSync(roadmap, "utf8").replace("## Next\n\n- Do the next thing.\n", ""));
    expect(main({ root, run, log: () => {}, error: () => {} })).toBe(0);
    expect(readFileSync(join(root, "STATUS.md"), "utf8")).toContain("**State: `awaiting-owner-decision`**");
  });
});
