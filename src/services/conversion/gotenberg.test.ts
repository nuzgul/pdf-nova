import { afterEach, describe, expect, it, vi } from 'vitest';
import { gotenbergProvider } from './gotenberg';

const bytes = new Uint8Array([1, 2, 3]);
const input = { bytes, name: 'a.docx', kind: 'word', target: 'pdf' } as const;

function captureRequests() {
  const calls: { url: string; files: File[]; fields: Record<string, string> }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      const form = init.body as FormData;
      const files = form.getAll('files') as File[];
      const fields: Record<string, string> = {};
      form.forEach((value, key) => {
        if (typeof value === 'string') fields[key] = value;
      });
      calls.push({ url, files, fields });
      return new Response('%PDF-1.7\n', { status: 200 });
    }),
  );
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('gotenberg provider', () => {
  it('never sends the user file name, only a fixed name with the format extension', async () => {
    const calls = captureRequests();
    const provider = gotenbergProvider('http://gotenberg:3000/');
    await provider.convert({ bytes, name: 'Salary review – J. Smith.DOCX', kind: 'word', target: 'pdf' });
    await provider.convert({ bytes, name: 'q3 "budget".xlsx', kind: 'excel', target: 'pdf' });
    await provider.convert({ bytes, name: 'JohnSmithSalary', kind: 'powerpoint', target: 'pdf' });
    await provider.convert({ bytes, name: 'notice.html', kind: 'html', target: 'pdf' });
    await provider.convert({ bytes, name: 'Medical record.pdf', kind: 'pdf', target: 'pdfa' });

    expect(calls.map((c) => c.url)).toEqual([
      'http://gotenberg:3000/forms/libreoffice/convert',
      'http://gotenberg:3000/forms/libreoffice/convert',
      'http://gotenberg:3000/forms/libreoffice/convert',
      'http://gotenberg:3000/forms/chromium/convert/html',
      'http://gotenberg:3000/forms/pdfengines/convert',
    ]);
    expect(calls.map((c) => c.files.map((f) => f.name))).toEqual([
      ['document.docx'],
      ['document.xlsx'],
      ['document.pptx'],
      ['index.html'],
      ['document.pdf'],
    ]);
    expect(calls[4].fields.pdfa).toBe('PDF/A-2b');
  });

  it('reports a failed conversion without details from the converter', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('stack trace with secrets', { status: 500 })),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(
      gotenbergProvider('http://gotenberg:3000').convert({
        bytes,
        name: 'a.docx',
        kind: 'word',
        target: 'pdf',
      }),
    ).rejects.toMatchObject({ code: 'PROVIDER_ERROR' });
  });

  it('refuses a 200 answer that is not a PDF (a proxy error page)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>502 Bad Gateway</html>', { status: 200 })),
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(gotenbergProvider('http://gotenberg:3000').convert(input)).rejects.toMatchObject({
      code: 'PROVIDER_ERROR',
      key: 'api.conversionFailed',
    });
  });

  it('reports a provider that stops answering as a conversion timeout, while connecting or downloading', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const timeout = () => new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw timeout();
      }),
    );
    await expect(gotenbergProvider('http://gotenberg:3000').convert(input)).rejects.toMatchObject({
      code: 'PROVIDER_ERROR',
      key: 'api.conversionTimeout',
    });
    // Headers arrive, then the body stalls until the provider timeout aborts it.
    const stalled = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('%PDF-1.7\n'));
      },
      pull(controller) {
        controller.error(timeout());
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(stalled, { status: 200 })),
    );
    await expect(gotenbergProvider('http://gotenberg:3000').convert(input)).rejects.toMatchObject({
      code: 'PROVIDER_ERROR',
      key: 'api.conversionTimeout',
    });
  });
});
