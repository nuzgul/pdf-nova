/**
 * In-memory hand-off of files between pages during client-side navigation
 * (e.g. the homepage dropzone → /merge-pdf). Files never leave the tab: this
 * is a module-level variable, cleared as soon as the target tool reads it.
 */
let pending: { files: File[]; target: string } | null = null;

export function handOffFiles(target: string, files: File[]): void {
  pending = { files, target };
}

export function clearHandedOffFiles() {
  pending = null;
}

/** Whether files wait for `target`, without taking them. */
export function hasHandedOffFiles(target: string): boolean {
  return pending?.target === target;
}

/** Returns and clears files handed off to `target` (a tool slug). */
export function takeHandedOffFiles(target: string): File[] {
  if (!pending || pending.target !== target) return [];
  const { files } = pending;
  pending = null;
  return files;
}
