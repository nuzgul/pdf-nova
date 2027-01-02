'use client';
import { useId, type ReactNode } from 'react';
import { ic_add, ic_arrow_downward, ic_delete } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import type en from '@/i18n/messages/en/workspaces/resume';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { emptyEntry, type Resume, type ResumeEntry, type ResumeExtra } from '@/lib/resume/model';
import { cn } from '@/lib/utils/cn';

type T = typeof en;
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const MAX_ENTRIES = 15;

/** Id of the first control of a form section: the ATS checks and AI cards move focus here (see focusField). */
export const fieldId = (field: keyof Resume) => `rf-${field}`;

/** Scrolls to a form field and focuses it. Returns false when the field is not on the page. */
export function focusField(field: keyof Resume): boolean {
  const el = document.getElementById(fieldId(field));
  if (!el) return false;
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  el.focus({ preventScroll: true });
  return true;
}

function Area({
  id,
  label,
  hint,
  value,
  rows,
  onChange,
}: {
  id?: string;
  label: string;
  hint?: string;
  value: string;
  rows: number;
  onChange: (value: string) => void;
}) {
  const hintId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={5000}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-surface-container-low p-2 text-body-md text-on-surface focus:bg-surface-container-lowest focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
      />
      {hint && (
        <p id={hintId} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A text input with an id so the checks can focus it (TextSetting makes its own id). */
function Field({
  id,
  label,
  value,
  onChange,
  type,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'email' | 'tel';
  hint?: string;
}) {
  const hintId = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <input
        id={id}
        type={type ?? 'text'}
        value={value}
        maxLength={200}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface focus:bg-surface-container-lowest focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
      />
      {hint && (
        <p id={hintId} className="text-body-sm text-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}

const lines = (list: string[]) => list.join('\n');
const toList = (value: string) => value.split('\n');

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-10 place-items-center rounded-lg text-on-surface-variant hover:bg-surface-container-high disabled:opacity-40',
        focusRing,
      )}
    >
      {children}
    </button>
  );
}

function Entries({
  kind,
  field,
  items,
  onChange,
  t,
}: {
  kind: 'experience' | 'education';
  field: 'experience' | 'education';
  items: ResumeEntry[];
  onChange: (items: ResumeEntry[]) => void;
  t: T;
}) {
  const e = t.form.entry;
  const labels = kind === 'experience' ? [e.experienceTitle, e.org] : [e.educationTitle, e.school];
  const patch = (i: number, p: Partial<ResumeEntry>) =>
    onChange(items.map((item, n) => (n === i ? { ...item, ...p } : item)));
  const move = (i: number, by: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && <p className="text-body-sm text-on-surface-variant">{e.none}</p>}
      {items.map((item, i) => {
        const name = fmt(e[kind], { n: i + 1 });
        const id = (part: string) => `rf-${kind}-${i}-${part}`;
        return (
          <fieldset key={i} className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
            <legend className="px-1 text-label-md font-semibold text-on-surface">{name}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field
                id={i === 0 ? fieldId(field) : id('title')}
                label={labels[0]}
                value={item.title}
                onChange={(title) => patch(i, { title })}
              />
              <Field
                id={id('org')}
                label={labels[1]}
                value={item.org}
                onChange={(org) => patch(i, { org })}
              />
              <Field
                id={id('location')}
                label={e.location}
                value={item.location ?? ''}
                onChange={(location) => patch(i, { location })}
              />
              <div className="grid grid-cols-2 gap-2">
                <Field
                  id={id('start')}
                  label={e.start}
                  value={item.start ?? ''}
                  onChange={(start) => patch(i, { start })}
                />
                <Field
                  id={id('end')}
                  label={e.end}
                  hint={e.endHint}
                  value={item.end ?? ''}
                  onChange={(end) => patch(i, { end })}
                />
              </div>
            </div>
            {kind === 'experience' ? (
              <Area
                id={id('bullets')}
                label={e.bullets}
                hint={e.bulletsHint}
                rows={4}
                value={lines(item.bullets)}
                onChange={(v) => patch(i, { bullets: toList(v) })}
              />
            ) : (
              <Area
                id={id('details')}
                label={e.details}
                hint={e.detailsHint}
                rows={2}
                value={item.details ?? ''}
                onChange={(details) => patch(i, { details })}
              />
            )}
            <div className="flex justify-end gap-1">
              <IconButton label={fmt(e.moveUp, { name })} disabled={i === 0} onClick={() => move(i, -1)}>
                <SvgIcon d={ic_arrow_downward} size={18} className="rotate-180" />
              </IconButton>
              <IconButton
                label={fmt(e.moveDown, { name })}
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                <SvgIcon d={ic_arrow_downward} size={18} />
              </IconButton>
              <IconButton
                label={fmt(e.remove, { name })}
                onClick={() => onChange(items.filter((_, n) => n !== i))}
              >
                <SvgIcon d={ic_delete} size={18} />
              </IconButton>
            </div>
          </fieldset>
        );
      })}
      <button
        type="button"
        disabled={items.length >= MAX_ENTRIES}
        onClick={() => onChange([...items, emptyEntry()])}
        className={cn(
          'inline-flex min-h-11 items-center justify-center gap-1.5 self-start rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-highest disabled:opacity-50',
          focusRing,
        )}
      >
        <SvgIcon d={ic_add} size={18} />
        {kind === 'experience' ? e.addExperience : e.addEducation}
      </button>
    </div>
  );
}

/** The structured resume form: contact, summary, jobs, education, skills, languages, certifications. */
export function ResumeForm({
  resume,
  onChange,
  t,
}: {
  resume: Resume;
  onChange: (resume: Resume) => void;
  t: T;
}) {
  const f = t.form.fields;
  const s = t.form.sections;
  const set = (patch: Partial<Resume>) => onChange({ ...resume, ...patch });
  return (
    <>
      <StudioPanel title={s.contact} headingLevel="h3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Field id={fieldId('name')} label={f.name} value={resume.name} onChange={(name) => set({ name })} />
          <Field
            id={fieldId('headline')}
            label={f.headline}
            value={resume.headline}
            onChange={(headline) => set({ headline })}
          />
          <Field
            id={fieldId('email')}
            type="email"
            label={f.email}
            value={resume.email}
            onChange={(email) => set({ email })}
          />
          <Field
            id={fieldId('phone')}
            type="tel"
            label={f.phone}
            value={resume.phone}
            onChange={(phone) => set({ phone })}
          />
          <Field
            id={fieldId('location')}
            label={f.location}
            value={resume.location}
            onChange={(location) => set({ location })}
          />
        </div>
        <Area
          id={fieldId('links')}
          label={f.links}
          hint={f.linksHint}
          rows={3}
          value={lines(resume.links)}
          onChange={(v) => set({ links: toList(v).slice(0, 3) })}
        />
      </StudioPanel>
      <StudioPanel title={s.summary} headingLevel="h3">
        <Area
          id={fieldId('summary')}
          label={f.summary}
          hint={f.summaryHint}
          rows={4}
          value={resume.summary}
          onChange={(summary) => set({ summary })}
        />
      </StudioPanel>
      <StudioPanel title={s.experience} headingLevel="h3">
        <Entries
          kind="experience"
          field="experience"
          items={resume.experience}
          onChange={(experience) => set({ experience })}
          t={t}
        />
      </StudioPanel>
      <StudioPanel title={s.education} headingLevel="h3">
        <Entries
          kind="education"
          field="education"
          items={resume.education}
          onChange={(education) => set({ education })}
          t={t}
        />
      </StudioPanel>
      <StudioPanel title={`${s.skills} · ${s.languages} · ${s.certifications}`} headingLevel="h3">
        <Area
          id={fieldId('skills')}
          label={f.skills}
          hint={f.listHint}
          rows={4}
          value={lines(resume.skills)}
          onChange={(v) => set({ skills: toList(v) })}
        />
        <Area
          id={fieldId('languages')}
          label={f.languages}
          hint={f.listHint}
          rows={2}
          value={lines(resume.languages)}
          onChange={(v) => set({ languages: toList(v) })}
        />
        <Area
          id={fieldId('certifications')}
          label={f.certifications}
          hint={f.listHint}
          rows={2}
          value={lines(resume.certifications)}
          onChange={(v) => set({ certifications: toList(v) })}
        />
      </StudioPanel>
      <StudioPanel title={s.extra} headingLevel="h3">
        <div className="flex flex-col gap-3">
          {resume.extra.map((x, i) => {
            const name = fmt(t.form.extra.item, { n: i + 1 });
            const patch = (p: Partial<ResumeExtra>) =>
              set({ extra: resume.extra.map((y, n) => (n === i ? { ...y, ...p } : y)) });
            return (
              <fieldset key={i} className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
                <legend className="px-1 text-label-md font-semibold text-on-surface">{name}</legend>
                <Field
                  id={i === 0 ? fieldId('extra') : `rf-extra-${i}`}
                  label={t.form.extra.heading}
                  value={x.heading}
                  onChange={(heading) => patch({ heading })}
                />
                <Area
                  id={`rf-extra-text-${i}`}
                  label={t.form.extra.text}
                  hint={t.form.extra.hint}
                  rows={4}
                  value={lines(x.lines)}
                  onChange={(v) => patch({ lines: toList(v) })}
                />
                <div className="flex justify-end">
                  <IconButton
                    label={fmt(t.form.entry.remove, { name })}
                    onClick={() => set({ extra: resume.extra.filter((_, n) => n !== i) })}
                  >
                    <SvgIcon d={ic_delete} size={18} />
                  </IconButton>
                </div>
              </fieldset>
            );
          })}
          <button
            type="button"
            onClick={() => set({ extra: [...resume.extra, { heading: '', lines: [] }] })}
            className={cn(
              'inline-flex min-h-11 items-center justify-center gap-1.5 self-start rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-highest',
              focusRing,
            )}
          >
            <SvgIcon d={ic_add} size={18} />
            {t.form.extra.add}
          </button>
        </div>
      </StudioPanel>
    </>
  );
}
