import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { getServerEnv } from '@/lib/env';
import { ApiError } from '@/services/api/errors';
import type { AiCitation, AiDocument, AiResponseBody, AiSegment, AiTask, AiTurn } from './types';

const DEFAULT_MODEL = 'claude-opus-5-5';

// Frozen so the system prompt + documents prefix stays cacheable across questions.
const SYSTEM = [
  'You are the document assistant in PDF NOVA, a PDF toolkit.',
  'Answer only from the documents provided. If they do not contain the answer, say so plainly instead of guessing.',
  'Ground every factual statement in the documents so it can be cited.',
  'Reply in the language of the user’s question. Be concise: short paragraphs or Markdown lists, no preamble.',
].join('\n');

const TASK_PROMPTS: Record<Exclude<AiTask, 'ask'>, string> = {
  summarize:
    'Summarize the document. Start with a two or three sentence overview, then list the key points, decisions and figures.',
  study:
    'Create a study guide for this document: the key concepts with short explanations, important terms with definitions, and five review questions with their answers.',
};

let client: Anthropic | null = null;
function getClient(apiKey: string): Anthropic {
  client ??= new Anthropic({ apiKey, maxRetries: 2 });
  return client;
}

/**
 * One document block per PDF, one content block per page, so citations come
 * back as `content_block_location` ranges that map straight to page numbers.
 * Empty pages keep a placeholder so block indices stay aligned with pages.
 */
function documentBlocks(documents: AiDocument[]): Anthropic.Beta.BetaContentBlockParam[] {
  return documents.map((doc, i) => ({
    type: 'document' as const,
    title: doc.title,
    source: {
      type: 'content' as const,
      content: doc.pages.map((p) => ({
        type: 'text' as const,
        text: p.text.trim() || '[This page has no text]',
      })),
    },
    citations: { enabled: true },
    // Cache breakpoint after the last document: follow-up questions reuse the prefix.
    ...(i === documents.length - 1 ? { cache_control: { type: 'ephemeral' as const } } : {}),
  }));
}

/** @internal exported for tests */
export function buildMessages(
  documents: AiDocument[],
  task: AiTask,
  question: string | undefined,
  history: AiTurn[],
): Anthropic.Beta.BetaMessageParam[] {
  const current = task === 'ask' ? (question ?? '') : TASK_PROMPTS[task];
  const turns = task === 'ask' ? history : [];
  const questions = [...turns.map((t) => t.question), current];
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: 'user', content: [...documentBlocks(documents), { type: 'text', text: questions[0] }] },
  ];
  turns.forEach((turn, i) => {
    messages.push({ role: 'assistant', content: turn.answer });
    messages.push({ role: 'user', content: questions[i + 1] });
  });
  return messages;
}

/** @internal exported for tests */
export function toSegments(content: Anthropic.Beta.BetaContentBlock[], documents: AiDocument[]): AiSegment[] {
  const segments: AiSegment[] = [];
  for (const block of content) {
    if (block.type !== 'text') continue;
    const citations: AiCitation[] = [];
    for (const c of block.citations ?? []) {
      if (c.type !== 'content_block_location') continue;
      const pages = documents[c.document_index]?.pages;
      const first = pages?.[c.start_block_index];
      // end_block_index is exclusive.
      const last = pages?.[Math.max(c.start_block_index, c.end_block_index - 1)] ?? first;
      if (!first || !last) continue;
      citations.push({
        document: c.document_index,
        page: first.page,
        endPage: last.page,
        quote: c.cited_text,
      });
    }
    segments.push({ text: block.text, citations });
  }
  return segments;
}

export function isAiConfigured(): boolean {
  return Boolean(getServerEnv().ANTHROPIC_API_KEY);
}

/**
 * Runs one assistant turn over the documents with Claude, returning the answer
 * with page citations. Streams server-side (long documents) and returns the
 * final message. Document text is never logged.
 */
export async function runDocumentTask(
  {
    documents,
    task,
    question,
    history = [],
  }: { documents: AiDocument[]; task: AiTask; question?: string; history?: AiTurn[] },
  signal?: AbortSignal,
): Promise<AiResponseBody> {
  const env = getServerEnv();
  if (!env.ANTHROPIC_API_KEY)
    throw new ApiError('NOT_CONFIGURED', 'The AI assistant is not set up on this site.');

  let message: Anthropic.Beta.BetaMessage;
  try {
    const stream = getClient(env.ANTHROPIC_API_KEY).beta.messages.stream(
      {
        model: env.AI_MODEL ?? DEFAULT_MODEL,
        max_tokens: 16000,
        system: SYSTEM,
        messages: buildMessages(documents, task, question, history),
        output_config: { effort: 'medium' },
        // If a safety classifier declines, retry server-side on Anthropic's recommended fallback model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      },
      { signal },
    );
    message = await stream.finalMessage();
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      throw new ApiError('RATE_LIMITED', 'The AI service is busy. Please try again in a moment.');
    }
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      console.error('[ai] provider rejected the configured credentials');
      throw new ApiError('PROVIDER_ERROR', 'The AI service is misconfigured.');
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`[ai] provider error (HTTP ${error.status ?? 'n/a'})`);
      throw new ApiError('PROVIDER_ERROR', 'The AI service could not answer right now.');
    }
    throw error;
  }

  if (message.stop_reason === 'refusal') {
    throw new ApiError('PROVIDER_REFUSED', 'The AI assistant declined to answer this request.');
  }
  return {
    segments: toSegments(message.content, documents),
    truncated: message.stop_reason === 'max_tokens',
  };
}
