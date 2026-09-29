import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/utils/cn';
import { getCategory, toolTier } from '../registry';
import type { ToolDefinition } from '../types';

const PROCESSING_LABEL = {
  local: { icon: 'bolt', text: 'Runs in your browser' },
  hybrid: { icon: 'sync_alt', text: 'Browser + secure cloud' },
  cloud: { icon: 'cloud_upload', text: 'Secure cloud processing' },
} as const;

/** Row for the Stitch "All Tools — List" view. */
export function ToolListRow({ tool, available }: { tool: ToolDefinition; available: boolean }) {
  const tier = toolTier(tool);
  const pro = tier === 'pro';
  const processing = PROCESSING_LABEL[tool.processing];
  return (
    <div className="group relative grid grid-cols-[1fr_auto] items-center gap-3 border-b border-surface-container-low px-4 py-3 transition-colors last:border-b-0 hover:bg-surface md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.6fr)_4rem_7rem]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-primary">
          <Icon name={tool.icon} size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="text-title-sm text-on-surface">
            <Link href={`/${tool.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-container">
              {tool.name}
            </Link>
          </h3>
          <p className="truncate text-body-sm text-on-surface-variant">{tool.summary}</p>
        </div>
      </div>
      <span className="hidden w-fit items-center gap-1 rounded-lg bg-surface-container-low px-2 py-1 text-label-sm text-on-surface-variant md:inline-flex">
        <Icon name={getCategory(tool.category).icon} size={14} />
        {getCategory(tool.category).name.split(' ')[0]}
      </span>
      <span className="hidden flex-col gap-0.5 text-label-sm text-on-surface md:flex">
        <span className="flex items-center gap-1">
          <Icon name={processing.icon} size={14} className="text-tertiary" />
          {processing.text}
        </span>
        <span className="text-on-surface-variant">{available ? 'Available now' : 'Coming soon'}</span>
      </span>
      <span
        className={cn(
          'hidden w-fit rounded-md px-2 py-0.5 text-label-sm md:inline-block',
          pro ? 'bg-primary-fixed text-primary' : 'bg-surface-container-low text-on-surface',
        )}
      >
        {pro ? 'Pro' : 'Free'}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex items-center justify-self-end gap-1 rounded-xl px-3 py-1.5 text-label-md font-semibold transition-colors',
          pro
            ? 'bg-primary-container text-on-primary group-hover:bg-secondary-container'
            : 'bg-primary-fixed/50 text-primary group-hover:bg-primary-fixed',
        )}
      >
        {pro ? 'Run' : 'Launch'}{' '}
        {pro ? <Icon name="play_arrow" size={16} /> : <Icon name="arrow_forward" size={16} />}
      </span>
    </div>
  );
}
