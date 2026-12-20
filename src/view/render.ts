import type { VocabularyAnalysis } from "./model.ts";
import {
  layoutBars,
  layoutHeatmap,
  layoutPack,
  layoutTreemap,
  type BarLayout,
  type CircleNode,
  type HeatmapLayout,
  type RectNode,
  type ViewMode,
} from "./layout.ts";

export type ViewLayout = "treemap" | "pack" | "bars" | "heatmap";
export const VIEW_LAYOUTS: readonly ViewLayout[] = ["treemap", "pack", "bars", "heatmap"];

const PALETTE = [
  "#0072B2", "#D55E00", "#009E73", "#CC79A7", "#E69F00", "#56B4E9", "#8C564B", "#7F7F7F",
  "#117733", "#332288", "#AA4499", "#44AA99", "#999933", "#882255", "#661100", "#6699CC",
];
const NEUTRAL = "#475569";
const DRIFT = "#b91c1c";
const FONT = `font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"`;
const CHAR_WIDTH = 0.56;

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

function termColor(termIndex: number): string {
  return PALETTE[Math.abs(termIndex) % PALETTE.length];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5]
    .map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function inkOn(hex: string): string {
  return luminance(hex) > 0.45 ? "#111111" : "#ffffff";
}

function plural(count: number, singular: string): string {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

function textWidth(text: string, size: number): number {
  return [...text].length * size * CHAR_WIDTH;
}

function textFits(text: string, width: number, size: number): boolean {
  return textWidth(text, size) <= width - 4;
}

function truncate(text: string, width: number, size: number): string {
  const chars = [...text];
  const max = Math.max(1, Math.floor((width - 4) / (size * CHAR_WIDTH)));
  if (chars.length <= max) return text;
  return max <= 1 ? "…" : `${chars.slice(0, max - 1).join("")}…`;
}

function round(value: number): string {
  return value.toFixed(1);
}

function svgDocument(
  width: number,
  height: number,
  title: string,
  description: string,
  parts: string[],
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" ${FONT}><title>${escapeXml(title)}</title><desc>${escapeXml(description)}</desc><rect width="${width}" height="${height}" fill="#ffffff"/>${parts.join("")}</svg>`;
}

function leafColors(node: RectNode | CircleNode, mode: ViewMode): { fill: string; opacity: number } {
  const base = termColor(node.termIndex ?? 0);
  if (mode !== "retired") return { fill: base, opacity: 0.42 };
  if (node.status === "drift") return { fill: DRIFT, opacity: 0.55 };
  if (node.status === "kept") return { fill: base, opacity: 0.3 };
  return { fill: base, opacity: 0.5 };
}

function renderTreemapSvg(analysis: VocabularyAnalysis, mode: ViewMode): string {
  const layout = layoutTreemap(analysis, mode);
  if (!layout) return "";
  const parts: string[] = [];
  for (const node of layout.nodes) {
    const width = node.x1 - node.x0;
    const height = node.y1 - node.y0;
    if (node.isLeaf) {
      const { fill, opacity } = leafColors(node, mode);
      parts.push(
        `<g><title>${escapeXml(node.detail)}</title><rect x="${round(node.x0)}" y="${round(node.y0)}" width="${round(width)}" height="${round(height)}" fill="${fill}" fill-opacity="${opacity}" stroke="#ffffff" stroke-width="0.8"/></g>`,
      );
      if (width >= 64 && height >= 26) {
        const name = truncate(node.name, width, 11);
        const sub = truncate(`${plural(node.value, "mention")} · ${plural(node.files ?? 0, "file")}`, width, 9);
        parts.push(
          `<text x="${round(node.x0 + 4)}" y="${round(node.y0 + 13)}" font-size="11" fill="#111111">${escapeXml(name)}</text><text x="${round(node.x0 + 4)}" y="${round(node.y0 + 25)}" font-size="9" fill="${NEUTRAL}">${escapeXml(sub)}</text>`,
        );
      } else if (width >= 28 && height >= 14) {
        const single = textFits(node.name, width, 9) ? node.name : String(node.value);
        parts.push(
          `<text x="${round(node.x0 + 3)}" y="${round(node.y0 + 12)}" font-size="9" fill="#111111">${escapeXml(truncate(single, width, 9))}</text>`,
        );
      }
      continue;
    }
    const color = node.kind === "group" ? NEUTRAL : termColor(node.termIndex ?? 0);
    parts.push(
      `<g><title>${escapeXml(node.detail)}</title><rect x="${round(node.x0)}" y="${round(node.y0)}" width="${round(width)}" height="${round(height)}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="1"/></g>`,
    );
    const header = `${node.name} · ${node.value}`;
    if (width >= 24 && height >= 14) {
      parts.push(
        `<text x="${round(node.x0 + 4)}" y="${round(node.y0 + 15)}" font-size="12" font-weight="700" fill="${color}">${escapeXml(truncate(header, width - 4, 12))}</text>`,
      );
    }
  }
  return svgDocument(
    layout.width,
    layout.height,
    treemapTitle(mode),
    treemapDescription(mode),
    parts,
  );
}

function treemapTitle(mode: ViewMode): string {
  if (mode === "group") return "Treemap — directory groups by term";
  if (mode === "retired") return "Treemap — canonical, kept and drift occurrences";
  return "Treemap — terms by directory group";
}

function treemapDescription(mode: ViewMode): string {
  if (mode === "group") return "Directory-group rectangles sized by mentions, subdivided into canonical terms.";
  if (mode === "retired") return "Term rectangles subdivided into canonical mentions, retired occurrences kept by allow entries and drift.";
  return "Canonical-term rectangles sized by mentions, subdivided by directory group.";
}

function renderPackSvg(analysis: VocabularyAnalysis, mode: ViewMode): string {
  const layout = layoutPack(analysis, mode);
  if (!layout) return "";
  const parts: string[] = [];
  for (const node of layout.nodes) {
    if (node.isLeaf) {
      const { fill, opacity } = leafColors(node, mode);
      parts.push(
        `<g><title>${escapeXml(node.detail)}</title><circle cx="${round(node.x)}" cy="${round(node.y)}" r="${round(node.r)}" fill="${fill}" fill-opacity="${opacity}" stroke="${fill}" stroke-width="0.8"/></g>`,
      );
      if (node.r >= 16 && textFits(node.name, node.r * 1.5, 10)) {
        parts.push(
          `<text x="${round(node.x)}" y="${round(node.y + 3.5)}" text-anchor="middle" font-size="10" fill="#111111">${escapeXml(truncate(node.name, node.r * 1.6, 10))}</text>`,
        );
      } else if (node.r >= 11) {
        parts.push(
          `<text x="${round(node.x)}" y="${round(node.y + 3.5)}" text-anchor="middle" font-size="9" fill="#111111">${escapeXml(String(node.value))}</text>`,
        );
      }
      continue;
    }
    const color = node.kind === "group" ? NEUTRAL : termColor(node.termIndex ?? 0);
    parts.push(
      `<g><title>${escapeXml(node.detail)}</title><circle cx="${round(node.x)}" cy="${round(node.y)}" r="${round(node.r)}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="1.2"/></g>`,
    );
    const label = `${node.name} · ${node.value}`;
    if (node.r >= 16 && textFits(label, node.r * 1.5, 11)) {
      parts.push(
        `<text x="${round(node.x)}" y="${round(node.y - node.r + 15)}" text-anchor="middle" font-size="11" font-weight="700" fill="${color}">${escapeXml(truncate(label, node.r * 1.6, 11))}</text>`,
      );
    }
  }
  return svgDocument(layout.width, layout.height, packTitle(mode), packDescription(mode), parts);
}

function packTitle(mode: ViewMode): string {
  if (mode === "group") return "Circle packing — directory groups by term";
  if (mode === "retired") return "Circle packing — canonical, kept and drift occurrences";
  return "Circle packing — terms by directory group";
}

function packDescription(mode: ViewMode): string {
  if (mode === "group") return "Directory-group circles containing term circles sized by mentions.";
  if (mode === "retired") return "Term circles containing canonical, allow-kept and drift circles sized by mentions.";
  return "Term circles containing directory-group circles sized by mentions.";
}

function barColor(row: { termIndex: number }, segment: "canonical" | "kept" | "drift"): { fill: string; opacity: number } {
  if (segment === "drift") return { fill: DRIFT, opacity: 1 };
  return { fill: termColor(row.termIndex), opacity: segment === "canonical" ? 0.8 : 0.35 };
}

function renderBarsSvg(analysis: VocabularyAnalysis): string {
  const layout: BarLayout | null = layoutBars(analysis);
  if (!layout) return "";
  const width = 1100;
  const left = 250;
  const right = 130;
  const top = 10;
  const rowHeight = 28;
  const plotWidth = width - left - right;
  const height = top + layout.rows.length * rowHeight + 12;
  const parts: string[] = [];
  layout.rows.forEach((row, index) => {
    const y = top + index * rowHeight;
    const tooltip = `${row.canonical}: ${row.mentions} mentions — canonical ${row.canonicalCount}, kept by allow ${row.kept}, drift ${row.drift}; ${plural(row.files, "file")}`;
    parts.push(
      `<g><title>${escapeXml(tooltip)}</title><text x="${left - 8}" y="${y + 18}" text-anchor="end" font-size="12" fill="#111111">${escapeXml(truncate(row.canonical, left - 12, 12))}</text>`,
    );
    let cursor = left;
    const segments: Array<["canonical" | "kept" | "drift", number]> = [
      ["canonical", row.canonicalCount],
      ["kept", row.kept],
      ["drift", row.drift],
    ];
    for (const [segment, value] of segments) {
      if (value <= 0) continue;
      const segmentWidth = (value / layout.max) * plotWidth;
      const { fill, opacity } = barColor(row, segment);
      parts.push(
        `<rect x="${round(cursor)}" y="${round(y + 5)}" width="${round(segmentWidth)}" height="18" fill="${fill}" fill-opacity="${opacity}"/>`,
      );
      cursor += segmentWidth;
    }
    const totalLabel = row.drift > 0 ? `${row.mentions} · ${row.drift} drift` : String(row.mentions);
    parts.push(
      `<text x="${round(cursor + 6)}" y="${y + 18}" font-size="11" fill="#111111">${escapeXml(totalLabel)}</text></g>`,
    );
  });
  return svgDocument(
    width,
    height,
    "Stacked bars — mentions by term",
    "Horizontal bars per term stacked in canonical, kept-by-allow and drift order, sorted by mentions.",
    parts,
  );
}

function renderHeatmapSvg(analysis: VocabularyAnalysis): string {
  const layout: HeatmapLayout | null = layoutHeatmap(analysis);
  if (!layout) return "";
  const width = 1100;
  const left = 220;
  const right = 20;
  const top = 96;
  const rowHeight = 24;
  const columnWidth = Math.min(110, (width - left - right) / Math.max(1, layout.columns.length));
  const height = top + layout.rows.length * rowHeight + 36;
  const parts: string[] = [];
  layout.columns.forEach((column, index) => {
    const x = left + index * columnWidth + columnWidth / 2;
    parts.push(
      `<text x="${round(x)}" y="${top - 10}" text-anchor="end" transform="rotate(-40 ${round(x)} ${top - 10})" font-size="10" fill="#334155">${escapeXml(truncate(column.label, 90, 10))}</text>`,
    );
  });
  layout.rows.forEach((row, rowIndex) => {
    const y = top + rowIndex * rowHeight;
    const color = termColor(row.termIndex);
    parts.push(
      `<text x="${left - 8}" y="${y + 16}" text-anchor="end" font-size="11" fill="#111111">${escapeXml(truncate(row.canonical, left - 12, 11))}</text>`,
    );
    row.cells.forEach((cell, columnIndex) => {
      const x = left + columnIndex * columnWidth;
      const alpha = cell === 0 ? 0 : 0.15 + 0.75 * Math.sqrt(cell / layout.max);
      const tooltip = `${row.canonical} · ${layout.columns[columnIndex].label}: ${plural(cell, "mention")}`;
      parts.push(
        `<g><title>${escapeXml(tooltip)}</title><rect x="${round(x + 1)}" y="${round(y + 2)}" width="${round(columnWidth - 2)}" height="${rowHeight - 4}" fill="${cell === 0 ? "#f8fafc" : color}" fill-opacity="${cell === 0 ? 1 : alpha.toFixed(2)}" stroke="#e2e8f0" stroke-width="0.5"/></g>`,
      );
      if (cell > 0 && columnWidth >= 26) {
        parts.push(
          `<text x="${round(x + columnWidth / 2)}" y="${y + 16}" text-anchor="middle" font-size="10" fill="${alpha > 0.55 ? "#ffffff" : "#111111"}">${cell}</text>`,
        );
      }
    });
  });
  layout.columns.forEach((column, index) => {
    const x = left + index * columnWidth + columnWidth / 2;
    parts.push(
      `<text x="${round(x)}" y="${top + layout.rows.length * rowHeight + 14}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${column.total}</text>`,
    );
  });
  return svgDocument(
    width,
    height,
    "Heatmap — terms by directory group",
    "Grid of terms and directory groups; each cell's fill darkness and number show its mentions.",
    parts,
  );
}

function tableRow(analysis: VocabularyAnalysis): string {
  return analysis.terms
    .map((term) => {
      const groups =
        term.groups.length > 0
          ? term.groups.map((group) => `${group.label} (${group.mentions})`).join("; ")
          : "—";
      return `<tr><td>${escapeXml(term.canonical)}</td><td>${term.canonicalCount}</td><td>${term.kept}</td><td>${term.drift}</td><td>${term.mentions}</td><td>${term.files}</td><td>${escapeXml(groups)}</td></tr>`;
    })
    .join("");
}

function pageNotes(analysis: VocabularyAnalysis): string {
  const zeroTerms = analysis.terms.filter((term) => term.mentions === 0);
  const unlinked = analysis.allow.filter((entry) => entry.terms.length === 0);
  const items: string[] = [];
  if (zeroTerms.length > 0) {
    items.push(
      `<li>Declared terms with no mentions in the corpus: ${zeroTerms
        .map((term) => `<strong>${escapeXml(term.canonical)}</strong>`)
        .join(", ")}.</li>`,
    );
  }
  if (unlinked.length > 0) {
    items.push(
      `<li>Allow entries not linked to a retired phrase: ${unlinked
        .map((entry) => `<q>${escapeXml(entry.phrase)}</q> — ${escapeXml(entry.reason)}`)
        .join("; ")}.</li>`,
    );
  }
  return items.length > 0
    ? `<section class="card notes"><h2>Notes</h2><ul>${items.join("")}</ul></section>`
    : "";
}

function chartSection(analysis: VocabularyAnalysis, layout: ViewLayout, mode: ViewMode): string {
  if (layout === "bars") {
    return `<section class="card chart" data-layout="bars"><h2>Stacked bars — mentions by term</h2><p class="desc">Canonical, allow-kept and drift occurrences per term, sorted by mentions.</p>${renderBarsSvg(analysis)}</section>`;
  }
  if (layout === "heatmap") {
    return `<section class="card chart" data-layout="heatmap"><h2>Heatmap — terms by directory group</h2><p class="desc">Cells show mentions; darker cells mean more mentions. Blank cells have none.</p>${renderHeatmapSvg(analysis)}</section>`;
  }
  if (layout === "pack") {
    return `<section class="card chart" data-layout="pack"><h2>${escapeXml(packTitle(mode))}</h2><p class="desc">${escapeXml(packDescription(mode))}</p>${renderPackSvg(analysis, mode)}</section>`;
  }
  return `<section class="card chart" data-layout="treemap"><h2>${escapeXml(treemapTitle(mode))}</h2><p class="desc">${escapeXml(treemapDescription(mode))}</p>${renderTreemapSvg(analysis, mode)}</section>`;
}

export function renderPage(
  analysis: VocabularyAnalysis,
  options: { layout: ViewLayout; mode: ViewMode },
): string {
  const { layout, mode } = options;
  const { scope, grouping } = analysis;
  const canonical = analysis.terms.reduce((sum, term) => sum + term.canonicalCount, 0);
  const kept = analysis.terms.reduce((sum, term) => sum + term.kept, 0);
  const drift = analysis.terms.reduce((sum, term) => sum + term.drift, 0);
  const scopeNote = grouping.prefix
    ? `Directory groups strip the shared prefix <code>${escapeXml(grouping.prefix)}</code> and take the next segment.`
    : "Directory groups take the first directory segment; root files use <code>(root)</code>.";
  const header = `<header><h1>Vocabulary view</h1><p class="meta">${plural(scope.files, "corpus file")} · ${scope.words} words · ${plural(analysis.terms.length, "term")} · ${plural(scope.mentions, "mention")} (canonical ${canonical} · kept by allow ${kept} · drift ${drift})</p><p class="scope">Scope: the config corpus (minus <code>exclude</code>). Kept retired mentions are covered by allow entries; drift is not. ${scopeNote}</p></header>`;

  const empty =
    scope.mentions === 0
      ? `<section class="card empty"><h2>No mentions</h2><p>No vocabulary mentions were found in the corpus. Declared terms: ${analysis.terms
          .map((term) => `<strong>${escapeXml(term.canonical)}</strong>`)
          .join(", ") || "none"}.</p></section>`
      : chartSection(analysis, layout, mode) +
        (layout !== "bars" ? `<section class="card chart" data-layout="bars-companion"><h2>Mentions by term</h2><p class="desc">Exact counts per term: canonical, kept by allow and drift.</p>${renderBarsSvg(analysis)}</section>` : "");

  const legend = `<section class="card legend"><h2>Legend</h2><ul><li><span class="swatch canonical"></span> canonical mentions</li><li><span class="swatch kept"></span> retired, kept by allow</li><li><span class="swatch drift"></span> drift (not covered by an allow entry)</li></ul><p class="desc">Term colours follow config term order. Bars and the table are the source of truth for numbers; hover any mark for its full title.</p></section>`;

  const table = `<section class="card"><h2>Data</h2><table><thead><tr><th>Term</th><th>Canonical</th><th>Kept retired</th><th>Drift</th><th>Mentions</th><th>Files</th><th>Directory groups</th></tr></thead><tbody>${tableRow(analysis)}</tbody></table></section>`;

  const style = `body{margin:0;font:14px ui-sans-serif,system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#0f172a;background:#f8fafc}main{max-width:1180px;margin:0 auto;padding:24px}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:0 0 4px}.meta{color:#334155;margin:0 0 4px;font-size:13px}.scope{color:#475569;margin:0 0 8px;font-size:12px}.card{background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:14px 0}.desc{color:#64748b;font-size:12px;margin:0 0 10px}svg{max-width:100%;height:auto;display:block}table{border-collapse:collapse;width:100%;font-size:12px}th,td{padding:4px 8px;border-bottom:1px solid #e2e8f0;text-align:left}th{color:#475569}td:nth-child(2),td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6){text-align:right;font-variant-numeric:tabular-nums}.legend ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:12px}.legend li{display:flex;align-items:center;gap:6px}.swatch{display:inline-block;width:12px;height:12px;border-radius:2px}.swatch.canonical{background:#334155}.swatch.kept{background:#94a3b8}.swatch.drift{background:#b91c1c}footer{color:#64748b;font-size:12px;margin-top:14px}code{font-size:11px}`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Vocabulary view</title>
<style>${style}</style>
</head>
<body>
<main>
${header}
${empty}
${legend}
${pageNotes(analysis)}
${table}
<footer>Read-only view of the config corpus; not a gate. Counts use the same matching rules as <code>vocab check</code>.</footer>
</main>
</body>
</html>
`;
}
