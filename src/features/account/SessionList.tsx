'use client';

import type { ReactNode } from 'react';
import { ic_devices } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { Badge } from '@/components/ui/Badge';
import { fmt } from '@/i18n/format';
import { intlLocale } from '@/i18n/intl';
import { fmtNodes } from '@/i18n/nodes';
import type { AccountFormsMessages } from './error-messages';
import { useAccountForms } from './useAccountForms';

export interface SessionItem {
  id: string;
  /** "Chrome on Windows" or "Unknown device", written by the server (src/lib/auth/devices.ts). */
  device: string;
  ipAddress: string | null;
  signedInAt: string;
  lastActiveAt: string;
  current: boolean;
}

/** The device name in the page language: the server writes "Chrome on Windows" / "Unknown device" in English. */
export function deviceLabel(device: string, t: AccountFormsMessages): string {
  if (device === 'Unknown device') return t.sessions.unknownDevice;
  const match = /^(.+) on (.+)$/.exec(device);
  return match ? fmt(t.sessions.deviceOn, { browser: match[1]!, os: match[2]! }) : device;
}

const formats = new Map<string, Intl.DateTimeFormat>();

function When({ iso, locale }: { iso: string; locale: string }) {
  let format = formats.get(locale);
  if (!format) {
    format = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'medium', timeStyle: 'short' });
    formats.set(locale, format);
  }
  // Formatted in the visitor's own zone, so the server-rendered text may differ.
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {format.format(new Date(iso))}
    </time>
  );
}

/** A list of sign-ins (device, last activity). `renderAction` adds the per-row button. */
export function SessionList({
  sessions,
  renderAction,
}: {
  sessions: SessionItem[];
  renderAction?: (session: SessionItem) => ReactNode;
}) {
  const { t, locale } = useAccountForms();
  if (sessions.length === 0) {
    return <p className="text-body-sm text-on-surface-variant">{t.sessions.empty}</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {sessions.map((session) => (
        <li
          key={session.id}
          className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-lowest p-3"
        >
          <SvgIcon d={ic_devices} size={22} className="text-primary" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="flex flex-wrap items-center gap-2 text-title-sm text-on-surface">
              {deviceLabel(session.device, t)}
              {session.current && <Badge tone="success">{t.sessions.thisDevice}</Badge>}
            </span>
            <span className="text-body-sm text-on-surface-variant">
              {fmtNodes(t.sessions.lastActive, { when: <When iso={session.lastActiveAt} locale={locale} /> })}
              {session.ipAddress ? ` · ${session.ipAddress}` : ''}
            </span>
          </div>
          {renderAction?.(session)}
        </li>
      ))}
    </ul>
  );
}
