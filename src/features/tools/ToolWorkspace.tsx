'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { withBasePath } from '@/config/base-path';
import { ToolRunContext } from '@/features/analytics/beacon';
import type { WorkspaceMessages } from '@/i18n/messages/en/workspaces';
import { useI18n } from '@/i18n/client';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { recordToolVisit } from '@/lib/preferences/recent-tools';
import { ToolIdentityContext } from '@/features/workspace/tool-identity';
import type { WorkspaceKey } from './types';
import type { WorkspaceProps } from './workspace-props';
import { ToolMaintenance } from './components/ToolMaintenance';
import { WorkspaceSkeleton } from './components/WorkspaceSkeleton';

/**
 * Per-tool code splitting. Each workspace is a separate client chunk loaded
 * only on its own tool page — /merge-pdf never downloads the split, image or
 * AI workspaces. (next/dynamic must be called from a Client Component for
 * automatic splitting; see node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md.)
 * Heavy libraries (pdf-lib, pdf.js) are loaded later still, on first use.
 *
 * Workspaces render in the browser only (`ssr: false`): the skeleton shows
 * until the controls actually work, so nothing typed or picked before the page
 * became interactive is silently ignored. The tool's heading, how-to and FAQ
 * stay server-rendered for SEO.
 */
const loading = () => <WorkspaceSkeleton />;

const WORKSPACES: Partial<Record<WorkspaceKey, ComponentType<WorkspaceProps>>> = {
  'form-builder': dynamic(() => import('@/features/forms/FormBuilderWorkspace'), { loading, ssr: false }),
  compare: dynamic(() => import('@/features/compare/CompareWorkspace'), { loading, ssr: false }),
  create: dynamic(() => import('@/features/create/CreateWorkspace'), { loading, ssr: false }),
  resume: dynamic(() => import('@/features/resume/ResumeWorkspace'), { loading, ssr: false }),
  invoice: dynamic(() => import('@/features/invoice/InvoiceWorkspace'), { loading, ssr: false }),
  merge: dynamic(() => import('@/features/merge/MergeWorkspace'), { loading, ssr: false }),
  split: dynamic(() => import('@/features/split/SplitWorkspace'), { loading, ssr: false }),
  organize: dynamic(() => import('@/features/organize/OrganizeWorkspace'), { loading, ssr: false }),
  'pdf-to-image': dynamic(() => import('@/features/pdf-to-image/PdfToImageWorkspace'), {
    loading,
    ssr: false,
  }),
  'image-to-pdf': dynamic(() => import('@/features/image-to-pdf/ImageToPdfWorkspace'), {
    loading,
    ssr: false,
  }),
  scan: dynamic(() => import('@/features/scan/ScanWorkspace'), { loading, ssr: false }),
  'page-numbers': dynamic(() => import('@/features/page-numbers/PageNumbersWorkspace'), {
    loading,
    ssr: false,
  }),
  watermark: dynamic(() => import('@/features/watermark/WatermarkWorkspace'), { loading, ssr: false }),
  compress: dynamic(() => import('@/features/compress/CompressWorkspace'), { loading, ssr: false }),
  crop: dynamic(() => import('@/features/crop/CropWorkspace'), { loading, ssr: false }),
  resize: dynamic(() => import('@/features/resize/ResizeWorkspace'), { loading, ssr: false }),
  'remove-blank': dynamic(() => import('@/features/remove-blank/RemoveBlankWorkspace'), {
    loading,
    ssr: false,
  }),
  'pdf-to-text': dynamic(() => import('@/features/pdf-to-text/PdfToTextWorkspace'), { loading, ssr: false }),
  'extract-images': dynamic(() => import('@/features/extract-images/ExtractImagesWorkspace'), {
    loading,
    ssr: false,
  }),
  'pdf-to-csv': dynamic(() => import('@/features/pdf-to-csv/PdfToCsvWorkspace'), { loading, ssr: false }),
  'read-aloud': dynamic(() => import('@/features/read-aloud/ReadAloudWorkspace'), { loading, ssr: false }),
  metadata: dynamic(() => import('@/features/metadata/MetadataWorkspace'), { loading, ssr: false }),
  editor: dynamic(() => import('@/features/editor/EditorEntry'), { loading, ssr: false }),
  ocr: dynamic(() => import('@/features/ocr/OcrWorkspace'), { loading, ssr: false }),
  'pdf-to-word': dynamic(() => import('@/features/pdf-to-word/PdfToWordWorkspace'), { loading, ssr: false }),
  'pdf-to-excel': dynamic(() => import('@/features/pdf-to-excel/PdfToExcelWorkspace'), {
    loading,
    ssr: false,
  }),
  translate: dynamic(() => import('@/features/translate/TranslateWorkspace'), { loading, ssr: false }),
  'pdf-to-powerpoint': dynamic(() => import('@/features/pdf-to-powerpoint/PdfToPowerPointWorkspace'), {
    loading,
    ssr: false,
  }),
  security: dynamic(() => import('@/features/security/SecurityWorkspace'), { loading, ssr: false }),
  redact: dynamic(() => import('@/features/redact/RedactWorkspace'), { loading, ssr: false }),
  'fill-form': dynamic(() => import('@/features/forms/FillFormWorkspace'), { loading, ssr: false }),
  repair: dynamic(() => import('@/features/repair/RepairWorkspace'), { loading, ssr: false }),
  // Cloud tools: only reachable when their provider is configured (see lib/seo/indexing.ts).
  'cloud-convert': dynamic(() => import('@/features/cloud/CloudConvertWorkspace'), { loading, ssr: false }),
  ai: dynamic(() => import('@/features/cloud/AiWorkspace'), { loading, ssr: false }),
};

