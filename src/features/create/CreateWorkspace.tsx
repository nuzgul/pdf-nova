'use client';
import { useEffect, useState } from 'react';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/create';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { TextSetting, SelectSetting } from '@/features/workspace/Settings';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { useTask } from '@/features/workspace/useTask';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { runPdfTask } from '@/lib/pdf/client';
import { closePdf, openPdf } from '@/lib/pdf/render';
import { downloadBlob, pdfBlob } from '@/lib/files/download';
import { openActiveDocument, useDocumentChanges } from '@/lib/files/document-session';
import type { CreateDocumentOptions } from '@/lib/pdf/create';
import type { WorkspaceProps } from '@/features/tools/workspace-props';

const TEMPLATES = ['blank', 'letter', 'resume', 'report', 'invoice'] as const;
const initialOptions = (title: string): CreateDocumentOptions => ({
  template: 'letter',
  title,
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: '#c9201d',
  invoice: { number: '001', currency: 'USD', items: [{ description: '', quantity: 1, price: 0 }] },
});
export default function CreateWorkspace({ slug }: WorkspaceProps) {
  const t = useWorkspaceMessages('create', en);
  const [initial] = useState(() => initialOptions(t.settings.defaultTitle));
  const [options, setOptions] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [preview, setPreview] = useState<{
    file: File;
    pages: number;
    settings: CreateDocumentOptions;
  } | null>(null);
  const [page, setPage] = useState(1);
  const task = useTask<boolean>();
  useEffect(
    () => () => {
      if (preview) void closePdf(preview.file);
    },
    [preview],
  );
  const set = (patch: Partial<CreateDocumentOptions>) => setOptions((o) => ({ ...o, ...patch }));
  async function generate(save: boolean) {
    return Boolean(
      await task.run(async (step, signal) => {
        step(t.steps.creating);
        const payload = {
          ...options,
          font: options.font ? { ...options.font, bytes: options.font.bytes.slice() } : undefined,
        };
        const bytes = await runPdfTask('createDocument', payload);
        if (signal.aborted) return false;
        const file = new File([pdfBlob(bytes)], `${t.settings.defaultName}.pdf`, { type: 'application/pdf' });
        const opened = await openPdf(file);
        if (!opened.ok || signal.aborted) {
          void closePdf(file);
          return false;
        }
        setPreview({ file, pages: opened.doc.numPages, settings: options });
        setPage(1);
        if (save) {
          await openActiveDocument(file, slug);
          setSaved(options);
          downloadBlob(file, file.name);
        }
        return true;
      }),
    );
  }
  useDocumentChanges({
    dirty: options !== saved,
    save: () => generate(true),
    discard: () => setOptions(saved),
  });
  return (
    <div className="mx-auto grid max-w-[1720px] gap-4 px-4 py-4 lg:grid-cols-[180px_minmax(0,1fr)_300px]">
      <StudioPanel title={t.templates.title}>
        {TEMPLATES.map((template) => (
          <button
            key={template}
            type="button"
            aria-pressed={options.template === template}
            onClick={() => {
              // An untouched default title follows the template (an invoice was titled "Your letter").
              const label = (x: (typeof TEMPLATES)[number]) =>
                t.templates[x].charAt(0).toLocaleUpperCase() + t.templates[x].slice(1);
              const defaults = [t.settings.defaultTitle, ...TEMPLATES.map(label)];
              const title = template === 'letter' ? t.settings.defaultTitle : label(template);
              set(
                template !== 'blank' && defaults.includes(options.title) ? { template, title } : { template },
              );
            }}
            className={`rounded-xl p-3 text-start capitalize ${options.template === template ? 'bg-primary text-on-primary' : 'bg-surface-container-low'}`}
          >
            {t.templates[template]}
          </button>
        ))}
        <p className="text-body-sm text-on-surface-variant">{t.templates.note}</p>
      </StudioPanel>
      <StudioPanel title={t.preview.title}>
        {preview ? (
          <>
            <div className="flex items-center justify-between">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                {t.preview.previous}
              </button>
              <span>{fmt(t.preview.pageOf, { page, count: preview.pages })}</span>
              <button disabled={page >= preview.pages} onClick={() => setPage((p) => p + 1)}>
                {t.preview.next}
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto">
              <PageThumbnail
                file={preview.file}
                pageNumber={page}
                width={650}
                label={fmt(t.preview.thumbnail, { page })}
              />
            </div>
            {preview.settings !== options && <p role="status">{t.preview.stale}</p>}
          </>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">
            {t.preview.empty}
          </div>
        )}
      </StudioPanel>
      <StudioPanel title={t.settings.title}>
        <TextSetting
          label={t.settings.documentTitle}
          value={options.title}
          onChange={(title) => set({ title })}
        />
        <TextSetting
          label={t.settings.subtitle}
          value={options.subtitle}
          onChange={(subtitle) => set({ subtitle })}
        />
        <SelectSetting
          label={t.settings.pageSize}
          value={options.pageSize}
          onChange={(pageSize) => set({ pageSize })}
          options={[
            { value: 'A4', label: t.settings.sizeA4 },
            { value: 'Letter', label: t.settings.sizeLetter },
          ]}
        />
        <label className="text-label-md">
          {t.settings.accent}{' '}
          <input
            aria-label={t.settings.accent}
            type="color"
            value={options.accent}
            onChange={(e) => set({ accent: e.target.value })}
          />
        </label>
        <FontLibrary bold={false} italic={false} value={options.font} onChange={(font) => set({ font })} />
        {options.template !== 'blank' && (
          <label className="text-label-md">
            {options.template === 'invoice' ? t.settings.contentInvoice : t.settings.content}
            <textarea
              aria-label={t.settings.content}
              className="mt-1 min-h-48 w-full rounded-lg bg-surface-container-low p-2"
              value={options.body}
              maxLength={200000}
              onChange={(e) => set({ body: e.target.value })}
            />
            <span className="text-body-sm text-on-surface-variant">{t.settings.contentHint}</span>
          </label>
        )}
        {options.template === 'invoice' && (
          <>
            <TextSetting
              label={t.invoice.number}
              value={options.invoice.number}
              onChange={(number) => set({ invoice: { ...options.invoice, number } })}
            />
            <TextSetting
              label={t.invoice.currency}
              value={options.invoice.currency}
              onChange={(currency) =>
                set({ invoice: { ...options.invoice, currency: currency.toUpperCase() } })
              }
            />
            {options.invoice.items.map((item, i) => (
              <fieldset key={i} className="space-y-2 rounded-lg bg-surface-container-low p-2">
                <legend>{fmt(t.invoice.item, { n: i + 1 })}</legend>
                {(['description', 'quantity', 'price'] as const).map((key) => (
                  <TextSetting
                    key={key}
                    label={fmt(t.invoice[key], { n: i + 1 })}
                    type={key === 'description' ? 'text' : 'number'}
                    min={0}
                    step={0.01}
                    value={String(item[key])}
                    onChange={(value) =>
                      set({
                        invoice: {
                          ...options.invoice,
                          items: options.invoice.items.map((v, n) =>
                            n === i ? { ...v, [key]: key === 'description' ? value : Number(value) } : v,
                          ),
                        },
                      })
                    }
                  />
                ))}
                <button
                  onClick={() =>
                    set({
                      invoice: { ...options.invoice, items: options.invoice.items.filter((_, n) => n !== i) },
                    })
                  }
                >
                  {fmt(t.invoice.remove, { n: i + 1 })}
                </button>
              </fieldset>
            ))}
            <button
              disabled={options.invoice.items.length >= 200}
              onClick={() =>
                set({
                  invoice: {
                    ...options.invoice,
                    items: [...options.invoice.items, { description: '', quantity: 1, price: 0 }],
                  },
                })
              }
            >
              {t.invoice.add}
            </button>
          </>
        )}
        {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
        {task.running ? (
          <ProcessingNotice
            step={task.state.status === 'running' ? task.state.step : ''}
            onCancel={task.cancel}
          />
        ) : (
          <>
            <button
              className="rounded-xl border border-outline-variant p-3"
              onClick={() => void generate(false)}
            >
              {t.settings.update}
            </button>
            <button className="rounded-xl bg-primary p-3 text-on-primary" onClick={() => void generate(true)}>
              {t.settings.create}
            </button>
          </>
        )}
      </StudioPanel>
    </div>
  );
}
