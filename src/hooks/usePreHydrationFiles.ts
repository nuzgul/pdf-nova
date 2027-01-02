'use client';

import { useEffect, useRef, type RefObject } from 'react';

/**
 * Server-rendered file inputs are clickable before React hydrates. If someone
 * picks files in that window (slow connection, fast user), the change event
 * fires before any handler is attached and the selection would be lost.
 * On mount, hand any already-selected files to `onFiles` and reset the input.
 */
export function usePreHydrationFiles(
  inputRef: RefObject<HTMLInputElement | null>,
  onFiles: (files: FileList) => void,
): void {
  const handler = useRef(onFiles);
  useEffect(() => {
    handler.current = onFiles;
  });
  useEffect(() => {
    const input = inputRef.current;
    if (input?.files?.length) {
      handler.current(input.files);
      input.value = '';
    }
  }, [inputRef]);
}
