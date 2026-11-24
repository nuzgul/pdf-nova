import 'server-only';
import { getServerEnv } from '@/lib/env';
import * as claude from './anthropic';
import * as groq from './groq';

/**
 * The AI engine behind /api/ai and /api/ai/translate: Claude when ANTHROPIC_API_KEY is set, otherwise Groq
 * (owner's choice 2026-10-16: Groq while AI has no paying users). Both return the same response shapes.
 */
const engine = () => (getServerEnv().ANTHROPIC_API_KEY ? claude : groq);

export function isAiConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.ANTHROPIC_API_KEY || env.GROQ_API_KEY);
}

export const runDocumentTask: typeof claude.runDocumentTask = (input, signal) =>
  engine().runDocumentTask(input, signal);

export const translateItems: typeof claude.translateItems = (input, signal) =>
  engine().translateItems(input, signal);

export const runJsonTask: typeof claude.runJsonTask = (input, signal) => engine().runJsonTask(input, signal);

/** Which engine and models answer, for the admin AI page (names only — keys never leave the server). */
export function aiEngineInfo(): {
  provider: 'anthropic' | 'groq' | null;
  documentModel: string;
  translateModel: string;
} {
  const env = getServerEnv();
  if (env.ANTHROPIC_API_KEY)
    return {
      provider: 'anthropic',
      documentModel: env.AI_MODEL ?? claude.DOCUMENT_MODEL,
      translateModel: env.AI_MODEL ?? claude.TRANSLATE_MODEL,
    };
  if (env.GROQ_API_KEY) {
    const model = env.GROQ_MODEL ?? groq.DEFAULT_MODEL;
    return { provider: 'groq', documentModel: model, translateModel: model };
  }
  return { provider: null, documentModel: '', translateModel: '' };
}
