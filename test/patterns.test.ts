import { describe, expect, test } from "bun:test";
import { allowPattern, checkVocabulary, pluralizeWord, retiredRegex } from "../src/patterns.ts";

const terms = [
  { canonical: "mold", retires: ["meta-template", "theme", "design package", "template"] },
  { canonical: "mapping", retires: ["content mapping"] },
  { canonical: "blueprint", retires: ["design source"] },
];

describe("pluralizeWord", () => {
  test("handles the vowel-consonant traps", () => {
    expect(pluralizeWord("box")).toBe("boxes");
    expect(pluralizeWord("story")).toBe("stories");
    expect(pluralizeWord("day")).toBe("days");
    expect(pluralizeWord("package")).toBe("packages");
    expect(pluralizeWord("template")).toBe("templates");
    expect(pluralizeWord("status")).toBe("statuses");
  });
});

describe("retiredRegex", () => {
  test("matches singular, plural and case, on a word boundary", () => {
    const regex = retiredRegex(terms)!;
    const hits = (text: string) => [...text.matchAll(regex)].map((match) => match[0]);
    expect(hits("The theme and Theme, themes and Templates.")).toEqual(["theme", "Theme", "themes", "Templates"]);
    expect(hits("themed theming templateish")).toEqual([]);
  });

  test("a box retires box and boxes, never boxe or boxes inside a longer word", () => {
    const regex = retiredRegex([{ canonical: "crate", retires: ["box"] }])!;
    const hits = [..."box boxes boxe inbox".matchAll(regex)].map((match) => match[0]);
    expect(hits).toEqual(["box", "boxes"]);
  });

  test("a multi-word phrase matches across whitespace and pluralizes its last word", () => {
    const regex = retiredRegex(terms)!;
    expect([..."design   packages and design\nsource".matchAll(regex)].map((match) => match[0])).toEqual([
      "design   packages",
      "design\nsource",
    ]);
  });

  test("the longest phrase wins when alternatives overlap", () => {
    const regex = retiredRegex([
      { canonical: "map", retires: ["content map", "map"] },
    ])!;
    expect([..."content map".matchAll(regex)].map((match) => match[0])).toEqual(["content map"]);
  });

  test("no retired words yields null, not an empty pattern", () => {
    expect(retiredRegex([{ canonical: "view" }])).toBeNull();
  });
});

describe("checkVocabulary", () => {
  test("reports path, line and matched word for an unrecorded hit", () => {
    const files = [
      { path: "a.md", text: "clean\n\nThe theme SHALL stay.\n" },
      { path: "b.md", text: "fine words only" },
    ];
    const { hits, stale } = checkVocabulary({ files, terms, allow: [] });
    expect(hits).toEqual([{ path: "a.md", line: 3, word: "theme" }]);
    expect(stale).toEqual([]);
  });

  test("an allow entry covers its phrase case-insensitively across whitespace runs", () => {
    const files = [{ path: "a.md", text: "It is not from a\nTEMPLATE literal here." }];
    const allow = [{ phrase: "not from a template literal", reason: "JavaScript term" }];
    const { hits, stale } = checkVocabulary({ files, terms, allow });
    expect(hits).toEqual([]);
    expect(stale).toEqual([]);
  });

  test("a retired word outside an allowed phrase still bites on the same line", () => {
    const files = [{ path: "a.md", text: "not from a template literal, and the theme too" }];
    const allow = [{ phrase: "not from a template literal", reason: "JavaScript term" }];
    const { hits } = checkVocabulary({ files, terms, allow });
    expect(hits).toEqual([{ path: "a.md", line: 1, word: "theme" }]);
  });

  test("a stale allow entry is reported even when the corpus is clean", () => {
    const files = [{ path: "a.md", text: "The mold SHALL ship." }];
    const allow = [{ phrase: "a template literal", reason: "no longer in the corpus" }];
    const { hits, stale } = checkVocabulary({ files, terms, allow });
    expect(hits).toEqual([]);
    expect(stale).toEqual(allow);
  });

  test("the check bites on a known-bad spec with no allow entries", () => {
    const { hits } = checkVocabulary({
      files: [{ path: "demo/spec.md", text: "The theme SHALL be fixed.\n" }],
      terms,
      allow: [],
    });
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ path: "demo/spec.md", line: 1, word: "theme" });
  });

  test("allowPattern escapes regex characters", () => {
    expect("a.b c".match(allowPattern("a.b c"))?.[0]).toBe("a.b c");
    expect("axb c".match(allowPattern("a.b c"))).toBeNull();
  });
});
