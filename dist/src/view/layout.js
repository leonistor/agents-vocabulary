import { hierarchy, pack, treemap, treemapSquarify, } from "d3-hierarchy";
export const TREEMAP_HEADER_HEIGHT = 22;
export const HEATMAP_GROUPS = 14;
function compareCodeUnit(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}
function compareByMentions(name) {
    return (a, b) => b.mentions - a.mentions || compareCodeUnit(name(a), name(b));
}
function activeTerms(analysis) {
    return analysis.terms
        .map((term, termIndex) => ({ term, termIndex }))
        .filter(({ term }) => term.mentions > 0);
}
function termDetail(term) {
    return `${term.canonical}: ${term.mentions} mentions in ${term.files} files (canonical ${term.canonicalCount}, kept ${term.kept}, drift ${term.drift})`;
}
function groupLeafDetail(term, termIndex, group) {
    return `${group.label} · ${term.canonical}: ${group.mentions} mentions in ${group.files} files (canonical ${group.canonical}, kept ${group.kept}, drift ${group.drift})`;
}
function termGroupTree(analysis) {
    return {
        name: "vocabulary",
        kind: "root",
        detail: "Vocabulary terms by directory group",
        children: activeTerms(analysis).map(({ term, termIndex }) => ({
            name: term.canonical,
            kind: "term",
            termIndex,
            term: term.canonical,
            files: term.files,
            detail: termDetail(term),
            children: term.groups.map((group) => ({
                name: group.label,
                value: group.mentions,
                kind: "group",
                termIndex,
                term: term.canonical,
                group: group.label,
                files: group.files,
                detail: groupLeafDetail(term, termIndex, group),
            })),
        })),
    };
}
function groupTermTree(analysis) {
    const groups = new Map();
    for (const { term, termIndex } of activeTerms(analysis)) {
        for (const group of term.groups) {
            const leaves = groups.get(group.label) ?? [];
            leaves.push({ term, termIndex, group });
            groups.set(group.label, leaves);
        }
    }
    const keys = [...groups.keys()].sort((a, b) => {
        const total = (key) => groups.get(key).reduce((sum, leaf) => sum + leaf.group.mentions, 0);
        return total(b) - total(a) || compareCodeUnit(a, b);
    });
    return {
        name: "vocabulary",
        kind: "root",
        detail: "Directory groups by vocabulary term",
        children: keys.map((key) => {
            const leaves = groups.get(key);
            const total = leaves.reduce((sum, leaf) => sum + leaf.group.mentions, 0);
            const detail = `${key}: ${total} mentions across ${leaves.length} ${leaves.length === 1 ? "term" : "terms"}`;
            return {
                name: key,
                kind: "group",
                detail,
                children: leaves.map(({ term, termIndex, group }) => ({
                    name: term.canonical,
                    value: group.mentions,
                    kind: "term",
                    termIndex,
                    term: term.canonical,
                    group: key,
                    files: group.files,
                    detail: `${term.canonical} · ${key}: ${group.mentions} mentions in ${group.files} files (canonical ${group.canonical}, kept ${group.kept}, drift ${group.drift})`,
                })),
            };
        }),
    };
}
function retiredTree(analysis) {
    return {
        name: "vocabulary",
        kind: "root",
        detail: "Vocabulary terms by canonical, kept retired and drift occurrences",
        children: activeTerms(analysis).map(({ term, termIndex }) => {
            const children = [];
            if (term.canonicalCount > 0) {
                children.push({
                    name: "canonical",
                    value: term.canonicalCount,
                    kind: "retired",
                    termIndex,
                    term: term.canonical,
                    status: "canonical",
                    files: term.files,
                    detail: `${term.canonical} (canonical): ${term.canonicalCount} mentions`,
                });
            }
            for (const retired of term.retired) {
                if (retired.kept > 0) {
                    children.push({
                        name: `${retired.phrase} · kept`,
                        value: retired.kept,
                        kind: "retired",
                        termIndex,
                        term: term.canonical,
                        status: "kept",
                        files: retired.files,
                        detail: `${term.canonical} · retired "${retired.phrase}", kept by allow entries: ${retired.kept} mentions`,
                    });
                }
                if (retired.drift > 0) {
                    children.push({
                        name: `${retired.phrase} · drift`,
                        value: retired.drift,
                        kind: "retired",
                        termIndex,
                        term: term.canonical,
                        status: "drift",
                        files: retired.files,
                        detail: `${term.canonical} · retired "${retired.phrase}", drift (not covered by an allow entry): ${retired.drift} mentions`,
                    });
                }
            }
            return {
                name: term.canonical,
                kind: "term",
                termIndex,
                term: term.canonical,
                files: term.files,
                detail: termDetail(term),
                children,
            };
        }),
    };
}
export function buildTree(analysis, mode) {
    if (analysis.scope.mentions === 0)
        return null;
    if (mode === "group")
        return groupTermTree(analysis);
    if (mode === "retired")
        return retiredTree(analysis);
    return termGroupTree(analysis);
}
function makeHierarchy(data) {
    return hierarchy(data)
        .sum((datum) => (datum.children && datum.children.length > 0 ? 0 : datum.value ?? 0))
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0) ||
        compareCodeUnit(a.data.name, b.data.name));
}
export function layoutTreemap(analysis, mode, width = 1100, height = 620) {
    const data = buildTree(analysis, mode);
    if (!data)
        return null;
    const root = treemap()
        .size([width, height])
        .tile(treemapSquarify)
        .paddingOuter(0)
        .paddingTop((node) => node.depth === 1 && node.children && node.children.length > 0 ? TREEMAP_HEADER_HEIGHT : 0)
        .round(false)(makeHierarchy(data));
    const nodes = root
        .descendants()
        .filter((node) => node.depth >= 1)
        .map((node) => {
        const datum = node.data;
        return {
            name: datum.name,
            detail: datum.detail,
            kind: datum.kind,
            depth: node.depth,
            x0: node.x0,
            y0: node.y0,
            x1: node.x1,
            y1: node.y1,
            value: node.value ?? 0,
            isLeaf: !node.children || node.children.length === 0,
            termIndex: datum.termIndex,
            term: datum.term,
            group: datum.group,
            status: datum.status,
            files: datum.files,
        };
    });
    return { width, height, headerHeight: TREEMAP_HEADER_HEIGHT, nodes };
}
export function layoutPack(analysis, mode, width = 1100, height = 620) {
    const data = buildTree(analysis, mode);
    if (!data)
        return null;
    const root = pack().size([width, height]).padding(4)(makeHierarchy(data));
    const nodes = root
        .descendants()
        .filter((node) => node.depth >= 1)
        .map((node) => {
        const datum = node.data;
        return {
            name: datum.name,
            detail: datum.detail,
            kind: datum.kind,
            depth: node.depth,
            x: node.x,
            y: node.y,
            r: node.r,
            value: node.value ?? 0,
            isLeaf: !node.children || node.children.length === 0,
            termIndex: datum.termIndex,
            term: datum.term,
            group: datum.group,
            status: datum.status,
            files: datum.files,
        };
    });
    return { width, height, nodes };
}
export function layoutBars(analysis) {
    const rows = activeTerms(analysis)
        .map(({ term, termIndex }) => ({
        canonical: term.canonical,
        termIndex,
        mentions: term.mentions,
        canonicalCount: term.canonicalCount,
        kept: term.kept,
        drift: term.drift,
        files: term.files,
    }))
        .sort(compareByMentions((row) => row.canonical));
    if (rows.length === 0)
        return null;
    return { rows, max: rows[0].mentions };
}
export function layoutHeatmap(analysis) {
    const terms = activeTerms(analysis).sort((a, b) => b.term.mentions - a.term.mentions || compareCodeUnit(a.term.canonical, b.term.canonical));
    if (terms.length === 0)
        return null;
    const totals = new Map();
    for (const { term } of terms) {
        for (const group of term.groups) {
            totals.set(group.label, (totals.get(group.label) ?? 0) + group.mentions);
        }
    }
    const sortedGroups = [...totals.entries()].sort((a, b) => b[1] - a[1] || compareCodeUnit(a[0], b[0]));
    const named = sortedGroups.slice(0, HEATMAP_GROUPS).map(([label]) => label);
    const folded = sortedGroups.slice(HEATMAP_GROUPS);
    const columnLabels = folded.length > 0 ? [...named, "other"] : named;
    const columns = columnLabels.map((label) => ({
        label,
        total: label === "other" && folded.length > 0
            ? folded.reduce((sum, [, total]) => sum + total, 0)
            : totals.get(label) ?? 0,
    }));
    let max = 0;
    const rows = terms.map(({ term, termIndex }) => {
        const namedSet = new Set(named);
        const cells = columnLabels.map((label) => {
            if (label === "other" && folded.length > 0) {
                return term.groups
                    .filter((group) => !namedSet.has(group.label))
                    .reduce((sum, group) => sum + group.mentions, 0);
            }
            return term.groups.find((group) => group.label === label)?.mentions ?? 0;
        });
        for (const cell of cells)
            max = Math.max(max, cell);
        return { canonical: term.canonical, termIndex, mentions: term.mentions, cells };
    });
    return { columns, rows, max };
}
