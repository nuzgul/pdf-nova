import type { Resume, ResumeEntry } from './model';

/**
 * Replaces the first exact occurrence of `from` in one text field of the resume (contact fields, summary, a job's
 * bullets, details, title or company, list items) with `to`. Returns the new resume, or null when `from` is not in
 * the form as written (the caller then offers to copy the suggestion instead). Pure.
 */
export function applyFix(r: Resume, from: string, to: string): Resume | null {
  const needle = from.trim();
  if (!needle) return null;
  const swap = (s: string | undefined) => {
    const at = s?.indexOf(needle) ?? -1;
    return at < 0 ? null : s!.slice(0, at) + to + s!.slice(at + needle.length);
  };
  const scalars = ['name', 'headline', 'email', 'phone', 'location', 'summary'] as const;
  for (const key of scalars) {
    const next = swap(r[key]);
    if (next !== null) return { ...r, [key]: next };
  }
  for (const key of ['experience', 'education'] as const) {
    for (let i = 0; i < r[key].length; i++) {
      const entry = r[key][i];
      const patch = (p: Partial<ResumeEntry>): Resume => ({
        ...r,
        [key]: r[key].map((e, n) => (n === i ? { ...e, ...p } : e)),
      });
      for (const f of ['title', 'org', 'location', 'details'] as const) {
        const next = swap(entry[f]);
        if (next !== null) return patch({ [f]: next });
      }
      for (let b = 0; b < entry.bullets.length; b++) {
        const next = swap(entry.bullets[b]);
        if (next !== null) return patch({ bullets: entry.bullets.map((x, n) => (n === b ? next : x)) });
      }
    }
  }
  for (const key of ['links', 'skills', 'languages', 'certifications'] as const) {
    for (let i = 0; i < r[key].length; i++) {
      const next = swap(r[key][i]);
      if (next !== null) return { ...r, [key]: r[key].map((x, n) => (n === i ? next : x)) };
    }
  }
  for (let i = 0; i < r.extra.length; i++) {
    for (let l = 0; l < r.extra[i].lines.length; l++) {
      const next = swap(r.extra[i].lines[l]);
      if (next === null) continue;
      const lines = r.extra[i].lines.map((x, n) => (n === l ? next : x));
      return { ...r, extra: r.extra.map((x, n) => (n === i ? { ...x, lines } : x)) };
    }
  }
  return null;
}
