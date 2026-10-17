import type { ToolDefinition } from '@/features/tools/types';
import type { ErrorParams } from '@/i18n/errors';
import { AdminMessageError, type AdminErrorKey } from '@/services/admin/errors';

/**
 * Content & SEO overrides (docs/CONTENT_CMS.md): what an editor may change, validated on the server. Pure module
 * (no I/O) so validation and merging are unit-tested directly. Defaults stay in the code and translation files;
 * an entry only replaces the fields it sets.
 */
export const CONTENT_KINDS = ['seo', 'tool', 'home', 'article'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/** Per page and language. Unset fields keep the page's own value. */
export interface SeoData {
  title?: string;
  description?: string;
  /** https URL or a same-site path ("/og/x.png"). */
  image?: string;
  /** true = noindex in this language (also drops it from hreflang and the sitemap). */
  noindex?: boolean;
  /** false = indexable but not listed in sitemap.xml. */
  sitemap?: boolean;
}

/** Per tool and language. Lists replace the whole default list. */
export interface ToolData {
  h1?: string;
  intro?: string;
  howTo?: string[];
  faqs?: { q: string; a: string }[];
}

/** String leaves of the `home` messages namespace, by dotted path ("hero.titleLine1"). */
type HomeData = Record<string, string>;

interface ArticleData {
  title: string;
  description: string;
  /** Safe Markdown subset (see features/content/Markdown.tsx); never HTML. */
  body: string;
  image?: string;
}

export interface ContentData {
  seo: SeoData;
  tool: ToolData;
  home: HomeData;
  article: ArticleData;
}

export const LIMITS = {
  titleWarn: 70,
  titleMax: 120,
  descriptionWarn: 160,
  descriptionMax: 320,
  text: 1000,
  body: 50_000,
} as const;

export const SLUG = /^[a-z0-9-]{1,80}$/;

export class ContentError extends AdminMessageError {}

const fail = (key: AdminErrorKey, params?: ErrorParams): never => {
  throw new ContentError(key, params);
};

/** The field of a text check: its name in the messages (`<id>Invalid`, `<id>TooLong`) and its params (`n`, `field`). */
type Field = {
  id:
    | 'title'
    | 'description'
    | 'imageUrl'
    | 'h1'
    | 'intro'
    | 'body'
    | 'howToStep'
    | 'faqQuestion'
    | 'faqAnswer'
    | 'homeText';
  params?: ErrorParams;
};
const INVALID = {
  title: 'titleInvalid',
  description: 'descriptionInvalid',
  imageUrl: 'imageUrlInvalid',
  h1: 'h1Invalid',
  intro: 'introInvalid',
  body: 'bodyInvalid',
  howToStep: 'howToStepInvalid',
  faqQuestion: 'faqQuestionInvalid',
  faqAnswer: 'faqAnswerInvalid',
  homeText: 'homeTextInvalid',
} as const;
const TOO_LONG = {
  title: 'titleTooLong',
  description: 'descriptionTooLong',
  imageUrl: 'imageUrlTooLong',
  h1: 'h1TooLong',
  intro: 'introTooLong',
  body: 'bodyTooLong',
  howToStep: 'howToStepTooLong',
  faqQuestion: 'faqQuestionTooLong',
  faqAnswer: 'faqAnswerTooLong',
  homeText: 'homeTextTooLong',
} as const;

/** Plain text: control characters removed (newlines kept when `multiline`), trimmed, length-checked. */
function text(value: unknown, field: Field, max: number, options: { multiline?: boolean } = {}): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return fail(INVALID[field.id], field.params);
  const cleaned = value
    .replace(/\r\n?/g, '\n')
    .replace(options.multiline ? /[\u0000-\u0008\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ')
    .trim();
  if (cleaned.length > max) fail(TOO_LONG[field.id], { ...field.params, max, length: cleaned.length });
  return cleaned;
}

/** https URL (no credentials) or a same-site root-relative path. */
function validImage(value: unknown): string | undefined {
  const url = text(value, { id: 'imageUrl' }, 500);
  if (!url) return undefined;
  if (/^\/(?!\/)[^\s\\]*$/.test(url)) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href;
  } catch {
    // fall through
  }
  return fail('imageUrlBad');
}

const optional = <T>(value: T | '' | undefined): T | undefined => (value === '' ? undefined : value);

function bool(value: unknown, field: 'noindex' | 'sitemap'): boolean | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'boolean') return fail('contentBool', { field });
  return value;
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail('contentObject');
  return value as Record<string, unknown>;
}

export interface Validated<K extends ContentKind> {
  data: ContentData[K];
  warnings: string[];
}

/**
 * Validates one entry. `homeKeys`: the editable string paths of the English `home` namespace (only those can be
 * overridden). Throws ContentError with a short English reason.
 */
