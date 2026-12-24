import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api/errors';
import { buildMessages, toSegments } from './anthropic';
import { AI_LIMITS } from './types';
import { parseAiRequest } from './validate';

const doc = (pages: string[], title = 'Contract.pdf') => ({
  title,
  pages: pages.map((text, i) => ({ page: i + 1, text })),
});

describe('parseAiRequest', () => {
  it('accepts a question about one document', () => {
    const r = parseAiRequest({
      tool: 'ask-pdf',
      documents: [doc(['Term is 12 months.'])],
      question: ' How long? ',
    });
    expect(r.task).toBe('ask');
    expect(r.question).toBe('How long?');
    expect(r.documents[0].pages).toHaveLength(1);
  });

  it('rejects unknown tools, too many documents and missing questions', () => {
    expect(() => parseAiRequest({ tool: 'merge-pdf', documents: [doc(['x'])] })).toThrow(ApiError);
    // Inherited object keys are not tools (they used to pass the check and end in a 500).
    for (const tool of ['constructor', '__proto__', 'toString'])
      expect(() => parseAiRequest({ tool, documents: [doc(['x'])] })).toThrow(ApiError);
    expect(() =>
      parseAiRequest({ tool: 'ask-pdf', documents: [doc(['a']), doc(['b'])], question: 'q' }),
    ).toThrow(/up to 1/);
    expect(() => parseAiRequest({ tool: 'ask-pdf', documents: [doc(['a'])] })).toThrow(/question/);
  });

  it('explains scans with no text instead of calling the model', () => {
    expect(() => parseAiRequest({ tool: 'summarize-pdf', documents: [doc(['', '  '])] })).toThrow(/OCR/);
  });

  it('rejects over-long documents rather than truncating them', () => {
    const big = 'x'.repeat(AI_LIMITS.totalChars + 1);
    try {
      parseAiRequest({ tool: 'summarize-pdf', documents: [doc([big])] });
      expect.unreachable();
    } catch (e) {
      expect((e as ApiError).code).toBe('PAYLOAD_TOO_LARGE');
    }
  });
});

describe('Claude request and citations', () => {
  it('sends one content block per page and keeps history after the documents', () => {
    const messages = buildMessages([doc(['Page one', ''])], 'ask', 'Second?', [
      { question: 'First?', answer: 'A1' },
    ]);
    expect(messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
    const first = messages[0].content as unknown as Array<Record<string, unknown>>;
    const source = first[0].source as { content: { text: string }[] };
    expect(source.content.map((c) => c.text)).toEqual(['Page one', '[This page has no text]']);
    expect(first[0]).toMatchObject({ citations: { enabled: true }, cache_control: { type: 'ephemeral' } });
    expect(first[1]).toEqual({ type: 'text', text: 'First?' });
    expect(messages[2].content).toBe('Second?');
  });

  it('maps content block citations to page numbers', () => {
    const docs = [doc(['a', 'b', 'c'])];
    const segments = toSegments(
      [
        { type: 'text', text: 'The term is ', citations: null },
        {
          type: 'text',
          text: '12 months',
          citations: [
            {
              type: 'content_block_location',
              cited_text: 'Term is 12 months.',
              document_index: 0,
              document_title: 'Contract.pdf',
              start_block_index: 1,
              end_block_index: 3,
            },
          ],
        },
      ] as never,
      docs,
    );
    expect(segments[0]).toEqual({ text: 'The term is ', citations: [] });
    expect(segments[1].citations).toEqual([
      { document: 0, page: 2, endPage: 3, quote: 'Term is 12 months.' },
    ]);
  });
});
