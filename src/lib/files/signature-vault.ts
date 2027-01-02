import { createLocalStore } from '@/lib/storage/local-store';

/** Saved signatures (opt-in, this browser only): PNG data URLs. */
export const signatureVault = createLocalStore<string[]>(
  'pdfnow:signatures',
  (raw) =>
    Array.isArray(raw)
      ? raw
          .filter((s): s is string => typeof s === 'string' && s.startsWith('data:image/png;base64,'))
          .slice(0, 5)
      : [],
  [],
);
