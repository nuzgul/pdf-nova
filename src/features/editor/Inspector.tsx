'use client';

import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/editor';
import enErrors from '@/i18n/messages/en/workspaces/errors';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { ColorField } from './ColorField';
import { FontLibrary } from './FontLibrary';
import { uploadedFonts } from './font-library';
import {
  deviceFacePatch,
  documentPickPatch,
  fontTriggerLabel,
  PICKED,
  STANDARD_FONTS,
  styleChangePatch,
  weightChangePatch,
  weightOptionLabel,
  weightOptions,
} from './font-picker';
import { fontErrorText, keptReason, styleWarningText } from './messages';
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
  ic_image,
  ic_warning,
} from '@/components/icons/paths';
import { Button } from '@/components/ui/Button';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { SectionLabel } from '@/features/workspace/StudioPanel';
import { Segmented, SelectSetting } from '@/features/workspace/Settings';
import {
  linkError,
  objectBox,
  type EditorObject,
  type FontFamily,
  type LayoutMode,
  type LinkTarget,
  type TextOverflow,
} from '@/lib/pdf/editor-model';
import { isPageShape } from '@/lib/pdf/shape-objects';
import { layoutOverflow } from '@/lib/pdf/local-edit';
import { parseFontName } from '@/lib/pdf/font-names';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import { cn } from '@/lib/utils/cn';
import { withBox } from './PageStage';
import { fittedText, localLayoutOf, standInChars, unsupportedChars } from './fonts';
import { sizePatch } from './lift';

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

