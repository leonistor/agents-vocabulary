import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };
import sitePackage from "../site/package.json" with { type: "json" };

const ROOT = join(import.meta.dir, "..");
const astroConfig = readFileSync(join(ROOT, "site/astro.config.mjs"), "utf8");
const workflow = readFileSync(join(ROOT, ".github/workflows/site.yml"), "utf8");

describe("site package", () => {
  test("is private with exact Astro and Starlight pins", () => {
    expect(sitePackage.private).toBe(true);
    expect(sitePackage.dependencies).toEqual({
      astro: "7.5.2",
      "@astrojs/starlight": "0.43.3",
    });
  });

  test("leaves the CLI package's dependencies and files alone", () => {
    expect(packageJson.dependencies).toEqual({ "d3-hierarchy": "3.1.3" });
    expect(packageJson.files).not.toContain("site");
    expect(packageJson.files.some((entry: string) => entry.startsWith("site"))).toBe(false);
  });

  test("targets the GitHub Pages project URL", () => {
    expect(astroConfig).toContain('site: "https://leonistor.github.io"');
    expect(astroConfig).toContain('const base = "/agents-vocabulary/"');
    expect(astroConfig).toContain("base,");
  });
});

describe("site workflow", () => {
  test("builds on pull requests and pushes, and deploys only main to Pages", () => {
    expect(workflow).toContain("pull_request");
    expect(workflow).toContain("workflow_dispatch");
    expect(workflow).toContain("pages: write");
    expect(workflow).toContain("id-token: write");
    expect(workflow).toContain("path: site");
    expect(workflow).toContain("withastro/action@v6");
    expect(workflow).toContain("actions/deploy-pages@v5");
    expect(workflow).toContain("if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'");
  });
});
