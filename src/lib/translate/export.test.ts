import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { translationDocx } from './export';

describe('translation export', () => {
  it('writes a Word file without characters XML cannot hold', async () => {
    const blob = await translationDocx(
      [{ page: 1, markup: '# Ti\u0001tle\n\n- it\u001fem\n\nBo￾dy \ud800ok & <done> 😀' }],
      {
        title: 'Report\u0002',
        language: { code: 'fr', name: 'French', native: 'Français' },
      },
    );
    const zip = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    const xml = strFromU8(zip['word/document.xml']) + strFromU8(zip['docProps/core.xml']);
    expect(xml).toContain('Title');
    expect(xml).toContain('item');
    expect(xml).toContain('Body ok &amp; &lt;done&gt; 😀');
    expect(xml).not.toMatch(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/);
    expect(xml).not.toMatch(/[\ud800-\udfff]/u);
  });
});
