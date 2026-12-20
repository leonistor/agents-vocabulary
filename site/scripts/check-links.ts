/**
 * Crawls the built site in dist/ and fails on broken or base-less links:
 *
 * - site-absolute href/src values must start with the GitHub Pages base path;
 * - relative href/src values resolve against the page URL;
 * - every internal target must exist in dist/ (directory URLs map to index.html);
 * - the required favicon, logo assets, images, view pages and Pagefind entry exist,
 *   and the home page links the base-prefixed favicon and apple-touch icon.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const SITE = resolve(import.meta.dir, "..");
const DIST = join(SITE, "dist");
const BASE = "/agents-vocabulary/";
const ORIGIN = "https://site.invalid";

const REQUIRED = [
  "index.html",
  "favicon.svg",
  "favicon-16.png",
  "favicon-32.png",
  "favicon-48.png",
  "apple-touch-icon.png",
  "images/vocab-view-layouts.png",
  "images/vocab-view-servers-bars.png",
  "demo/servers-treemap.html",
  "demo/servers-pack.html",
  "demo/servers-bars.html",
  "demo/servers-heatmap.html",
  "pagefind/pagefind.js",
];

function htmlFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...htmlFiles(full));
    else if (entry.endsWith(".html")) files.push(full);
  }
  return files;
}

function stripInlineBlocks(html: string): string {
  return html
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1</script>")
    .replace(/(<style\b[^>]*>)[\s\S]*?<\/style>/gi, "$1</style>");
}

function attrs(html: string): Array<{ attr: string; value: string }> {
  const found: Array<{ attr: string; value: string }> = [];
  const tagPattern = /<[a-zA-Z][^>]*>/g;
  const attrPattern = /\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  for (const tag of html.match(tagPattern) ?? []) {
    for (const match of tag.matchAll(attrPattern)) {
      found.push({ attr: match[1]!.toLowerCase(), value: match[2] ?? match[3] ?? "" });
    }
  }
  return found;
}

function targetExists(pathname: string): boolean {
  const decoded = decodeURIComponent(pathname);
  const clean = decoded.replace(/^\/+/, "");
  if (clean === "") return existsSync(join(DIST, "index.html"));
  if (clean.endsWith("/")) return existsSync(join(DIST, clean, "index.html"));
  if (existsSync(join(DIST, clean)) && !statSync(join(DIST, clean)).isDirectory()) return true;
  if (existsSync(join(DIST, clean, "index.html"))) return true;
  if (extname(clean) === "") return existsSync(join(DIST, `${clean}.html`));
  return false;
}

function main(): void {
  if (!existsSync(DIST)) {
    console.error("check-links: dist/ not found — run `bun run build` first");
    process.exit(1);
  }

  const findings: string[] = [];

  for (const file of REQUIRED) {
    if (!existsSync(join(DIST, file))) findings.push(`missing required file: ${file}`);
  }

  const homePath = join(DIST, "index.html");
  if (existsSync(homePath)) {
    const home = readFileSync(homePath, "utf8");
    for (const expected of [
      `${BASE}favicon.svg`,
      `${BASE}favicon-32.png`,
      `${BASE}apple-touch-icon.png`,
    ]) {
      if (!home.includes(expected)) findings.push(`home page does not link ${expected}`);
    }
  }

  let checked = 0;
  for (const file of htmlFiles(DIST)) {
    const rel = relative(DIST, file).split("\\").join("/");
    const pageUrl = `${BASE}${rel}`;
    const html = stripInlineBlocks(readFileSync(file, "utf8"));

    for (const { attr, value } of attrs(html)) {
      if (!value || value.startsWith("#")) continue;
      if (/^(https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(value)) continue;
      if (value.startsWith("//")) continue;

      const raw = value.split("#")[0] ?? "";
      if (!raw) continue;

      if (raw.startsWith("/") && !raw.startsWith(BASE)) {
        findings.push(`${rel}: ${attr}="${value}" misses the ${BASE} base prefix`);
        continue;
      }

      let resolved: URL;
      try {
        resolved = new URL(value, `${ORIGIN}${pageUrl}`);
      } catch {
        findings.push(`${rel}: invalid URL ${attr}="${value}"`);
        continue;
      }
      if (resolved.origin !== ORIGIN) continue;
      if (!resolved.pathname.startsWith(BASE)) {
        findings.push(`${rel}: ${attr}="${value}" resolves outside ${BASE}`);
        continue;
      }
      const internal = resolved.pathname.slice(BASE.length - 1);
      checked += 1;
      if (!targetExists(internal)) {
        findings.push(`${rel}: ${attr}="${value}" → missing /${internal.replace(/^\/+/, "")}`);
      }
    }
  }

  if (findings.length > 0) {
    console.error(`check-links: ${findings.length} finding(s)`);
    for (const finding of findings.slice(0, 40)) console.error(`  - ${finding}`);
    process.exit(1);
  }
  console.log(`check-links: ${checked} internal links checked across ${htmlFiles(DIST).length} pages — clean`);
}

main();
