import { emptyEntry, emptyResume, type Resume, type ResumeEntry } from './model';

/** localStorage key of the autosaved draft (this device only). */
export const DRAFT_KEY = 'pdfnova:resume-draft';

export interface Draft {
  resume: Resume;
  design: string;
  accent?: string;
  pageSize: 'A4' | 'Letter';
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);
const entries = (v: unknown): ResumeEntry[] =>
  (Array.isArray(v) ? v : []).filter(isRecord).map((e) => {
    const entry: ResumeEntry = {
      ...emptyEntry(),
      title: str(e.title),
      org: str(e.org),
      bullets: strs(e.bullets),
    };
    for (const key of ['location', 'start', 'end', 'details'] as const)
      if (str(e[key])) entry[key] = str(e[key]);
    return entry;
  });

/** Any stored value as a well-formed resume: wrong types are dropped, nothing throws. */
export function sanitizeResume(v: unknown): Resume {
  const r = isRecord(v) ? v : {};
  return {
    ...emptyResume(),
    name: str(r.name),
    headline: str(r.headline),
    email: str(r.email),
    phone: str(r.phone),
    location: str(r.location),
    links: strs(r.links).slice(0, 3),
    summary: str(r.summary),
    experience: entries(r.experience),
    education: entries(r.education),
    skills: strs(r.skills),
    languages: strs(r.languages),
    certifications: strs(r.certifications),
    extra: (Array.isArray(r.extra) ? r.extra : [])
      .filter(isRecord)
      .map((x) => ({ heading: str(x.heading), lines: strs(x.lines) })),
  };
}

/** The saved draft, or null when there is none or it is unreadable. */
export function parseDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const d: unknown = JSON.parse(raw);
    if (!isRecord(d) || !isRecord(d.resume)) return null;
    return {
      resume: sanitizeResume(d.resume),
      design: str(d.design) || 'resume-classic',
      accent: /^#[0-9a-f]{6}$/i.test(str(d.accent)) ? str(d.accent) : undefined,
      pageSize: d.pageSize === 'Letter' ? 'Letter' : 'A4',
    };
  } catch {
    return null;
  }
}

/** True when the form holds nothing but empty fields. */
export const isBlank = (r: Resume): boolean =>
  ![
    r.name,
    r.headline,
    r.email,
    r.phone,
    r.location,
    r.summary,
    ...r.links,
    ...r.skills,
    ...r.languages,
    ...r.certifications,
    ...r.extra.flatMap((x) => [x.heading, ...x.lines]),
    ...[...r.experience, ...r.education].flatMap((e) => [
      e.title,
      e.org,
      e.location,
      e.start,
      e.end,
      e.details,
      ...e.bullets,
    ]),
  ].some((s) => s?.trim());
