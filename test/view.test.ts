import { describe, expect, test } from "bun:test";
import type { Config, Term, AllowEntry } from "../src/config.ts";
import { checkVocabulary } from "../src/patterns.ts";
import type { CorpusFile } from "../src/patterns.ts";
import { analyzeVocabulary, groupKey } from "../src/view/model.ts";

function makeConfig(terms: Term[], allow: AllowEntry[] = []): Config {
  return { path: "/tmp/vocabulary.json", root: "/tmp", corpus: ["**/*.md"], exclude: [], terms, allow };
}

function file(path: string, text: string): CorpusFile {
  return { path, text };
}

describe("vocabulary view model", () => {
  const terms: Term[] = [
    { canonical: "mold", means: "the design unit", retires: ["theme", "template"] },
    { canonical: "view" },
  ];
  const allow: AllowEntry[] = [{ phrase: "not from a template literal", reason: "JavaScript term" }];

  test("counts match the gate: kept inside allow ranges, drift equals check hits", () => {
    const files = [
      file("a.md", "The theme SHALL ship.\nIt is not from a template literal.\nThe templates stay.\n"),
    ];
    const { hits, stale } = checkVocabulary({ files, terms, allow });
    expect(stale).toEqual([]);
    expect(hits).toHaveLength(2);

    const analysis = analyzeVocabulary(makeConfig(terms, allow), files);
    const mold = analysis.terms[0];
    expect(mold).toMatchObject({ canonical: "mold", canonicalCount: 0, mentions: 3, files: 1, kept: 1, drift: 2 });
    expect(mold.retired).toEqual([
      { phrase: "theme", count: 1, kept: 0, drift: 1, files: 1 },
      { phrase: "template", count: 2, kept: 1, drift: 1, files: 1 },
    ]);
    expect(mold.groups).toEqual([
      { label: "(root)", mentions: 3, canonical: 0, kept: 1, drift: 2, files: 1 },
    ]);
    expect(analysis.terms.reduce((sum, term) => sum + term.drift, 0)).toBe(hits.length);
    expect(mold.allow).toHaveLength(1);
    expect(mold.allow[0].matches).toBe(1);
    expect(analysis.scope).toEqual({ files: 1, words: 14, bytes: Buffer.byteLength(files[0].text, "utf8"), mentions: 3 });
  });

  test("keeps zero-mention terms in the model and links allowed phrases", () => {
    const files = [file("a.md", "A mold here and nothing else.")];
    const analysis = analyzeVocabulary(makeConfig(terms, []), files);
    expect(analysis.terms.map((term) => term.canonical)).toEqual(["mold", "view"]);
    expect(analysis.terms[1]).toMatchObject({
      canonical: "view",
      canonicalCount: 0,
      retired: [],
      mentions: 0,
      files: 0,
      groups: [],
    });
  });

  test("derived plurals count and longer words do not", () => {
    const custom: Term[] = [{ canonical: "mold", retires: ["template"] }];
    const files = [file("a.md", "templates, templateish, template, Template.")];
    const analysis = analyzeVocabulary(makeConfig(custom, []), files);
    expect(analysis.terms[0].retired[0]).toMatchObject({ phrase: "template", count: 3, kept: 0, drift: 3 });
    expect(analysis.terms[0].canonicalCount).toBe(0);
  });

  test("strips the shared directory prefix and orders ties by code unit", () => {
    const files = [
      file("pkg/docs/tutorial/a.md", "mold mold mold"),
      file("pkg/docs/tutorial/deep/c.md", "mold"),
      file("pkg/docs/advanced/b.md", "mold"),
      file("pkg/docs/root.md", "mold"),
      file("pkg/docs/quiet/empty.md", "nothing here"),
    ];
    const analysis = analyzeVocabulary(makeConfig([{ canonical: "mold" }]), files);
    expect(analysis.grouping).toEqual({ prefix: "pkg/docs", depth: 1 });
    expect(analysis.terms[0].groups.map((group) => [group.label, group.mentions])).toEqual([
      ["tutorial", 4],
      ["(root)", 1],
      ["advanced", 1],
    ]);
    expect(groupKey("pkg/docs/root.md", ["pkg", "docs"])).toBe("(root)");
  });

  test("folds more than 16 groups into other with summed counts", () => {
    const files: CorpusFile[] = [];
    for (let i = 1; i <= 17; i++) {
      const label = `g${String(i).padStart(2, "0")}`;
      files.push(file(`pkg/${label}/a.md`, Array.from({ length: 18 - i }, () => "mold").join(" ")));
    }
    const analysis = analyzeVocabulary(makeConfig([{ canonical: "mold" }]), files);
    const groups = analysis.terms[0].groups;
    expect(groups).toHaveLength(17);
    expect(groups.slice(0, 16).map((group) => group.label)).toEqual(
      Array.from({ length: 16 }, (_, i) => `g${String(i + 1).padStart(2, "0")}`),
    );
    expect(groups[16]).toEqual({ label: "other", mentions: 1, canonical: 1, kept: 0, drift: 0, files: 1 });
  });

  test("allows can cover several retired phrases; unlinked allows stay recorded with no terms", () => {
    const customTerms: Term[] = [
      { canonical: "alpha", retires: ["one"] },
      { canonical: "beta", retires: ["two"] },
    ];
    const allows: AllowEntry[] = [
      { phrase: "one and two", reason: "kept together" },
      { phrase: "hostname only", reason: "hostname literal" },
    ];
    const files = [file("a.md", "one and two and one; hostname only")];
    const analysis = analyzeVocabulary(makeConfig(customTerms, allows), files);
    expect(analysis.terms[0].retired[0]).toMatchObject({ phrase: "one", count: 2, kept: 1, drift: 1 });
    expect(analysis.terms[1].retired[0]).toMatchObject({ phrase: "two", count: 1, kept: 1, drift: 0 });
    expect(analysis.allow[0]).toMatchObject({
      phrase: "one and two",
      matches: 1,
      files: 1,
      retiredPhrases: ["one", "two"],
    });
    expect(analysis.allow[0].terms).toEqual(["alpha", "beta"]);
    expect(analysis.allow[1]).toMatchObject({ phrase: "hostname only", matches: 1, files: 1, retiredPhrases: [] });
    expect(analysis.allow[1].terms).toEqual([]);
    expect(analysis.terms[0].allow.map((entry) => entry.phrase)).toEqual(["one and two"]);
    expect(analysis.terms[1].allow.map((entry) => entry.phrase)).toEqual(["one and two"]);
  });

  test("is deterministic for the same config and corpus", () => {
    const files = [file("b/a.md", "theme and view"), file("a/b.md", "view and theme")];
    const config = makeConfig(terms, []);
    expect(JSON.stringify(analyzeVocabulary(config, files))).toBe(JSON.stringify(analyzeVocabulary(config, files)));
  });
});

