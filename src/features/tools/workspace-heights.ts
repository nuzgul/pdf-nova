import type { CSSProperties } from 'react';

/**
 * Height (px) of each tool workspace's first screen, before any file is added: [phone (412 px wide), desktop
 * (1440 px)]. The loading placeholder reserves exactly this space, so the page content below does not jump
 * when the lazy workspace replaces it (CLS). Measured on the production build in English; tools missing here
 * (cloud tools not configured locally) use the placeholder's default 468 px.
 *
 * Update a row when a workspace's empty state changes height: `npm run build`, start the server, then run
 * `npx playwright test workspace-placeholder` — it prints the measured heights of the pages it checks.
 */
const WORKSPACE_HEIGHTS: Record<string, readonly [number, number]> = {
  'merge-pdf': [1281, 687],
  'split-pdf': [1112, 612],
  'extract-pdf-pages': [1028, 528],
  'organize-pdf': [376, 376],
  'rotate-pdf': [376, 376],
  'delete-pdf-pages': [376, 376],
  'remove-blank-pages': [960, 377],
  'compress-pdf': [1739, 680],
  'crop-pdf': [1226, 492],
  'resize-pdf': [928, 388],
  'protect-pdf': [1090, 512],
  'unlock-pdf': [796, 376],
  'redact-pdf': [1030, 456],
  'remove-pdf-metadata': [376, 376],
  'watermark-pdf': [1402, 652],
  'repair-pdf': [502, 376],
  'pdf-editor': [376, 376],
  'edit-pdf': [376, 376],
  'annotate-pdf': [376, 376],
  'sign-pdf': [376, 376],
  'fill-pdf-form': [376, 376],
  'add-page-numbers': [1720, 950],
  'add-header-footer': [1720, 950],
  'pdf-form-builder': [725, 637],
  'compare-pdf': [401, 229],
  'create-pdf': [1912, 890],
  'resume-builder': [1864, 858],
  'invoice-generator': [1864, 858],
  'pdf-to-word': [726, 402],
  'pdf-to-jpg': [1344, 570],
  'pdf-to-png': [1344, 588],
  'image-to-pdf': [1096, 560],
  'scan-to-pdf': [682, 410],
  'pdf-to-excel': [684, 376],
  'pdf-to-powerpoint': [764, 476],
  'pdf-to-text': [528, 376],
  'extract-pdf-images': [766, 442],
  'pdf-to-csv': [946, 640],
  'read-pdf-aloud': [752, 428],
  'ocr-pdf': [680, 492],
  'searchable-pdf': [680, 492],
};

/** CSS variables read by WorkspaceSkeleton (`--ws-h` below the lg breakpoint, `--ws-h-lg` from it). */
export function workspaceHeightStyle(slug: string): CSSProperties | undefined {
  const heights = WORKSPACE_HEIGHTS[slug];
  if (!heights) return undefined;
  return { '--ws-h': `${heights[0]}px`, '--ws-h-lg': `${heights[1]}px` } as CSSProperties;
}
