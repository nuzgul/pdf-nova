'use client';
import { useEffect, useState } from 'react';
import { fmt } from '@/i18n/format';
import enEditor from '@/i18n/messages/en/workspaces/editor';
import en from '@/i18n/messages/en/workspaces/form-builder';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { PageStage } from '@/features/editor/PageStage';
import { VirtualPages } from '@/features/editor/VirtualPages';
import { useHistory } from '@/features/editor/useHistory';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { useTask } from '@/features/workspace/useTask';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { SourceFileCard, fileProblem } from '@/features/workspace/SourceFileCard';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { TextSetting, CheckboxSetting } from '@/features/workspace/Settings';
import { openPdf } from '@/lib/pdf/render';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { commitActiveDocument, useDocumentChanges } from '@/lib/files/document-session';
import { downloadBlob, pdfBlob } from '@/lib/files/download';
import type { FormObject, FieldProperties } from '@/lib/pdf/form-builder';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
const defaultsFor = (options: string): FieldProperties => ({
  kind: 'text',
  name: '',
  value: '',
  options,
  required: false,
  multiline: false,
});
const noop = () => {};

/** Tool-strip button (matches the PDF editor's toolbar). */
const TOOL_BUTTON =
  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:bg-primary-fixed aria-pressed:text-primary';

