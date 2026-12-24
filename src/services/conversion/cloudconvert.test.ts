import { afterEach, describe, expect, it, vi } from 'vitest';
import { cloudConvertProvider } from './cloudconvert';
import { isTargetFormat } from './output';

const input = {
  bytes: new Uint8Array([37, 80, 68, 70, 45]),
  name: 'a.pdf',
  kind: 'pdf',
  target: 'docx',
} as const;

/** A finished job, then `download` for the converted file; the cleanup DELETE answers 204. */
function stubCloudConvert(download: () => Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'DELETE') return new Response(null, { status: 204 });
      if (url.endsWith('/jobs'))
        return Response.json({
          data: {
            id: 'job-1',
            status: 'finished',
            tasks: [
              { name: 'export-file', status: 'finished', result: { files: [{ url: 'https://dl/x' }] } },
            ],
          },
        });
      return download();
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('cloudconvert provider', () => {
  it('returns a converted Office file', async () => {
    stubCloudConvert(() => new Response(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2]), { status: 200 }));
    const out = await cloudConvertProvider('key').convert(input);
    expect([...out.bytes]).toEqual([0x50, 0x4b, 0x03, 0x04, 1, 2]);
    expect(out.extension).toBe('docx');
  });

  it('refuses a download that is not the requested format', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubCloudConvert(() => new Response('<html>Access denied</html>', { status: 200 }));
    await expect(cloudConvertProvider('key').convert(input)).rejects.toMatchObject({
      code: 'PROVIDER_ERROR',
      key: 'api.conversionFailed',
    });
  });

  it('refuses an oversized download without reading it all', async () => {
    stubCloudConvert(
      () =>
        new Response(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), {
          status: 200,
          headers: { 'content-length': String(300 * 1024 * 1024) },
        }),
    );
    await expect(cloudConvertProvider('key').convert(input)).rejects.toMatchObject({
      code: 'PROVIDER_REFUSED',
      key: 'api.outputTooLarge',
    });
  });
});

describe('converted file check', () => {
  it('knows PDF and Office (ZIP) files', () => {
    const pdf = new TextEncoder().encode('%PDF-1.7\n');
    const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);
    const html = new TextEncoder().encode('<!doctype html>');
    expect([isTargetFormat(pdf, 'pdf'), isTargetFormat(pdf, 'pdfa'), isTargetFormat(zip, 'pdf')]).toEqual([
      true,
      true,
      false,
    ]);
    expect([isTargetFormat(zip, 'xlsx'), isTargetFormat(pdf, 'pptx'), isTargetFormat(html, 'docx')]).toEqual([
      true,
      false,
      false,
    ]);
  });
});
