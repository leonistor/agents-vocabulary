import { describe, expect, test } from "bun:test";
import { datamuseUrl } from "../src/datamuse.ts";

describe("datamuseUrl", () => {
  test("maps synonyms to rel_syn and neighbours to ml, with an encoded query and limit", () => {
    expect(datamuseUrl("synonyms", "template", 20)).toBe("https://api.datamuse.com/words?rel_syn=template&max=20");
    expect(datamuseUrl("neighbours", "design artifact", 5)).toBe(
      "https://api.datamuse.com/words?ml=design+artifact&max=5",
    );
  });
});
