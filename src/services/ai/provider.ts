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
