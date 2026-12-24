'use client';

import { useId, useState, type ReactNode } from 'react';
import { ic_expand_more } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { Segmented, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { formatNumber } from '@/i18n/intl';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { OCR_LANGUAGES, type OcrLanguage } from '@/lib/ocr/tesseract';
import { DEFAULT_ADJUSTMENTS, type Adjustments, type PageSettings } from '@/lib/scan/types';
import { cn } from '@/lib/utils/cn';
import type { ScanPaper, ScanQuality } from './export';

type Strings = typeof scanEn;

/** A studio card that folds on phones (a button in the header) and is always open from `lg`. */
export function FoldPanel({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="-m-1 flex min-h-11 items-center justify-between gap-2 rounded p-1 text-start lg:pointer-events-none lg:min-h-0"
      >
        <h2 className="text-title-sm text-on-surface">{title}</h2>
        <SvgIcon
          d={ic_expand_more}
          size={20}
          className={cn('text-on-surface-variant transition-transform lg:hidden', open && 'rotate-180')}
        />
      </button>
      <div id={id} className={cn('flex-col gap-3', open ? 'flex' : 'hidden lg:flex')}>
        {children}
      </div>
    </section>
  );
}

const SLIDERS = [
  { key: 'brightness', min: -1, max: 1, label: 'brightness' },
  { key: 'contrast', min: -1, max: 1, label: 'contrast' },
  { key: 'sharpness', min: 0, max: 1, label: 'sharpness' },
  { key: 'strength', min: 0, max: 1, label: 'strength' },
] as const;

export function AdjustPanel({
  t,
  locale,
  settings,
  disabled,
  onChange,
  onReset,
}: {
  t: Strings;
  locale: string;
  settings: PageSettings;
  disabled: boolean;
  onChange: (patch: Partial<Adjustments>) => void;
  onReset: () => void;
}) {
  const original = settings.filter === 'original';
  const isDefault = SLIDERS.every((s) => settings.adjust[s.key] === DEFAULT_ADJUSTMENTS[s.key]);
  return (
    <>
      {SLIDERS.map((s) => (
        <label key={s.key} className="flex flex-col gap-0.5">
          <span className="flex items-center justify-between text-label-md font-medium text-on-surface">
            {t.adjust[s.label]}
            <span className="text-label-sm text-on-surface-variant tabular-nums">
              {formatNumber(locale, Math.round(settings.adjust[s.key] * 100))}
            </span>
          </span>
          <input
            type="range"
            min={s.min}
            max={s.max}
            step={0.05}
            value={settings.adjust[s.key]}
            disabled={disabled || original}
            onChange={(e) => onChange({ [s.key]: Number(e.target.value) })}
            className="h-11 w-full accent-primary disabled:opacity-50"
          />
        </label>
      ))}
      {original && <p className="text-body-sm text-on-surface-variant">{t.adjust.originalNote}</p>}
      <button
        type="button"
        onClick={onReset}
        disabled={disabled || isDefault}
        className="self-start rounded-lg px-2 py-2 text-label-md font-semibold text-primary hover:bg-surface-container-low disabled:opacity-50"
      >
        {t.adjust.reset}
      </button>
    </>
  );
}

export interface PdfSettings {
  name: string;
  searchable: boolean;
  languages: OcrLanguage[];
  paper: ScanPaper;
  quality: ScanQuality;
}

export function PdfPanel({
  t,
  value,
  onChange,
}: {
  t: Strings;
  value: PdfSettings;
  onChange: (patch: Partial<PdfSettings>) => void;
}) {
  const toggle = (code: OcrLanguage) => {
    const on = value.languages.includes(code);
    if (on && value.languages.length === 1) return;
    if (!on && value.languages.length >= 3) return;
    onChange({ languages: on ? value.languages.filter((l) => l !== code) : [...value.languages, code] });
  };
  return (
    <>
      <TextSetting
        label={t.pdf.fileName}
        value={value.name}
        onChange={(name) => onChange({ name })}
        suffix=".pdf"
      />
      <div className="flex flex-col gap-1.5">
        <span className="text-label-md font-medium text-on-surface">{t.pdf.type}</span>
        <Segmented<'standard' | 'searchable'>
          label={t.pdf.type}
          value={value.searchable ? 'searchable' : 'standard'}
          onChange={(v) => onChange({ searchable: v === 'searchable' })}
          options={[
            { value: 'standard', label: t.pdf.standard },
            { value: 'searchable', label: t.pdf.searchable },
          ]}
        />
        {value.searchable && (
          <>
            <div role="group" aria-label={t.pdf.languages} className="flex flex-wrap gap-1.5">
              {(Object.keys(OCR_LANGUAGES) as OcrLanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={value.languages.includes(code)}
                  onClick={() => toggle(code)}
                  className={cn(
                    'min-h-9 rounded-full px-3 text-label-md pointer-coarse:min-h-11',
                    value.languages.includes(code)
                      ? 'bg-primary font-semibold text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high',
                  )}
                >
                  {t.languages[code]}
                </button>
              ))}
            </div>
            <p className="text-body-sm text-on-surface-variant">{t.pdf.ocrNote}</p>
          </>
        )}
      </div>
      <SelectSetting<ScanPaper>
        label={t.pdf.pageSize}
        value={value.paper}
        onChange={(paper) => onChange({ paper })}
        options={[
          { value: 'auto', label: t.pdf.sizeAuto },
          { value: 'a4', label: t.pdf.sizeA4 },
          { value: 'letter', label: t.pdf.sizeLetter },
          { value: 'legal', label: t.pdf.sizeLegal },
        ]}
      />
      <div className="flex flex-col gap-1.5">
        <span className="text-label-md font-medium text-on-surface">{t.pdf.quality}</span>
        <Segmented<ScanQuality>
          label={t.pdf.quality}
          value={value.quality}
          onChange={(quality) => onChange({ quality })}
          options={[
            { value: 'small', label: t.pdf.qualitySmall },
            { value: 'balanced', label: t.pdf.qualityBalanced },
            { value: 'high', label: t.pdf.qualityHigh },
          ]}
        />
      </div>
    </>
  );
}
