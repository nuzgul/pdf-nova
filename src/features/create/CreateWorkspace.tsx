'use client';
import { useEffect, useState } from 'react';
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
const initial: CreateDocumentOptions = {
  template: 'letter',
  title: 'Your letter',
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: '#3525cd',
  invoice: { number: '001', currency: 'USD', items: [{ description: '', quantity: 1, price: 0 }] },
};
export default function CreateWorkspace({ slug }: WorkspaceProps) {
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
        step('Creating your PDF…');
        const payload = {
          ...options,
          font: options.font ? { ...options.font, bytes: options.font.bytes.slice() } : undefined,
        };
        const bytes = await runPdfTask('createDocument', payload);
        if (signal.aborted) return false;
        const file = new File([pdfBlob(bytes)], 'document.pdf', { type: 'application/pdf' });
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
      <StudioPanel title="Template library">
        {TEMPLATES.map((template) => (
          <button
            key={template}
            type="button"
            aria-pressed={options.template === template}
            onClick={() => set({ template })}
            className={`rounded-xl p-3 text-left capitalize ${options.template === template ? 'bg-primary text-on-primary' : 'bg-surface-container-low'}`}
          >
            {template}
          </button>
        ))}
        <p className="text-body-sm text-on-surface-variant">
          Five local starting layouts. No account or cloud storage required.
        </p>
      </StudioPanel>
      <StudioPanel title="Document preview">
        {preview ? (
          <>
            <div className="flex items-center justify-between">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous page
              </button>
              <span>
                Page {page} of {preview.pages}
              </span>
              <button disabled={page >= preview.pages} onClick={() => setPage((p) => p + 1)}>
                Next page
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto">
              <PageThumbnail
                file={preview.file}
                pageNumber={page}
                width={650}
                label={`Created PDF page ${page}`}
              />
            </div>
            {preview.settings !== options && (
              <p role="status">Settings changed. Update preview to see the new PDF.</p>
            )}
          </>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-xl bg-surface-container-low p-6 text-center text-on-surface-variant">
            Choose a template, enter your details and preview your PDF.
          </div>
        )}
      </StudioPanel>
      <StudioPanel title="Document settings">
        <TextSetting label="Document title" value={options.title} onChange={(title) => set({ title })} />
        <TextSetting
          label="Subtitle / contact details"
          value={options.subtitle}
          onChange={(subtitle) => set({ subtitle })}
        />
        <SelectSetting
          label="Page size"
          value={options.pageSize}
          onChange={(pageSize) => set({ pageSize })}
          options={[
            { value: 'A4', label: 'A4' },
            { value: 'Letter', label: 'US Letter' },
          ]}
        />
        <label className="text-label-md">
          Accent color{' '}
          <input
            aria-label="Accent color"
            type="color"
            value={options.accent}
            onChange={(e) => set({ accent: e.target.value })}
          />
        </label>
        <FontLibrary bold={false} italic={false} value={options.font} onChange={(font) => set({ font })} />
        {options.template !== 'blank' && (
          <label className="text-label-md">
            {options.template === 'invoice' ? 'Seller, recipient and payment details' : 'Document content'}
            <textarea
              aria-label="Document content"
              className="mt-1 min-h-48 w-full rounded-lg bg-surface-container-low p-2"
              value={options.body}
              maxLength={200000}
              onChange={(e) => set({ body: e.target.value })}
            />
            <span className="text-body-sm text-on-surface-variant">
              Start a line with # for a section heading. Long documents paginate automatically.
            </span>
          </label>
        )}
        {options.template === 'invoice' && (
          <>
            <TextSetting
              label="Invoice number"
              value={options.invoice.number}
              onChange={(number) => set({ invoice: { ...options.invoice, number } })}
            />
            <TextSetting
              label="Currency code"
              value={options.invoice.currency}
              onChange={(currency) =>
                set({ invoice: { ...options.invoice, currency: currency.toUpperCase() } })
              }
            />
            {options.invoice.items.map((item, i) => (
              <fieldset key={i} className="space-y-2 rounded-lg bg-surface-container-low p-2">
                <legend>Item {i + 1}</legend>
                {(['description', 'quantity', 'price'] as const).map((key) => (
                  <TextSetting
                    key={key}
                    label={`${key} ${i + 1}`}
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
                  Remove item {i + 1}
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
              Add invoice item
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
              Update preview
            </button>
            <button className="rounded-xl bg-primary p-3 text-on-primary" onClick={() => void generate(true)}>
              Create & Download PDF
            </button>
          </>
        )}
      </StudioPanel>
    </div>
  );
}
