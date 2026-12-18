/**
 * Tesseract's PDF renderer writes right-to-left lines (Arabic) with a mirrored
 * text matrix (-1 0 0 1 x y Tm) and characters in logical order. Readers
 * (pdf.js, PDFium, Acrobat) expect visual order, so extraction and search come
 * out reversed. This rewrites each mirrored word as a normal left-to-right
 * run at its absolute position with its characters in visual order — the
 * conventional encoding for RTL text in PDF. Left-to-right lines are kept
 * byte-for-byte. Any unexpected syntax returns the input unchanged.
 *
 * Assumes Tesseract's GlyphLessFont: Identity-H 2-byte codes, /DW 500.
 */
const TOKEN =
  /\s*(<[0-9A-Fa-f\s]*>|\[|\]|\/[^\s/[\]<>()]+|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[A-Za-z*'"]+)/y;
const GLYPH_WIDTH = 0.5;
const fmt = (n: number) => (Math.round(n * 1000) / 1000).toString();

function reverseCodes(hex: string): string {
  const codes = hex.replace(/\s+/g, '').match(/.{4}/g) ?? [];
  const trailingSpace = codes.at(-1)?.toUpperCase() === '0020';
  const body = trailingSpace ? codes.slice(0, -1) : codes;
  return [...body.reverse(), ...(trailingSpace ? ['0020'] : [])].join('');
}

export function normalizeRtlText(content: string): string {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  let pos = 0;
  while (pos < content.length) {
    if (/^\s*$/.test(content.slice(pos))) break;
    TOKEN.lastIndex = pos;
    const m = TOKEN.exec(content);
    if (!m) return content; // unknown syntax (e.g. literal strings) — leave as is
    tokens.push(m[1]);
    pos = TOKEN.lastIndex;
  }
  if (!tokens.includes('Tm')) return content;

  const out: string[] = [];
  let operands: string[] = [];
  let tm = [1, 0, 0, 1, 0, 0];
  let tx = 0;
  let size = 0;
  let tz = 100;
  let mirrored = false;
  let changed = false;
  for (const t of tokens) {
    const isOperator = /^[A-Za-z*'"]+$/.test(t);
    if (!isOperator) {
      operands.push(t);
      continue;
    }
    switch (t) {
      case 'Tm':
        tm = operands.map(Number);
        tx = 0;
        mirrored = tm[0] < 0 && tm[1] === 0 && tm[2] === 0;
        break;
      case 'Td':
        tx += Number(operands[0]);
        break;
      case 'Tf':
        size = Number(operands[1]);
        break;
      case 'Tz':
        tz = Number(operands[0]);
        break;
    }
    if (mirrored && (t === 'TJ' || t === 'Td' || t === 'Tm')) {
      if (t === 'TJ') {
        const hex = operands
          .filter((o) => o.startsWith('<'))
          .map((o) => o.slice(1, -1))
          .join('');
        const n = hex.replace(/\s+/g, '').length / 4;
        const width = n * GLYPH_WIDTH * size * (tz / 100) * Math.abs(tm[0]);
        const xStart = tm[4] - tx * Math.abs(tm[0]);
        out.push(
          `${fmt(Math.abs(tm[0]))} 0 0 ${fmt(tm[3])} ${fmt(xStart - width)} ${fmt(tm[5])} Tm ${fmt(tz)} Tz [ <${reverseCodes(hex)}> ] TJ`,
        );
        changed = true;
      }
      // Tm/Td of mirrored lines are replaced by the absolute Tm written per word.
    } else {
      out.push([...operands, t].join(' '));
    }
    operands = [];
  }
  return changed ? out.join('\n') : content;
}
