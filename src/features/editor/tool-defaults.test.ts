import { describe, expect, it } from 'vitest';
import type { EditorObject, TextObject } from '@/lib/pdf/editor-model';
import { applyToolDefaults, initialToolDefaults } from './tool-defaults';

describe('applyToolDefaults', () => {
  it('copies text style but never the ties of a replaced text to the original PDF text', () => {
    const replaced: TextObject = {
      ...(initialToolDefaults().text as TextObject),
      size: 10.5,
      weight: 300,
      fill: { space: 'cmyk', comps: [0, 1, 1, 0] },
      pdfFont: { descriptorId: '12 0 R', resourceName: 'F1', objectRef: '12 0 R', path: [] },
      coverId: 'cover-1',
      removal: { method: 'cover' },
      sourceFont: 'ABCDEE+Arial-BoldMT',
      styleWarning: 'Original font: Arial Bold.',
    };
    const fresh = { ...(initialToolDefaults().text as TextObject), id: 'new', x: 5, y: 6, text: 'Hi' };
    const out = applyToolDefaults(fresh, replaced) as TextObject;
    expect(out).toMatchObject({ id: 'new', x: 5, y: 6, text: 'Hi', size: 10.5, weight: 300 });
    for (const key of ['fill', 'pdfFont', 'coverId', 'removal', 'sourceFont', 'styleWarning'] as const)
      expect(out[key], key).toBeUndefined();
  });

  it('still copies a shape fill colour', () => {
    const defaults = { ...initialToolDefaults().rect!, fill: '#ff0000' } as EditorObject;
    const rect = { ...initialToolDefaults().rect!, id: 'r', fill: null } as EditorObject;
    expect(applyToolDefaults(rect, defaults)).toMatchObject({ id: 'r', fill: '#ff0000' });
  });
});