import { layoutBars, layoutHeatmap, layoutPack, layoutTreemap } from "../src/view/layout.ts";
import { renderPage, VIEW_LAYOUTS } from "../src/view/render.ts";

const mixedTerms: Term[] = [
  { canonical: "mold", retires: ["theme", "template"] },
  { canonical: "view" },
];
const mixedAllow: AllowEntry[] = [{ phrase: "not from a template literal", reason: "JavaScript term" }];
const mixedFiles = [
  file("pkg/docs/tutorial/a.md", "mold mold theme. It is not from a template literal. view"),
  file("pkg/docs/advanced/b.md", "mold and templates"),
];

function mixedAnalysis() {
  return analyzeVocabulary(makeConfig(mixedTerms, mixedAllow), mixedFiles);
}

describe("vocabulary view layouts", () => {
  test("treemap term mode sizes terms and leaves proportionally without overlap", () => {
    const layout = layoutTreemap(mixedAnalysis(), "term")!;
    const terms = layout.nodes.filter((node) => node.depth === 1);
    const leaves = layout.nodes.filter((node) => node.isLeaf);
    const total = terms.reduce((sum, node) => sum + (node.x1 - node.x0) * (node.y1 - node.y0), 0);
    expect(terms.map((node) => node.name).sort()).toEqual(["mold", "view"]);
    for (const node of terms) {
      const area = (node.x1 - node.x0) * (node.y1 - node.y0);
      expect(area / total).toBeCloseTo(node.value / 7, 5);
      expect(node.x0).toBeGreaterThanOrEqual(0);
      expect(node.x1).toBeLessThanOrEqual(layout.width);
      expect(node.y0).toBeGreaterThanOrEqual(0);
      expect(node.y1).toBeLessThanOrEqual(layout.height);
    }
    expect(leaves.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < leaves.length; i++) {
      for (let j = i + 1; j < leaves.length; j++) {
        const a = leaves[i];
        const b = leaves[j];
        const overlapX = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
        const overlapY = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        expect(overlapX <= 0 || overlapY <= 0).toBe(true);
      }
    }
  });

  test("treemap group and retired modes expose the alternate trees", () => {
    const analysis = mixedAnalysis();
    const grouped = layoutTreemap(analysis, "group")!;
    const groups = grouped.nodes.filter((node) => node.depth === 1);
    expect(groups.map((node) => node.name)).toEqual(["tutorial", "advanced"]);
    expect(grouped.nodes.filter((node) => node.isLeaf).map((node) => node.term).sort()).toEqual([
      "mold", "mold", "view",
    ]);

    const canonicalFiles = [file("spec.md", "mold mold theme. It is not from a template literal.")];
    const canonical = analyzeVocabulary(makeConfig(mixedTerms, mixedAllow), canonicalFiles);
    const retired = layoutTreemap(canonical, "retired")!;
    const leafNames = retired.nodes.filter((node) => node.isLeaf).map((node) => node.name).sort();
    expect(leafNames).toEqual(["canonical", "template · kept", "theme · drift"]);
    expect(retired.nodes.find((node) => node.status === "kept")?.term).toBe("mold");
  });

  test("circle packing nests children, keeps leaves apart and scales areas by value", () => {
    const layout = layoutPack(mixedAnalysis(), "term")!;
    const parents = new Map<string, typeof layout.nodes>();
    for (const node of layout.nodes) {
      if (!node.isLeaf) {
        expect(node.r).toBeGreaterThan(0);
        parents.set(node.name, []);
      }
    }
    const leaves = layout.nodes.filter((node) => node.isLeaf);
    expect(leaves).toHaveLength(3);
    for (const leaf of leaves) {
      const parent = layout.nodes.find((node) => !node.isLeaf && node.term === leaf.term);
      expect(parent).toBeDefined();
      expect(Math.hypot(parent!.x - leaf.x, parent!.y - leaf.y) + leaf.r).toBeLessThanOrEqual(parent!.r + 1e-6);
      for (const other of leaves) {
        if (other === leaf) continue;
        expect(Math.hypot(leaf.x - other.x, leaf.y - other.y)).toBeGreaterThanOrEqual(leaf.r + other.r - 1e-6);
      }
    }
    const mold = leaves.filter((leaf) => leaf.term === "mold");
    const sumArea = mold.reduce((sum, leaf) => sum + Math.PI * leaf.r * leaf.r, 0);
    const sumValue = mold.reduce((sum, leaf) => sum + leaf.value, 0);
    for (const leaf of mold) {
      expect((Math.PI * leaf.r * leaf.r) / sumArea).toBeCloseTo(leaf.value / sumValue, 5);
    }
  });

  test("bars rank terms and carry canonical, kept and drift counts", () => {
    const bars = layoutBars(mixedAnalysis())!;
    expect(bars.rows.map((row) => row.canonical)).toEqual(["mold", "view"]);
    expect(bars.rows[0]).toMatchObject({ canonical: "mold", canonicalCount: 3, kept: 1, drift: 2, mentions: 6 });
    expect(bars.rows[1]).toMatchObject({ canonical: "view", canonicalCount: 1, kept: 0, drift: 0, mentions: 1 });

    const tied = layoutBars(analyzeVocabulary(makeConfig([{ canonical: "zeta" }, { canonical: "alpha" }]), [file("a.md", "alpha zeta")]));
    expect(tied!.rows.map((row) => row.canonical)).toEqual(["alpha", "zeta"]);
  });

  test("heatmap lays terms against groups and keeps zero cells", () => {
    const layout = layoutHeatmap(mixedAnalysis())!;
    expect(layout.rows.map((row) => row.canonical)).toEqual(["mold", "view"]);
    expect(layout.columns.map((column) => column.label)).toEqual(["tutorial", "advanced"]);
    expect(layout.columns.map((column) => column.total)).toEqual([5, 2]);
    expect(layout.rows[0].cells).toEqual([4, 2]);
    expect(layout.rows[1].cells).toEqual([1, 0]);
    expect(layout.max).toBe(4);

    const manyGroups = new Map<string, string>();
    for (let i = 1; i <= 16; i++) {
      const key = `g${String(i).padStart(2, "0")}`;
      manyGroups.set(`pkg/${key}/a.md`, Array.from({ length: 17 - i }, () => "mold").join(" "));
    }
    const wide = layoutHeatmap(
      analyzeVocabulary(makeConfig([{ canonical: "mold" }]), [...manyGroups.entries()].map(([path, text]) => file(path, text))),
    )!;
    expect(wide.columns).toHaveLength(15);
    expect(wide.columns[14].label).toBe("other");
    expect(wide.columns[14].total).toBe(3);
  });
});

