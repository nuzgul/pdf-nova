'use client';

import dynamic from 'next/dynamic';
import { useEffect, type ComponentType } from 'react';
import { recordToolVisit } from '@/lib/preferences/recent-tools';
import type { WorkspaceKey } from './types';
import type { WorkspaceProps } from './workspace-props';
import { WorkspaceSkeleton } from './components/WorkspaceSkeleton';

/**
 * Per-tool code splitting. Each workspace is a separate client chunk loaded
 * only on its own tool page — /merge-pdf never downloads the split, image or
 * AI workspaces. (next/dynamic must be called from a Client Component for
 * automatic splitting; see node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md.)
 * Heavy libraries (pdf-lib, pdf.js) are loaded later still, on first use.
 */
const loading = () => <WorkspaceSkeleton />;

const WORKSPACES: Partial<Record<WorkspaceKey, ComponentType<WorkspaceProps>>> = {
  'form-builder': dynamic(() => import('@/features/forms/FormBuilderWorkspace'), { loading }),
  compare: dynamic(() => import('@/features/compare/CompareWorkspace'), { loading }),
  create: dynamic(() => import('@/features/create/CreateWorkspace'), { loading }),
  merge: dynamic(() => import('@/features/merge/MergeWorkspace'), { loading }),
  split: dynamic(() => import('@/features/split/SplitWorkspace'), { loading }),
  organize: dynamic(() => import('@/features/organize/OrganizeWorkspace'), { loading }),
  'pdf-to-image': dynamic(() => import('@/features/pdf-to-image/PdfToImageWorkspace'), { loading }),
  'image-to-pdf': dynamic(() => import('@/features/image-to-pdf/ImageToPdfWorkspace'), { loading }),
  'page-numbers': dynamic(() => import('@/features/page-numbers/PageNumbersWorkspace'), { loading }),
  watermark: dynamic(() => import('@/features/watermark/WatermarkWorkspace'), { loading }),
  compress: dynamic(() => import('@/features/compress/CompressWorkspace'), { loading }),
  crop: dynamic(() => import('@/features/crop/CropWorkspace'), { loading }),
  resize: dynamic(() => import('@/features/resize/ResizeWorkspace'), { loading }),
  'remove-blank': dynamic(() => import('@/features/remove-blank/RemoveBlankWorkspace'), { loading }),
  'pdf-to-text': dynamic(() => import('@/features/pdf-to-text/PdfToTextWorkspace'), { loading }),
  metadata: dynamic(() => import('@/features/metadata/MetadataWorkspace'), { loading }),
  editor: dynamic(() => import('@/features/editor/EditorWorkspace'), { loading }),
  ocr: dynamic(() => import('@/features/ocr/OcrWorkspace'), { loading }),
  'pdf-to-word': dynamic(() => import('@/features/pdf-to-word/PdfToWordWorkspace'), { loading }),
  'pdf-to-excel': dynamic(() => import('@/features/pdf-to-excel/PdfToExcelWorkspace'), { loading }),
  translate: dynamic(() => import('@/features/translate/TranslateWorkspace'), { loading }),
  'pdf-to-powerpoint': dynamic(() => import('@/features/pdf-to-powerpoint/PdfToPowerPointWorkspace'), {
    loading,
  }),
  security: dynamic(() => import('@/features/security/SecurityWorkspace'), { loading }),
  redact: dynamic(() => import('@/features/redact/RedactWorkspace'), { loading }),
  'fill-form': dynamic(() => import('@/features/forms/FillFormWorkspace'), { loading }),
  repair: dynamic(() => import('@/features/repair/RepairWorkspace'), { loading }),
  // Cloud tools: only reachable when their provider is configured (see lib/seo/indexing.ts).
  'cloud-convert': dynamic(() => import('@/features/cloud/CloudConvertWorkspace'), { loading }),
  'cloud-process': dynamic(() => import('@/features/cloud/CloudProcessWorkspace'), { loading }),
  ai: dynamic(() => import('@/features/cloud/AiWorkspace'), { loading }),
};

export function ToolWorkspace({ workspace, ...props }: WorkspaceProps & { workspace: WorkspaceKey }) {
  const Workspace = WORKSPACES[workspace];
  // "Recently used" on the dashboard — slug + time only, in this browser (see Settings).
  useEffect(() => recordToolVisit(props.slug), [props.slug]);
  if (!Workspace) return null;
  return <Workspace {...props} />;
}

export function hasClientWorkspace(workspace: WorkspaceKey): boolean {
  return workspace in WORKSPACES;
}
