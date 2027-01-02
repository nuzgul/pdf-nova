import type { ReactNode } from 'react';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';

/** Stitch studio card: bg-surface-container-lowest p-3 rounded-xl shadow-sm. */
export function StudioPanel({
  title,
  icon,
  badge,
  headingLevel = 'h2',
  children,
  className,
  actions,
}: {
  title?: ReactNode;
  /** Path data from '@/components/icons/paths'. */
  icon?: string;
  badge?: ReactNode;
  headingLevel?: 'h2' | 'h3';
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <div
      className={cn('flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm', className)}
    >
      {(title || badge || actions) && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {icon && <SvgIcon d={icon} size={20} className="text-primary" />}
            {title && <Heading className="truncate text-title-sm text-on-surface">{title}</Heading>}
          </div>
          {actions}
          {badge}
        </div>
      )}
      {children}
    </div>
  );
}

/** Uppercase section label (Stitch font-section-header). */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('text-section-header tracking-wider text-on-surface-variant uppercase', className)}>
      {children}
    </span>
  );
}

/** Small rounded chip used for counts ("6 items"). */
export function CountChip({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 rounded bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
      {children}
    </span>
  );
}
