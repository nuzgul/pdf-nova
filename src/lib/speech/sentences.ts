import type { PageText } from '@/lib/pdf/text';

/**
 * Turn extracted page text into the pieces that are read aloud one at a time. Pure — unit tested.
 *
 * Lines are joined into running text (a hyphen at the end of a line is closed up), headings stay on their
 * own so there is a pause after them, and the text is cut into sentences with Intl.Segmenter. Very long
 * sentences are cut at a comma, semicolon or space because some browsers stop reading long utterances.
 */
export interface ReadSentence {
  /** 1-based page number. */
  page: number;
  text: string;
}

/** Longest piece handed to the speech engine, in characters. */
export const MAX_UTTERANCE = 260;

type Line = PageText['lines'][number];

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 10;
};

function segment(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(text)].map(
      (s) => s.segment,
    );
  }
  return text.match(/[^.!?…]+(?:[.!?…]+["')\]»”]*\s*|$)/g) ?? [text];
}

/** Cut `text` into pieces of at most `max` characters, at a comma, semicolon, colon or space. */
export function chunkLong(text: string, max = MAX_UTTERANCE): string[] {
  const out: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const window = rest.slice(0, max);
    let cut = Math.max(window.lastIndexOf(', '), window.lastIndexOf('; '), window.lastIndexOf(': '));
    if (cut < max * 0.4) cut = window.lastIndexOf(' ');
    if (cut < 1) cut = max - 1;
    out.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) out.push(rest);
  return out;
}

/** Sentences of one page, given the typical body text size of the document. */
export function pageSentences(lines: Line[], bodySize: number): string[] {
  const sentences: string[] = [];
  let paragraph = '';
  const flush = () => {
    const text = paragraph.replace(/\s+/g, ' ').trim();
    paragraph = '';
    for (const s of segment(text)) {
      const sentence = s.trim();
      // Skip page furniture such as a lone "-" or "•"; keep numbers and one-word lines.
      if (/[\p{L}\p{N}]/u.test(sentence)) sentences.push(...chunkLong(sentence));
    }
  };
  const bullet = /^[•●▪◦‣▫■□·–—-]\s+/u;
  for (const line of lines) {
    if (!/[\p{L}\p{N}]/u.test(line.text)) continue; // a lone bullet, dash or rule
    const heading =
      line.size >= bodySize * 1.25 && line.text.length < 120 && !/[.!?…,;]$/.test(line.text.trim());
    if (heading) {
      flush();
      sentences.push(line.text.trim());
    } else if (bullet.test(line.text)) {
      flush(); // each list item is read as its own sentence
      paragraph = line.text.replace(bullet, '');
    } else if (/\p{L}-$/u.test(paragraph) && /^\p{Ll}/u.test(line.text)) {
      paragraph = paragraph.slice(0, -1) + line.text; // "exam-" + "ple" → "example"
    } else {
      paragraph += (paragraph ? ' ' : '') + line.text;
    }
  }
  flush();
  return sentences;
}

export interface ReadingPlan {
  sentences: ReadSentence[];
  /** Index of the first sentence of every page (pages without text point at the next sentence). */
  pageStart: number[];
}

/** All sentences of the document in reading order, with where each page starts. */
export function readingPlan(pages: PageText[]): ReadingPlan {
  const body = median(pages.flatMap((p) => p.lines.map((l) => l.size)));
  const sentences: ReadSentence[] = [];
  const pageStart: number[] = [];
  for (const p of pages) {
    pageStart.push(sentences.length);
    for (const text of pageSentences(p.lines, body)) sentences.push({ page: p.page, text });
  }
  return { sentences, pageStart };
}
