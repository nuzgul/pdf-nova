import type { FeatureKey } from '@/lib/entitlements/features';

/** Serializable props every client tool workspace receives from the server page. */
export interface WorkspaceProps {
  slug: string;
  name: string;
  /** Dropzone `accept` attribute. */
  accept: string;
  multiple: boolean;
  /** A cloud conversion provider for this tool is configured (server-side check). */
  cloudProvider?: boolean;
  /** The plan feature that unlocks this tool (the server still checks it on every request). */
  feature?: FeatureKey;
}
