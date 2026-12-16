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

  test("pluralizes non-ASCII letter endings and leaves symbols alone", () => {
    expect(pluralizeWord("café")).toBe("cafés");
    expect(pluralizeWord("naïve")).toBe("naïves");
    expect(pluralizeWord("C++")).toBe("C++");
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

  test("matches non-ASCII and symbol terms as whole terms", () => {
    const cafe = retiredRegex([{ canonical: "coffee", retires: ["café"] }])!;
    expect([..."a café, another CAFÉ and caféine".matchAll(cafe)].map((match) => match[0])).toEqual([
      "café",
      "CAFÉ",
    ]);

    const cat = retiredRegex([{ canonical: "feline", retires: ["cat"] }])!;
    expect([..."cat caté scatter cat.".matchAll(cat)].map((match) => match[0])).toEqual(["cat", "cat"]);

    const cpp = retiredRegex([{ canonical: "cpp", retires: ["C++"] }])!;
    expect([..."write C++ code, C++20 not C++.".matchAll(cpp)].map((match) => match[0])).toEqual(["C++", "C++"]);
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

  test("allowPattern is boundary-delimited and does not match a longer word", () => {
    const pattern = allowPattern("template literal");
    expect("a template literal here".match(pattern)?.[0]).toBe("template literal");
    expect("template literalish".match(pattern)).toBeNull();
    expect("xtemplate literal".match(pattern)).toBeNull();
  });

  test("an allow phrase does not cover a retired word in a longer word", () => {
    const files = [
      { path: "a.md", text: "not from a template literal, but template literalish and template literal again." },
    ];
    const allow = [{ phrase: "template literal", reason: "JavaScript term" }];
    const { hits, stale } = checkVocabulary({ files, terms, allow });
    expect(stale).toEqual([]);
    expect(hits).toEqual([{ path: "a.md", line: 1, word: "template" }]);
  });

  test("reports line numbers across multiple hits in one file", () => {
    const files = [{ path: "a.md", text: "theme one\ntwo\nthree theme\nfour\ntheme\n" }];
    const { hits } = checkVocabulary({ files, terms, allow: [] });
    expect(hits.map((hit) => hit.line)).toEqual([1, 3, 5]);
  });

  test("reports non-ASCII and symbol terms as whole terms", () => {
    const customTerms = [
      { canonical: "coffee", retires: ["café"] },
      { canonical: "feline", retires: ["cat"] },
      { canonical: "cpp", retires: ["C++"] },
    ];
    const files = [{ path: "a.md", text: "café and caté and cat\nuse C++ now\n" }];
    const { hits } = checkVocabulary({ files, terms: customTerms, allow: [] });
    expect(hits).toEqual([
      { path: "a.md", line: 1, word: "café" },
      { path: "a.md", line: 1, word: "cat" },
      { path: "a.md", line: 2, word: "C++" },
    ]);
  });
});
