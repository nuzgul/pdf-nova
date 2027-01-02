import type { ReactNode } from 'react';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { Badge } from '@/components/ui/Badge';

/** A titled card on the account page (same look as the Settings cards). */
export function Card({
  id,
  title,
  description,
  icon,
  badge,
  children,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  /** Material Symbols path data (`ic_*` from '@/components/icons/paths'). */
  icon: string;
  /** Short status chip such as "Not available yet". */
  badge?: string;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
    >
      <header className="mb-4 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
          <SvgIcon d={icon} size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`${id}-heading`}
            className="flex flex-wrap items-center gap-2 text-headline-sm text-on-surface"
          >
            {title}
            {badge && <Badge tone="neutral">{badge}</Badge>}
          </h2>
          {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}
