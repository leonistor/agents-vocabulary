/**
 * Minimal glob matching for corpus and spread patterns, with the parts of `Bun.Glob`
 * this project actually uses: `**` across segments, `*` and `?` inside a segment,
 * character classes, and dot-entry exclusion at scan time. No dependency, no I/O
 * beyond the directory walk.
 */
import { readdir } from "node:fs/promises";
import { join } from "node:path";
function escapeRegExp(value) {
    return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}
function segmentPattern(segment) {
    let out = "";
    for (let i = 0; i < segment.length; i++) {
        const char = segment[i];
        if (char === "*") {
            out += "[^/]*";
        }
        else if (char === "?") {
            out += "[^/]";
        }
        else if (char === "[") {
            const end = segment.indexOf("]", i + 1);
            if (end === -1) {
                out += "\\[";
                continue;
            }
            const body = segment.slice(i + 1, end);
            out += `[${body.startsWith("!") ? `^${body.slice(1)}` : body}]`;
            i = end;
        }
        else {
            out += escapeRegExp(char);
        }
    }
    return out;
}
/** Turn a path glob into an anchored regular expression. */
export function globToRegExp(pattern) {
    const segments = pattern.split("\\").join("/").replace(/^\.\//, "").split("/").filter(Boolean);
    let body = "^";
    for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];
        if (segment === "**") {
            body += i === segments.length - 1 ? ".*" : "(?:[^/]+/)*";
        }
        else {
            body += segmentPattern(segment);
            if (i < segments.length - 1)
                body += "/";
        }
    }
    return new RegExp(`${body}$`);
}
export function matchesGlob(pattern, path) {
    return globToRegExp(pattern).test(path.split("\\").join("/"));
}
/** Walk files under `root` and return relative paths matching any pattern, sorted by code unit. */
export async function scanFiles(root, patterns, options = {}) {
    const matchers = patterns.map(globToRegExp);
    const found = new Set();
    async function visit(dir, relDir) {
        const entries = await readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
            if (options.skipDot && entry.name.startsWith("."))
                continue;
            if (entry.isDirectory()) {
                if (options.skipDirs?.has(entry.name))
                    continue;
                await visit(join(dir, entry.name), relDir ? `${relDir}/${entry.name}` : entry.name);
            }
            else if (entry.isFile()) {
                const path = relDir ? `${relDir}/${entry.name}` : entry.name;
                if (matchers.some((matcher) => matcher.test(path)))
                    found.add(path);
            }
        }
    }
    await visit(root, "");
    return [...found].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
