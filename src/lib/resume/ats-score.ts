import { matchKeywords, sectionOf, startsWithActionVerb, type SectionKey } from './keywords';
import type { Resume } from './model';

export type CheckId =
  'readable' | 'columns' | 'contact' | 'sections' | 'bullets' | 'dates' | 'length' | 'keywords';
export interface AtsCheck {
  id: CheckId;
  status: 'pass' | 'warn' | 'fail';
  points: number;
  max: number;
  /** One line: what was found, in English (the UI shows its own text for the check name). */
  detail: string;
  /** The form field the check points at. */
  field?: keyof Resume;
}
export interface AtsInput {
  text: string;
  /** Start of each text line on the page (points), for the column check. */
  lines?: { x: number; y: number; page: number; text: string }[];
  pages: number;
  hasTextLayer: boolean;
  jobAd?: string;
  /** Known without line positions (the form: the chosen design has a side column). */
  twoColumns?: boolean;
  /** Tables found in the file (DOCX). */
  tables?: number;
}
export interface AtsResult {
  score: number;
  checks: AtsCheck[];
  matched: string[];
  missing: string[];
}

const MAX: Record<CheckId, number> = {
  readable: 20,
  columns: 10,
  contact: 10,
  sections: 15,
  bullets: 15,
  dates: 10,
  length: 10,
  keywords: 10,
};
const BULLET = /^\s*[•\-–*▪●◦·‣]\s*/;
const EMAIL = /[^\s@|<>()]+@[^\s@|<>()]+\.[A-Za-z]{2,}/;
const PHONE = /(?:\+|\b)\d[\d\s().-]{6,}\d/g;
const PLACE = /\p{Lu}[\p{L}.'’ -]+,\s*\p{L}{2,}/u;

const words = (s: string) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’+#.-]*/gu)?.length ?? 0;
const lineList = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
const check = (
  id: CheckId,
  points: number,
  detail: string,
  status: AtsCheck['status'],
  field?: keyof Resume,
): AtsCheck => ({
  id,
  status,
  points: Math.max(0, Math.min(MAX[id], Math.round(points))),
  max: MAX[id],
  detail,
  field,
});
const grade = (points: number, max: number): AtsCheck['status'] =>
  points >= max * 0.8 ? 'pass' : points >= max * 0.45 ? 'warn' : 'fail';

function readable({ text, hasTextLayer }: AtsInput): AtsCheck {
  if (!hasTextLayer || words(text) < 20)
    return check(
      'readable',
      0,
      'No text layer: the file is a picture, so an ATS reads nothing. Run OCR first.',
      'fail',
    );
  const lines = lineList(text);
  const broken = lines.filter((l) => l.length <= 2).length / lines.length;
  if (/�/.test(text) || broken > 0.4)
    return check(
      'readable',
      11,
      'The text is there but jumbled (broken characters or one letter per line).',
      'warn',
    );
  return check('readable', 20, 'The file has real, selectable text.', 'pass');
}

function columns({ lines, twoColumns, tables }: AtsInput): AtsCheck {
  if (tables)
    return check(
      'columns',
      4,
      `The file uses ${tables} table(s) for layout; many ATS read cells out of order.`,
      'warn',
    );
  if (twoColumns)
    return check('columns', 5, 'This design has two columns; a single column is safest for an ATS.', 'warn');
  const long = (lines ?? []).filter((l) => l.text.length >= 15);
  if (long.length < 8) return check('columns', 10, 'Single column.', 'pass');
  const left = Math.min(...long.map((l) => l.x));
  const right = long.filter((l) => l.x - left >= 150);
  const rows = new Set(right.map((l) => `${l.page}:${Math.round(l.y / 6)}`));
  const alongside = long.filter((l) => l.x - left < 60 && rows.has(`${l.page}:${Math.round(l.y / 6)}`));
  if (right.length >= 5 && right.length >= long.length * 0.2 && alongside.length >= 3)
    return check(
      'columns',
      4,
      'Text sits in two columns side by side; many ATS read them in the wrong order.',
      'warn',
    );
  return check('columns', 10, 'Single column.', 'pass');
}

function contact({ text }: AtsInput): AtsCheck {
  const top = lineList(text).slice(0, 12).join('\n');
  const email = EMAIL.test(text);
  // A phone number is 7+ digits; two years joined by a dash ("2015 - 2019") look the same and are not one.
  const phone = [...text.matchAll(PHONE)].some(
    (m) => (m[0].match(/\d/g)?.length ?? 0) >= 7 && !/^(?:19|20)\d{2}\D+(?:19|20)\d{2}$/.test(m[0]),
  );
  const place = PLACE.test(top) || /\b(address|adresse|direcci[oó]n|indirizzo|location)\b/i.test(top);
  const points = (email ? 4 : 0) + (phone ? 4 : 0) + (place ? 2 : 0);
  const missing = [!email && 'email', !phone && 'phone number', !place && 'location'].filter(Boolean);
  if (!email)
    return check(
      'contact',
      points,
      `No email address found (also missing: ${missing.slice(1).join(', ') || 'nothing else'}).`,
      'fail',
      'email',
    );
  if (missing.length)
    return check('contact', points, `Missing: ${missing.join(', ')}.`, 'warn', phone ? 'location' : 'phone');
  return check('contact', points, 'Email, phone and location found.', 'pass');
}

function headingsOf(text: string): Set<SectionKey> {
  const found = new Set<SectionKey>();
  for (const line of lineList(text)) {
    const key = line.length <= 48 ? sectionOf(line.replace(BULLET, '')) : null;
    if (key) found.add(key);
  }
  return found;
}

function sections({ text }: AtsInput): AtsCheck {
  const found = headingsOf(text);
  const need = [
    ['experience', 6],
    ['education', 5],
    ['skills', 4],
  ] as const;
  const points = need.reduce((sum, [k, p]) => sum + (found.has(k) ? p : 0), 0);
  const missing = need.filter(([k]) => !found.has(k)).map(([k]) => k);
  if (!missing.length)
    return check('sections', points, 'Experience, Education and Skills headings found.', 'pass');
  return check(
    'sections',
    points,
    `No standard heading for: ${missing.join(', ')}. Use plain names like “Experience”.`,
    missing.length > 1 ? 'fail' : 'warn',
    missing[0],
  );
}

function bullets({ text }: AtsInput): AtsCheck {
  const items = lineList(text)
    .filter((l) => BULLET.test(l) && !/^[-–]\s*\d{4}\b/.test(l))
    .map((l) => l.replace(BULLET, ''));
  if (!items.length)
    return check(
      'bullets',
      0,
      'No bullet points found. List achievements as short bullets under each job.',
      'fail',
      'experience',
    );
  const verbs = items.filter(startsWithActionVerb).length;
  const numbers = items.filter((b) => /\d/.test(b)).length;
  const short = items.filter((b) => b.length <= 220).length;
  const score =
    0.4 * (verbs / items.length) +
    0.4 * Math.min(1, numbers / items.length / 0.5) +
    0.2 * (short / items.length);
  const points = Math.round(MAX.bullets * score);
  const status = grade(points, MAX.bullets);
  return check(
    'bullets',
    points,
    `${verbs} of ${items.length} bullets start with an action verb, ${numbers} contain a number or result, ${short} fit in two lines.`,
    status,
    'experience',
  );
}

const MONTHS =
  'jan(?:uary|uar|vier)?|feb(?:ruary|ruar)?|f[eé]v(?:rier)?|mar(?:ch|zo|s|z)?|apr(?:il)?|avr(?:il)?|abr(?:il)?|may|mai|mayo|' +
  'maggio|jun(?:e|i)?|juin|giu(?:gno)?|jul(?:y|i)?|juil(?:let)?|lug(?:lio)?|aug(?:ust)?|ao[uû]t?|ago(?:sto)?|sep(?:t|tember)?|' +
  'set(?:tembre)?|oct(?:ober)?|okt(?:ober)?|ott(?:obre)?|nov(?:ember|embre)?|dec(?:ember)?|d[eé]c(?:embre)?|dez(?:ember)?|dic(?:iembre)?|dicembre';
const PRESENT =
  '(?:present|current|now|pr[eé]sent|actuel|actualidad|actualmente|presente|heute|aktuell|oggi|attuale|حتى الآن|الآن)';
const DATE = `(?:(?:${MONTHS})\\.?\\s+\\d{4}|\\d{1,2}[/.]\\d{4}|\\d{4}-\\d{2}|(?:19|20)\\d{2})`;
const RANGE = new RegExp(`(${DATE})\\s*(?:[-–—]|to|à|a|bis|al)\\s*(${DATE}|${PRESENT})`, 'giu');

type Style = 'name' | 'numeric' | 'year';
const styleOf = (d: string): Style =>
  /^\d{4}$/.test(d) ? 'year' : /^[\d/.-]+$/.test(d) ? 'numeric' : 'name';
function monthIndex(d: string, end: boolean): number {
  const year = Number(d.match(/(?:19|20)\d{2}/)?.[0]);
  const num = d.match(/^(\d{1,2})[/.]/)?.[1] ?? d.match(/^\d{4}-(\d{2})$/)?.[1];
  const name = d.match(/^\p{L}+/u)?.[0].toLowerCase();
  let month = end ? 12 : 1;
  if (num) month = Number(num);
  else if (name) {
    const order = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const alt: Record<string, number> = {
      fev: 2,
      fév: 2,
      avr: 4,
      mai: 5,
      mayo: 5,
      juin: 6,
      juil: 7,
      ago: 8,
      set: 9,
      okt: 10,
      ott: 10,
      dez: 12,
      dic: 12,
      déc: 12,
      dec: 12,
      giu: 6,
      lug: 7,
      abr: 4,
    };
    const i = order.findIndex((m) => name.startsWith(m));
    month = alt[name.slice(0, 3)] ?? (i >= 0 ? i + 1 : month);
  }
  return year * 12 + month;
}

function dates({ text }: AtsInput): AtsCheck {
  const now = new Date();
  const ranges = [...text.matchAll(RANGE)].map((m) => {
    const open = new RegExp(`^${PRESENT}$`, 'iu').test(m[2]);
    return {
      raw: m[0],
      styles: [styleOf(m[1]), ...(open ? [] : [styleOf(m[2])])],
      start: monthIndex(m[1], false),
      end: open ? now.getFullYear() * 12 + now.getMonth() + 1 : monthIndex(m[2], true),
    };
  });
  if (!ranges.length)
    return check(
      'dates',
      0,
      'No date ranges found (e.g. “2021 – Present”) next to your jobs and studies.',
      'fail',
      'experience',
    );
  const backwards = ranges.find((r) => r.end < r.start);
  if (backwards)
    return check('dates', 3, `A range ends before it starts: “${backwards.raw}”.`, 'fail', 'experience');
  const styles = new Set(ranges.flatMap((r) => r.styles));
  if (styles.size > 1)
    return check(
      'dates',
      6,
      'Dates use mixed formats (e.g. years and month names). Pick one format.',
      'warn',
      'experience',
    );
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i].start - Math.max(...sorted.slice(0, i).map((r) => r.end));
    if (gap > 12)
      return check(
        'dates',
        6,
        `A gap of about ${gap} months between jobs. Say what you did.`,
        'warn',
        'experience',
      );
  }
  return check('dates', 10, `${ranges.length} date ranges in one consistent format, no long gaps.`, 'pass');
}

