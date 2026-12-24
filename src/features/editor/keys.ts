/** A field the visitor types in: its keys are never editor shortcuts. */
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
  );
}

type KeyLike = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'defaultPrevented' | 'target'>;

/**
 * Whether a key belongs to the focused control rather than to the editor's page shortcuts (Delete, arrows,
 * Enter, Escape, undo): a field, an open dialog, a list, the Inspector, or Enter/Space on a button or link.
 * Keys on the page itself or the body stay shortcuts.
 */
export function keyBelongsToControl(e: KeyLike, doc: Pick<Document, 'querySelector'> = document): boolean {
  if (e.defaultPrevented || isTyping(e.target) || doc.querySelector('dialog:modal, [aria-modal="true"]'))
    return true;
  const el = e.target as Element | null;
  if (!el?.closest) return false;
  // The control that had focus was removed while handling this key (a list closing on Escape): it was its key.
  if (el.isConnected === false) return true;
  if (el.closest('dialog, [role=dialog], [role=listbox], [role=option], [role=menu]')) return true;
  // Undo and redo still work after pressing an Inspector button; its other keys are the Inspector's.
  if (el.closest('[data-inspector]')) return !((e.ctrlKey || e.metaKey) && /^[yz]$/i.test(e.key));
  return (e.key === 'Enter' || e.key === ' ') && !!el.closest('button, a[href]');
}
