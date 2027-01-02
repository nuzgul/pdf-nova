'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ic_check } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import type { EmbeddedFont, FontFamily } from '@/lib/pdf/editor-model';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import { cn } from '@/lib/utils/cn';
import { deviceFontsResult, deviceFontsSupported, loadDeviceFonts } from './device-fonts';
import { fontCss, libraryFont, uploadedFonts, uploadFont } from './font-library';
import {
  buildGroups,
  choiceKey,
  documentFontChoice,
  recentFonts,
  rememberFont,
  selectedKey,
  type PickerRow,
} from './font-picker';
import type { FontChoice } from './font-resolver';
import { fontErrorText } from './messages';

/** A font of the document picked in the list: the face it is written with (see documentFontChoice). */
export interface DocumentFontPick {
  /** The document font picked (DocumentFont.id), which is the text's own font when it matches pdfFont.descriptorId. */
  id: string;
  font: FontFamily;
  choice: FontChoice;
  /** The loaded library or uploaded face; undefined for a standard PDF font. */
  face?: EmbeddedFont;
}

function FontRow({
  row,
  selected,
  onPick,
}: {
  row: PickerRow;
  selected: boolean;
  onPick: (row: PickerRow) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState<string>();
  const { family, weight, italic } = row.face ?? {};
  // The row's own face is fetched only once the row is on screen.
  useEffect(() => {
    if (!family) return;
    let active = true;
    const load = () =>
      libraryFont(family, weight, italic)
        .then((font) => {
          if (active) setLoaded(fontCss(font));
        })
        .catch(() => {
          /* The row stays in the interface font. */
        });
    if (typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        active = false;
      };
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        load();
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [family, weight, italic]);
  return (
    <button
      ref={ref}
      type="button"
      data-font-row=""
      aria-current={selected ? 'true' : undefined}
      onClick={() => onPick(row)}
      className={cn(
        'block w-full rounded p-2 text-start outline-none hover:bg-primary-fixed focus-visible:ring-2 focus-visible:ring-primary-container',
        selected && 'bg-surface-container-low',
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className="min-w-0 flex-1 truncate"
          style={{ fontFamily: row.css ?? (row.upload ? fontCss(row.upload) : loaded) }}
        >
          {row.name}
        </span>
        {selected && <SvgIcon d={ic_check} size={16} className="text-primary" />}
      </span>
      {row.note && (
        <span className="block font-sans text-[0.625rem] text-on-surface-variant">{row.note}</span>
      )}
    </button>
  );
}

/**
 * The font picker: Document fonts (first, when a document is open), Recently used, Uploaded, PDF standard and
 * the PDF NOVA library, one search for all of them, and font upload. Each row previews in its own face.
 * `standard` and `document` switch on the groups that need the caller to apply a font that is not an
 * EmbeddedFont (a standard PDF font; a font of the document, which is applied as the closest face).
 */
export function FontLibrary({
  value,
  label,
  bold,
  italic,
  onChange,
  standard,
  document: documentFonts,
}: {
  value?: EmbeddedFont;
  /** Shown instead of the face's name (the PDF's own font, or its metric-compatible stand-in). */
  label?: string;
  bold: boolean;
  italic: boolean;
  onChange: (font: EmbeddedFont) => void;
  standard?: { selected?: FontFamily; onPick: (family: FontFamily) => void };
  document?: {
    /** The document's fonts; null while they are being read. */
    fonts: readonly DocumentFont[] | null;
    /** Text being styled: the stand-in must have its characters. */
    text: string;
    /** Document font the text is written with now (EXACT). */
    exactId?: string;
    onPick: (pick: DocumentFontPick) => void;
    /** Fonts of this computer were added (device-fonts.ts): the text may take its own family's face. */
    onDeviceFonts?: () => void;
  };
}) {
  const t = useWorkspaceMessages('editor', en);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [licensed, setLicensed] = useState(false);
  const [device, setDevice] = useState(deviceFontsResult);
  // Apart from `busy`: the browser may keep the API waiting (its permission prompt), and the rest of the list stays usable.
  const [reading, setReading] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const groups = open
    ? buildGroups({
        documentFonts: documentFonts?.fonts,
        documentText: documentFonts?.text,
        exactDocumentId: documentFonts?.exactId,
        uploads: uploadedFonts(),
        recent: recentFonts(),
        standard: !!standard,
        query: search,
        messages: t.fonts,
      })
    : [];
  const selected = selectedKey(value, standard?.selected, documentFonts?.exactId);

  async function pick(row: PickerRow) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      let key = row.key;
      if (row.kind === 'library') onChange(await libraryFont(row.name, bold, italic));
      else if (row.kind === 'upload') onChange(row.upload!);
      else if (row.kind === 'standard') standard?.onPick(row.name as FontFamily);
      else {
        const source = documentFonts?.fonts?.find((f) => `doc:${f.id}` === row.key);
        if (!source || !documentFonts) throw new Error(en.fontErrors.notInDocument);
        const { font, choice } = documentFontChoice(source, documentFonts.text, uploadedFonts());
        const face =
          choice.source === 'library'
            ? await libraryFont(choice.family!, choice.weight, choice.italic)
            : choice.source === 'upload'
              ? choice.upload
              : undefined;
        documentFonts.onPick({ id: source.id, font, choice, face });
        key = choiceKey(choice, font);
      }
      rememberFont(key);
      setOpen(false);
    } catch (e) {
      setError(fontErrorText((e as Error).message, t.fontErrors));
    } finally {
      setBusy(false);
    }
  }

  /** The installed faces of the document's families (the browser asks for permission on this click). */
  async function readDeviceFonts() {
    if (reading || !documentFonts?.fonts) return;
    setReading(true);
    try {
      const result = await loadDeviceFonts(documentFonts.fonts);
      setDevice(result);
      if (result.state === 'found' && result.faces.length) documentFonts.onDeviceFonts?.();
    } finally {
      setReading(false);
    }
  }

  /** Arrow keys walk the search box and the font rows; Escape closes the list. */
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      // Handled here: the editor's own Escape (deselect the object) must not run too (keys.ts skips handled keys).
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    // Arrows inside the list never nudge the selected object, even when the focused row was just re-rendered.
    e.preventDefault();
    const items = [
      ...(searchBox.current ? [searchBox.current] : []),
      ...(panel.current?.querySelectorAll<HTMLElement>('[data-font-row]') ?? []),
    ];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) {
      searchBox.current?.focus();
      return;
    }
    items[Math.min(items.length - 1, Math.max(0, at + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  }

  return (
    <div className="text-label-md">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        className="flex w-full items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-start text-on-surface transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
      >
        <span className="truncate">
          {label || value ? fmt(t.fonts.libraryWith, { font: label || value!.name }) : t.fonts.library}
        </span>
        <span
          aria-hidden="true"
          className={open ? 'rotate-180 transition-transform' : 'transition-transform'}
        >
          ▾
        </span>
      </button>
      {open && (
        <div
          ref={panel}
          id={`${id}-panel`}
          onKeyDown={onKeyDown}
          className="mt-1 rounded-lg border border-hairline bg-surface-container-lowest p-2"
        >
          <input
            ref={searchBox}
            aria-label={t.fonts.searchLabel}
            placeholder={t.fonts.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded bg-surface-container-low p-2 text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
          <div className="my-2 max-h-64 overflow-y-auto" aria-busy={busy}>
            {groups.map((group) => (
              <div key={group.id} role="group" aria-labelledby={`${id}-${group.id}`} className="mb-1">
                <div
                  id={`${id}-${group.id}`}
                  className="px-2 pt-1 pb-0.5 text-label-sm font-semibold text-on-surface-variant"
                >
                  {group.title}
                </div>
                {group.rows.length ? (
                  group.rows.map((row) => (
                    <FontRow key={row.key} row={row} selected={row.key === selected} onPick={pick} />
                  ))
                ) : (
                  <p className="px-2 py-1 text-body-sm text-on-surface-variant">{group.empty}</p>
                )}
              </div>
            ))}
            {!groups.length && (
              <p className="p-2 text-body-sm text-on-surface-variant">
                {fmt(t.fonts.noMatch, { query: search.trim() })}
              </p>
            )}
          </div>
          {documentFonts && deviceFontsSupported() && (
            <div className="mb-2 border-b border-hairline pb-2" data-device-fonts={device?.state ?? 'off'}>
              <button
                type="button"
                disabled={reading || !documentFonts.fonts}
                aria-busy={reading}
                onClick={readDeviceFonts}
                className="text-label-sm text-primary disabled:opacity-50"
              >
                {t.fonts.device.use}
              </button>
              <p className="text-[0.6875rem] text-on-surface-variant">{t.fonts.device.hint}</p>
              {reading && <p className="text-[0.6875rem] text-on-surface">{t.fonts.loading}</p>}
              {device && (
                <div role="status" className="mt-1 text-[0.6875rem] text-on-surface">
                  {device.state === 'denied' && <p>{t.fonts.device.denied}</p>}
                  {device.state === 'none' && <p>{t.fonts.device.none}</p>}
                  {device.state === 'found' && device.faces.length > 0 && (
                    <p>{fmt(t.fonts.device.found, { fonts: device.faces.map((f) => f.name).join(', ') })}</p>
                  )}
                  {device.state === 'found' &&
                    device.refused.map((r) => (
                      <p key={r.name}>
                        {fmt(t.fonts.device.refused, {
                          font: r.name,
                          reason: fontErrorText(r.reason, t.fontErrors),
                        })}
                      </p>
                    ))}
                </div>
              )}
            </div>
          )}
          <label className="flex gap-2 text-[0.6875rem] text-on-surface">
            <input type="checkbox" checked={licensed} onChange={(e) => setLicensed(e.target.checked)} />
            {t.fonts.licensed}
          </label>
          <label className="mt-2 block text-on-surface">
            {t.fonts.upload}
            <input
              aria-label={t.fonts.upload}
              disabled={!licensed || busy}
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              className="mt-1 w-full text-[0.6875rem]"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBusy(true);
                setError('');
                try {
                  const font = await uploadFont(file);
                  onChange(font);
                  rememberFont(`up:${font.id}`);
                  setOpen(false);
                } catch (e) {
                  setError(fontErrorText((e as Error).message, t.fontErrors));
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          <p className="mt-2 text-[0.6875rem] text-on-surface-variant">{t.fonts.uploadHint}</p>
        </div>
      )}
      {busy && <p role="status">{t.fonts.loading}</p>}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
    </div>
  );
}