describe("vocabulary view page", () => {
  test("is self-contained, accessible and identical on repeated renders", () => {
    const analysis = mixedAnalysis();
    const html = renderPage(analysis, { layout: "treemap", mode: "term" });
    expect(html).toBe(renderPage(analysis, { layout: "treemap", mode: "term" }));
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("<svg");
    expect(html).toContain('role="img"');
    expect(html).toContain("<desc>");
    expect(html).toContain("<table>");
    expect(html).toContain("<h2>Legend</h2>");
    expect(html).toContain("canonical");
    expect(html).toContain("kept by allow");
    expect(html).toContain("drift");
    expect(html).toContain('data-layout="bars-companion"');
    expect(html).not.toContain("<script");
    expect(html).not.toMatch(/\s(?:src|href)=/);
    expect(html).toContain("<title>");
  });

  test("renders each layout and the retired split with text statuses", () => {
    const analysis = mixedAnalysis();
    for (const layout of VIEW_LAYOUTS) {
      const html = renderPage(analysis, { layout, mode: "term" });
      expect(html).toContain(`data-layout="${layout}"`);
      expect(html).toContain("<svg");
      expect(html).not.toContain("<script");
      expect(html).not.toMatch(/\s(?:src|href)=/);
    }
    const retired = renderPage(analysis, { layout: "treemap", mode: "retired" });
    expect(retired).toContain("template · kept");
    expect(retired).toContain("theme · drift");
    expect(retired).toContain("canonical");
    const bars = renderPage(analysis, { layout: "bars", mode: "term" });
    expect(bars).not.toContain('data-layout="bars-companion"');
    expect(bars).toContain('fill-opacity="0.8"');
    expect(bars).toContain('fill-opacity="0.35"');
    expect(bars).toContain('fill="#b91c1c"');
  });

  test("lists zero-mention terms and unlinked allows in notes", () => {
    const analysis = analyzeVocabulary(
      makeConfig(
        [{ canonical: "mold" }, { canonical: "ghost" }],
        [{ phrase: "hostname only", reason: "hostname literal" }],
      ),
      [file("a.md", "mold. hostname only.")],
    );
    const html = renderPage(analysis, { layout: "bars", mode: "term" });
    expect(html).toContain("Declared terms with no mentions in the corpus");
    expect(html).toContain("<strong>ghost</strong>");
    expect(html).toContain("Allow entries not linked to a retired phrase");
    expect(html).toContain("hostname only");
  });

  test("renders an explicit no-mentions page listing every declared term", () => {
    const analysis = analyzeVocabulary(makeConfig(mixedTerms, []), [file("a.md", "unrelated words")]);
    const html = renderPage(analysis, { layout: "treemap", mode: "term" });
    expect(html).toContain("No vocabulary mentions were found in the corpus.");
    expect(html).toContain("<strong>mold</strong>");
    expect(html).toContain("<strong>view</strong>");
    expect(html).not.toContain("<svg");
  });
});
