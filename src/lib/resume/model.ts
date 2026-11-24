import { sectionOf, type SectionKey } from './keywords';

/** One job, degree or similar entry of the resume form. */
export interface ResumeEntry {
  title: string;
  org: string;
  location?: string;
  start?: string;
  end?: string;
  bullets: string[];
  details?: string;
}

/** The structured resume the form edits (saved as the draft; also what the AI import returns). */
export interface Resume {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
  summary: string;
  experience: ResumeEntry[];
  education: ResumeEntry[];
  skills: string[];
  languages: string[];
  certifications: string[];
}

export type ResumeHeadings = Record<SectionKey, string>;
export const EN_HEADINGS: ResumeHeadings = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  languages: 'Languages',
  certifications: 'Certifications',
};

export const emptyEntry = (): ResumeEntry => ({ title: '', org: '', bullets: [] });
export const emptyResume = (): Resume => ({
  name: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  links: [],
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  certifications: [],
});

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
/** A line of free text without the markers the design syntax would read as a heading, bullet or table. */
const plainLine = (s: string) => s.trim().replace(/^([#>|!]+\s*|[-*•]\s+|\d{1,3}[.)]\s+|-{3,}$)/, '');
const dates = (e: ResumeEntry) => (e.start && e.end ? `${e.start} – ${e.end}` : (e.start ?? e.end ?? ''));

function entryText(e: ResumeEntry): string {
  const org = e.org && e.location ? `${e.org} (${oneLine(e.location)})` : e.org;
  const head = [oneLine(e.title), oneLine(org)].filter(Boolean).join(', ');
  const when = oneLine(dates(e));
  return [
    `## ${head}${when ? ` | ${when}` : ''}`,
    ...(e.details ?? '').split('\n').map(plainLine).filter(Boolean),
    ...e.bullets
      .map((b) => oneLine(b))
      .filter(Boolean)
      .map((b) => `- ${b}`),
  ].join('\n');
}

/**
 * The form as the Create PDF designs read it: name → title, contact line → subtitle, sections → body
 * (`# Heading`, `## Title, Org | dates`, `- bullet`). With `side`, skills, languages and certifications go
 * above a `---` line, into the side column of two-column designs.
 */
export function toCreateFields(
  r: Resume,
  headings: ResumeHeadings = EN_HEADINGS,
  opts: { side?: boolean } = {},
): { title: string; subtitle: string; body: string } {
  const list = (items: string[]) => {
    const clean = items.map(oneLine).filter(Boolean);
    return opts.side ? clean.map((s) => `- ${s}`).join('\n') : clean.join(' · ');
  };
  const section = (key: SectionKey, content: string) =>
    content.trim() ? `# ${headings[key]}\n${content}` : '';
  const entries = (items: ResumeEntry[]) =>
    items
      .filter((e) => e.title || e.org)
      .map(entryText)
      .join('\n');
  const side = [
    section('skills', list(r.skills)),
    section('languages', list(r.languages)),
    section('certifications', list(r.certifications)),
  ].filter(Boolean);
  const main = [
    section('summary', r.summary.split('\n').map(plainLine).filter(Boolean).join('\n')),
    section('experience', entries(r.experience)),
    section('education', entries(r.education)),
  ].filter(Boolean);
  const body = opts.side
    ? [side.join('\n\n'), side.length ? '---' : '', main.join('\n\n')].filter(Boolean).join('\n')
    : [...main, ...side].join('\n\n');
  return {
    title: oneLine(r.name),
    subtitle: [r.headline, r.email, r.phone, r.location, ...r.links]
      .map(oneLine)
      .filter(Boolean)
      .join(' | '),
    body,
  };
}

const EMAIL = /^[^\s@|]+@[^\s@|]+\.[^\s@|]+$/;
const LINK =
  /^(https?:\/\/|www\.)\S+$|^[\w-]+(\.[\w-]+)+\/\S*$|^(linkedin|github|gitlab|behance|dribbble)\.\S+$/i;
const isPhone = (s: string) => /^[+()\d][\d\s().+-]{6,}$/.test(s) && (s.match(/\d/g)?.length ?? 0) >= 7;

const splitList = (line: string): string[] =>
  (/[·•;|]/.test(line) ? line.split(/[·•;|]/) : line.split(','))
    .map((s) => s.replace(/\s*\[\d{1,3}\s*%\]\s*$/, '').trim())
    .filter(Boolean);

function parseEntry(text: string): ResumeEntry {
  const [head, ...rest] = text.split('|');
  const e: ResumeEntry = { title: '', org: '', bullets: [] };
  const comma = head.indexOf(',');
  e.title = (comma < 0 ? head : head.slice(0, comma)).trim();
  let org = comma < 0 ? '' : head.slice(comma + 1).trim();
  const place = org.match(/^(.*?)\s*\(([^()]+)\)$/);
  if (place) {
    org = place[1];
    e.location = place[2].trim();
  }
  e.org = org;
  const when = rest.join('|').trim();
  if (when) {
    const range = when.split(/\s+(?:[–—-]|to)\s+|\s*[–—]\s*/);
    if (range[0].trim()) e.start = range[0].trim();
    if (range.length > 1 && range[1].trim()) e.end = range.slice(1).join(' – ').trim();
  }
  return e;
}

/** The reverse of `toCreateFields`, for sample content and designs' own sample text (unknown sections are dropped). */
export function fromCreateBody(title: string, subtitle: string, body: string): Resume {
  const r = emptyResume();
  r.name = title.trim();
  for (const piece of subtitle
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (EMAIL.test(piece)) r.email ||= piece;
    else if (isPhone(piece)) r.phone ||= piece;
    else if (LINK.test(piece)) r.links.push(piece);
    else if (!r.headline) r.headline = piece;
    else r.location ||= piece;
  }
  let key: SectionKey | null = null;
  let entry: ResumeEntry | null = null;
  const summary: string[] = [];
  for (const raw of body.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if (!line || /^-{3,}$/.test(line)) continue;
    if ((m = line.match(/^##\s+(.*)$/))) {
      entry = parseEntry(m[1]);
      if (key === 'experience' || key === 'education') r[key].push(entry);
      else entry = null;
    } else if ((m = line.match(/^#\s+(.*)$/))) {
      key = sectionOf(m[1]);
      entry = null;
    } else if (!key) continue;
    else if (key === 'summary') summary.push(line.replace(/^[-*•]\s+/, ''));
    else if (key === 'experience' || key === 'education') {
      const bullet = line.match(/^[-*•]\s+(.*)$/);
      if (!entry) r[key].push((entry = emptyEntry()));
      if (bullet) entry.bullets.push(bullet[1]);
      else entry.details = entry.details ? `${entry.details}\n${line}` : line;
    } else r[key].push(...splitList(line.replace(/^[-*•]\s+/, '')));
  }
  r.summary = summary.join('\n');
  return r;
}

/** Plain text of the resume, as the ATS check and the AI review read it. */
export function resumeToText(r: Resume, headings: ResumeHeadings = EN_HEADINGS): string {
  const entry = (e: ResumeEntry) =>
    [
      [e.title, e.org, e.location].filter(Boolean).join(', ') + (dates(e) ? ` ${dates(e)}` : ''),
      e.details ?? '',
      ...e.bullets.filter(Boolean).map((b) => `• ${b}`),
    ]
      .filter(Boolean)
      .join('\n');
  const block = (key: SectionKey, text: string) => (text.trim() ? `${headings[key]}\n${text}` : '');
  return [
    r.name,
    r.headline,
    [r.email, r.phone, r.location, ...r.links].filter(Boolean).join(' | '),
    block('summary', r.summary),
    block('experience', r.experience.map(entry).filter(Boolean).join('\n')),
    block('education', r.education.map(entry).filter(Boolean).join('\n')),
    block('skills', r.skills.filter(Boolean).join(', ')),
    block('languages', r.languages.filter(Boolean).join(', ')),
    block('certifications', r.certifications.filter(Boolean).join(', ')),
  ]
    .filter((s) => s.trim())
    .join('\n');
}
