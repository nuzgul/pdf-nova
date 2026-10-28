import path from 'node:path';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import type { QpdfInstance, QpdfLoader } from './engine';
import { inspect, protect, SecurityError, unlock } from './security';

// Real qpdf (WASM) from node_modules — the same build the browser worker uses.
const dist = path.resolve('node_modules/@neslinesli93/qpdf-wasm/dist');
const load: QpdfLoader = async () => {
  const { default: createModule } = (await import(path.join(dist, 'qpdf.js'))) as {
    default: (opts: object) => Promise<QpdfInstance>;
  };
  return createModule({ noInitialRun: true, locateFile: () => path.join(dist, 'qpdf.wasm') });
};

async function samplePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage().drawText('Salary review 2027', { x: 50, y: 700, size: 14, font });
  doc.addPage();
  return doc.save();
}

async function pdfjsOpens(bytes: Uint8Array, password?: string): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice(), password }).promise;
  const text = (await (await doc.getPage(1)).getTextContent()).items
    .map((i) => ('str' in i ? i.str : ''))
    .join('');
  await doc.loadingTask.destroy();
  return text;
}

const code = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof SecurityError ? e.code : String(e)),
  );

describe('qpdf protect / unlock', { timeout: 60_000 }, () => {
  it('protects with AES-256: other readers need the password, and it opens with it', async () => {
    const out = await protect(load, await samplePdf(), {
      userPassword: 'correct horse',
      printing: 'full',
      copying: true,
      editing: true,
    });
    await expect(pdfjsOpens(out)).rejects.toMatchObject({ name: 'PasswordException' });
    await expect(pdfjsOpens(out, 'wrong')).rejects.toMatchObject({ name: 'PasswordException' });
    expect(await pdfjsOpens(out, 'correct horse')).toContain('Salary review 2027');
    const info = await inspect(load, out, 'correct horse');
    expect(info).toMatchObject({ encrypted: true, requiresPassword: true, revision: 6, restricted: false });
    // No plaintext of the page content survives in the file.
    expect(Buffer.from(out).toString('latin1')).not.toContain('Salary review');
  });

  it('applies permissions with a separate owner password', async () => {
    const out = await protect(load, await samplePdf(), {
      userPassword: 'open-me',
      ownerPassword: 'owner-only',
      printing: 'low',
      copying: false,
      editing: false,
    });
    const info = await inspect(load, out, 'open-me');
    expect(info.supplied).toBe('user');
    expect(info.permissions).toMatchObject({
      'print low resolution': true,
      'print high resolution': false,
      'extract for any purpose': false,
      'modify anything': false,
    });
    expect((await inspect(load, out, 'owner-only')).supplied).toBe('owner');
  });

  it('requires a distinct owner password for restrictions and refuses already-protected files', async () => {
    const pdf = await samplePdf();
    expect(
      await code(protect(load, pdf, { userPassword: 'a', printing: 'none', copying: true, editing: true })),
    ).toBe('INVALID_INPUT');
    expect(
      await code(
        protect(load, pdf, {
          userPassword: 'a',
          ownerPassword: 'a',
          printing: 'full',
          copying: false,
          editing: true,
        }),
      ),
    ).toBe('INVALID_INPUT');
    const once = await protect(load, pdf, {
      userPassword: 'a',
      printing: 'full',
      copying: true,
      editing: true,
    });
    expect(
      await code(protect(load, once, { userPassword: 'b', printing: 'full', copying: true, editing: true })),
    ).toBe('ALREADY_ENCRYPTED');
  });

  it('unlocks only with the correct password and never lifts restrictions without the owner password', async () => {
    const pdf = await samplePdf();
    const simple = await protect(load, pdf, {
      userPassword: 'pässwörd ✓',
      printing: 'full',
      copying: true,
      editing: true,
    });
    expect(await code(unlock(load, simple, 'nope'))).toBe('WRONG_PASSWORD');
    expect(await code(unlock(load, simple, ''))).toBe('WRONG_PASSWORD');
    const opened = await unlock(load, simple, 'pässwörd ✓');
    expect(await pdfjsOpens(opened)).toContain('Salary review 2027');
    expect((await PDFDocument.load(opened)).getPageCount()).toBe(2);

    const restricted = await protect(load, pdf, {
      userPassword: 'reader',
      ownerPassword: 'author',
      printing: 'none',
      copying: false,
      editing: false,
    });
    expect(await code(unlock(load, restricted, 'reader'))).toBe('OWNER_PASSWORD_REQUIRED');
    expect(await code(unlock(load, restricted, 'wrong'))).toBe('WRONG_PASSWORD');
    const full = await unlock(load, restricted, 'author');
    expect((await inspect(load, full)).encrypted).toBe(false);
  });

  it('keeps permission-only files locked without the owner password', async () => {
    const pdf = await samplePdf();
    // Owner-password-only file (opens freely, printing blocked): made with qpdf directly.
    const { runQpdf } = await import('./engine');
    const run = await runQpdf(
      load,
      [
        '--encrypt',
        '--user-password=',
        '--owner-password=boss',
        '--bits=256',
        '--print=none',
        '--',
        '/in.pdf',
        '/out.pdf',
      ],
      pdf,
    );
    const ownerOnly = run.output!;
    expect((await inspect(load, ownerOnly)).requiresPassword).toBe(false);
    expect(await code(unlock(load, ownerOnly, ''))).toBe('OWNER_PASSWORD_REQUIRED');
    expect(await code(unlock(load, ownerOnly, 'guess'))).toBe('WRONG_PASSWORD');
    expect((await inspect(load, await unlock(load, ownerOnly, 'boss'))).encrypted).toBe(false);
  });

  it('reports unencrypted and non-PDF input clearly', async () => {
    expect(await code(unlock(load, await samplePdf(), 'x'))).toBe('NOT_ENCRYPTED');
    expect(await code(unlock(load, new TextEncoder().encode('%PDF-1.7 not really'), 'x'))).toBe('UNREADABLE');
  });
});
