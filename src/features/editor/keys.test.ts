import { describe, expect, it } from 'vitest';
import { keyBelongsToControl } from './keys';

/** An element whose `closest` matches the selectors it is inside (each listed as written in keys.ts). */
function el(tagName: string, inside: string[] = []) {
  return {
    tagName,
    isContentEditable: false,
    closest: (selectors: string) => selectors.split(',').some((s) => inside.includes(s.trim())) || null,
  } as unknown as Element;
}
const key = (target: Element | null, k: string, mod = false) => ({
  key: k,
  ctrlKey: mod,
  metaKey: false,
  defaultPrevented: false,
  target,
});
const noDialog = { querySelector: () => null };
const modal = { querySelector: () => ({}) as Element };

describe('keyBelongsToControl', () => {
  const page = el('svg');
  const inspectorButton = el('BUTTON', ['[data-inspector]', 'button']);
  const fontRow = el('BUTTON', ['[data-inspector]', '[role=listbox]', 'button']);
  const download = el('BUTTON', ['button']);

  it('keeps Delete, arrows, Enter and Escape on the page and the body as editor shortcuts', () => {
    for (const k of ['Delete', 'Backspace', 'ArrowUp', 'Enter', 'Escape', 'z'])
      for (const target of [page, el('BODY')])
        expect(keyBelongsToControl(key(target, k), noDialog)).toBe(false);
  });

  it('leaves Enter and Space to a focused button outside the Inspector', () => {
    expect(keyBelongsToControl(key(download, 'Enter'), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(download, ' '), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(download, 'Delete'), noDialog)).toBe(false);
  });

  it('leaves every Inspector key to it except undo and redo', () => {
    for (const k of ['Enter', 'ArrowDown', 'Escape', 'Delete'])
      expect(keyBelongsToControl(key(inspectorButton, k), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(inspectorButton, 'z', true), noDialog)).toBe(false);
    expect(keyBelongsToControl(key(inspectorButton, 'Y', true), noDialog)).toBe(false);
  });

  it('leaves arrows and Escape to a font list and every key to an open dialog', () => {
    expect(keyBelongsToControl(key(fontRow, 'ArrowUp'), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(fontRow, 'Escape'), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(el('BUTTON', ['dialog', 'button']), 'Delete'), noDialog)).toBe(true);
    // The unsaved-changes dialog is open: Delete does not remove the selected object behind it.
    expect(keyBelongsToControl(key(page, 'Delete'), modal)).toBe(true);
  });

  it('ignores keys a control already handled and keys typed in fields', () => {
    expect(keyBelongsToControl({ ...key(page, 'ArrowDown'), defaultPrevented: true }, noDialog)).toBe(true);
    expect(keyBelongsToControl(key(el('TEXTAREA'), 'Delete'), noDialog)).toBe(true);
  });

  it('leaves a key alone when the focused control was removed while handling it (a list closing on Escape)', () => {
    const removedRow = Object.assign(el('BUTTON', ['button']), { isConnected: false });
    expect(keyBelongsToControl(key(removedRow, 'Escape'), noDialog)).toBe(true);
    expect(keyBelongsToControl(key(removedRow, 'ArrowUp'), noDialog)).toBe(true);
  });
});
