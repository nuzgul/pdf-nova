'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useMemo, useState } from 'react';
import {
  ic_branding_watermark,
  ic_center_focus_strong,
  ic_grid_4x4,
  ic_menu_book,
  ic_south,
  ic_verified,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { measureText, STAMP_FONT, StampPreview } from '@/features/workspace/StampPreview';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { parsePageSelection } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName, pluralize } from '@/lib/utils/format';

type Layout = 'center' | 'tile' | 'bottom-center';
type Scope = 'all' | 'first' | 'custom';

const PRESETS = ['CONFIDENTIAL', 'DRAFT', 'DO NOT COPY', 'APPROVED', 'SAMPLE'];
const INKS: { label: string; rgb: [number, number, number]; css: string }[] = [
  { label: 'Indigo', rgb: [0.31, 0.27, 0.9], css: '#4f46e5' },
  { label: 'Red', rgb: [0.73, 0.1, 0.1], css: '#ba1a1a' },
  { label: 'Graphite', rgb: [0.08, 0.11, 0.18], css: '#131b2e' },
  { label: 'Green', rgb: [0, 0.43, 0.3], css: '#006e4c' },
];

/** Watermark PDF — Stitch "Watermark & Legal Stamp Studio" (04f668a2fd834f21872da2b092831c76). */
export default function WatermarkWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [text, setText] = useState('CONFIDENTIAL');
  const [ink, setInk] = useState(0);
  const [opacity, setOpacity] = useState(22);
  const [size, setSize] = useState(44);
  const [angle, setAngle] = useState(45);
  const [layout, setLayout] = useState<Layout>('center');
  const [scope, setScope] = useState<Scope>('all');
  const [custom, setCustom] = useState('');
  const [page, setPage] = useState(0);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const problem = fileProblem(file);

  const scoped = useMemo(() => {
    if (!count) return { pages: [] as number[], error: null as string | null };
    if (scope === 'all') return { pages: Array.from({ length: count }, (_, i) => i), error: null };
    if (scope === 'first') return { pages: [0], error: null };
    try {
      return { pages: parsePageSelection(custom, count), error: null };
    } catch (err) {
      return { pages: [], error: (err as Error).message };
    }
  }, [scope, custom, count]);

  const label = (n: number) =>
    text.replaceAll('{n}', String(n)).replaceAll('{date}', new Date().toISOString().slice(0, 10));

  const markSessionSaved = useOperationSession(
    JSON.stringify({ text, ink, opacity, size, angle, layout, scope, custom }),
    Boolean(file),
    () => apply(),
  );

  async function apply() {
    if (!file) return;
    await task.run(async (step, signal) => {
      if (!text.trim()) throw new UserFacingError('Enter the watermark text.');
      if (scoped.error) throw new UserFacingError(scoped.error);
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step(`Stamping ${pluralize(scoped.pages.length, 'page')}…`);
      const out = await runPdfTask('watermark', bytes, {
        text,
        fontSize: size,
        opacity: opacity / 100,
        angle,
        color: INKS[ink].rgb,
        position: layout,
        pages: scoped.pages,
      });
      const checksum = await sha256Hex(out);
      const f = { name: outputName(`${baseName(file.file.name)}_watermarked`, 'pdf'), blob: pdfBlob(out) };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum };
    });
  }

  function reset() {
    task.reset();
    clear();
    setPage(0);
  }

  /** HTML preview of the stamp, mirroring the geometry used by the pdf-lib op. */
  function overlay(scale: number, widthPt: number, heightPt: number) {
    if (!scoped.pages.includes(page) || !text.trim()) return null;
    const t = label(page + 1);
    const w = measureText(t, size, true);
    const style = {
      fontFamily: STAMP_FONT,
      fontWeight: 700,
      fontSize: size * scale,
      lineHeight: 1,
      color: INKS[ink].css,
      opacity: opacity / 100,
      whiteSpace: 'nowrap' as const,
    };
    const at = (cx: number, cy: number, key: string) => (
      <span
        key={key}
        className="absolute"
        style={{
          ...style,
          left: cx * scale,
          top: (heightPt - cy) * scale,
          transform: `translate(-50%, -50%) rotate(${-angle}deg)`,
        }}
      >
        {t}
      </span>
    );
    if (layout === 'center') return at(widthPt / 2, heightPt / 2, 'c');
    if (layout === 'bottom-center') return at(widthPt / 2, 36 + size, 'b');
    const rad = (angle * Math.PI) / 180;
    const stepX = Math.max(w * Math.abs(Math.cos(rad)) + size * 2, size * 4);
    const stepY = Math.max(w * Math.abs(Math.sin(rad)) + size * 2.5, size * 3);
    const items = [];
    for (let row = 0, cy = stepY / 2; cy < heightPt + stepY / 2; row++, cy += stepY) {
      for (let cx = row % 2 ? stepX : stepX / 2; cx < widthPt + stepX / 2; cx += stepX)
        items.push(at(cx, cy, `${row}-${cx}`));
    }
    return items;
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title="Mark configuration" icon={ic_branding_watermark}>
            <TextSetting
              label="Watermark text"
              value={text}
              onChange={setText}
              hint="Tokens: {n} (page number), {date}"
            />
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setText(p)}
                  className="rounded-lg bg-surface-container-low px-2 py-1 text-label-sm text-on-surface hover:bg-surface-container-high"
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md font-medium text-on-surface">Ink colour</span>
              <div role="radiogroup" aria-label="Ink colour" className="flex gap-2">
                {INKS.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    role="radio"
                    aria-checked={ink === i}
                    aria-label={c.label}
                    onClick={() => setInk(i)}
                    className={cn(
                      'h-8 w-8 rounded-full ring-offset-2',
                      ink === i && 'ring-2 ring-primary-container',
                    )}
                    style={{ background: c.css }}
                  />
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                Transparency <span className="font-semibold text-primary">{opacity}%</span>
              </span>
              <input
                type="range"
                min={5}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                Size <span className="font-semibold text-primary">{size} pt</span>
              </span>
              <input
                type="range"
                min={10}
                max={120}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            <div className="flex flex-col gap-1.5">
              <span className="flex justify-between text-label-md text-on-surface">
                Angle <span className="font-semibold text-primary">{angle}°</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Horizontal', value: 0 },
                  { label: 'Diagonal', value: 45 },
                  { label: 'Subtle', value: 30 },
                ].map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    aria-pressed={angle === a.value}
                    onClick={() => setAngle(a.value)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-label-sm',
                      angle === a.value
                        ? 'bg-primary-fixed font-semibold text-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                    )}
                  >
                    {a.label} ({a.value}°)
                  </button>
                ))}
              </div>
              <input
                type="range"
                aria-label="Angle"
                min={0}
                max={90}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="accent-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <SectionLabel>Layout</SectionLabel>
              <div role="radiogroup" aria-label="Layout" className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'tile', label: 'Full repeat', d: ic_grid_4x4 },
                    { id: 'center', label: 'Center', d: ic_center_focus_strong },
                    { id: 'bottom-center', label: 'Footer band', d: ic_south },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    role="radio"
                    aria-checked={layout === l.id}
                    onClick={() => setLayout(l.id)}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-xl py-2 text-label-sm',
                      layout === l.id
                        ? 'bg-primary-fixed/60 font-semibold text-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container',
                    )}
                  >
                    <SvgIcon d={l.d} size={20} />
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-6">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label="Choose a PDF"
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : count > 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <StampPreview file={file.file} pageCount={count} page={page} onPageChange={setPage}>
                {({ scale, widthPt, heightPt }) => overlay(scale, widthPt, heightPt)}
              </StampPreview>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title="Application scope"
            icon={ic_menu_book}
            badge={
              <span className="text-label-sm font-semibold text-primary">
                {scoped.pages.length} / {count}
              </span>
            }
          >
            <div role="radiogroup" aria-label="Pages" className="flex flex-col gap-1.5">
              {(
                [
                  {
                    id: 'all',
                    title: `All pages${count ? ` (${count})` : ''}`,
                    body: 'Same watermark on every page',
                  },
                  { id: 'first', title: 'First page only', body: 'Cover page' },
                  { id: 'custom', title: 'Custom pages', body: 'e.g. 2-17' },
                ] as const
              ).map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-2 rounded-xl px-3 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    scope === o.id ? 'bg-primary-fixed/40' : 'bg-surface-container-low',
                  )}
                >
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === o.id}
                    onChange={() => setScope(o.id)}
                    className="mt-1 accent-primary"
                  />
                  <span className="flex flex-col">
                    <span className="text-label-md font-semibold text-on-surface">{o.title}</span>
                    <span className="text-body-sm text-on-surface-variant">{o.body}</span>
                  </span>
                </label>
              ))}
              {scope === 'custom' && (
                <TextSetting
                  label="Pages"
                  value={custom}
                  onChange={setCustom}
                  placeholder="e.g. 1-5, 8"
                  error={scoped.error}
                />
              )}
            </div>
          </StudioPanel>
          <StudioPanel title="Export" icon={ic_verified}>
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              The watermark is drawn into each page&apos;s content, so it prints and appears in every PDF
              reader.
            </p>
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={apply}
                disabled={!count || !scoped.pages.length || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-secondary-container disabled:opacity-50"
              >
                <SvgIcon d={ic_branding_watermark} size={20} />
                Add Watermark &amp; Download
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
