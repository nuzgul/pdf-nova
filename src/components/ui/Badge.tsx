import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type BadgeTone = 'neutral' | 'pro' | 'primary' | 'success' | 'warning' | 'error' | 'outline';

const tones: Record<BadgeTone, string> = {
  // Stitch tool cards: FREE = surface-container-high/on-surface, PRO = secondary-container/on-secondary-container
  neutral: 'bg-surface-container-high text-on-surface',
  pro: 'bg-secondary-container text-on-secondary-container',
  primary: 'bg-primary text-on-primary',
  success: 'bg-tertiary-fixed/40 text-tertiary',
  warning: 'bg-amber-100 text-amber-800',
  error: 'bg-error-container text-on-error-container',
  outline: 'bg-surface-container-lowest text-on-surface-variant ring-1 ring-surface-container-high',
};

/** Small uppercase pill (FREE / PRO / status). */
export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'text-label-sm inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** FREE / PRO badge for a tool tier. */
export function TierBadge({ tier, className }: { tier: 'free' | 'pro'; className?: string }) {
  return (
    <Badge tone={tier === 'pro' ? 'pro' : 'neutral'} className={className}>
      {tier === 'pro' ? 'PRO' : 'FREE'}
    </Badge>
  );
}

/** Section eyebrow pill used above headings ("ENGINEERED FOR PRECISION"). */
export function Eyebrow({
  children,
  className,
  tone = 'primary',
}: {
  children: ReactNode;
  className?: string;
  tone?: 'primary' | 'tertiary' | 'neutral';
}) {
  return (
    <span
      className={cn(
        'bg-surface-container-high text-section-header inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 tracking-wider uppercase',
        tone === 'primary' && 'text-primary',
        tone === 'tertiary' && 'text-tertiary',
        tone === 'neutral' && 'text-on-surface',
        className,
      )}
    >
      {children}
    </span>
  );
}
