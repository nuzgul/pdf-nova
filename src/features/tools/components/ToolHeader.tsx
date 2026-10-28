import { Icon } from '@/components/icons/Icon';
import { getT } from '@/i18n/server';
import { toolTier } from '../registry';
import type { ToolCategory, ToolDefinition } from '../types';

/**
 * Compact tool identity: icon, small category label and the tool's title. The page header renders it as the
 * H1; the open document's file toolbar (SourceFileCard) shows the same block, `as="p"`, left of the file name.
 * `tool` and `category` are localized.
 */
export function ToolIdentity({
  tool,
  category,
  as: Title = 'p',
}: {
  tool: ToolDefinition;
  category: ToolCategory;
  as?: 'h1' | 'p';
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-on-primary-fixed-variant">
        <Icon name={tool.icon} size={18} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] leading-3 font-semibold tracking-[0.08em] text-primary uppercase">
          {category.name}
        </span>
        <Title className="text-title-sm leading-5 text-on-surface">{tool.seo.h1}</Title>
      </div>
    </div>
  );
}

/**
 * Shared header of every tool page: one compact row instead of a marketing hero, so the tool gets the screen.
 * Hidden (kept for screen readers) once a document is open, when the file toolbar carries the identity
 * (globals.css `.tool-page:has([data-tool-identity])`). Breadcrumb, intro and chips are in ToolSeoContent.
 */
export async function ToolHeader({
  tool,
  category,
  available,
}: {
  tool: ToolDefinition;
  category: ToolCategory;
  available: boolean;
}) {
  const { m } = await getT();
  return (
    <div className="tool-header mx-auto flex max-w-[1720px] items-center gap-3 px-4 pt-4 sm:px-6">
      <ToolIdentity tool={tool} category={category} as="h1" />
      {available && toolTier(tool) === 'pro' && (
        <span className="shrink-0 rounded-full bg-primary-fixed px-2 py-0.5 text-label-sm text-primary">
          {m.toolPage.chips.pro}
        </span>
      )}
      {!available && (
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-label-sm text-amber-800">
          <Icon name="schedule" size={14} />
          {m.toolPage.chips.notAvailable}
        </span>
      )}
    </div>
  );
}
