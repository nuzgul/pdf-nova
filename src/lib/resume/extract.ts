import { unzipSync, strFromU8 } from 'fflate';
import type { AtsInput } from './ats-score';

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const WORDS = (s: string) => s.match(/\S+/g)?.length ?? 0;

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) =>
    e[0] === '#'
      ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))
      : entities[e.toLowerCase()],
  );

/**
 * Text of a .docx: its paragraphs from word/document.xml (list items get a bullet, so the bullet check can see
 * them), the number of tables and, when the file says so, its page count. Throws when it is not a Word file.
 */
export function docxToInput(bytes: Uint8Array): AtsInput {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, {
      filter: (f) => f.name === 'word/document.xml' || f.name === 'docProps/app.xml',
    });
  } catch {
    throw new Error('invalid');
  }
  const xml = files['word/document.xml'];
  if (!xml) throw new Error('invalid');
  const doc = strFromU8(xml);
  const paragraphs = [...doc.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) => {
    const p = m[0];
    const text = decode(
      [...p.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>/g)]
        .map((t) => (t[1] !== undefined ? t[1] : t[0] === '<w:tab/>' ? '\t' : ' '))
        .join(''),
    )
      .replace(/\s+/g, ' ')
      .trim();
    return text && /<w:numPr>/.test(p) ? `• ${text}` : text;
  });
  const text = paragraphs.filter(Boolean).join('\n');
  const stated =
    files['docProps/app.xml'] &&
    Number(strFromU8(files['docProps/app.xml']).match(/<Pages>(\d+)<\/Pages>/)?.[1]);
  return {
    text,
    pages: stated || Math.max(1, Math.ceil(WORDS(text) / 500)),
    hasTextLayer: WORDS(text) >= 20,
    tables: (doc.match(/<w:tbl>/g) ?? []).length,
  };
}

/** PDF text with pdf.js, plus where each line starts (for the column check). */
async function pdfToInput(file: File): Promise<AtsInput> {
  const { openPdf } = await import('@/lib/pdf/render');
  const { itemsToLines } = await import('@/lib/pdf/text');
  const opened = await openPdf(file);
  if (!opened.ok) throw new Error(opened.reason);
  const lines: NonNullable<AtsInput['lines']> = [];
  const { doc } = opened;
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: 1 }).transform;
    const items = (await page.getTextContent()).items.filter(
      (it): it is typeof it & { str: string; transform: number[] } => 'str' in it,
    );
    const texts = itemsToLines(items, viewport);
    // Start (x, y) of each line, grouped by baseline exactly as itemsToLines does, so both lists line up.
    const starts: { y: number; x: number; size: number }[] = [];
    for (const it of items) {
      if (!it.str.trim()) continue;
      const [a, b, c, d, e, f] = viewport;
      const [, , tc, td, te, tf] = it.transform;
      const x = a * te + c * tf + e;
      const y = b * te + d * tf + f;
      const size = Math.hypot(a * tc + c * td, b * tc + d * td) || 10;
      const row = starts.find((s) => Math.abs(s.y - y) <= Math.max(2, size * 0.4));
      if (row) row.x = Math.min(row.x, x);
      else starts.push({ y, x, size });
    }
    starts.sort((p, q) => p.y - q.y || p.x - q.x);
    texts.forEach((t, i) =>
      lines.push({
        page: n,
        text: t.text,
        x: starts.length === texts.length ? starts[i].x : 0,
        y: starts[i]?.y ?? i,
      }),
    );
    page.cleanup();
  }
  const text = lines.map((l) => l.text).join('\n');
  return {
    text,
    lines: lines.some((l) => l.x) ? lines : undefined,
    pages: doc.numPages,
    hasTextLayer: WORDS(text) >= 20,
  };
}

/** Reads an uploaded resume (PDF or DOCX) in the browser. Rejects with Error('invalid' | 'encrypted' | 'type' | 'large'). */
export async function extractResume(file: File): Promise<AtsInput> {
  if (file.size > MAX_RESUME_BYTES) throw new Error('large');
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) return docxToInput(new Uint8Array(await file.arrayBuffer()));
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return pdfToInput(file);
  throw new Error('type');
}
