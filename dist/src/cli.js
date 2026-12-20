#!/usr/bin/env node
import { randomBytes } from "node:crypto";
import { access, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadConfig, VocabError } from "./config.js";
import { readCorpus } from "./corpus.js";
import { lookupWords } from "./datamuse.js";
import { checkVocabulary } from "./patterns.js";
import { spreadWords } from "./spread.js";
import { checkTable, renderTable, writeTable } from "./table.js";
import { analyzeVocabulary } from "./view/model.js";
import { renderPage, VIEW_LAYOUTS } from "./view/render.js";
const USAGE = `vocab — one word per concept, kept true

Usage:
  vocab check    [--config <file>] [--json]
  vocab table    [--config <file>] [--check <file> | --write <file>]
  vocab spread   <word|phrase>... [--config <file>] [--json]
  vocab view     [--config <file>] [--layout treemap|pack|bars|heatmap] [--by term|group|retired]
                 [--out <file>] [--json]
  vocab synonyms <word> [--limit <1-100>] [--json]
  vocab neighbours <phrase> [--limit <1-100>] [--json]
  vocab help

Commands:
  check       fail on a retired word in the corpus, or on a stale allow entry
  table       print the canonical vocabulary table; check or write it in a file
  spread      count a word per top-level tree, case-insensitive, with its derived plural
  view        render a read-only, offline treemap, circle packing, bars or heatmap of the vocabulary
  synonyms    Datamuse synonyms for a word (naming aid, network)
  neighbours  Datamuse words similar in meaning to a phrase (naming aid, network)

Config defaults to ./vocabulary.json; the config's directory is the project root.
`;
const VIEW_MODES = ["term", "group", "retired"];
const VALUE_FLAGS = new Set(["--config", "--check", "--write", "--layout", "--by", "--out", "--limit"]);
function applyValueFlag(name, value, flags) {
    if (value.length === 0)
        return `${name} needs a value`;
    if (name === "--config") {
        flags.config = value;
        return undefined;
    }
    if (name === "--check") {
        flags.check = value;
        return undefined;
    }
    if (name === "--write") {
        flags.write = value;
        return undefined;
    }
    if (name === "--layout") {
        if (!VIEW_LAYOUTS.includes(value)) {
            return `--layout must be one of ${VIEW_LAYOUTS.join(", ")}`;
        }
        flags.layout = value;
        return undefined;
    }
    if (name === "--by") {
        if (!VIEW_MODES.includes(value))
            return `--by must be one of ${VIEW_MODES.join(", ")}`;
        flags.by = value;
        return undefined;
    }
    if (name === "--out") {
        flags.out = value;
        return undefined;
    }
    const limit = Number(value);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return "--limit must be an integer from 1 to 100";
    }
    flags.limit = limit;
    return undefined;
}
function parseArgs(argv) {
    const flags = { json: false, help: false };
    const positional = [];
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--") {
            positional.push(...argv.slice(i + 1));
            break;
        }
        if (arg === "--help" || arg === "-h") {
            flags.help = true;
            continue;
        }
        if (arg === "--json") {
            flags.json = true;
            continue;
        }
        if (arg.startsWith("--") && arg.includes("=")) {
            const eq = arg.indexOf("=");
            const name = arg.slice(0, eq);
            const value = arg.slice(eq + 1);
            if (!VALUE_FLAGS.has(name))
                return { positional, flags, error: `unknown option: ${arg}` };
            const error = applyValueFlag(name, value, flags);
            if (error)
                return { positional, flags, error };
            continue;
        }
        if (VALUE_FLAGS.has(arg)) {
            const value = argv[++i];
            if (value === undefined)
                return { positional, flags, error: `${arg} needs a value` };
            const error = applyValueFlag(arg, value, flags);
            if (error)
                return { positional, flags, error };
            continue;
        }
        if (arg.startsWith("-") && arg !== "-")
            return { positional, flags, error: `unknown option: ${arg}` };
        positional.push(arg);
    }
    const [command, ...rest] = positional;
    return { command, positional: rest, flags };
}
const ALLOWED_FLAGS = {
    help: new Set(),
    check: new Set(["config", "json"]),
    table: new Set(["config", "check", "write"]),
    spread: new Set(["config", "json"]),
    view: new Set(["config", "layout", "by", "out", "json"]),
    synonyms: new Set(["limit", "json"]),
    neighbours: new Set(["limit", "json"]),
};
function argError(message) {
    return new VocabError(`${message}\n\n${USAGE}`);
}
function assertAllowedFlags(command, flags) {
    const allowed = ALLOWED_FLAGS[command] ?? new Set();
    const used = [];
    if (flags.config !== undefined)
        used.push("config");
    if (flags.check !== undefined)
        used.push("check");
    if (flags.write !== undefined)
        used.push("write");
    if (flags.layout !== undefined)
        used.push("layout");
    if (flags.by !== undefined)
        used.push("by");
    if (flags.out !== undefined)
        used.push("out");
    if (flags.limit !== undefined)
        used.push("limit");
    if (flags.json)
        used.push("json");
    for (const name of used) {
        if (!allowed.has(name))
            throw argError(`${command} does not accept --${name}`);
    }
}
const DEFAULT_CONFIG = "vocabulary.json";
async function runCheck(flags) {
    const config = await loadConfig(flags.config ?? DEFAULT_CONFIG);
    const files = await readCorpus(config);
    const { hits, stale } = checkVocabulary({ files, terms: config.terms, allow: config.allow });
    const ok = hits.length === 0 && stale.length === 0;
    if (flags.json) {
        console.log(JSON.stringify({ ok, files: files.length, hits, stale }, null, 2));
        return ok ? 0 : 1;
    }
    for (const hit of hits)
        console.log(`${hit.path}:${hit.line}: ${hit.word.replace(/\s+/g, " ")}`);
    for (const entry of stale)
        console.log(`stale allow entry: "${entry.phrase}" (${entry.reason}) matches nothing`);
    if (ok) {
        console.log(`vocab check: ${files.length} files, ${config.allow.length} allow entries — clean`);
        return 0;
    }
    console.log(`vocab check: ${files.length} files, ${hits.length} unrecorded hit(s), ${stale.length} stale allow ${stale.length === 1 ? "entry" : "entries"}`);
    return 1;
}
async function readTargetFile(file, display) {
    try {
        return await readFile(file, "utf8");
    }
    catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new VocabError(`cannot read ${display}: ${reason}`);
    }
}
async function writeFileAtomic(file, contents) {
    const temp = `${file}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
    try {
        await writeFile(temp, contents, "utf8");
        await rename(temp, file);
    }
    catch (error) {
        await unlink(temp).catch(() => { });
        throw error;
    }
}
async function runTable(positional, flags) {
    if (positional.length > 0)
        throw argError("table takes no positional arguments");
    if (flags.check && flags.write)
        throw argError("use --check or --write, not both");
    const config = await loadConfig(flags.config ?? DEFAULT_CONFIG);
    if (flags.check) {
        const file = resolve(process.cwd(), flags.check);
        const text = await readTargetFile(file, flags.check);
        const result = checkTable(text, config.terms);
        if (result.ok) {
            console.log(`vocab table: ${flags.check} is in sync`);
            return 0;
        }
        console.error(`vocab table: ${flags.check} is out of sync\n  ${result.message}`);
        return 1;
    }
    if (flags.write) {
        const file = resolve(process.cwd(), flags.write);
        const text = await readTargetFile(file, flags.write);
        const result = writeTable(text, config.terms);
        if (!result.found) {
            throw new VocabError(`no vocabulary table found in ${flags.write} (header: | canonical | means | retires | notes |)`);
        }
        if (result.text === text) {
            console.log(`vocab table: ${flags.write} is already in sync`);
            return 0;
        }
        await writeFileAtomic(file, result.text);
        console.log(`vocab table: wrote ${flags.write} from ${flags.config ?? DEFAULT_CONFIG}`);
        return 0;
    }
    process.stdout.write(renderTable(config.terms));
    return 0;
}
async function runSpread(words, flags) {
    if (words.length === 0 || words.some((word) => word.trim().length === 0)) {
        throw argError("spread needs at least one non-empty word or phrase");
    }
    let root = process.cwd();
    let exclude = [];
    const configInput = flags.config ?? DEFAULT_CONFIG;
    const hasConfig = await access(resolve(process.cwd(), configInput)).then(() => true, () => false);
    if (flags.config || hasConfig) {
        const config = await loadConfig(configInput);
        root = config.root;
        exclude = config.exclude;
    }
    const results = await spreadWords({ root, words, exclude });
    if (flags.json) {
        console.log(JSON.stringify(results, null, 2));
        return 0;
    }
    for (const result of results) {
        console.log(`${result.word} (case-insensitive, singular and derived plural):`);
        const entries = Object.entries(result.groups);
        const width = Math.max("total".length, ...entries.map(([name]) => name.length));
        const numberWidth = Math.max(String(result.total).length, ...entries.map(([, count]) => String(count).length));
        for (const [name, count] of entries) {
            console.log(`  ${name.padEnd(width)}  ${String(count).padStart(numberWidth)}`);
        }
        console.log(`  ${"total".padEnd(width)}  ${String(result.total).padStart(numberWidth)}`);
    }
    return 0;
}
async function runView(positional, flags) {
    if (positional.length > 0)
        throw argError("view takes no positional arguments");
    if (flags.json && flags.out)
        throw argError("view uses --json or --out, not both");
    const layout = flags.layout ?? "treemap";
    const mode = flags.by ?? "term";
    if (flags.by !== undefined && (layout === "bars" || layout === "heatmap")) {
        throw argError(`view --layout ${layout} does not accept --by`);
    }
    const config = await loadConfig(flags.config ?? DEFAULT_CONFIG);
    const files = await readCorpus(config);
    const analysis = analyzeVocabulary(config, files);
    if (flags.json) {
        console.log(JSON.stringify(analysis, null, 2));
        return 0;
    }
    const html = renderPage(analysis, { layout, mode });
    if (flags.out) {
        const file = resolve(process.cwd(), flags.out);
        try {
            await writeFileAtomic(file, html);
        }
        catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new VocabError(`cannot write ${flags.out}: ${reason}`);
        }
        return 0;
    }
    process.stdout.write(html);
    return 0;
}
async function runLookup(mode, positional, flags) {
    if (positional.length !== 1 || positional[0].trim().length === 0) {
        throw argError(`${mode} needs exactly one word or quoted phrase`);
    }
    const query = positional[0].trim();
    const words = await lookupWords(mode, query, flags.limit ?? 20);
    if (flags.json) {
        console.log(JSON.stringify({ mode, query, results: words }, null, 2));
        return 0;
    }
    for (const item of words)
        console.log(item.word);
    return 0;
}
async function main(argv) {
    const { command, positional, flags, error } = parseArgs(argv);
    if (error) {
        console.error(`vocab: ${error}\n\n${USAGE}`);
        return 1;
    }
    if (flags.help) {
        process.stdout.write(USAGE);
        return 0;
    }
    if (!command) {
        process.stderr.write(USAGE);
        return 1;
    }
    switch (command) {
        case "help":
            assertAllowedFlags(command, flags);
            if (positional.length > 0)
                throw argError("help takes no positional arguments");
            process.stdout.write(USAGE);
            return 0;
        case "check":
            assertAllowedFlags(command, flags);
            if (positional.length > 0)
                throw argError("check takes no positional arguments");
            return runCheck(flags);
        case "table":
            assertAllowedFlags(command, flags);
            return runTable(positional, flags);
        case "spread":
            assertAllowedFlags(command, flags);
            return runSpread(positional, flags);
        case "view":
            assertAllowedFlags(command, flags);
            return runView(positional, flags);
        case "synonyms":
            assertAllowedFlags(command, flags);
            return runLookup("synonyms", positional, flags);
        case "neighbours":
            assertAllowedFlags(command, flags);
            return runLookup("neighbours", positional, flags);
        default:
            throw new VocabError(`unknown command: ${command}\n\n${USAGE}`);
    }
}
/** Shared entry point: the TypeScript entry and the npm bin launcher both call this. */
export async function run(argv = process.argv.slice(2)) {
    try {
        return await main(argv);
    }
    catch (error) {
        console.error(`vocab: ${error instanceof Error ? error.message : String(error)}`);
        return 1;
    }
}
if (import.meta.main) {
    run().then((code) => process.exit(code));
}
