import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { buttonClasses } from '@/components/ui/Button';
import type { ToolDefinition } from '../types';

/**
 * Honest placeholder for tools that are designed (Stitch) but not usable in
 * this deployment — either not implemented yet or waiting for a backend
 * provider. Server-rendered, no JavaScript. Never fakes a result.
 */
export function UnavailableWorkspace({
  tool,
  alternatives,
  setup = [],
}: {
  tool: ToolDefinition;
  /** Working tools to suggest instead. */
  alternatives: ToolDefinition[];
  /** Development only: how to enable this tool on this machine. */
  setup?: string[];
}) {
  const needsBackend = tool.status === 'needs-backend';
  return (
    <div className="mx-auto max-w-[1720px] px-4 py-6 sm:px-6">
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest px-6 py-12 text-center shadow-sm">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container-high text-primary shadow-inner">
          {needsBackend ? <Icon name="cloud_sync" size={34} /> : <Icon name="construction" size={34} />}
        </span>
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="text-headline-sm text-on-surface">
            {tool.name} {needsBackend ? 'is not available yet' : 'is coming soon'}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {needsBackend
              ? `${tool.name} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.`
              : `${tool.name} is planned but not implemented yet. You can use the available tools below today.`}
          </p>
        </div>
        {setup.length > 0 && (
          <div className="w-full max-w-2xl rounded-xl border border-dashed border-primary-container/40 bg-primary-fixed/30 p-4 text-left">
            <p className="text-label-md font-semibold text-on-surface">
              Developer setup — shown only in <code>next dev</code>
            </p>
            <ol className="mt-2 list-decimal space-y-1 ps-5 text-body-sm text-on-surface-variant">
              {setup.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}
        {alternatives.length > 0 && (
          <div className="flex flex-col items-center gap-2 pt-2">
            <p className="text-label-md text-on-surface-variant">Available today</p>
            <ul className="flex flex-wrap justify-center gap-2">
              {alternatives.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/${t.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2 text-label-md font-semibold text-primary transition-colors hover:bg-primary-container hover:text-on-primary"
                  >
                    <Icon name={t.icon} size={18} />
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link href="/tools" className={buttonClasses({ variant: 'tonal', size: 'sm', className: 'mt-2' })}>
          Browse all tools
        </Link>
      </div>
    </div>
  );
}
