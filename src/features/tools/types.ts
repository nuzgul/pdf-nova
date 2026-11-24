import type { IconName } from '@/components/icons/paths';
import type { FeatureKey } from '@/lib/entitlements/features';

export type ToolCategoryId = 'organize' | 'edit' | 'ai' | 'convert' | 'security' | 'sign-forms' | 'create';

/**
 * Where the document is processed.
 * - local:  entirely in the browser (Web Worker). Files never leave the device.
 * - cloud:  requires the PDF NOVA backend + a configured processing provider.
 * - hybrid: a local path exists; some options need the backend.
 */
export type ProcessingMode = 'local' | 'cloud' | 'hybrid';

/**
 * Honest implementation status. Drives badges, the "not available" states and
 * whether the page is indexable (see lib/seo/indexing.ts).
 * - live:          works end-to-end today.
 * - needs-backend: UI + API contract exist; needs a server provider configured (see docs/BACKEND_REQUIRED.md).
 * - planned:       designed in Stitch, not implemented yet.
 */
type ToolStatus = 'live' | 'needs-backend' | 'planned';

/** Backend capability a cloud/hybrid tool depends on (matches services/* providers). */
export type BackendCapability = 'conversion' | 'ai' | 'signing';

/** Client workspace component that renders the tool (see features/tools/workspaces.tsx). */
export type WorkspaceKey =
  | 'create'
  | 'resume'
  | 'invoice'
  | 'compare'
  | 'form-builder'
  | 'merge'
  | 'split'
  | 'organize'
  | 'remove-blank'
  | 'crop'
  | 'resize'
  | 'page-numbers'
  | 'watermark'
  | 'pdf-to-image'
  | 'image-to-pdf'
  | 'scan'
  | 'pdf-to-text'
  | 'extract-images'
  | 'pdf-to-csv'
  | 'read-aloud'
  | 'metadata'
  | 'compress'
  | 'editor'
  | 'ocr'
  | 'pdf-to-word'
  | 'pdf-to-excel'
  | 'pdf-to-powerpoint'
  | 'translate'
  | 'security'
  | 'redact'
  | 'fill-form'
  | 'repair'
  | 'cloud-convert'
  | 'ai'
  | 'unavailable';

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolBenefit {
  icon: IconName;
  title: string;
  body: string;
}

export interface ToolDefinition {
  /** URL segment, e.g. "merge-pdf" → /merge-pdf. Never change once indexed (add a redirect). */
  slug: string;
  /** Display name, e.g. "Merge PDF". */
  name: string;
  /** Material Symbols icon name used in Stitch for this tool. */
  icon: IconName;
  category: ToolCategoryId;
  /** Entitlement key. Free/Pro badges are derived from the plan config, never hard-coded. */
  feature: FeatureKey;
  processing: ProcessingMode;
  status: ToolStatus;
  /** Required when processing is cloud/hybrid. */
  backend?: BackendCapability;
  workspace: WorkspaceKey;
  /** One-line card description. */
  summary: string;
  /** Card call-to-action label (Stitch: "Merge Files", "Split Pages" …). */
  cta: string;
  /** Accepted input, used by the dropzone `accept` attribute. */
  accept: string;
  /** Allow selecting multiple files. */
  multiple?: boolean;
  seo: {
    /** <title> without the brand suffix. Keep ≤ 50 chars. */
    title: string;
    /** Meta description, 120–160 chars. */
    description: string;
    h1: string;
    /** Opening paragraph shown under the H1. */
    intro: string;
  };
  howTo: string[];
  benefits: ToolBenefit[];
  faqs: ToolFaq[];
  /** Related tool slugs for contextual internal linking (3–5). */
  related: string[];
  /** Stitch screen folder in design/stitch/ that specifies this tool's UI. */
  stitchScreen?: string;
  /** Show on the homepage "Featured Document Utilities" grid (Stitch order). */
  featured?: number;
  /**
   * YouTube tutorial shown under the tool as a click-to-load poster (nothing from YouTube loads before the click),
   * with VideoObject data on the English page (English narration). Hidden while `youtubeId` is empty: fill it and
   * `uploadDate` once the video is public.
   */
  video?: {
    youtubeId: string;
    /** The video's own title and description, as on YouTube (English). */
    title: string;
    description: string;
    /** ISO 8601, e.g. 2026-11-13T18:00:00+01:00. */
    uploadDate: string;
    /** ISO 8601 duration, e.g. PT1M40S. */
    duration: string;
    /** Poster in public/ (also the VideoObject thumbnail). */
    poster: string;
  };
}

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  icon: IconName;
  description: string;
}
