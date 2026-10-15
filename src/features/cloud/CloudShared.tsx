'use client';

import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import en from '@/i18n/messages/en/workspaces/cloud-shared';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import {
  restoreDocumentSession,
  getActiveDocument,
  openActiveDocument,
  closeActiveDocument,
  withDocumentGuard,
} from '@/lib/files/document-session';
import { useEffect, useState } from 'react';
import { ic_cloud_upload, ic_info, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { recordSessionFiles } from '@/lib/files/session-files';
import { formatBytes } from '@/lib/utils/format';
import { CloudApiError } from './api-client';

/** Client-side guard; mirrors IN_MEMORY_UPLOAD_MB (the server enforces min(plan limit, 100 MB)). */
const CLOUD_MAX_MB = 100;

function acceptsFile(accept: string, file: File): boolean {
  const name = file.name.toLowerCase();
  return accept
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .some((a) =>
      a.startsWith('.')
        ? name.endsWith(a)
        : a === file.type || (a.endsWith('/*') && file.type.startsWith(a.slice(0, -1))),
    );
}

/** Single-file selection for cloud tools (no in-browser parsing — the server validates the content). */
export function useCloudFile(accept: string, slug: string) {
  const t = useWorkspaceMessages('cloud-shared', en);
  const [file, setFile] = useState<File | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void restoreDocumentSession().then(() => {
      const document = getActiveDocument();
      if (
        active &&
        document &&
        acceptsFile(accept, document.committedDocument) &&
        document.committedDocument.size <= CLOUD_MAX_MB * 1024 * 1024
      )
        setFile(document.committedDocument);
    });
    return () => {
      active = false;
    };
  }, [accept]);
  return {
    file,
    rejected,
    dismissRejected: () => setRejected(null),
    clear: () =>
      withDocumentGuard(() => {
        setFile(null);
        void closeActiveDocument();
      }, true),
    add(list: FileList | File[] | null) {
      const picked = Array.from(list ?? [])[0];
      if (!picked) return;
      if (!acceptsFile(accept, picked)) {
        setRejected(t.rejected.type);
        return;
      }
      if (picked.size > CLOUD_MAX_MB * 1024 * 1024) {
        setRejected(fmt(t.rejected.size, { max: CLOUD_MAX_MB }));
        return;
      }
      setRejected(null);
      setFile(picked);
      if (picked.type === 'application/pdf' || /\.pdf$/i.test(picked.name)) openActiveDocument(picked, slug);
      recordSessionFiles([picked], 'opened', slug);
    },
  };
}

/**
 * For the `catch` of a cloud request: the text of a "this tool needs a paid plan" API error in the page
 * language (for `UpgradeNotice`), or undefined for any other error.
 */
export function useUpgradeMessage() {
  const { locale } = useI18n();
  const errors = useScopedMessages('errors');
  return (error: unknown) =>
    error instanceof CloudApiError && error.code === 'UPGRADE_REQUIRED'
      ? errorText(error, errors, locale)
      : undefined;
}

/** Plain statement of what leaves the device. Shown before anything is uploaded. */
export function UploadNotice({ what = 'file' }: { what?: 'file' | 'pdf' }) {
  const t = useWorkspaceMessages('cloud-shared', en).upload;
  return (
    <div className="flex items-start gap-2 rounded-xl bg-secondary-fixed/40 p-3 text-body-sm text-on-secondary-fixed">
      <SvgIcon d={ic_cloud_upload} size={20} className="mt-0.5 shrink-0 text-secondary" />
      <p>
        {t[what]}{' '}
        <Link href="/privacy" className="font-semibold text-secondary underline-offset-2 hover:underline">
          {t.privacy}
        </Link>
      </p>
    </div>
  );
}

export function UpgradeNotice({ message }: { message: string }) {
  const t = useWorkspaceMessages('cloud-shared', en).upgrade;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-primary-fixed/50 p-3">
      <p className="flex items-start gap-2 text-body-sm text-on-primary-fixed">
        <SvgIcon d={ic_workspace_premium} size={20} className="shrink-0 text-primary" />
        {message}
      </p>
      <Link
        href="/pricing"
        className="self-start rounded-lg bg-primary px-3 py-1.5 text-label-md font-semibold text-on-primary"
      >
        {t.seePlans}
      </Link>
    </div>
  );
}

export function FileSummary({ file }: { file: File }) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('cloud-shared', en);
  return (
    <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
      <SvgIcon d={ic_info} size={16} className="text-primary" />
      {fmt(t.fileSummary, { size: formatBytes(file.size, locale) })}
    </p>
  );
}
