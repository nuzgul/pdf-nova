'use client';

import { ColorField } from './ColorField';
import { FontLibrary } from './FontLibrary';
import { libraryFont } from './font-library';
import { fontTriggerLabel, weightOptionLabel, weightOptions } from './font-picker';
import { NumberField } from './NumberField';
import { useState, useId, type ReactNode } from 'react';
import {
  ic_content_copy,
  ic_delete,
  ic_flip_to_back,
  ic_flip_to_front,
  ic_format_bold,
  ic_format_italic,
  ic_format_underlined,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { SectionLabel } from '@/features/workspace/StudioPanel';
import { Segmented, SelectSetting } from '@/features/workspace/Settings';
import {
  linkError,
  objectBox,
  type EditorObject,
  type FontFamily,
  type LinkTarget,
} from '@/lib/pdf/editor-model';
import { parseFontName } from '@/lib/pdf/font-names';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import { cn } from '@/lib/utils/cn';
import { withBox } from './PageStage';
import { unsupportedChars } from './fonts';

function Toggle({
  on,
  label,
  icon,
  onClick,
}: {
  on: boolean;
  label: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg',
        on
          ? 'bg-primary-container text-on-primary'
          : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
      )}
    >
      <SvgIcon d={icon} size={18} />
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 border-t border-surface-container pt-3 first:border-0 first:pt-0">
      <SectionLabel>{title}</SectionLabel>
      {children}
    </section>
  );
}

const LABELS: Record<EditorObject['type'], string> = {
  text: 'Text',
  image: 'Image',
  rect: 'Rectangle',
  ellipse: 'Ellipse',
  line: 'Line',
  ink: 'Drawing',
  whiteout: 'Whiteout',
  highlight: 'Highlight',
  link: 'Link',
  note: 'Comment',
};

/** A font the user picks replaces the original's: the text no longer uses or claims the PDF's own font. */
const PICKED = { pdfFont: undefined, fontStatus: undefined, fontLabel: undefined } as const;