/** Stitch "Inspector": geometry, typography, fill/stroke, layer and quick actions. */
export function Inspector({
  o,
  defaults = false,
  pageCount,
  onChange,
  onPatch,
  onDelete,
  onDuplicate,
  onLayer,
  onReplacePicture,
  documentColors,
  documentFonts,
}: {
  o: EditorObject;
  defaults?: boolean;
  pageCount: number;
  /** `mergeKey` ("<id>:<field>") lets rapid changes to one field share an undo step. */
  onChange: (next: EditorObject, mergeKey?: string) => void;
  /** Merge fields onto the object as it is when this runs, not as this render saw it (see patchObject). */
  onPatch: (patch: Partial<EditorObject>, mergeKey?: string) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (dir: 1 | -1) => void;
  /** Choose a picture for the place of this one (or of this cleared area of a scan). */
  onReplacePicture?: () => void;
  /** Colours used in the document, offered in the colour picker. */
  documentColors?: readonly string[];
  /** Fonts of the open document for the font picker: undefined = no document, null = still being read. */
  documentFonts?: readonly DocumentFont[] | null;
}) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('editor', en);
  const errors = useWorkspaceMessages('errors', enErrors);
  const ti = t.inspector;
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
    try {
      onPatch(await styleChangePatch(o, bold, italic));
    } catch (e) {
      setFontError(fontErrorText((e as Error).message, t.fontErrors));
    }
  }
  /** Switch to another real face of the same family (the weight select lists only those). */
  async function changeWeight(weight: number) {
    if (o.type !== 'text') return;
    setFontError('');
    try {
      onPatch(await weightChangePatch(o, weight));
    } catch (e) {
      setFontError(fontErrorText((e as Error).message, t.fontErrors));
    }
  }
  const box = objectBox(o);
  // Changes to the same fields of this object in quick succession merge into one undo step.
  const set = (patch: Partial<EditorObject>) => onPatch(patch, `${o.id}:${Object.keys(patch).join(',')}`);
  const role =
    o.type === 'image' && o.role === 'signature'
      ? ti.types.signature
      : o.type === 'whiteout' && o.area
        ? ti.sections.area
        : o.type === 'whiteout' && o.pdfImage
          ? ti.sections.pictureGone
          : isPageShape(o)
            ? ti.sections.pageShape
            : ti.types[o.type];
  const badChars = o.type === 'text' ? unsupportedChars(o) : [];
  const mixed = o.type === 'text' ? standInChars(o) : [];
  /** The weights the font in use really has (one for an uploaded font or the PDF's own font). */
  const faces = o.type === 'text' ? weightOptions(o) : undefined;
  const linkErr = o.type === 'link' ? linkError(o.target, pageCount) : null;
  const fitted = o.type === 'text' ? fittedText(o) : null;
  // Existing text: laid out inside its original lines (Keep layout) unless the change cannot be, or Reflow is on.
  const local = o.type === 'text' && o.source ? localLayoutOf(o) : null;
  const overflowing = local ? layoutOverflow(local) : 0;

  const geometry = !defaults && o.type !== 'line' && o.type !== 'note' && (
    <Section title={ti.sections.geometry}>
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={ti.x}
          value={box.x}
          onChange={(x) => onChange(withBox(o, { ...box, x }), `${o.id}:x`)}
        />
        <NumberField
          label={ti.y}
          value={box.y}
          onChange={(y) => onChange(withBox(o, { ...box, y }), `${o.id}:y`)}
        />
        <NumberField
          label={ti.w}
          value={box.w}
          min={4}
          onChange={(w) =>
            onChange(
              withBox(o, { ...box, w, h: o.type === 'image' ? (box.h * w) / box.w : box.h }),
              `${o.id}:w`,
            )
          }
        />
        {(o.type !== 'text' || o.overflow === 'fit' || o.overflow === 'auto') && (
          <NumberField
            label={ti.h}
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
        {o.type !== 'ink' && o.type !== 'link' && o.type !== 'highlight' && !isPageShape(o) && (
          <NumberField
            label={ti.rotation}
            suffix="°"
            value={o.rotation ?? 0}
            min={0}
            max={359}
            onChange={(rotation) => set({ rotation })}
          />
        )}
      </div>
    </Section>
  );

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
              aria-label={ti.bringForward}
              title={ti.bringForward}
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_flip_to_front} size={18} />
            </button>
            <button
              type="button"
              onClick={() => onLayer(-1)}
              aria-label={ti.sendBackward}
              title={ti.sendBackward}
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_flip_to_back} size={18} />
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              aria-label={ti.duplicate}
              title={ti.duplicateTitle}
              className="rounded-lg p-1.5 hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_content_copy} size={18} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={ti.delete}
              title={ti.deleteTitle}
              className="rounded-lg p-1.5 text-error hover:bg-error-container/40"
            >
              <SvgIcon d={ic_delete} size={18} />
            </button>
          </div>
        )}
      </div>
      {defaults && <p className="text-body-sm text-on-surface-variant">{ti.defaults}</p>}

      {o.type !== 'text' && geometry}

      {o.type === 'text' && (
        <Section title={ti.sections.typography}>
          {fontError && (
            <p role="alert" className="text-error">
              {fontError}
            </p>
          )}
          {o.sourceFont && (
            <p className="text-body-sm" title={o.sourceFont}>
              {fmt(ti.text.originalFont, { font: parseFontName(o.sourceFont).display })}
            </p>
          )}
          {mixed.length ? (
            <p className="text-body-sm text-on-surface-variant">
              {fmt(ti.text.mixedFont, {
                chars: mixed.join(' '),
                font: o.embeddedFont?.device
                  ? fmt(t.fonts.triggerDevice, { font: o.fontLabel ?? '' })
                  : (o.fontLabel ?? ''),
              })}
            </p>
          ) : (
            o.fontStatus === 'fallback' && (
              <p className="text-body-sm text-on-surface-variant">
                {fmt(ti.text.closestFont, { font: o.fontLabel ?? '' })}
              </p>
            )
          )}
          {o.styleWarning && (
            <p className="text-body-sm text-on-surface-variant">
              {styleWarningText(o.styleWarning, t.styleWarnings)}
            </p>
          )}
          {o.coverId && o.removal && (
            <p className="text-body-sm text-on-surface-variant" data-removal={o.removal.method}>
              {o.removal.method === 'content'
                ? ti.text.removedOnSave
                : fmt(ti.text.covered, { reason: keptReason(o.removal.reason ?? '', t.kept) })}
            </p>
          )}
          {!defaults && o.source && (
            <>
              <Segmented<LayoutMode>
                label={ti.text.layout}
                value={o.layoutMode ?? 'lock'}
                onChange={(layoutMode) => set({ layoutMode })}
                options={[
                  { value: 'lock', label: ti.text.layoutLock },
                  { value: 'reflow', label: ti.text.layoutReflow },
                ]}
              />
              {(o.layoutMode ?? 'lock') === 'lock' && !local && (
                <p className="text-body-sm text-on-surface-variant" data-layout="reflowed">
                  {ti.text.layoutReflowed}
                </p>
              )}
              {overflowing > 0 && (
                <p
                  role="status"
                  data-layout-overflow={Math.ceil(overflowing)}
                  className="flex items-start gap-1.5 rounded-lg bg-error-container/40 p-2 text-body-sm text-on-error-container"
                >
                  <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0" />
                  {fmt(ti.text.layoutOverflow, { points: formatNumber(locale, Math.ceil(overflowing)) })}
                </p>
              )}
            </>
          )}
          {/* Size first, then weight, then the font family (owner order, 2026-12-07). */}
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <NumberField
                label={ti.text.size}
                value={o.size}
                min={4}
                max={200}
                step={0.5}
                decimals={2}
                stepper
                onChange={(size) => set(sizePatch(o, size))}
              />
            </div>
            <Toggle
              on={o.bold}
              label={ti.text.bold}
              icon={ic_format_bold}
              onClick={() => void changeFontStyle(!o.bold, o.italic)}
            />
            <Toggle
              on={o.italic}
              label={ti.text.italic}
              icon={ic_format_italic}
              onClick={() => void changeFontStyle(o.bold, !o.italic)}
            />
            <Toggle
              on={o.underline}
              label={ti.text.underline}
              icon={ic_format_underlined}
              onClick={() => set({ underline: !o.underline })}
            />
          </div>
          {faces && (
            <SelectSetting<string>
              label={ti.text.weight}
              value={String(faces.current)}
              onChange={(weight) => void changeWeight(Number(weight))}
              options={faces.weights.map((w) => ({ value: String(w), label: weightOptionLabel(w) }))}
              disabled={faces.weights.length < 2}
            />
          )}
          <FontLibrary
            value={o.embeddedFont}
            label={fontTriggerLabel(o, t.fonts)}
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
                    onPick: (pick) => {
                      const patch = documentPickPatch(o, pick);
                      if (Object.keys(patch).length) set(patch);
                    },
                    onDeviceFonts: () => {
                      const patch = deviceFacePatch(o, uploadedFonts());
                      if (Object.keys(patch).length) set(patch);
                    },
                  }
            }
          />
          {!o.embeddedFont ? (
            <SelectSetting<FontFamily>
              label={ti.text.font}
              value={o.font}
              onChange={(font) => set({ font, embeddedFont: undefined, ...PICKED })}
              options={STANDARD_FONTS.map(({ family, generic }) => ({
                value: family,
                label: fmt(ti.text.standardOption, { family, generic: t.fonts.generic[generic] }),
              }))}
            />
          ) : (
            <button
              type="button"
              className="text-start text-label-sm text-primary"
              onClick={() => set({ embeddedFont: undefined, styleWarning: undefined, ...PICKED })}
            >
              {ti.text.useStandard}
            </button>
          )}
          {!defaults && (
            <label className="text-label-md">
              {ti.text.content}
              <textarea
                aria-label={ti.text.content}
                className="mt-1 w-full rounded-lg bg-surface-container-low p-2"
                value={o.text}
                onChange={(e) => set({ text: e.target.value })}
              />
            </label>
          )}
          <Segmented
            label={ti.text.alignment}
            value={o.align}
            onChange={(align) => set({ align })}
            options={[
              { value: 'left', label: ti.text.alignLeft },
              { value: 'center', label: ti.text.alignCenter },
              { value: 'right', label: ti.text.alignRight },
              { value: 'justify', label: ti.text.alignJustify },
            ]}
          />
          {!defaults && (
            <>
              <Segmented<TextOverflow>
                label={ti.text.overflow}
                value={o.overflow ?? 'wrap'}
                onChange={(overflow) => set({ overflow })}
                options={[
                  { value: 'auto', label: ti.text.overflowAuto },
                  { value: 'fit', label: ti.text.overflowFit },
                  { value: 'expand', label: ti.text.overflowExpand },
                  { value: 'wrap', label: ti.text.overflowWrap },
                ]}
              />
              {fitted && (fitted.size !== o.size || fitted.hScale !== o.hScale) && (
                <p className="text-body-sm text-on-surface-variant" data-fitted-size={fitted.size}>
                  {fitted.hScale !== o.hScale
                    ? fmt(ti.text.fittedWidth, {
                        size: formatNumber(locale, fitted.size),
                        percent: formatNumber(locale, Math.round(fitted.hScale ?? 100)),
                      })
                    : fmt(ti.text.fitted, { size: formatNumber(locale, fitted.size) })}
                </p>
              )}
            </>
          )}
          <ColorField
            label={ti.text.color}
            value={o.color}
            // A picked colour replaces the PDF's original colour space and components.
            onChange={(c) => set({ color: c ?? '#000000', fill: undefined })}
            opacity={o.opacity ?? 1}
            onOpacity={(opacity) => set({ opacity })}
            documentColors={documentColors}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={ti.text.letterSpacing}
              value={o.letterSpacing ?? 0}
              min={-2}
              max={30}
              step={0.1}
              onChange={(letterSpacing) => set({ letterSpacing })}
            />
            <NumberField
              label={ti.text.lineSpacing}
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
                  label={ti.text.wordSpacing}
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
                  label={ti.text.horizontalScale}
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
              {fmt(ti.text.badChars, { chars: badChars.slice(0, 8).join(' ') })}
            </p>
          )}
        </Section>
      )}
      {/* Text: typography first, the box after it (owner, 2026-12-07). */}
      {o.type === 'text' && geometry}

      {(o.type === 'rect' || o.type === 'ellipse') && (
        <Section title={ti.sections.fillStroke}>
          <ColorField
            label={ti.fill}
            value={o.fill}
            allowNone
            onChange={(fill) => set({ fill })}
            documentColors={documentColors}
          />
          <ColorField
            label={ti.stroke}
            value={o.stroke}
            allowNone
            onChange={(stroke) => set({ stroke })}
            documentColors={documentColors}
          />
          <NumberField
            label={ti.strokeWidth}
            value={o.strokeWidth}
            min={0.5}
            max={40}
            step={0.5}
            onChange={(strokeWidth) => set({ strokeWidth })}
          />
        </Section>
      )}

      {(o.type === 'line' || o.type === 'ink') && (
        <Section title={ti.sections.stroke}>
          <ColorField
            label={ti.color}
            value={o.stroke}
            onChange={(stroke) => set({ stroke: stroke ?? '#000000' })}
            opacity={o.opacity ?? 1}
            onOpacity={(opacity) => set({ opacity })}
            documentColors={documentColors}
          />
          <NumberField
            label={ti.width}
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
              {ti.arrowHead}
            </label>
          )}
        </Section>
      )}

      {o.type === 'whiteout' && o.area && (
        <Section title={ti.sections.area}>
          <p className="text-body-sm text-on-surface-variant">{ti.areaHelp}</p>
          {!defaults && onReplacePicture && (
            <ReplacePicture label={ti.replacePicture} onClick={onReplacePicture} />
          )}
          {!defaults && (
            <Button variant="ghost" size="sm" onClick={() => set({ area: undefined, scan: undefined })}>
              {ti.areaFlat}
            </Button>
          )}
          <p className="flex items-start gap-1.5 rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0 text-tertiary" />
            {ti.areaNote}
          </p>
        </Section>
      )}

      {o.type === 'whiteout' && o.pdfImage && (
        <Section title={ti.sections.pictureGone}>
          <p className="text-body-sm text-on-surface-variant">{ti.pictureGoneHelp}</p>
        </Section>
      )}

      {o.type === 'whiteout' && !o.area && !o.pdfImage && (
        <Section title={ti.sections.whiteout}>
          <ColorField
            label={ti.coverColor}
            value={o.color}
            onChange={(c) => set({ color: c ?? '#ffffff' })}
            documentColors={documentColors}
          />
          <p className="flex items-start gap-1.5 rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0 text-tertiary" />
            {ti.whiteoutNote}
          </p>
        </Section>
      )}

      {o.type === 'highlight' && (
        <Section title={ti.sections.highlight}>
          <div className="flex gap-2" role="radiogroup" aria-label={ti.highlightColor}>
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

      {['text', 'image', 'rect', 'ellipse', 'line', 'ink', 'highlight'].includes(o.type) &&
        !isPageShape(o) && (
          <Section title={ti.sections.appearance}>
            <NumberField
              label={ti.opacity}
              suffix="%"
              value={Math.round((o.opacity ?? (o.type === 'highlight' ? 0.4 : 1)) * 100)}
              min={0}
              max={100}
              onChange={(v) => set({ opacity: v / 100 })}
            />
            {defaults && o.type === 'image' && (
              <NumberField
                label={ti.rotation}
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
        <Section title={ti.sections.linkTarget}>
          <SelectSetting<LinkTarget['kind']>
            label={ti.link.opens}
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
              { value: 'url', label: ti.link.web },
              { value: 'email', label: ti.link.email },
              { value: 'phone', label: ti.link.phone },
              { value: 'page', label: ti.link.page },
            ]}
          />
          {o.target.kind === 'page' ? (
            <NumberField
              label={ti.link.pageField}
              suffix={fmt(ti.link.pageOf, { count: pageCount })}
              value={o.target.page}
              min={1}
              max={pageCount}
              onChange={(page) => set({ target: { kind: 'page', page } })}
            />
          ) : (
            <LinkValue o={o} onChange={(target) => set({ target })} />
          )}
          {linkErr && <p className="text-body-sm text-error">{errorText(linkErr, errors, locale)}</p>}
        </Section>
      )}

      {o.type === 'note' && (
        <Section title={ti.sections.comment}>
          <NoteText value={o.text} onChange={(text) => set({ text })} />
          <ColorField
            label={ti.color}
            value={o.color}
            onChange={(c) => set({ color: c ?? '#fde047' })}
            documentColors={documentColors}
          />
        </Section>
      )}

      {o.type === 'image' && !defaults && o.role !== 'signature' && onReplacePicture && (
        <ReplacePicture label={ti.replacePicture} onClick={onReplacePicture} />
      )}
      {o.type === 'image' && o.coverId && (
        <p className="text-body-sm text-on-surface-variant">
          {o.pdfImage
            ? o.pdfImage.replaced
              ? ti.pagePictureReplaced
              : ti.pagePictureHelp
            : ti.scanPictureHelp}
        </p>
      )}
      {o.type === 'image' && <p className="text-body-sm text-on-surface-variant">{ti.imageResize}</p>}
    </div>
  );
}

function ReplacePicture({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="tonal" size="sm" onClick={onClick}>
      <SvgIcon d={ic_image} size={18} />
      {label}
    </Button>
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
  const labels = useWorkspaceMessages('editor', en).inspector.link;
  const t = o.target;
  const value = t.kind === 'url' ? t.url : t.kind === 'email' ? t.email : t.kind === 'phone' ? t.phone : '';
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-[0.6875rem] font-medium text-on-surface-variant">
        {t.kind === 'url' ? labels.web : t.kind === 'email' ? labels.emailAddress : labels.phone}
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
  const t = useWorkspaceMessages('editor', en);
  const id = useId();
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-[0.6875rem] font-medium text-on-surface-variant">
        {t.inspector.commentText}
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
