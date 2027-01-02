'use client';
import { useState } from 'react';
import { getActiveDocument, useDocumentChanges } from '@/lib/files/document-session';

/** Settings/edits stay lightweight; only a successfully produced PDF advances the revision. */
export function useOperationSession(
  key: string,
  enabled: boolean,
  save: () => Promise<unknown>,
  initiallyDirty = false,
) {
  const [saved, setSaved] = useState(initiallyDirty ? '' : key);
  useDocumentChanges({
    dirty: enabled && key !== saved,
    save: async () => {
      const before = getActiveDocument()?.revision;
      await save();
      const success = getActiveDocument()?.revision !== before;
      if (success) setSaved(key);
      return success;
    },
  });
  return () => setSaved(key);
}