export function validateContent<K extends ContentKind>(
  kind: K,
  raw: unknown,
  homeKeys: ReadonlySet<string> = new Set(),
): Validated<K> {
  const input = object(raw);
  const warnings: string[] = [];
  const lengthWarnings = (title?: string, description?: string) => {
    if (title && title.length > LIMITS.titleWarn)
      warnings.push(`Title is ${title.length} characters; search results show about ${LIMITS.titleWarn}.`);
    if (description && description.length > LIMITS.descriptionWarn)
      warnings.push(
        `Description is ${description.length} characters; search results show about ${LIMITS.descriptionWarn}.`,
      );
  };
  let data: unknown;
  switch (kind) {
    case 'seo': {
      const seo: SeoData = {
        title: optional(text(input.title, { id: 'title' }, LIMITS.titleMax)),
        description: optional(text(input.description, { id: 'description' }, LIMITS.descriptionMax)),
        image: validImage(input.image),
        noindex: bool(input.noindex, 'noindex') || undefined,
        sitemap: bool(input.sitemap, 'sitemap') === false ? false : undefined,
      };
      lengthWarnings(seo.title, seo.description);
      data = strip(seo);
      break;
    }
    case 'tool': {
      const howTo =
        input.howTo === undefined
          ? undefined
          : (Array.isArray(input.howTo) ? input.howTo : fail('howToList'))
              .map((s, i) => text(s, { id: 'howToStep', params: { n: i + 1 } }, 300))
              .filter(Boolean);
      if (howTo && howTo.length > 12) fail('howToTooMany');
      const faqs =
        input.faqs === undefined
          ? undefined
          : (Array.isArray(input.faqs) ? input.faqs : fail('faqList')).map((f, i) => {
              const item = object(f);
              const q = text(item.q, { id: 'faqQuestion', params: { n: i + 1 } }, 200);
              const a = text(item.a, { id: 'faqAnswer', params: { n: i + 1 } }, LIMITS.text);
              if (!q || !a) fail('faqBoth', { n: i + 1 });
              return { q, a };
            });
      if (faqs && faqs.length > 20) fail('faqTooMany');
      const tool: ToolData = {
        h1: optional(text(input.h1, { id: 'h1' }, LIMITS.titleMax)),
        intro: optional(text(input.intro, { id: 'intro' }, LIMITS.text)),
        howTo: howTo?.length ? howTo : undefined,
        faqs: faqs?.length ? faqs : undefined,
      };
      data = strip(tool);
      break;
    }
    case 'home': {
      const home: HomeData = {};
      for (const [key, value] of Object.entries(input)) {
        if (!homeKeys.has(key)) fail('homeUnknown', { key: key.slice(0, 60) });
        const v = text(value, { id: 'homeText', params: { field: key } }, LIMITS.text);
        if (v) home[key] = v;
      }
      data = home;
      break;
    }
    case 'article': {
      const article: ArticleData = {
        title: text(input.title, { id: 'title' }, LIMITS.titleMax) || fail('titleRequired'),
        description:
          text(input.description, { id: 'description' }, LIMITS.descriptionMax) ||
          fail('descriptionRequired'),
        body: text(input.body, { id: 'body' }, LIMITS.body, { multiline: true }) || fail('bodyRequired'),
        image: validImage(input.image),
      };
      lengthWarnings(article.title, article.description);
      data = strip(article);
      break;
    }
    default:
      fail('unknownContentType');
  }
  return { data: data as ContentData[K], warnings };
}

/** Drops undefined fields so stored JSON only holds what the editor set. */
function strip<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}

/** A localized registry entry with an editor's tool text laid over it. */
export function applyToolText(tool: ToolDefinition, data: ToolData | undefined): ToolDefinition {
  if (!data) return tool;
  return {
    ...tool,
    seo: { ...tool.seo, h1: data.h1 ?? tool.seo.h1, intro: data.intro ?? tool.seo.intro },
    howTo: data.howTo ?? tool.howTo,
    faqs: data.faqs ?? tool.faqs,
  };
}

/** Every string leaf of a messages object, by dotted path (arrays by index: "items.0.name"). */
function stringLeaves(value: unknown, prefix = ''): Record<string, string> {
  if (typeof value === 'string') return { [prefix]: value };
  if (!value || typeof value !== 'object') return {};
  const out: Record<string, string> = {};
  for (const [key, child] of Object.entries(value))
    Object.assign(out, stringLeaves(child, prefix ? `${prefix}.${key}` : key));
  return out;
}

/**
 * `base` with string leaves replaced by `overrides` (dotted paths). A path that does not lead to an existing
 * string in `base` is ignored, so a stale entry can never add keys or change the shape.
 */
export function applyStrings<T>(base: T, overrides: Record<string, string> | undefined): T {
  if (!overrides || Object.keys(overrides).length === 0) return base;
  const out = structuredClone(base);
  for (const [path, value] of Object.entries(overrides)) {
    if (!value.trim()) continue;
    const keys = path.split('.');
    const last = keys.pop()!;
    let node: unknown = out;
    for (const key of keys) {
      node =
        node && typeof node === 'object' && Object.hasOwn(node, key)
          ? (node as Record<string, unknown>)[key]
          : undefined;
    }
    if (node && typeof node === 'object' && Object.hasOwn(node, last)) {
      const target = node as Record<string, unknown>;
      if (typeof target[last] === 'string') target[last] = value;
    }
  }
  return out;
}

/** Homepage strings editable here: every string of `home` except its <title>/description (SEO tab). */
export function homeKeys(home: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(stringLeaves(home)).filter(([key]) => !key.startsWith('meta.')));
}
