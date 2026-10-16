import 'server-only';
import type { BackendCapability } from '@/features/tools/types';
import { getServerEnv } from '@/lib/env';
import { resolveSoffice } from './conversion/soffice';

/**
 * Which backend capabilities this deployment has configured. Evaluated on the
 * server only (at build time for static pages, at request time for API routes).
 * Never expose the underlying env values — only these booleans.
 */
export function getCapabilities(): Record<BackendCapability, boolean> {
  const env = getServerEnv();
  return {
    conversion: Boolean(
      env.GOTENBERG_URL || resolveSoffice(env.LIBREOFFICE_PATH) || env.CLOUDCONVERT_API_KEY,
    ),
    ai: Boolean(env.ANTHROPIC_API_KEY || env.GROQ_API_KEY),
    ocr: Boolean(env.PROCESSING_SERVICE_URL),
    'pdf-security': Boolean(env.PROCESSING_SERVICE_URL),
    repair: Boolean(env.PROCESSING_SERVICE_URL),
    signing: Boolean(env.SIGNING_SERVICE_URL),
  };
}

export function isCapabilityConfigured(capability: BackendCapability): boolean {
  return getCapabilities()[capability];
}
