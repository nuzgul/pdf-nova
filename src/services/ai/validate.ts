import 'server-only';
import type { ErrorKey, ErrorParams } from '@/i18n/errors';
import { ApiError } from '@/services/api/errors';
import {
  languageByCode,
  TRANSLATE_LIMITS,
  type Language,
  type TranslateItem,
  type TranslateRequestBody,
} from './translate-types';
import { AI_LIMITS, AI_TOOLS, type AiDocument, type AiRequestBody, type AiTask, type AiTurn } from './types';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const bad = (key: ErrorKey, params?: ErrorParams) => new ApiError('BAD_REQUEST', key, params);

/** Validates an /api/ai request body. Rejects over-long input instead of silently truncating it. */
export function parseAiRequest(body: unknown): {
  tool: string;
  task: AiTask;
  documents: AiDocument[];
  question?: string;
  history: AiTurn[];
} {
  if (!isRecord(body)) throw bad('api.expectedJson');
  const { tool, documents, question, history } = body as Partial<Record<keyof AiRequestBody, unknown>>;
  if (typeof tool !== 'string' || !Object.hasOwn(AI_TOOLS, tool)) throw bad('api.unknownAiTool');
  const { task, maxDocuments } = AI_TOOLS[tool];

  if (!Array.isArray(documents) || documents.length === 0) throw bad('api.addDocument');
  if (documents.length > maxDocuments) throw bad('api.tooManyDocuments', { count: maxDocuments });
  let chars = 0;
  const docs: AiDocument[] = documents.map((d) => {
    if (!isRecord(d) || !Array.isArray(d.pages) || d.pages.length === 0) throw bad('api.pageTextMissing');
    const pages = d.pages.map((p) => {
      if (!isRecord(p) || typeof p.text !== 'string' || !Number.isInteger(p.page) || (p.page as number) < 1) {
        throw bad('api.invalidPageData');
      }
      chars += p.text.length;
      return { page: p.page as number, text: p.text };
    });
    const title = typeof d.title === 'string' && d.title.trim() ? d.title.trim().slice(0, 200) : 'Document';
    return { title, pages };
  });
  if (!docs.some((d) => d.pages.some((p) => p.text.trim()))) {
    throw bad('api.noText');
  }
  if (chars > AI_LIMITS.totalChars) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'api.aiTooLongSplit');
  }

  let q: string | undefined;
  if (task === 'ask') {
    if (typeof question !== 'string' || !question.trim()) throw bad('api.typeQuestion');
    if (question.length > AI_LIMITS.questionChars) throw bad('api.shortenQuestion');
    q = question.trim();
  }

  const turns: AiTurn[] = [];
  if (task === 'ask' && Array.isArray(history)) {
    for (const t of history.slice(-AI_LIMITS.historyTurns)) {
      if (!isRecord(t) || typeof t.question !== 'string' || typeof t.answer !== 'string')
        throw bad('api.invalidHistory');
      if (!t.question.trim() || !t.answer.trim()) continue;
      turns.push({
        question: t.question.slice(0, AI_LIMITS.questionChars),
        answer: t.answer.slice(0, 20_000),
      });
    }
  }
  return { tool, task, documents: docs, question: q, history: turns };
}

/** Validates an /api/ai/translate request body (one batch of a document). */
export function parseTranslateRequest(body: unknown): {
  target: Language;
  source: Language | null;
  items: TranslateItem[];
} {
  if (!isRecord(body)) throw bad('api.expectedJson');
  const { tool, target, source, items } = body as Partial<Record<keyof TranslateRequestBody, unknown>>;
  if (tool !== 'translate-pdf') throw bad('api.unknownAiTool');
  const to = typeof target === 'string' ? languageByCode(target) : undefined;
  if (!to) throw bad('api.chooseLanguage');
  const from = source === 'auto' || source === undefined ? null : languageByCode(String(source));
  if (from === undefined) throw bad('api.unknownSourceLanguage');
  if (!Array.isArray(items) || items.length === 0) throw bad('api.nothingToTranslate');
  if (items.length > TRANSLATE_LIMITS.items) throw bad('api.tooManyPages');
  const seen = new Set<number>();
  let chars = 0;
  const parsed = items.map((it) => {
    if (!isRecord(it) || typeof it.text !== 'string' || !Number.isInteger(it.id) || seen.has(it.id as number))
      throw bad('api.invalidPageData');
    seen.add(it.id as number);
    chars += it.text.length;
    return { id: it.id as number, text: it.text };
  });
  if (!parsed.some((it) => it.text.trim())) throw bad('api.noTextShort');
  if (chars > TRANSLATE_LIMITS.requestChars) throw new ApiError('PAYLOAD_TOO_LARGE', 'api.translateTooLong');
  return { target: to, source: from, items: parsed };
}
