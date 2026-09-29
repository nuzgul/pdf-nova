'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { takeHandedOffFiles } from '@/lib/files/handoff';
import { recordSessionFiles, setSessionPageCount } from '@/lib/files/session-files';
import { closePdf, openPdf } from '@/lib/pdf/render';
import { isImageFile, isPdfFile } from '@/lib/utils/format';

export type WorkFileStatus = 'loading' | 'ready' | 'encrypted' | 'invalid';

export interface WorkFile {
  id: string;
  file: File;
  kind: 'pdf' | 'image';
  status: WorkFileStatus;
  /** PDFs: page count once inspected. */
  pageCount?: number;
}

let seq = 0;
const newId = () => `f${Date.now().toString(36)}${(seq++).toString(36)}`;

export interface UseWorkFilesOptions {
  /** Tool slug — used to receive files handed off from the homepage/quick-open. */
  slug: string;
  kind: 'pdf' | 'image';
  multiple: boolean;
}

/**
 * File list state for local tool workspaces: validation, pdf.js inspection
 * (page counts, encrypted/invalid detection), removal and reordering.
 * Files stay as in-memory File objects; nothing is uploaded.
 */
export function useWorkFiles({ slug, kind, multiple }: UseWorkFilesOptions) {
  const [files, setFiles] = useState<WorkFile[]>([]);
  const [rejected, setRejected] = useState<string | null>(null);
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const inspect = useCallback(async (entry: WorkFile) => {
    if (entry.kind !== 'pdf') {
      setFiles((list) => list.map((f) => (f.id === entry.id ? { ...f, status: 'ready' } : f)));
      return;
    }
    const result = await openPdf(entry.file);
    if (result.ok) setSessionPageCount(entry.file, result.doc.numPages);
    setFiles((list) =>
      list.map((f) =>
        f.id !== entry.id
          ? f
          : result.ok
            ? { ...f, status: 'ready', pageCount: result.doc.numPages }
            : { ...f, status: result.reason === 'encrypted' ? 'encrypted' : 'invalid' },
      ),
    );
  }, []);

  const add = useCallback(
    (incoming: File[] | FileList | null) => {
      const list = Array.from(incoming ?? []);
      if (list.length === 0) return;
      const maxBytes = siteConfig.localMaxFileMb * 1024 * 1024;
      const ok = list.filter((f) => (kind === 'pdf' ? isPdfFile(f) : isImageFile(f)));
      const tooBig = ok.filter((f) => f.size > maxBytes);
      const accepted = ok.filter((f) => f.size <= maxBytes);
      if (ok.length < list.length) {
        setRejected(
          kind === 'pdf'
            ? 'Only PDF files can be added here.'
            : 'Only JPG, PNG, WebP, GIF and BMP images can be added here.',
        );
      } else if (tooBig.length > 0) {
        setRejected(`Files over ${siteConfig.localMaxFileMb} MB can't be processed in the browser.`);
      } else {
        setRejected(null);
      }
      if (accepted.length === 0) return;
      const entries: WorkFile[] = (multiple ? accepted : accepted.slice(0, 1)).map((file) => ({
        id: newId(),
        file,
        kind,
        status: 'loading',
      }));
      recordSessionFiles(
        entries.map((e) => e.file),
        'opened',
        slug,
      );
      setFiles((current) => {
        if (!multiple) current.forEach((f) => void closePdf(f.file));
        return multiple ? [...current, ...entries] : entries;
      });
      entries.forEach((e) => void inspect(e));
    },
    [inspect, kind, multiple, slug],
  );

  const remove = useCallback((id: string) => {
    setFiles((list) => {
      const target = list.find((f) => f.id === id);
      if (target) void closePdf(target.file);
      return list.filter((f) => f.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    setFiles((list) => {
      list.forEach((f) => void closePdf(f.file));
      return [];
    });
    setRejected(null);
  }, []);

  const move = useCallback((from: number, to: number) => {
    setFiles((list) => {
      if (to < 0 || to >= list.length || from === to) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const sort = useCallback((compare: (a: WorkFile, b: WorkFile) => number) => {
    setFiles((list) => [...list].sort(compare));
  }, []);

  const reverse = useCallback(() => setFiles((list) => [...list].reverse()), []);

  // Pick up files handed off from the homepage / "New / Upload" dialog.
  // This syncs once from an external in-memory store on mount, so setting state here is intended.
  useEffect(() => {
    const handed = takeHandedOffFiles(slug);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (handed.length) add(handed);
  }, [slug, add]);

  // Release pdf.js documents when leaving the tool.
  useEffect(() => () => filesRef.current.forEach((f) => void closePdf(f.file)), []);

  return {
    files,
    add,
    remove,
    clear,
    move,
    sort,
    reverse,
    rejected,
    dismissRejected: () => setRejected(null),
  };
}
