'use client';

import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import en from '@/i18n/messages/en/workspaces/cloud-shared';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import {
  restoreDocumentSession,
  getActiveDocumentFor,
  openActiveDocument,
  closeActiveDocument,
  withDocumentGuard,
} from '@/lib/files/document-session';
import { useEffect, useState } from 'react';
import { withBasePath } from '@/config/base-path';
import type { FeatureKey } from '@/lib/entitlements/features';
import { PLANS, type PlanId } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { ic_cloud_upload, ic_info, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { recordSessionFiles } from '@/lib/files/session-files';
import { formatBytes } from '@/lib/utils/format';
import { CloudApiError } from './api-client';

/** Mirrors IN_MEMORY_UPLOAD_MB: the server enforces min(plan limit, 100 MB). */
const CLOUD_MAX_MB = 100;

/** The visitor's upload limit in MB (from /api/account/me), so a too-large file is refused before it is sent. */
export function cloudLimitMb(plan: unknown): number {
  return typeof plan === 'string' && Object.hasOwn(PLANS, plan)
    ? Math.min(EntitlementService.limit({ planId: plan as PlanId }, 'cloudFileMb'), CLOUD_MAX_MB)
    : CLOUD_MAX_MB;
}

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
  // Until the plan is known the largest limit applies; the server checks the real one either way.
  const [maxMb, setMaxMb] = useState(CLOUD_MAX_MB);
  useEffect(() => {
    let active = true;
    fetch(withBasePath('/api/account/me'), { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { plan?: unknown } | null) => {
        if (active && body) setMaxMb(cloudLimitMb(body.plan));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    void restoreDocumentSession().then(() => {
      const document = getActiveDocumentFor(slug);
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
  }, [accept, slug]);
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
      if (picked.size > maxMb * 1024 * 1024) {
        setRejected(fmt(t.rejected.size, { max: maxMb }));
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

/**
 * Before any work: the "this tool is part of {plan}" text when the visitor's plan (asked from
 * /api/account/me) lacks `feature`, plus whether they are signed out; null while unknown or allowed.
 */
export function usePlanNotice(feature: FeatureKey | undefined) {
  const t = useWorkspaceMessages('cloud-shared', en).upgrade;
  const [me, setMe] = useState<{ plan: PlanId; signedIn: boolean } | null>(null);
  useEffect(() => {
    if (!feature) return;
    let active = true;
    fetch(withBasePath('/api/account/me'), { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { plan?: PlanId; user?: unknown } | null) => {
        if (active && body?.plan && body.plan in PLANS)
          setMe({ plan: body.plan, signedIn: Boolean(body.user) });
      })
      .catch(() => {}); // unknown: the server's answer to the request itself still explains
    return () => {
      active = false;
    };
  }, [feature]);
  if (!feature || !me || EntitlementService.can({ planId: me.plan }, feature)) return null;
  const plan = PLANS[EntitlementService.requiredPlan(feature)].name;
  return {
    message: fmt(t.required, { plan }),
    signedIn: me.signedIn,
  };
}

/**
 * For signed-in plans with AI: how much of this month's AI allowance is used (from /api/account/me).
 * Read once when the tool opens; the server refuses the request itself when the allowance is used up.
 */
export function AiAllowanceNote() {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('cloud-shared', en).allowance;
  const [allowance, setAllowance] = useState<{ used: number; limit: number; resetsAt: number } | null>(null);
  useEffect(() => {
    let active = true;
    fetch(withBasePath('/api/account/me'), { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { aiAllowance?: typeof allowance } | null) => {
        if (active && body?.aiAllowance?.limit) setAllowance(body.aiAllowance);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  if (!allowance) return null;
  const date = new Date(allowance.resetsAt).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  const percent = Math.min(100, Math.round((allowance.used / allowance.limit) * 100));
  return (
    <p className="text-label-sm text-on-surface-variant">
      {allowance.used >= allowance.limit
        ? fmt(t.usedUp, { date })
        : fmt(t.used, { percent: percent.toLocaleString(locale), date })}
    </p>
  );
}

export function UpgradeNotice({ message, signIn = false }: { message: string; signIn?: boolean }) {
  const t = useWorkspaceMessages('cloud-shared', en).upgrade;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-primary-fixed/50 p-3">
      <p className="flex items-start gap-2 text-body-sm text-on-primary-fixed">
        <SvgIcon d={ic_workspace_premium} size={20} className="shrink-0 text-primary" />
        {message}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/pricing"
          className="rounded-lg bg-primary px-3 py-1.5 text-label-md font-semibold text-on-primary"
        >
          {t.seePlans}
        </Link>
        {signIn && (
          <Link
            href="/sign-in"
            className="rounded-lg px-3 py-1.5 text-label-md font-semibold text-primary hover:bg-primary-fixed"
          >
            {t.signIn}
          </Link>
        )}
      </div>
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
