/**
 * Generates everything the site borrows from the repo, at predev/prebuild:
 *
 * - synced docs pages (method, agents, demo, changelog, seven example READMEs) with
 *   frontmatter and rewritten relative links, written to src/content/docs/docs/;
 * - docs/images copied to public/images/;
 * - the four `vocab view` pages for examples/servers in public/demo/;
 * - src/data/demo.json (nine rows parsed from docs/demo.md) and src/data/examples.json
 *   (canonical and retired words from each example's vocabulary.json).
 *
 * Generated files are gitignored; the repo docs stay the single source of truth.
 */
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, posix, relative, resolve } from "node:path";

const SITE = resolve(import.meta.dir, "..");
const ROOT = resolve(SITE, "..");
const CONTENT_DOCS = join(SITE, "src/content/docs/docs");
const PUBLIC = join(SITE, "public");
const DATA = join(SITE, "src/data");
const GITHUB_BLOB = "https://github.com/leonistor/agents-vocabulary/blob/main";

const EXAMPLES = ["twenty", "yazi", "fastapi", "traefik", "servers", "blood", "demo"] as const;
const EXAMPLE_TITLES: Record<string, string> = {
  twenty: "Twenty CRM",
  yazi: "Yazi",
  fastapi: "FastAPI",
  traefik: "Traefik",
  servers: "servers fleet",
  blood: "Blood",
  demo: "demo fixture",
};
const LATEST = ["blood", "yazi", "traefik"] as const;
const LATEST_BLURBS: Record<string, string> = {
  blood: "A prose-contract pilot beside Blood's own Lexicon and lints, with measured whole-tree spread.",
  yazi: "Twelve allow entries keep OS phrases and Rust identifiers beside one canonical word.",
  traefik: "Two terms derived from the repo's own style guide, swept across 57 docs pages while code keeps its names.",
};

const VIEW_LAYOUTS = ["treemap", "pack", "bars", "heatmap"] as const;

function fail(message: string): never {
  console.error(`sync-docs: ${message}`);
  process.exit(1);
}

function frontmatter(fields: { title: string; description?: string }): string {
  const quote = (value: string) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  const lines = ["---", `title: ${quote(fields.title)}`];
  if (fields.description) lines.push(`description: ${quote(fields.description)}`);
  lines.push("---", "");
  return `${lines.join("\n")}\n`;
}

