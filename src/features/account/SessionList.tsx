'use client';

import type { ReactNode } from 'react';
import { ic_devices } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { Badge } from '@/components/ui/Badge';

export interface SessionItem {
  id: string;
  device: string;
  ipAddress: string | null;
  signedInAt: string;
  lastActiveAt: string;
  current: boolean;
}

const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function When({ iso }: { iso: string }) {
  // Formatted in the visitor's own locale and zone, so the server-rendered text may differ.
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {formatter.format(new Date(iso))}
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
  if (sessions.length === 0) {
    return <p className="text-body-sm text-on-surface-variant">No active sessions.</p>;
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
              {session.device}
              {session.current && <Badge tone="success">This device</Badge>}
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Last active <When iso={session.lastActiveAt} />
              {session.ipAddress ? ` · ${session.ipAddress}` : ''}
            </span>
          </div>
          {renderAction?.(session)}
        </li>
      ))}
    </ul>
  );
}