export function ToolWorkspace({
  workspace,
  messages,
  identity,
  ...props
}: WorkspaceProps & {
  workspace: WorkspaceKey;
  /** Compact tool identity (server-rendered) for the file toolbar; see features/workspace/tool-identity. */
  identity?: ReactNode;
  /** This workspace's strings in the page language (undefined on English pages); see i18n/workspace.tsx. */
  messages?: Partial<WorkspaceMessages>;
}) {
  const Workspace = WORKSPACES[workspace];
  const { m } = useI18n();
  // "Recently used" on the dashboard — slug + time only, in this browser (see Settings).
  useEffect(() => recordToolVisit(props.slug), [props.slug]);
  // Admin switches (maintenance, operational notice): the page is regenerated when a tool is switched off,
  // and this runtime check covers a page cached before that. The server APIs enforce the same switches.
  const [status, setStatus] = useState<{ disabled: string | null; notice: string | null } | null>(null);
  useEffect(() => {
    let active = true;
    fetch(withBasePath(`/api/tool-status?slug=${encodeURIComponent(props.slug)}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => active && data && setStatus(data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [props.slug]);
  if (!Workspace) return null;
  return (
    <WorkspaceMessagesProvider messages={messages}>
      {status?.notice && (
        <p role="status" className="mx-auto mt-3 max-w-[1720px] px-4 sm:px-6">
          <span className="block rounded-xl bg-secondary-fixed px-3 py-2 text-body-sm text-on-secondary-fixed">
            {status.notice}
          </span>
        </p>
      )}
      {status && status.disabled !== null ? (
        <ToolMaintenance title={m.workspace.maintenance.title} note={status.disabled} />
      ) : (
        <ToolRunContext value={props.slug}>
          <ToolIdentityContext value={identity}>
            <Workspace {...props} />
          </ToolIdentityContext>
        </ToolRunContext>
      )}
    </WorkspaceMessagesProvider>
  );
}

export function hasClientWorkspace(workspace: WorkspaceKey): boolean {
  return workspace in WORKSPACES;
}
