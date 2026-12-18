'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  restoreDocumentSession,
  getActiveDocument,
  getActiveDocumentFor,
  getDraft,
  openActiveDocument,
  closeActiveDocument,
} from '@/lib/files/document-session';
import { siteConfig } from '@/config/site';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { takeHandedOffFiles } from '@/lib/files/handoff';
import { recordSessionFiles, setSessionPageCount } from '@/lib/files/session-files';
import { closePdf, openPdf } from '@/lib/pdf/render';
import { isImageFile, isPdfFile } from '@/lib/utils/format';

type WorkFileStatus = 'loading' | 'ready' | 'encrypted' | 'invalid';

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
  /** Images: also accept iPhone HEIC/HEIF photos (only for tools whose decoder can open them). */
  heic?: boolean;
  /** PDF tools that also open pictures (the editor): a picked image becomes a one-page PDF first. */
  imagesAsPdf?: boolean;
}

/**
 * File list state for local tool workspaces: validation, pdf.js inspection
 * (page counts, encrypted/invalid detection), removal and reordering.
 * Files stay as in-memory File objects; nothing is uploaded.
 */
export function useWorkFiles({
  slug,
  kind,
  multiple,
  heic = false,
  imagesAsPdf = false,
}: UseWorkFilesOptions) {
  const { onlyPdf, onlyPdfOrImage, onlyImages, imageUnreadable, tooLarge } = useI18n().m.workspace.files;
  const [files, setFiles] = useState<WorkFile[]>([]);
  const [rejected, setRejected] = useState<string | null>(null);
  /** Pictures being turned into PDFs (imagesAsPdf): the tool shows that it is working, not its empty state. */
  const [preparing, setPreparing] = useState(false);
  const filesRef = useRef(files);
  const manuallyChanged = useRef(false);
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

  const take = useCallback(
    (list: File[]) => {
      const maxBytes = siteConfig.localMaxFileMb * 1024 * 1024;
      const ok = list.filter((f) =>
        kind === 'pdf'
          ? isPdfFile(f)
          : isImageFile(f) || (heic && (/^image\/hei[cf]$/i.test(f.type) || /\.hei[cf]$/i.test(f.name))),
      );
      const tooBig = ok.filter((f) => f.size > maxBytes);
      const accepted = ok.filter((f) => f.size <= maxBytes);
      if (ok.length < list.length) {
        setRejected(kind === 'pdf' ? (imagesAsPdf ? onlyPdfOrImage : onlyPdf) : onlyImages);
      } else if (tooBig.length > 0) {
        setRejected(fmt(tooLarge, { max: siteConfig.localMaxFileMb }));
      } else {
        setRejected(null);
      }
      if (accepted.length === 0) return;
      manuallyChanged.current = true;
      const entries: WorkFile[] = (multiple ? accepted : accepted.slice(0, 1)).map((file) => ({
        id: newId(),
        file,
        kind,
        status: 'loading',
      }));
      if (kind === 'pdf' && (!multiple || !getActiveDocument())) openActiveDocument(entries[0].file, slug);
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
    [inspect, kind, multiple, heic, slug, imagesAsPdf, onlyPdf, onlyPdfOrImage, onlyImages, tooLarge],
  );

  const add = useCallback(
    (incoming: File[] | FileList | null) => {
      const list = Array.from(incoming ?? []);
      if (list.length === 0) return;
      if (!imagesAsPdf || !list.some(isImageFile)) return take(list);
      // The converter (and its PDF worker) loads only when a picture is actually picked.
      setPreparing(true);
      void import('@/lib/files/image-as-pdf')
        .then(({ imagesAsPdfFiles }) => imagesAsPdfFiles(list))
        .then(take, () => setRejected(imageUnreadable))
        .finally(() => setPreparing(false));
    },
    [take, imagesAsPdf, imageUnreadable],
  );

  const remove = useCallback((id: string) => {
    setFiles((list) => {
      const target = list.find((f) => f.id === id);
      if (target) {
        void closePdf(target.file);
        const active = getActiveDocument();
        if (
          target.kind === 'pdf' &&
          (list[0]?.id === id ||
            active?.committedDocument === target.file ||
            active?.originalDocument === target.file)
        )
          void closeActiveDocument();
      }
      return list.filter((f) => f.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    manuallyChanged.current = true;
    if (kind === 'pdf') void closeActiveDocument();
    setFiles((list) => {
      list.forEach((f) => void closePdf(f.file));
      return [];
    });
    setRejected(null);
  }, [kind]);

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
  // Files are taken only by the run that uses them: a cancelled run (a remount, or React's
  // double effects in development) must leave them for the next one.
  useEffect(() => {
    let cancelled = false;
    void restoreDocumentSession().then(() => {
      if (cancelled || manuallyChanged.current || filesRef.current.length) return;
      const handed = takeHandedOffFiles(slug);
      if (handed.length) add(handed);
      else if (kind === 'pdf') {
        const active = getActiveDocumentFor(slug);
        // The editor's unsaved work reopens on the file it was made on (document-session.ts DocumentDraft).
        if (active) add([getDraft()?.base ?? active.committedDocument]);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [slug, add, kind]);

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
    preparing,
    dismissRejected: () => setRejected(null),
  };
}
