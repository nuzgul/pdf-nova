'use client';
import { useState } from 'react';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { libraryFont } from '@/features/editor/font-library';
import { fontErrorText } from '@/features/editor/messages';
import { SignatureDialog } from '@/features/editor/SignatureDialog';
import enEditor from '@/i18n/messages/en/workspaces/editor';
import en from '@/i18n/messages/en/workspaces/page-numbers';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { prepareImage } from '@/lib/files/images';
import {
  emptyZones,
  type HeaderFooterSettings,
  type HeaderZone,
  type ZoneContent,
} from '@/lib/pdf/header-footer';

export function HeaderFooterControls({
  settings,
  onChange,
  onFocus,
  rangeError,
}: {
  settings: HeaderFooterSettings;
  onChange: (settings: HeaderFooterSettings) => void;
  onFocus: (side: 'top' | 'bottom') => void;
  /** Translated error for the page-range text, or null when it is valid. */
  rangeError?: string | null;
}) {
  const t = useWorkspaceMessages('page-numbers', en).headerFooter;
  const editor = useWorkspaceMessages('editor', enEditor);
  const [index, setIndex] = useState(0);
  const [first, setFirst] = useState(false);
  const [signature, setSignature] = useState(false);
  const [error, setError] = useState('');
  const key = first && settings.differentFirst ? 'firstZones' : 'zones';
  const zone = settings[key][index];
  const set = (patch: Partial<HeaderZone>) =>
    onChange({
      ...settings,
      [key]: settings[key].map((z, i) =>
        i === index ? { ...z, ...patch, ...(patch.image ? { imageRevision: crypto.randomUUID() } : {}) } : z,
      ),
    });
  const inputClass = 'w-full rounded-lg bg-surface-container-low p-2';
  async function style(bold: boolean, italic: boolean) {
    if (!zone.font) {
      set({ bold, italic });
      return;
    }
    if (!zone.font.library) {
      setError(t.syntheticStyle);
      return;
    }
    try {
      set({ bold, italic, font: await libraryFont(zone.font.name, bold, italic) });
      setError('');
    } catch (e) {
      setError(fontErrorText((e as Error).message, editor.fontErrors));
    }
  }
  return (
    <div className="space-y-3 text-label-md">
      <label className="block">
        {t.preset}
        <select
          aria-label={t.preset}
          defaultValue=""
          className={inputClass}
          onChange={(e) => {
            const zones = emptyZones();
            zones[4] = { ...zones[4], content: 'page' };
            if (e.target.value === 'corporate') {
              zones[0].content = 'logo';
              zones[1] = { ...zones[1], content: 'text', text: t.confidentialText };
              zones[2].content = 'title';
            }
            if (e.target.value === 'confidential')
              zones[1] = { ...zones[1], content: 'text', text: t.confidentialText, bold: true };
            if (e.target.value === 'report') {
              zones[0].content = 'title';
              zones[5].content = 'date';
            }
            if (e.target.value === 'signed') {
              zones[3].content = 'signature';
              zones[5].content = 'date';
            }
            onChange({ ...settings, zones });
          }}
        >
          <option value="" disabled>
            {t.presetCustom}
          </option>
          {(
            [
              ['simple', t.presetSimple],
              ['corporate', t.presetCorporate],
              ['confidential', t.presetConfidential],
              ['report', t.presetReport],
              ['signed', t.presetSigned],
            ] as const
          ).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        {[t.header, t.footer].map((name, row) => (
          <button
            key={name}
            type="button"
            aria-pressed={Math.floor(index / 3) === row}
            className={`rounded-lg p-2 ${Math.floor(index / 3) === row ? 'bg-primary text-on-primary' : 'bg-surface-container-low'}`}
            onClick={() => {
              setIndex(row * 3 + (index % 3));
              onFocus(row ? 'bottom' : 'top');
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1">
        {[t.left, t.center, t.right].map((name, col) => (
          <button
            key={name}
            type="button"
            aria-pressed={index % 3 === col}
            className={`rounded p-2 ${index % 3 === col ? 'bg-primary-fixed' : 'bg-surface-container-low'}`}
            onClick={() => setIndex(Math.floor(index / 3) * 3 + col)}
          >
            {name}
          </button>
        ))}
      </div>
      <label className="block">
        {t.content}
        <select
          aria-label={t.content}
          className={inputClass}
          value={zone.content}
          onChange={(e) => set({ content: e.target.value as ZoneContent })}
        >
          {(
            [
              ['empty', t.contentEmpty],
              ['text', t.contentText],
              ['page', t.contentPage],
              ['total', t.contentTotal],
              ['date', t.contentDate],
              ['time', t.contentTime],
              ['filename', t.contentFilename],
              ['title', t.contentTitle],
              ['image', t.contentImage],
              ['logo', t.contentLogo],
              ['signature', t.contentSignature],
            ] as const
          ).map(([type, name]) => (
            <option key={type} value={type}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {zone.content === 'text' && (
        <label className="block">
          {t.text}
          <textarea
            aria-label={t.text}
            className={inputClass}
            value={zone.text}
            onChange={(e) => set({ text: e.target.value })}
          />
          <span className="text-[0.6875rem]">{t.textHint}</span>
        </label>
      )}
      {zone.content === 'title' && (
        <label className="block">
          {t.title}
          <input
            aria-label={t.title}
            className={inputClass}
            value={settings.title}
            onChange={(e) => onChange({ ...settings, title: e.target.value })}
          />
        </label>
      )}
      {['image', 'logo', 'signature'].includes(zone.content) ? (
        <>
          <label className="block">
            {t.upload}
            <input
              aria-label={t.uploadLabel}
              type="file"
              accept="image/png,image/jpeg"
              className="w-full text-[0.6875rem]"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const image = await prepareImage(file);
                  const bitmap = await createImageBitmap(
                    new Blob([image.bytes as BlobPart], { type: image.type }),
                  );
                  set({
                    image: {
                      bytes: image.bytes,
                      mime: image.type,
                      width: bitmap.width,
                      height: bitmap.height,
                    },
                  });
                  bitmap.close();
                  setError('');
                } catch {
                  setError(t.imageError);
                }
              }}
            />
          </label>
          {zone.content === 'signature' && (
            <button
              type="button"
              className="w-full rounded border border-outline-variant p-2"
              onClick={() => setSignature(true)}
            >
              {t.signature}
            </button>
          )}
          {!zone.image && <p className="text-[0.6875rem]">{t.imageHint}</p>}
          <label className="block">
            {t.imageWidth}
            <input
              aria-label={t.imageWidthLabel}
              type="number"
              min={12}
              max={300}
              className={inputClass}
              value={zone.width}
              onChange={(e) => set({ width: Math.max(12, Math.min(300, +e.target.value)) })}
            />
          </label>
        </>
      ) : (
        zone.content !== 'empty' && (
          <>
            <FontLibrary
              value={zone.font}
              bold={zone.bold}
              italic={zone.italic}
              onChange={(font) => set({ font, bold: font.bold, italic: font.italic })}
            />
            <label className="block">
              {t.fontSize}
              <input
                aria-label={t.fontSizeLabel}
                className={inputClass}
                type="number"
                min={6}
                max={72}
                value={zone.size}
                onChange={(e) => set({ size: Math.max(6, Math.min(72, +e.target.value)) })}
              />
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-pressed={zone.bold}
                onClick={() => void style(!zone.bold, zone.italic)}
              >
                {t.bold}
              </button>
              <button
                type="button"
                aria-pressed={zone.italic}
                onClick={() => void style(zone.bold, !zone.italic)}
              >
                {t.italic}
              </button>
              <label>
                {t.color}
                <input
                  aria-label={t.colorLabel}
                  type="color"
                  value={zone.color}
                  onChange={(e) => set({ color: e.target.value })}
                />
              </label>
            </div>
          </>
        )
      )}
      <label className="block">
        {t.alignment}
        <select
          aria-label={t.alignmentLabel}
          className={inputClass}
          value={zone.align}
          onChange={(e) => set({ align: e.target.value as HeaderZone['align'] })}
        >
          {(
            [
              ['left', t.alignLeft],
              ['center', t.alignCenter],
              ['right', t.alignRight],
            ] as const
          ).map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        {t.opacity}
        <input
          aria-label={t.opacityLabel}
          className="w-full"
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={zone.opacity}
          onChange={(e) => set({ opacity: +e.target.value })}
        />
      </label>
      <label className="block">
        {t.margin}
        <input
          aria-label={t.marginLabel}
          type="number"
          min={0}
          max={150}
          className={inputClass}
          value={settings.margin}
          onChange={(e) => onChange({ ...settings, margin: Math.max(0, Math.min(150, +e.target.value)) })}
        />
      </label>
      <label className="block">
        {t.range}
        <input
          aria-label={t.rangeLabel}
          placeholder={t.rangePlaceholder}
          className={inputClass}
          value={settings.range}
          aria-invalid={rangeError ? true : undefined}
          onChange={(e) => onChange({ ...settings, range: e.target.value })}
        />
        {rangeError && <span className="mt-1 block text-body-sm text-error">{rangeError}</span>}
      </label>
      <select
        aria-label={t.parityLabel}
        className={inputClass}
        value={settings.parity}
        onChange={(e) => onChange({ ...settings, parity: e.target.value as HeaderFooterSettings['parity'] })}
      >
        <option value="all">{t.parityAll}</option>
        <option value="odd">{t.parityOdd}</option>
        <option value="even">{t.parityEven}</option>
      </select>
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={settings.divider}
          onChange={(e) => onChange({ ...settings, divider: e.target.checked })}
        />
        {t.divider}
      </label>
      <label className="flex gap-2">
        <input
          type="checkbox"
          checked={settings.differentFirst}
          onChange={(e) => onChange({ ...settings, differentFirst: e.target.checked })}
        />
        {t.differentFirst}
      </label>
      {settings.differentFirst && (
        <label className="flex gap-2">
          <input type="checkbox" checked={first} onChange={(e) => setFirst(e.target.checked)} />
          {t.editFirst}
        </label>
      )}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      <SignatureDialog
        open={signature}
        onClose={() => setSignature(false)}
        onPick={(image) => {
          set({ image });
          setSignature(false);
        }}
      />
    </div>
  );
}