function stripLeadingTitle(markdown: string): { title: string; body: string } {
  const match = markdown.match(/^#\s+(.+?)\r?\n+/);
  if (!match) return { title: "", body: markdown };
  return {
    title: match[1].replace(/`/g, "").trim(),
    body: markdown.slice(match[0].length),
  };
}

function routeForRepoPath(repoPath: string): string[] | undefined {
  if (repoPath === "docs/method.md") return ["docs", "method"];
  if (repoPath === "docs/agents.md") return ["docs", "agents"];
  if (repoPath === "docs/demo.md") return ["docs", "demo"];
  if (repoPath === "CHANGELOG.md") return ["docs", "changelog"];
  if (repoPath === "examples") return ["docs", "examples"];
  const example = repoPath.match(/^examples\/([^/]+)(?:\/README\.md)?$/);
  if (example) return ["docs", "examples", example[1]];
  return undefined;
}

/** Relative href from one page route to another (or to an asset folder), base-independent. */
function relativeHref(fromRoute: string[], toRoute: string[]): string {
  const rel = posix.relative(`/${fromRoute.join("/")}`, `/${toRoute.join("/")}`);
  return rel === "" ? "./" : `${rel}/`;
}

function rewriteLinks(markdown: string, sourceRel: string, pageRoute: string[]): string {
  const sourceDir = join(ROOT, dirname(sourceRel));
  return markdown.replace(
    /(!?\[[^\]]*\]\()([^)\s]+)(\))/g,
    (whole: string, open: string, rawUrl: string, close: string) => {
      if (/^(https?:|mailto:|tel:|#|data:)/i.test(rawUrl) || rawUrl.startsWith("<")) {
        return whole;
      }
      const pathPart = rawUrl.split(/[?#]/)[0] ?? "";
      if (!pathPart) return whole;
      const suffix = rawUrl.slice(pathPart.length);
      const targetAbs = resolve(sourceDir, pathPart);
      const repoPath = relative(ROOT, targetAbs).split("\\").join("/");

      if (repoPath.startsWith("docs/images/")) {
        return `${open}${relativeHref(pageRoute, ["images"])}${basename(repoPath)}${suffix}${close}`;
      }
      const route = routeForRepoPath(repoPath);
      if (route) return `${open}${relativeHref(pageRoute, route)}${suffix}${close}`;
      if (existsSync(targetAbs)) {
        return `${open}${GITHUB_BLOB}/${repoPath}${suffix}${close}`;
      }
      return fail(`unresolved relative link "${rawUrl}" in ${sourceRel}`);
    },
  );
}

function syncDoc(sourceRel: string, destRel: string, description?: string): void {
  const raw = readFileSync(join(ROOT, sourceRel), "utf8");
  const { title, body } = stripLeadingTitle(raw);
  if (!title) fail(`no leading H1 in ${sourceRel}`);
  const pageRoute = ["docs", ...destRel.replace(/\.md$/, "").split("/")];
  const output = frontmatter({ title, description }) + rewriteLinks(body, sourceRel, pageRoute);
  const outPath = join(CONTENT_DOCS, destRel);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, output);
}

function copyImages(): void {
  const sourceDir = join(ROOT, "docs/images");
  const targetDir = join(PUBLIC, "images");
  rmSync(targetDir, { recursive: true, force: true });
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir)) {
    if (name.endsWith(".png")) copyFileSync(join(sourceDir, name), join(targetDir, name));
  }
}

function generateViewPages(): void {
  const targetDir = join(PUBLIC, "demo");
  rmSync(targetDir, { recursive: true, force: true });
  mkdirSync(targetDir, { recursive: true });
  for (const layout of VIEW_LAYOUTS) {
    const out = join(targetDir, `servers-${layout}.html`);
    const result = spawnSync(
      "bun",
      [
        "run",
        "src/cli.ts",
        "view",
        "--layout",
        layout,
        "--config",
        "examples/servers/vocabulary.json",
        "--out",
        out,
      ],
      { cwd: ROOT, encoding: "utf8" },
    );
    if (result.status !== 0) {
      fail(`vocab view --layout ${layout} failed: ${result.stderr || result.stdout}`);
    }
  }
}

function inlineMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

interface DemoRow {
  repo: string;
  clusterHtml: string;
  spread: string;
  compare: string;
}

function parseDemoRows(markdown: string): DemoRow[] {
  const rows: DemoRow[] = [];
  let inTable = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) {
      if (inTable) break;
      continue;
    }
    inTable = true;
    const cells = line.trim().slice(1, -1).split("|").map((cell) => cell.trim());
    if (cells.length < 4 || cells[0] === "Repo" || /^-+$/.test(cells[0] ?? "")) continue;
    const compare = cells[3]?.match(/\]\((https?:\/\/[^)]+)\)/)?.[1];
    if (!compare) fail(`demo table row without compare link: ${line}`);
    rows.push({
      repo: cells[0] ?? "",
      clusterHtml: inlineMarkdown(cells[1] ?? ""),
      spread: cells[2] ?? "",
      compare,
    });
  }
  return rows;
}

function writeData(): void {
  mkdirSync(DATA, { recursive: true });

  const demoMarkdown = readFileSync(join(ROOT, "docs/demo.md"), "utf8");
  const demoRows = parseDemoRows(demoMarkdown);
  if (demoRows.length !== 9) fail(`expected 9 demo rows, parsed ${demoRows.length}`);
  writeFileSync(join(DATA, "demo.json"), `${JSON.stringify(demoRows, null, 2)}\n`);

  const examples = EXAMPLES.map((slug) => {
    const config = JSON.parse(
      readFileSync(join(ROOT, "examples", slug, "vocabulary.json"), "utf8"),
    ) as { terms: Array<{ canonical: string; retires?: string[] }> };
    return {
      slug,
      title: EXAMPLE_TITLES[slug],
      route: `/docs/examples/${slug}/`,
      latestOrder: (LATEST as readonly string[]).indexOf(slug),
      blurb: LATEST_BLURBS[slug] ?? "",
      terms: config.terms.map((term) => ({
        canonical: term.canonical,
        retires: term.retires ?? [],
      })),
    };
  });
  writeFileSync(join(DATA, "examples.json"), `${JSON.stringify(examples, null, 2)}\n`);
}

function main(): void {
  mkdirSync(CONTENT_DOCS, { recursive: true });

  // Remove stale generated docs pages (site-authored pages in the same folders stay).
  for (const stale of ["method.md", "agents.md", "demo.md", "changelog.md"]) {
    rmSync(join(CONTENT_DOCS, stale), { force: true });
  }
  for (const slug of EXAMPLES) {
    rmSync(join(CONTENT_DOCS, "examples", `${slug}.md`), { force: true });
  }

  syncDoc(
    "docs/method.md",
    "method.md",
    "The vocabulary standardisation method: one config, one table, one gate, a measured sweep.",
  );
  syncDoc(
    "docs/agents.md",
    "agents.md",
    "Using vocab with Claude Code, Codex, OpenCode and other coding agents.",
  );
  syncDoc(
    "docs/demo.md",
    "demo.md",
    "The method run end to end on nine public repositories, with before/after spread.",
  );
  syncDoc("CHANGELOG.md", "changelog.md", "Notable changes to agents-vocabulary.");

  for (const slug of EXAMPLES) {
    syncDoc(`examples/${slug}/README.md`, `examples/${slug}.md`);
  }

  copyImages();
  generateViewPages();
  writeData();

  console.log(
    `sync-docs: synced ${4 + EXAMPLES.length} docs pages, ${VIEW_LAYOUTS.length} view pages, images and data`,
  );
}

main();
