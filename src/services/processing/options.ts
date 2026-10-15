import 'server-only';
import type { ErrorKey } from '@/i18n/errors';
import { ApiError } from '@/services/api/errors';
import type { ProcessingOperation, ProcessingOptions } from './index';

/** Tool slug for each processing operation (entitlement + availability are per tool). */
export const PROCESSING_TOOLS: Record<ProcessingOperation, string> = {
  ocr: 'ocr-pdf',
  repair: 'repair-pdf',
};

/** Tesseract language codes offered in the OCR tool. */
const OCR_LANGUAGES = [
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

const bad = (key: ErrorKey) => new ApiError('BAD_REQUEST', key);

function parseJson(raw: FormDataEntryValue | null): Record<string, unknown> {
  if (raw === null) return {};
  if (typeof raw !== 'string') throw bad('api.invalidOptions');
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw bad('api.invalidOptions');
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
      if (langs.length === 0 || langs.length > 3) throw bad('api.languageCount');
      if (!langs.every((l) => (OCR_LANGUAGES as readonly unknown[]).includes(l)))
        throw bad('api.unsupportedLanguage');
      return { languages: langs as string[], skipText: o.skipText !== false } as ProcessingOptions[Op];
    }
    default:
      return {} as ProcessingOptions[Op];
  }
}
