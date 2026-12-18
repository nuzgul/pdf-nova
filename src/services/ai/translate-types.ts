/**
 * Translate PDF contract. Shared by the API route (server) and the translate
 * workspace (client) — keep it free of server-only imports.
 *
 * Privacy model: the browser extracts the text with pdf.js and sends it in
 * small batches to /api/ai/translate; the PDF itself is never uploaded.
 */

export interface Language {
  code: string;
  /** English name, used in the prompt. */
  name: string;
  /** Name in the language itself, shown in the picker. */
  native: string;
  rtl?: boolean;
}

export const LANGUAGES: readonly Language[] = [
  { code: 'ar', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'bg', name: 'Bulgarian', native: 'Български' },
  { code: 'ca', name: 'Catalan', native: 'Català' },
  { code: 'zh-Hans', name: 'Chinese (Simplified)', native: '简体中文' },
  { code: 'zh-Hant', name: 'Chinese (Traditional)', native: '繁體中文' },
  { code: 'hr', name: 'Croatian', native: 'Hrvatski' },
  { code: 'cs', name: 'Czech', native: 'Čeština' },
  { code: 'da', name: 'Danish', native: 'Dansk' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' },
  { code: 'en', name: 'English', native: 'English' },
  { code: 'et', name: 'Estonian', native: 'Eesti' },
  { code: 'tl', name: 'Filipino', native: 'Filipino' },
  { code: 'fi', name: 'Finnish', native: 'Suomi' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'el', name: 'Greek', native: 'Ελληνικά' },
  { code: 'he', name: 'Hebrew', native: 'עברית', rtl: true },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'hu', name: 'Hungarian', native: 'Magyar' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'lv', name: 'Latvian', native: 'Latviešu' },
  { code: 'lt', name: 'Lithuanian', native: 'Lietuvių' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'nb', name: 'Norwegian (Bokmål)', native: 'Norsk bokmål' },
  { code: 'fa', name: 'Persian', native: 'فارسی', rtl: true },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', native: 'Português (Brasil)' },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', native: 'Português (Portugal)' },
  { code: 'ro', name: 'Romanian', native: 'Română' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'sr', name: 'Serbian', native: 'Српски' },
  { code: 'sk', name: 'Slovak', native: 'Slovenčina' },
  { code: 'sl', name: 'Slovenian', native: 'Slovenščina' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili' },
  { code: 'sv', name: 'Swedish', native: 'Svenska' },
  { code: 'th', name: 'Thai', native: 'ไทย' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'uk', name: 'Ukrainian', native: 'Українська' },
  { code: 'ur', name: 'Urdu', native: 'اردو', rtl: true },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
];

export const languageByCode = (code: string): Language | undefined => LANGUAGES.find((l) => l.code === code);

/** One piece of text to translate: a page, or part of a long page. */
export interface TranslateItem {
  id: number;
  /** Markup: paragraphs separated by blank lines; "# ", "## " and "- " start headings and list items. */
  text: string;
}

export interface TranslateRequestBody {
  tool: 'translate-pdf';
  /** Language code from LANGUAGES. */
  target: string;
  /** Language code, or "auto" to detect it. */
  source: string;
  items: TranslateItem[];
}

export interface TranslateResponseBody {
  items: TranslateItem[];
  /** English name of the source language (detected or as given). */
  sourceLanguage: string;
}

export const TRANSLATE_LIMITS = {
  /** Characters per request, so one answer fits the output limit; the client batches below this. */
  requestChars: 16_000,
  /** The client's batch size (small enough for Groq's per-minute token limit on its free plan). */
  batchChars: 6_000,
  items: 40,
} as const;
