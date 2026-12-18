import { afterEach, describe, expect, test } from "bun:test";
import packageJson from "../package.json" with { type: "json" };
import { datamuseUrl, lookupWords } from "../src/datamuse.ts";

const originalFetch = globalThis.fetch;
type FetchInput = Parameters<typeof fetch>[0];
type FetchInit = Parameters<typeof fetch>[1];

function stubFetch(respond: (url: string, init?: FetchInit) => Promise<Response>) {
  const calls: Array<{ url: string; init?: FetchInit }> = [];
  globalThis.fetch = (async (input: FetchInput, init?: FetchInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({ url, init });
    return respond(url, init);
  }) as typeof fetch;
  return calls;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("datamuseUrl", () => {
  test("maps synonyms to rel_syn and neighbours to ml, with an encoded query and limit", () => {
    expect(datamuseUrl("synonyms", "template", 20)).toBe("https://api.datamuse.com/words?rel_syn=template&max=20");
    expect(datamuseUrl("neighbours", "design artifact", 5)).toBe(
      "https://api.datamuse.com/words?ml=design+artifact&max=5",
    );
  });
});

describe("lookupWords", () => {
  test("returns validated words and preserves score and tags when provided", async () => {
    const calls = stubFetch(
      async () =>
        new Response(
          JSON.stringify([
            { word: "design", score: 100, tags: ["n"] },
            { word: "pattern" },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    );
    const words = await lookupWords("synonyms", "template", 20);
    expect(words).toEqual([
      { word: "design", score: 100, tags: ["n"] },
      { word: "pattern" },
    ]);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.datamuse.com/words?rel_syn=template&max=20");
    const init = calls[0].init!;
    expect(init.headers).toMatchObject({ Accept: "application/json", "User-Agent": `agents-vocabulary/${packageJson.version}` });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  test("uses ml for neighbours and passes the requested limit", async () => {
    const calls = stubFetch(async () => new Response("[]", { status: 200 }));
    expect(await lookupWords("neighbours", "design artifact", 5)).toEqual([]);
    expect(calls[0].url).toBe("https://api.datamuse.com/words?ml=design+artifact&max=5");
  });

  test("names the query when the request rejects", async () => {
    stubFetch(async () => {
      throw new Error("connection refused");
    });
    await expect(lookupWords("synonyms", "template")).rejects.toThrow(
      /Datamuse lookup failed for "template": connection refused/,
    );
  });

  test("names the query on a non-2xx response", async () => {
    stubFetch(async () => new Response("unavailable", { status: 503 }));
    await expect(lookupWords("neighbours", "design artifact")).rejects.toThrow(
      /Datamuse lookup failed for "design artifact": HTTP 503/,
    );
  });

  test("names the query when the body is not JSON", async () => {
    stubFetch(async () => new Response("{not json", { status: 200 }));
    await expect(lookupWords("synonyms", "template")).rejects.toThrow(
      /Datamuse lookup failed for "template": invalid JSON/,
    );
  });

  test("names the query when the body is not an array", async () => {
    stubFetch(async () => new Response(JSON.stringify({ word: "x" }), { status: 200 }));
    await expect(lookupWords("synonyms", "template")).rejects.toThrow(
      /Datamuse lookup failed for "template": unexpected response/,
    );
  });

  test("names the query when a result item is malformed", async () => {
    const bodies: unknown[] = [
      [null],
      ["word"],
      [{}],
      [{ word: "" }],
      [{ word: "   " }],
      [{ word: 7 }],
      [{ word: "ok", score: "high" }],
      [{ word: "ok", tags: ["n", 1] }],
    ];
    for (const body of bodies) {
      stubFetch(async () => new Response(JSON.stringify(body), { status: 200 }));
      await expect(lookupWords("synonyms", "template")).rejects.toThrow(/Datamuse lookup failed for "template"/);
    }
  });
});
