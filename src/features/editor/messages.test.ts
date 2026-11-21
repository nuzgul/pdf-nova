import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '@/i18n/messages/en/workspaces/editor';
import { checkEmbeddingFlags, validateUploadedFont } from '@/lib/pdf/font-validation';
import { IMAGE_ISSUE, IMAGE_REFUSED } from '@/lib/pdf/page-images';
import { KEPT } from '@/lib/pdf/remove-text';
import { fontErrorText, keptReason, styleWarningText } from './messages';

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

describe('English sentences that other code stores or throws', () => {
  it('kept reasons are the sentences remove-text.ts stores in a removal', () => {
    expect(en.kept).toEqual(KEPT);
  });

  it('kept-picture reasons are the sentences page-images.ts gives', () => {
    const { page, ...issues } = IMAGE_ISSUE;
    expect(page).toBe(KEPT.page);
    expect(en.keptPictures).toEqual({ ...issues, ...IMAGE_REFUSED });
  });

  it('font errors are the messages the font code throws', () => {
    expect(() => validateUploadedFont(new Uint8Array(4))).toThrow(en.fontErrors.fileSize);
    expect(() => checkEmbeddingFlags(0x0002)).toThrow(en.fontErrors.noEmbedding);
    expect(() => checkEmbeddingFlags(0x0004)).toThrow(en.fontErrors.previewOnly);
    const lib = source('../../lib/pdf/font-validation.ts');
    for (const key of [
      'tableDirectory',
      'woffDecode',
      'tooBigDecoded',
      'noPermissions',
      'woff2NotConverted',
      'woffNoSubset',
      'unsupportedType',
      'invalidTable',
      'permissionsTable',
    ] as const)
      expect(lib, key).toContain(en.fontErrors[key]);
    expect(source('../../lib/pdf/woff2.ts')).toContain(en.fontErrors.woff2Damaged);
    const worker = source('./font.worker.ts');
    expect(worker).toContain(en.fontErrors.structure);
    expect(worker).toContain(en.fontErrors.unreadable);
  });
});

describe('translating stored sentences', () => {
  const other = { ...en.kept, vertical: 'Texte vertical.', clip: 'Découpe.' };

  it('swaps a known sentence and leaves anything else alone', () => {
    expect(keptReason(KEPT.vertical, other)).toBe('Texte vertical.');
    expect(keptReason('Something else.', other)).toBe('Something else.');
  });

  it('translates every sentence of a joined text', () => {
    const t = { ...en.styleWarnings, colorUnmatched: 'A.', colorSpace: 'B.' };
    expect(styleWarningText(`${en.styleWarnings.colorUnmatched} ${en.styleWarnings.mixed}`, t)).toBe(
      `A. ${en.styleWarnings.mixed}`,
    );
  });

  it('translates a font error message', () => {
    const t = { ...en.fontErrors, unknownFont: 'Police inconnue.' };
    expect(fontErrorText('Unknown font.', t)).toBe('Police inconnue.');
    expect(fontErrorText('Some other failure', t)).toBe('Some other failure');
  });
});
