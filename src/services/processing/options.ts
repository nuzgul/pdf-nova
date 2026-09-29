import 'server-only';
import { ApiError } from '@/services/api/errors';
import type { ProcessingOperation, ProcessingOptions } from './index';

/** Tool slug for each processing operation (entitlement + availability are per tool). */
export const PROCESSING_TOOLS: Record<ProcessingOperation, string> = {
  ocr: 'ocr-pdf',
  repair: 'repair-pdf',
};

/** Tesseract language codes offered in the OCR tool. */
export const OCR_LANGUAGES = [
  'eng',
  'deu',
  'fra',
  'spa',
  'ita',
  'por',
  'nld',
  'pol',
  'tur',
  'rus',
  'ukr',
  'ara',
  'hin',
  'jpn',
  'kor',
  'chi_sim',
] as const;

const bad = (message: string) => new ApiError('BAD_REQUEST', message);

function parseJson(raw: FormDataEntryValue | null): Record<string, unknown> {
  if (raw === null) return {};
  if (typeof raw !== 'string') throw bad('Invalid options.');
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw bad('Invalid options.');
  }
}

/** Validates the `options` form field for an operation. */
export function parseProcessingOptions<Op extends ProcessingOperation>(
  operation: Op,
  raw: FormDataEntryValue | null,
): ProcessingOptions[Op] {
  const o = parseJson(raw);
  switch (operation) {
    case 'ocr': {
      const langs = Array.isArray(o.languages) ? o.languages : ['eng'];
      if (langs.length === 0 || langs.length > 3) throw bad('Choose between one and three languages.');
      if (!langs.every((l) => (OCR_LANGUAGES as readonly unknown[]).includes(l)))
        throw bad('Unsupported language.');
      return { languages: langs as string[], skipText: o.skipText !== false } as ProcessingOptions[Op];
    }
    default:
      return {} as ProcessingOptions[Op];
  }
}
