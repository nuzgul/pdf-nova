'use client';

import Link from '@/i18n/Link';
import { useMemo, useState } from 'react';
import {
  ic_chevron_right,
  ic_delete,
  ic_download,
  ic_filter_list,
  ic_folder_zip,
  ic_image,
  ic_memory,
  ic_picture_as_pdf,
  ic_swap_vert,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { downloadBlob } from '@/lib/files/download';
import { removeSessionFiles, useSessionFiles, type SessionFile } from '@/lib/files/session-files';
import { usePreferences } from '@/lib/preferences/preferences';
import { cn } from '@/lib/utils/cn';
import { formatBytes, isImageFile, isPdfFile, pluralize, timeAgo } from '@/lib/utils/format';
import { OpenInMenu } from './OpenInMenu';
import type { OpenTarget } from './types';

type Filter = 'all' | 'opened' | 'created';

const PLACES: Record<string, string> = { dashboard: 'Dashboard', files: 'Files' };

function fileIcon(file: File) {
  if (isPdfFile(file)) return { d: ic_picture_as_pdf, tile: 'bg-error-container text-error' };
  if (isImageFile(file)) return { d: ic_image, tile: 'bg-secondary-fixed text-secondary' };
  return { d: ic_folder_zip, tile: 'bg-surface-container-high text-primary' };
}

/**
 * Files opened or created in this tab (Stitch "Recent Documents" table on the
 * dashboard, and the Files explorer). Everything shown lives in memory only.
 */
export function SessionFilesTable({
  targets,
  toolNames,
  variant,
}: {
  targets: OpenTarget[];
  toolNames: Record<string, string>;
  variant: 'compact' | 'full';
}) {
  const all = useSessionFiles();
  const { sessionFiles: enabled } = usePreferences();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [oldestFirst, setOldestFirst] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const full = variant === 'full';

  const counts = {
    all: all.length,
    opened: all.filter((f) => f.origin === 'opened').length,
    created: all.filter((f) => f.origin === 'created').length,
  };
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(
      (f) => (filter === 'all' || f.origin === filter) && (!q || f.file.name.toLowerCase().includes(q)),
    );
    return oldestFirst ? [...list].reverse() : list;
  }, [all, filter, query, oldestFirst]);
  const rows = full ? visible : visible.slice(0, 5);
  const selectedFiles = all.filter((f) => selected.has(f.id));
  const totalBytes = all.reduce((n, f) => n + f.file.size, 0);

  const where = (f: SessionFile) => toolNames[f.tool] ?? PLACES[f.tool] ?? 'PDF NOVA';
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const remove = (ids: string[]) => {
    removeSessionFiles(ids);
    setSelected((s) => new Set([...s].filter((id) => !ids.includes(id))));
  };

  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: `All files (${counts.all})` },
    { id: 'opened', label: `Opened (${counts.opened})` },
    { id: 'created', label: `Created (${counts.created})` },
  ];

  return (
    <section
      aria-labelledby="session-files-heading"
      className="flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm"
    >
      <h2 id="session-files-heading" className="sr-only">
        Files in this tab
      </h2>
      <div className="flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center">
        <div role="group" aria-label="Filter files" className="flex flex-wrap items-center gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={filter === t.id}
              onClick={() => setFilter(t.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 transition-colors',
                filter === t.id
                  ? 'bg-surface-container-high text-title-sm text-primary'
                  : 'text-label-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Filter by name</span>
            <SvgIcon
              d={ic_filter_list}
              size={16}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-on-surface-variant"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name…"
              className="h-8 w-full rounded-lg bg-surface-container pr-3 pl-8 text-body-sm text-on-surface outline-none placeholder:text-on-surface-variant focus:bg-surface-container-high"
            />
          </label>
          <button
            type="button"
            onClick={() => setOldestFirst((o) => !o)}
            className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-surface-container px-2.5 text-label-sm text-on-surface-variant hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_swap_vert} size={16} />
            {oldestFirst ? 'Oldest' : 'Newest'}
          </button>
        </div>
      </div>

      {full && selectedFiles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 bg-primary-fixed/40 px-4 py-2">
          <span className="text-label-md font-semibold text-on-primary-fixed">
            {pluralize(selectedFiles.length, 'file')} selected
          </span>
          <OpenInMenu
            files={selectedFiles.map((f) => f.file)}
            targets={targets}
            variant="primary"
            align="left"
          />
          <button
            type="button"
            onClick={() => selectedFiles.forEach((f) => downloadBlob(f.file, f.file.name))}
            className="inline-flex items-center gap-1 rounded-lg bg-surface-container-lowest px-2.5 py-1.5 text-label-md font-semibold text-on-surface hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_download} size={16} /> Download
          </button>
          <button
            type="button"
            onClick={() => remove(selectedFiles.map((f) => f.id))}
            className="inline-flex items-center gap-1 rounded-lg bg-surface-container-lowest px-2.5 py-1.5 text-label-md font-semibold text-error hover:bg-error-container/40"
          >
            <SvgIcon d={ic_delete} size={16} /> Remove from list
          </button>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 bg-surface-container-low/60 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-high text-primary">
            <SvgIcon d={ic_memory} size={24} />
          </span>
          <p className="text-title-sm text-on-surface">
            {!enabled
              ? 'Session file list is turned off'
              : all.length
                ? 'No files match this filter'
                : 'No files in this tab yet'}
          </p>
          <p className="max-w-md text-body-sm text-on-surface-variant">
            {!enabled ? (
              <>
                Turn it back on in{' '}
                <Link href="/settings#privacy" className="font-semibold text-primary">
                  Settings
                </Link>{' '}
                to reuse files across tools.
              </>
            ) : (
              'Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.'
            )}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low text-label-sm text-on-surface-variant">
                {full && (
                  <th scope="col" className="w-10 py-2 pl-4">
                    <input
                      type="checkbox"
                      aria-label="Select all visible files"
                      checked={rows.length > 0 && rows.every((r) => selected.has(r.id))}
                      onChange={(e) =>
                        setSelected(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())
                      }
                      className="h-4 w-4 accent-primary"
                    />
                  </th>
                )}
                <th scope="col" className="px-4 py-2 font-semibold">
                  Document
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Details
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Added
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Source
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Stored
                </th>
                <th scope="col" className="px-4 py-2 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {rows.map((f) => {
                const icon = fileIcon(f.file);
                return (
                  <tr key={f.id} className="group transition-colors hover:bg-surface-container-low">
                    {full && (
                      <td className="py-3 pl-4">
                        <input
                          type="checkbox"
                          aria-label={`Select ${f.file.name}`}
                          checked={selected.has(f.id)}
                          onChange={() => toggle(f.id)}
                          className="h-4 w-4 accent-primary"
                        />
                      </td>
                    )}
                    <td className="max-w-[340px] px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                            icon.tile,
                          )}
                        >
                          <SvgIcon d={icon.d} size={20} />
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-title-sm text-on-surface" title={f.file.name}>
                            {f.file.name}
                          </span>
                          <span className="text-[11px] text-on-surface-variant">
                            {f.origin === 'created' ? 'Created by' : 'Opened in'} {where(f)}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="flex flex-col text-label-sm">
                        <span className="font-medium text-on-surface">
                          {f.pageCount
                            ? pluralize(f.pageCount, 'page')
                            : isPdfFile(f.file)
                              ? 'PDF'
                              : f.file.type || 'File'}
                        </span>
                        <span className="text-on-surface-variant">{formatBytes(f.file.size)}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-label-sm whitespace-nowrap text-on-surface">
                      {timeAgo(f.addedAt)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-md px-2 py-0.5 text-label-sm font-semibold',
                          f.origin === 'created'
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                            : 'bg-secondary-fixed text-on-secondary-fixed-variant',
                        )}
                      >
                        {f.origin === 'created' ? 'Created' : 'Opened'}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="flex items-center gap-1 text-label-sm text-tertiary">
                        <SvgIcon d={ic_memory} size={16} /> This tab only
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <OpenInMenu files={[f.file]} targets={targets} />
                        <button
                          type="button"
                          onClick={() => downloadBlob(f.file, f.file.name)}
                          aria-label={`Download ${f.file.name}`}
                          className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-high"
                        >
                          <SvgIcon d={ic_download} size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove([f.id])}
                          aria-label={`Remove ${f.file.name} from this list`}
                          className="rounded-lg p-1.5 text-on-surface-variant hover:bg-error-container/40 hover:text-error"
                        >
                          <SvgIcon d={ic_delete} size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-low px-4 py-3 text-label-sm text-on-surface-variant">
        <span>
          {rows.length < visible.length
            ? `Showing ${rows.length} of ${visible.length} files`
            : pluralize(visible.length, 'file')}{' '}
          • {formatBytes(totalBytes)} in this tab’s memory • nothing uploaded
        </span>
        {!full && (
          <Link
            href="/files"
            className="flex items-center gap-0.5 font-semibold text-primary hover:underline"
          >
            Manage files <SvgIcon d={ic_chevron_right} size={16} className="rtl:-scale-x-100" />
          </Link>
        )}
      </div>
    </section>
  );
}