export default function FormBuilderWorkspace({ slug, accept }: WorkspaceProps) {
  const t = useWorkspaceMessages('form-builder', en);
  const editor = useWorkspaceMessages('editor', enEditor);
  const [defaults] = useState(() =>
    defaultsFor([1, 2].map((n) => fmt(t.properties.defaultOption, { n })).join('\n')),
  );
  const { files, add, clear, rejected } = useWorkFiles({ slug, kind: 'pdf', multiple: false });
  const file = files[0];
  const history = useHistory<FormObject[]>([]);
  const [saved, setSaved] = useState(history.value);
  const [selected, setSelected] = useState<string | null>(null),
    [page, setPage] = useState(0),
    [zoom, setZoom] = useState(0.8);
  const [mode, setMode] = useState<'select' | 'rect'>('rect'),
    [settings, setSettings] = useState(defaults);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const task = useTask<boolean>();
  const active = history.value.find((o) => o.id === selected),
    props = active?.field ?? settings;
  function update(patch: Partial<FieldProperties>) {
    if (active)
      history.set((list) =>
        list.map((o) => (o.id === active.id ? { ...o, field: { ...o.field, ...patch } } : o)),
      );
    else setSettings((s) => ({ ...s, ...patch }));
  }
  function remove() {
    history.set((list) => list.filter((o) => o.id !== selected));
    setSelected(null);
  }
  useEffect(() => {
    let cancelled = false;
    if (file?.status === 'ready')
      void openPdf(file.file).then(async (r) => {
        if (!r.ok) return;
        const p = await r.doc.getPage(page + 1);
        const v = p.getViewport({ scale: 1 });
        if (!cancelled) setSize({ w: v.width, h: v.height });
      });
    return () => {
      cancelled = true;
    };
  }, [file, page]);
  async function save(download = true) {
    if (!file) return false;
    return Boolean(
      await task.run(async (step, signal) => {
        step(t.building);
        const bytes = await runPdfTask('buildForm', await fileBytes(file.file), history.value);
        if (signal.aborted) return false;
        const out = new File([pdfBlob(bytes)], `${t.defaultName}.pdf`, { type: 'application/pdf' });
        await commitActiveDocument(out, slug);
        setSaved(history.value);
        if (download && !signal.aborted) downloadBlob(out, out.name);
        return true;
      }),
    );
  }
  useDocumentChanges({
    dirty: !!file && history.value !== saved,
    save: () => save(false),
    discard: () => history.reset(saved),
  });
  function reset() {
    task.reset();
    clear();
    const empty: FormObject[] = [];
    history.reset(empty);
    setSaved(empty);
    setSelected(null);
    setPage(0);
    setSize(null);
  }
  return (
    <div
      className="mx-auto max-w-[1720px] space-y-3 px-4 py-4"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) history.redo();
          else history.undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
          e.preventDefault();
          history.redo();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          remove();
        } else if (e.key === 'Escape') setSelected(null);
      }}
    >
      {file ? (
        <SourceFileCard file={file} onRemove={reset} />
      ) : (
        <AddFilesZone accept={accept} multiple={false} onFiles={add} label={t.chooseFile} />
      )}
      {(rejected || fileProblem(file)) && <ErrorNotice message={rejected ?? fileProblem(file)!} />}
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-hairline bg-surface-container-lowest p-2">
        <button
          className={TOOL_BUTTON}
          aria-pressed={mode === 'select'}
          onClick={() => {
            setMode('select');
            setSelected(null);
          }}
        >
          {editor.tools.select.label}
        </button>
        {(['text', 'checkbox', 'dropdown', 'radio'] as const).map((kind) => (
          <button
            key={kind}
            className={TOOL_BUTTON}
            aria-pressed={mode === 'rect' && settings.kind === kind}
            onClick={() => {
              setMode('rect');
              setSelected(null);
              setSettings({ ...defaults, kind });
            }}
          >
            <span className="inline-block first-letter:uppercase">{t.kinds[kind]}</span>
          </button>
        ))}
        <span className="mx-1 h-6 w-px bg-hairline" aria-hidden="true" />
        <button className={TOOL_BUTTON} disabled={!history.canUndo} onClick={history.undo}>
          {editor.toolbar.undo}
        </button>
        <button className={TOOL_BUTTON} disabled={!history.canRedo} onClick={history.redo}>
          {editor.toolbar.redo}
        </button>
        <span className="mx-1 h-6 w-px bg-hairline" aria-hidden="true" />
        <button
          className={TOOL_BUTTON}
          aria-label={editor.toolbar.zoomOut}
          onClick={() => setZoom((z) => Math.max(0.25, z - 0.1))}
        >
          −
        </button>
        <span className="min-w-12 text-center text-label-md text-on-surface tabular-nums">
          {fmt(editor.toolbar.zoomValue, { value: Math.round(zoom * 100) })}
        </span>
        <button
          className={TOOL_BUTTON}
          aria-label={editor.toolbar.zoomIn}
          onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
        >
          +
        </button>
      </div>
      <div className="grid gap-3 lg:grid-cols-[100px_minmax(0,1fr)_260px]">
        <aside>
          {file && (
            <VirtualPages
              file={file.file}
              count={file.pageCount ?? 0}
              page={page}
              onPage={(p) => {
                setPage(p);
                setSelected(null);
              }}
              counts={{}}
            />
          )}
        </aside>
        <div className="max-h-[75vh] overflow-auto rounded-xl bg-surface-container-low p-3">
          {file && size && (
            <PageStage
              file={file.file}
              pageIndex={page}
              pageSize={size}
              zoom={zoom}
              objects={history.value.filter((o) => o.page === page)}
              selectedId={selected}
              editingId={null}
              tool={mode}
              textRuns={[]}
              allowRotation={false}
              onSelect={setSelected}
              onPreview={(next) =>
                history.preview((list) =>
                  list.map((o) => (o.id === next.id ? ({ ...o, ...next } as FormObject) : o)),
                )
              }
              onCommit={history.commit}
              onCancel={history.cancel}
              onCreate={(_, box) => {
                const id = crypto.randomUUID();
                history.set((list) => [
                  ...list,
                  {
                    id,
                    page,
                    type: 'rect',
                    ...box,
                    w: Math.max(18, box.w),
                    h: Math.max(18, box.h),
                    stroke: '#c9201d',
                    fill: '#e2dfff',
                    strokeWidth: 1,
                    opacity: 0.45,
                    field: { ...settings, name: settings.name || `field_${id.replaceAll('-', '')}` },
                  },
                ]);
                setSelected(id);
              }}
              onStartEdit={noop}
              onStopEdit={noop}
              onEditText={noop}
              onPickRun={noop}
            />
          )}
        </div>
        <StudioPanel title={active ? t.properties.titleSelected : t.properties.titleDefaults}>
          <TextSetting
            label={t.properties.name}
            value={props.name}
            onChange={(name) => update({ name })}
            placeholder={t.properties.namePlaceholder}
          />
          <CheckboxSetting
            title={t.properties.required}
            checked={props.required}
            onChange={(required) => update({ required })}
          />
          {props.kind === 'checkbox' ? (
            <CheckboxSetting
              title={t.properties.checkedByDefault}
              checked={props.value === 'true'}
              onChange={(checked) => update({ value: String(checked) })}
            />
          ) : (
            <TextSetting
              label={t.properties.defaultValue}
              value={props.value}
              onChange={(value) => update({ value })}
            />
          )}{' '}
          {props.kind === 'text' && (
            <CheckboxSetting
              title={t.properties.multiline}
              checked={props.multiline}
              onChange={(multiline) => update({ multiline })}
            />
          )}{' '}
          {(props.kind === 'dropdown' || props.kind === 'radio') && (
            <label className="text-label-md">
              {t.properties.options}
              <textarea
                aria-label={t.properties.optionsLabel}
                className="mt-1 min-h-24 w-full rounded-lg bg-surface-container-low p-2"
                value={props.options}
                onChange={(e) => update({ options: e.target.value })}
              />
            </label>
          )}
          <p className="text-body-sm text-on-surface-variant">{t.properties.help}</p>
          {active && (
            <button className="text-error" onClick={remove}>
              {t.properties.delete}
            </button>
          )}
          <ul aria-label={t.list.label}>
            {history.value.map((o) => (
              <li key={o.id}>
                <button
                  onClick={() => {
                    setPage(o.page);
                    setSelected(o.id);
                    setMode('select');
                  }}
                >
                  {fmt(t.list.item, { name: o.field.name, page: o.page + 1 })}
                </button>
              </li>
            ))}
          </ul>
          {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
          {task.running ? (
            <ProcessingNotice
              step={task.state.status === 'running' ? task.state.step : ''}
              onCancel={task.cancel}
            />
          ) : (
            <button
              disabled={file?.status !== 'ready' || !history.value.length}
              className="rounded-xl bg-primary p-3 text-on-primary disabled:opacity-40"
              onClick={() => void save()}
            >
              {t.save}
            </button>
          )}
        </StudioPanel>
      </div>
    </div>
  );
}