function summaryWords(text: string): number | null {
  const lines = lineList(text);
  const at = lines.findIndex((l) => sectionOf(l) === 'summary');
  if (at < 0) return null;
  let n = 0;
  for (const l of lines.slice(at + 1)) {
    if (sectionOf(l)) break;
    n += words(l);
  }
  return n;
}

function length(input: AtsInput): AtsCheck {
  const n = words(input.text);
  const pages = input.pages;
  const pagePoints = pages >= 1 && pages <= 2 ? 4 : pages === 3 ? 2 : 0;
  const wordPoints = n >= 300 && n <= 900 ? 4 : (n >= 200 && n < 300) || (n > 900 && n <= 1200) ? 2 : 0;
  const summary = summaryWords(input.text);
  const summaryPoints = summary === null ? 0 : summary <= 80 && summary > 0 ? 2 : 1;
  const points = pagePoints + wordPoints + summaryPoints;
  const notes = [
    `${pages} page${pages === 1 ? '' : 's'}, ${n} words`,
    summary === null
      ? 'no summary'
      : summary > 80
        ? `summary is ${summary} words (keep it under 80)`
        : 'summary present',
  ];
  return check('length', points, `${notes.join('; ')}.`, grade(points, MAX.length), 'summary');
}

function keywords(input: AtsInput): { check: AtsCheck; matched: string[]; missing: string[] } {
  const ad = input.jobAd?.trim();
  if (ad) {
    const { matched, missing } = matchKeywords(input.text, ad);
    const total = matched.length + missing.length;
    const ratio = total ? matched.length / total : 1;
    const points = Math.round(MAX.keywords * ratio);
    const detail = total
      ? `${matched.length} of ${total} keywords from the job ad found${missing.length ? `. Missing: ${missing.slice(0, 6).join(', ')}` : ''}.`
      : 'The job ad has no usable keywords.';
    return {
      check: check(
        'keywords',
        points,
        detail,
        ratio >= 0.7 ? 'pass' : ratio >= 0.4 ? 'warn' : 'fail',
        'skills',
      ),
      matched,
      missing,
    };
  }
  const lines = lineList(input.text);
  const at = lines.findIndex((l) => sectionOf(l) === 'skills');
  let skills = 0;
  if (at >= 0)
    for (const l of lines.slice(at + 1)) {
      if (sectionOf(l)) break;
      skills += l.split(/[,;·•|]/).filter((s) => s.trim()).length;
    }
  const detail = !skills
    ? 'No skills list found. Add one, and paste a job ad to check keyword match.'
    : `${skills} skills listed. Paste a job ad to check keyword match.`;
  const points = skills >= 5 ? 10 : skills > 0 ? 6 : 0;
  return {
    check: check('keywords', points, detail, skills >= 5 ? 'pass' : skills > 0 ? 'warn' : 'fail', 'skills'),
    matched: [],
    missing: [],
  };
}

/** Rule-based ATS check of a resume's text (0–100) with eight weighted checks. Pure; nothing leaves the browser. */
export function scoreResume(input: AtsInput): AtsResult {
  const kw = keywords(input);
  const checks = [
    readable(input),
    columns(input),
    contact(input),
    sections(input),
    bullets(input),
    dates(input),
    length(input),
    kw.check,
  ];
  const total = checks.reduce((sum, c) => sum + c.points, 0);
  // A picture-only file cannot score well whatever else the empty text happens to satisfy.
  return {
    score: input.hasTextLayer ? total : Math.min(total, 30),
    checks,
    matched: kw.matched,
    missing: kw.missing,
  };
}