/** Stitch "Inspector": geometry, typography, fill/stroke, layer and quick actions. */
export function Inspector({
  o,
  defaults = false,
  pageCount,
  onChange,
  onDelete,
  onDuplicate,
  onLayer,
  documentColors,
  documentFonts,
}: {
  o: EditorObject;
  defaults?: boolean;
  pageCount: number;
  /** `mergeKey` ("<id>:<field>") lets rapid changes to one field share an undo step. */
  onChange: (next: EditorObject, mergeKey?: string) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (dir: 1 | -1) => void;
  /** Colours used in the document, offered in the colour picker. */
  documentColors?: readonly string[];
  /** Fonts of the open document for the font picker: undefined = no document, null = still being read. */
  documentFonts?: readonly DocumentFont[] | null;
}) {
  const [fontError, setFontError] = useState('');
  // Word spacing and horizontal scale are offered when the text has them (fixed per selected object, so a
  // field does not vanish while its value is typed back to the default).
  const [extras] = useState(() => ({
    wordSpacing: o.type === 'text' && !!o.wordSpacing,
    hScale: o.type === 'text' && o.hScale !== undefined && o.hScale !== 100,
  }));
  async function changeFontStyle(bold: boolean, italic: boolean) {
    if (o.type !== 'text') return;
    setFontError('');
    if (!o.embeddedFont) {
      onChange({ ...o, bold, italic, weight: bold ? 700 : 400, ...PICKED });
      return;
    }
    if (!o.embeddedFont.library) {
      setFontError(
        'Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.',
      );
      return;
    }
    try {
      const face = await libraryFont(o.embeddedFont.name, bold, italic);
      onChange({ ...o, bold, italic, embeddedFont: face, weight: face.weight, ...PICKED });
    } catch (e) {
      setFontError((e as Error).message);
    }
  }
  /** Switch to another real face of the same family (the weight select lists only those). */
  async function changeWeight(weight: number) {
    if (o.type !== 'text') return;
    setFontError('');
    if (!o.embeddedFont) {
      onChange({ ...o, bold: weight >= 600, weight, ...PICKED });
      return;
    }
    if (!o.embeddedFont.library) {
      setFontError(
        'An uploaded font has the weight of its own file. Upload another file for another weight.',
      );
      return;
    }
    try {
      const face = await libraryFont(o.embeddedFont.name, weight, o.embeddedFont.italic);
      onChange({ ...o, bold: face.weight >= 600, embeddedFont: face, weight: face.weight, ...PICKED });
    } catch (e) {
      setFontError((e as Error).message);
    }
  }
  const box = objectBox(o);
  // Changes to the same fields of this object in quick succession merge into one undo step.
  const set = (patch: Partial<EditorObject>) =>
    onChange({ ...o, ...patch } as EditorObject, `${o.id}:${Object.keys(patch).join(',')}`);
  const role = o.type === 'image' && o.role === 'signature' ? 'Signature' : LABELS[o.type];
  const badChars = o.type === 'text' ? unsupportedChars(o) : [];
  /** The weights the font in use really has (one for an uploaded font or the PDF's own font). */
  const faces = o.type === 'text' ? weightOptions(o) : undefined;
  const linkErr = o.type === 'link' ? linkError(o.target, pageCount) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="rounded bg-primary-fixed px-2 py-0.5 text-label-sm font-semibold text-primary">
          {role}
        </span>
        {!defaults && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onLayer(1)}
              aria-label="Bring forward"
              title="Bring forward"
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_flip_to_front} size={18} />
            </button>
            <button
              type="button"
              onClick={() => onLayer(-1)}
              aria-label="Send backward"
              title="Send backward"
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_flip_to_back} size={18} />
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              aria-label="Duplicate"
              title="Duplicate (Ctrl+D)"
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_content_copy} size={18} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete"
              title="Delete (Del)"
              className="rounded-lg p-1.5 text-error hover:bg-error-container/40"
            >
              <SvgIcon d={ic_delete} size={18} />
            </button>
          </div>
        )}
      </div>
      {defaults && <p className="text-body-sm text-on-surface-variant">Settings for the next object.</p>}

      {!defaults && o.type !== 'line' && o.type !== 'note' && (
        <Section title="Transform & geometry">
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="X"
              value={box.x}
              onChange={(x) => onChange(withBox(o, { ...box, x }), `${o.id}:x`)}
            />
            <NumberField
              label="Y"
              value={box.y}
              onChange={(y) => onChange(withBox(o, { ...box, y }), `${o.id}:y`)}
            />
            <NumberField
              label="W"
              value={box.w}
              min={4}
              onChange={(w) =>
                onChange(
                  withBox(o, { ...box, w, h: o.type === 'image' ? (box.h * w) / box.w : box.h }),
                  `${o.id}:w`,
                )
              }
            />
            {o.type !== 'text' && (
              <NumberField
                label="H"
                value={box.h}
                min={4}
                onChange={(h) =>
                  onChange(
                    withBox(o, { ...box, h, w: o.type === 'image' ? (box.w * h) / box.h : box.w }),
                    `${o.id}:h`,
                  )
                }
              />
            )}
            {o.type !== 'ink' && o.type !== 'link' && o.type !== 'highlight' && (
              <NumberField
                label="Rotation"
                suffix="°"
                value={o.rotation ?? 0}
                min={0}
                max={359}
                onChange={(rotation) => set({ rotation })}
              />
            )}
          </div>
        </Section>
      )}

      {o.type === 'text' && (
        <Section title="Typography">
          {fontError && (
            <p role="alert" className="text-error">
              {fontError}
            </p>
          )}
          {o.sourceFont && (
            <p className="text-body-sm" title={o.sourceFont}>
              Original font: {parseFontName(o.sourceFont).display}
            </p>
          )}
          {o.fontStatus === 'fallback' && (
            <p className="text-body-sm text-on-surface-variant">Closest available font: {o.fontLabel}</p>
          )}
          {o.styleWarning && <p className="text-body-sm text-on-surface-variant">{o.styleWarning}</p>}
          {!defaults && (
            <label className="text-label-md">
              Text content
              <textarea
                aria-label="Text content"
                className="mt-1 w-full rounded-lg bg-surface-container-low p-2"
                value={o.text}
                onChange={(e) => set({ text: e.target.value })}
              />
            </label>
          )}
          <FontLibrary
            value={o.embeddedFont}
            label={fontTriggerLabel(o)}
            bold={o.bold}
            italic={o.italic}
            onChange={(embeddedFont) =>
              set({
                embeddedFont,
                bold: embeddedFont.bold,
                italic: embeddedFont.italic,
                weight: embeddedFont.weight ?? (embeddedFont.bold ? 700 : 400),
                styleWarning: undefined,
                ...PICKED,
              })
            }
            standard={{
              selected: o.embeddedFont ? undefined : o.font,
              onPick: (font) => set({ font, embeddedFont: undefined, styleWarning: undefined, ...PICKED }),
            }}
            document={
              documentFonts === undefined
                ? undefined
                : {
                    fonts: documentFonts,
                    text: o.text,
                    exactId: o.fontStatus === 'exact' ? o.pdfFont?.descriptorId : undefined,
                    onPick: ({ font, choice, face }) =>
                      set({
                        font,
                        embeddedFont: face,
                        bold: choice.weight >= 600,
                        italic: choice.italic,
                        weight: choice.weight,
                        styleWarning: undefined,
                        ...PICKED,
                      }),
                  }
            }
          />
          {!o.embeddedFont ? (
            <SelectSetting<FontFamily>
              label="Font"
              value={o.font}
              onChange={(font) => set({ font, embeddedFont: undefined, ...PICKED })}
              options={[
                { value: 'Helvetica', label: 'Helvetica (sans-serif)' },
                { value: 'Times', label: 'Times (serif)' },
                { value: 'Courier', label: 'Courier (monospace)' },
              ]}
            />
          ) : (
            <button
              type="button"
              className="text-left text-label-sm text-primary"
              onClick={() => set({ embeddedFont: undefined, styleWarning: undefined, ...PICKED })}
            >
              Use standard PDF fonts
            </button>
          )}
          {faces && (
            <SelectSetting<string>
              label="Weight"
              value={String(faces.current)}
              onChange={(weight) => void changeWeight(Number(weight))}
              options={faces.weights.map((w) => ({ value: String(w), label: weightOptionLabel(w) }))}
              disabled={faces.weights.length < 2}
            />
          )}
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <NumberField
                label="Size"
                value={o.size}
                min={4}
                max={200}
                step={0.5}
                decimals={2}
                stepper
                onChange={(size) => set({ size })}
              />
            </div>
            <Toggle
              on={o.bold}
              label="Bold"
              icon={ic_format_bold}
              onClick={() => void changeFontStyle(!o.bold, o.italic)}
            />
            <Toggle
              on={o.italic}
              label="Italic"
              icon={ic_format_italic}
              onClick={() => void changeFontStyle(o.bold, !o.italic)}
            />
            <Toggle
              on={o.underline}
              label="Underline"
              icon={ic_format_underlined}
              onClick={() => set({ underline: !o.underline })}
            />
          </div>
          <Segmented
            label="Alignment"
            value={o.align}
            onChange={(align) => set({ align })}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
              { value: 'justify', label: 'Justify' },
            ]}
          />
          <ColorField
            label="Color"
            value={o.color}
            // A picked colour replaces the PDF's original colour space and components.
            onChange={(c) => set({ color: c ?? '#000000', fill: undefined })}
            opacity={o.opacity ?? 1}
            onOpacity={(opacity) => set({ opacity })}
            documentColors={documentColors}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="Letter spacing"
              value={o.letterSpacing ?? 0}
              min={-2}
              max={30}
              step={0.1}
              onChange={(letterSpacing) => set({ letterSpacing })}
            />
            <NumberField
              label="Line spacing"
              suffix="×"
              value={o.lineHeight ?? 1.25}
              min={0.8}
              max={4}
              step={0.05}
              onChange={(lineHeight) => set({ lineHeight })}
            />
          </div>
          {(extras.wordSpacing || extras.hScale) && (
            <div className="grid grid-cols-2 gap-2">
              {extras.wordSpacing && (
                <NumberField
                  label="Word spacing"
                  value={o.wordSpacing ?? 0}
                  min={-20}
                  max={100}
                  step={0.1}
                  decimals={2}
                  onChange={(wordSpacing) => set({ wordSpacing })}
                />
              )}
              {extras.hScale && (
                <NumberField
                  label="Horizontal scale"
                  suffix="%"
                  value={o.hScale ?? 100}
                  min={10}
                  max={400}
                  step={1}
                  decimals={1}
                  onChange={(hScale) => set({ hScale })}
                />
              )}
            </div>
          )}
          {badChars.length > 0 && (
            <p className="flex items-start gap-1.5 rounded-lg bg-error-container/40 p-2 text-body-sm text-on-error-container">
              <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0" />
              This font can’t show these characters: {badChars.slice(0, 8).join(' ')}
            </p>
          )}
        </Section>
      )}

      {(o.type === 'rect' || o.type === 'ellipse') && (
        <Section title="Fill, stroke & effects">
          <ColorField
            label="Fill"
            value={o.fill}
            allowNone
            onChange={(fill) => set({ fill })}
            documentColors={documentColors}
          />
          <ColorField
            label="Stroke"
            value={o.stroke}
            allowNone
            onChange={(stroke) => set({ stroke })}
            documentColors={documentColors}
          />
          <NumberField
            label="Stroke width"
            value={o.strokeWidth}
            min={0.5}
            max={40}
            step={0.5}
            onChange={(strokeWidth) => set({ strokeWidth })}
          />
        </Section>
      )}

      {(o.type === 'line' || o.type === 'ink') && (
        <Section title="Stroke">
          <ColorField
            label="Color"
            value={o.stroke}
            onChange={(stroke) => set({ stroke: stroke ?? '#000000' })}
            opacity={o.opacity ?? 1}
            onOpacity={(opacity) => set({ opacity })}
            documentColors={documentColors}
          />
          <NumberField
            label="Width"
            value={o.strokeWidth}
            min={0.5}
            max={30}
            step={0.5}
            onChange={(strokeWidth) => set({ strokeWidth })}
          />
          {o.type === 'line' && (
            <label className="flex items-center gap-2 text-label-md text-on-surface">
              <input
                type="checkbox"
                checked={o.arrow}
                onChange={(e) => set({ arrow: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              Arrow head
            </label>
          )}
        </Section>
      )}

      {o.type === 'whiteout' && (
        <Section title="Whiteout">
          <ColorField
            label="Cover color"
            value={o.color}
            onChange={(c) => set({ color: c ?? '#ffffff' })}
            documentColors={documentColors}
          />
          <p className="flex items-start gap-1.5 rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0 text-tertiary" />
            Whiteout only covers content visually. The text underneath can still be selected or extracted —
            use Redact PDF to remove it permanently.
          </p>
        </Section>
      )}

      {o.type === 'highlight' && (
        <Section title="Highlight">
          <div className="flex gap-2" role="radiogroup" aria-label="Highlight color">
            {['#fde047', '#86efac', '#93c5fd', '#f9a8d4'].map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={o.color === c}
                aria-label={c}
                onClick={() => set({ color: c })}
                className={cn(
                  'h-7 w-7 rounded-full ring-offset-2',
                  o.color === c && 'ring-2 ring-primary-container',
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        </Section>
      )}

      {['text', 'image', 'rect', 'ellipse', 'line', 'ink', 'highlight'].includes(o.type) && (
        <Section title="Appearance">
          <NumberField
            label="Opacity"
            suffix="%"
            value={Math.round((o.opacity ?? (o.type === 'highlight' ? 0.4 : 1)) * 100)}
            min={0}
            max={100}
            onChange={(v) => set({ opacity: v / 100 })}
          />
          {defaults && o.type === 'image' && (
            <NumberField
              label="Rotation"
              suffix="°"
              value={o.rotation ?? 0}
              min={0}
              max={359}
              onChange={(rotation) => set({ rotation })}
            />
          )}
        </Section>
      )}
      {o.type === 'link' && (
        <Section title="Link target">
          <SelectSetting<LinkTarget['kind']>
            label="Opens"
            value={o.target.kind}
            onChange={(kind) =>
              set({
                target:
                  kind === 'url'
                    ? { kind, url: 'https://' }
                    : kind === 'email'
                      ? { kind, email: '' }
                      : kind === 'phone'
                        ? { kind, phone: '' }
                        : { kind, page: 1 },
              })
            }
            options={[
              { value: 'url', label: 'Web address' },
              { value: 'email', label: 'Email' },
              { value: 'phone', label: 'Phone number' },
              { value: 'page', label: 'Page in this PDF' },
            ]}
          />
          {o.target.kind === 'page' ? (
            <NumberField
              label="Page"
              suffix={`of ${pageCount}`}
              value={o.target.page}
              min={1}
              max={pageCount}
              onChange={(page) => set({ target: { kind: 'page', page } })}
            />
          ) : (
            <LinkValue o={o} onChange={(target) => set({ target })} />
          )}
          {linkErr && <p className="text-body-sm text-error">{linkErr}</p>}
        </Section>
      )}

      {o.type === 'note' && (
        <Section title="Comment">
          <NoteText value={o.text} onChange={(text) => set({ text })} />
          <ColorField
            label="Color"
            value={o.color}
            onChange={(c) => set({ color: c ?? '#fde047' })}
            documentColors={documentColors}
          />
        </Section>
      )}

      {o.type === 'image' && (
        <p className="text-body-sm text-on-surface-variant">
          Drag a corner to resize — the aspect ratio is kept.
        </p>
      )}
    </div>
  );
}

function LinkValue({
  o,
  onChange,
}: {
  o: Extract<EditorObject, { type: 'link' }>;
  onChange: (t: LinkTarget) => void;
}) {
  const id = useId();
  const t = o.target;
  const value = t.kind === 'url' ? t.url : t.kind === 'email' ? t.email : t.kind === 'phone' ? t.phone : '';
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-[11px] font-medium text-on-surface-variant">
        {t.kind === 'url' ? 'Web address' : t.kind === 'email' ? 'Email address' : 'Phone number'}
      </label>
      <input
        id={id}
        value={value}
        type={t.kind === 'email' ? 'email' : t.kind === 'phone' ? 'tel' : 'url'}
        onChange={(e) => {
          const v = e.target.value;
          onChange(
            t.kind === 'url'
              ? { kind: 'url', url: v }
              : t.kind === 'email'
                ? { kind: 'email', email: v }
                : { kind: 'phone', phone: v },
          );
        }}
        className="h-9 rounded-lg bg-surface-container-low px-2 text-label-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
      />
    </div>
  );
}

function NoteText({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-[11px] font-medium text-on-surface-variant">
        Comment text
      </label>
      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg bg-surface-container-low p-2 text-body-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
      />
    </div>
  );
}
