/**
 * Blog taxonomy for the guides kept in content/articles (same slug in every language): the topic shown on the
 * blog and the PDF NOVA tool each guide is about (its call to action). Articles written only in Admin → Content
 * fall back to the "guides" topic and to the first tool they link to.
 */
export const BLOG_TOPICS = ['edit', 'convert', 'organize', 'scan', 'security', 'ai', 'guides'] as const;
export type BlogTopic = (typeof BLOG_TOPICS)[number];

export const BLOG_ARTICLES: Record<string, { topic: BlogTopic; tool?: string }> = {
  'edit-pdf-text-online': { topic: 'edit', tool: 'edit-pdf' },
  'fix-typo-in-pdf-without-word': { topic: 'edit', tool: 'edit-pdf' },
  'change-date-amount-in-pdf-invoice': { topic: 'edit', tool: 'edit-pdf' },
  'edit-pdf-cv-resume': { topic: 'edit', tool: 'edit-pdf' },
  'keep-original-font-when-editing-pdf': { topic: 'edit', tool: 'edit-pdf' },
  'edit-pdf-vs-whiteout': { topic: 'edit', tool: 'edit-pdf' },
  'move-replace-remove-picture-in-pdf': { topic: 'edit', tool: 'pdf-editor' },
  'fill-pdf-form-online': { topic: 'edit', tool: 'fill-pdf-form' },
  'create-fillable-pdf-form': { topic: 'edit', tool: 'pdf-form-builder' },
  'annotate-highlight-pdf': { topic: 'edit', tool: 'annotate-pdf' },
  'sign-pdf-without-printing': { topic: 'edit', tool: 'sign-pdf' },
  'add-page-numbers-to-pdf': { topic: 'edit', tool: 'add-page-numbers' },
  'add-watermark-to-pdf': { topic: 'edit', tool: 'watermark-pdf' },

  'convert-pdf-to-word-keep-layout': { topic: 'convert', tool: 'pdf-to-word' },
  'convert-word-to-pdf': { topic: 'convert', tool: 'word-to-pdf' },
  'pdf-to-excel-tables': { topic: 'convert', tool: 'pdf-to-excel' },
  'convert-pdf-to-powerpoint': { topic: 'convert', tool: 'pdf-to-powerpoint' },
  'pdf-to-jpg-images': { topic: 'convert', tool: 'pdf-to-jpg' },
  'extract-images-from-pdf': { topic: 'convert', tool: 'extract-pdf-images' },
  'photos-to-pdf': { topic: 'convert', tool: 'image-to-pdf' },
  'what-is-pdf-a': { topic: 'convert', tool: 'pdf-to-pdfa' },

  'merge-pdf-files-in-order': { topic: 'organize', tool: 'merge-pdf' },
  'split-pdf-extract-pages': { topic: 'organize', tool: 'split-pdf' },
  'delete-pages-from-pdf': { topic: 'organize', tool: 'delete-pdf-pages' },
  'rearrange-pdf-pages': { topic: 'organize', tool: 'organize-pdf' },
  'rotate-pdf-pages': { topic: 'organize', tool: 'rotate-pdf' },
  'crop-pdf-margins': { topic: 'organize', tool: 'crop-pdf' },
  'compress-pdf-without-losing-quality': { topic: 'organize', tool: 'compress-pdf' },
  'reduce-pdf-size-for-email': { topic: 'organize', tool: 'compress-pdf' },

  'ocr-scanned-pdf-searchable': { topic: 'scan', tool: 'ocr-pdf' },
  'why-cant-i-select-text-in-pdf': { topic: 'scan', tool: 'searchable-pdf' },
  'scan-documents-to-pdf-with-phone': { topic: 'scan', tool: 'scan-to-pdf' },
  'remove-blank-pages-from-scanned-pdf': { topic: 'scan', tool: 'remove-blank-pages' },

  'protect-pdf-with-password': { topic: 'security', tool: 'protect-pdf' },
  'unlock-pdf-remove-password': { topic: 'security', tool: 'unlock-pdf' },
  'redact-pdf-permanently': { topic: 'security', tool: 'redact-pdf' },
  'remove-pdf-metadata': { topic: 'security', tool: 'remove-pdf-metadata' },
  'are-online-pdf-tools-safe': { topic: 'security', tool: 'compress-pdf' },

  'summarize-pdf-with-ai': { topic: 'ai', tool: 'summarize-pdf' },
  'compare-two-pdfs': { topic: 'guides', tool: 'compare-pdf' },
  'repair-damaged-pdf': { topic: 'guides', tool: 'repair-pdf' },
  'pdf-vs-word-which-format': { topic: 'guides', tool: 'pdf-to-word' },
};

const TOOL_LINK = /\]\(\/([a-z0-9-]+)\)/g;

/** Topic and call-to-action tool of an article; `isTool` says which first-level paths are tool pages. */
export function articleTopic(
  slug: string,
  body: string,
  isTool: (slug: string) => boolean,
): { topic: BlogTopic; tool?: string } {
  const known = BLOG_ARTICLES[slug];
  if (known) return known;
  const linked = [...body.matchAll(TOOL_LINK)].map((m) => m[1]).find(isTool);
  return { topic: 'guides', tool: linked };
}

/** Words per minute used for the reading-time label (adult silent reading of non-fiction, ~200–250). */
const WPM = 220;

export function readingMinutes(body: string): number {
  const words = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WPM));
}

/** Pixel size of a repo screenshot (scripts/blog-screenshots.mjs, checked in articles.test.ts); null for other images. */
export function imageSize(src: string | undefined): { width: number; height: number } | null {
  return smallImage(src) ? { width: 1280, height: 800 } : null;
}

/** The small (640 px) copy of a repo screenshot, made by scripts/blog-images.mjs; null for other images. */
export function smallImage(src: string | undefined): string | null {
  return src && /^\/blog\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(src)
    ? src.replace(/\.webp$/, '-sm.webp')
    : null;
}
