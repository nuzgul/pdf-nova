/**
 * Turn positioned PDF text into spreadsheet rows. Pure — unit tested. Used by
 * PDF → Excel. Coordinates are visual page points (top-left origin, y down).
 *
 * 1. Runs on the same baseline form a line; a gap wider than about one em
 *    (or a run of 3+ spaces inside a run) starts a new cell.
 * 2. Consecutive lines with two or more cells form a table region. Its
 *    columns are the x-intervals that some cell covers, separated by gaps no
 *    cell crosses — so left-, right- and centre-aligned columns all line up.
 * 3. Lines outside tables (titles, paragraphs) stay as one cell in column A,
 *    in reading order, so nothing on the page is lost.
 */

export interface TextBox {
  str: string;
  /** Left edge. */
  x: number;
  /** Baseline. */
  y: number;
  width: number;
  /** Font size in points. */
  size: number;
}

export interface Cell {
  text: string;
  x0: number;
  x1: number;
}

export interface Line {
  y: number;
  size: number;
  cells: Cell[];
}

/** Split runs like "Name    Total" (spacing made of spaces) into separate pieces. */
function splitSpaced(box: TextBox): TextBox[] {
  const parts = box.str.split(/(\s{3,})/);
  if (parts.length === 1) return [box];
  const perChar = box.width / Math.max(1, box.str.length);
  const out: TextBox[] = [];
  let offset = 0;
  for (const part of parts) {
    if (part.trim() && !/^\s{3,}$/.test(part)) {
      out.push({ ...box, str: part, x: box.x + offset * perChar, width: part.length * perChar });
    }
    offset += part.length;
  }
  return out;
}

export function buildLines(items: TextBox[]): Line[] {
  const boxes = items
    .filter((b) => b.str.trim() && b.width >= 0)
    .flatMap(splitSpaced)
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const lines: { y: number; size: number; boxes: TextBox[] }[] = [];
  for (const box of boxes) {
    const line = lines.at(-1);
    if (line && Math.abs(box.y - line.y) <= Math.max(line.size, box.size) * 0.45) line.boxes.push(box);
    else lines.push({ y: box.y, size: box.size, boxes: [box] });
  }
  return lines.map((line) => {
    const sorted = line.boxes.sort((a, b) => a.x - b.x);
    const cells: Cell[] = [];
    for (const box of sorted) {
      const last = cells.at(-1);
      const gap = last ? box.x - last.x1 : Infinity;
      if (last && gap < Math.max(box.size, line.size) * 0.9) {
        const space =
          gap > Math.max(box.size, 1) * 0.15 && !last.text.endsWith(' ') && !box.str.startsWith(' ');
        last.text += (space ? ' ' : '') + box.str;
        last.x1 = Math.max(last.x1, box.x + box.width);
      } else {
        cells.push({ text: box.str, x0: box.x, x1: box.x + box.width });
      }
    }
    for (const cell of cells) cell.text = cell.text.replace(/\s+/g, ' ').trim();
    return { y: line.y, size: line.size, cells: cells.filter((c) => c.text) };
  });
}

/** Column intervals of a table region: x-ranges covered by cells, split at gaps no cell crosses. */
export function columnsOf(lines: Line[]): [number, number][] {
  const spans = lines
    .flatMap((l) => l.cells.map((c) => [c.x0, c.x1] as [number, number]))
    .sort((a, b) => a[0] - b[0]);
  const columns: [number, number][] = [];
  for (const [x0, x1] of spans) {
    const last = columns.at(-1);
    if (last && x0 <= last[1] + 1) last[1] = Math.max(last[1], x1);
    else columns.push([x0, x1]);
  }
  return columns;
}

function columnIndex(columns: [number, number][], cell: Cell): number {
  let best = 0;
  let bestOverlap = -Infinity;
  columns.forEach(([x0, x1], i) => {
    const overlap = Math.min(x1, cell.x1) - Math.max(x0, cell.x0);
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      best = i;
    }
  });
  return best;
}

/** Rows of cell texts for one page. Table regions are spread over columns; other lines use column A. */
export function pageRows(items: TextBox[]): string[][] {
  const lines = buildLines(items);
  const rows: string[][] = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].cells.length < 2) {
      rows.push([lines[i].cells.map((c) => c.text).join(' ')]);
      i++;
      continue;
    }
    let j = i;
    while (j < lines.length && lines[j].cells.length >= 2) j++;
    const region = lines.slice(i, j);
    const columns = columnsOf(region);
    for (const line of region) {
      const row: string[] = new Array(columns.length).fill('');
      for (const cell of line.cells) {
        const k = columnIndex(columns, cell);
        row[k] = row[k] ? `${row[k]} ${cell.text}` : cell.text;
      }
      rows.push(row);
    }
    i = j;
  }
  return rows;
}

export type CellValue = string | { value: number; format?: 'percent' | 'decimal' | 'integer' };

/**
 * Numbers become real numbers so sums and sorting work: "1,250.50", "(300)",
 * "-42", "$1,200", "1 200,50 €", "12.5%". Anything else (dates, codes such as
 * "007" or phone numbers) stays text.
 */
export function cellValue(text: string): CellValue {
  const t = text.trim();
  if (!t || t.length > 30) return t;
  if (/^0\d/.test(t.replace(/^[-(]/, ''))) return t; // leading zeros: codes, not numbers
  let s = t.replace(/^[$€£¥]\s?|\s?[$€£¥]$/g, '');
  const negative = /^\(.*\)$/.test(s) || s.startsWith('-') || s.startsWith('−');
  s = s.replace(/^[(−-]|\)$/g, '');
  const percent = s.endsWith('%');
  if (percent) s = s.slice(0, -1).trim();
  let normalized: string | null = null;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) || /^\d+(\.\d+)?$/.test(s)) normalized = s.replace(/,/g, '');
  else if (/^\d{1,3}([ .  ]\d{3})+(,\d+)?$/.test(s) || /^\d+,\d{1,2}$/.test(s))
    normalized = s.replace(/[ .  ]/g, '').replace(',', '.');
  if (normalized === null) return t;
  const n = Number(normalized) * (negative ? -1 : 1);
  if (!Number.isFinite(n)) return t;
  if (percent) return { value: n / 100, format: 'percent' };
  return { value: n, format: normalized.includes('.') ? 'decimal' : 'integer' };
}
