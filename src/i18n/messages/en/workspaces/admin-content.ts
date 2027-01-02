import type { Plural } from '@/i18n/format';

/**
 * Admin "Content & SEO" page. Texts are the UI of the editor; the content-language names stay in their own language.
 */
const adminContent = {
  title: 'Content & SEO',
  intro:
    'Overrides on top of the texts in the code and translation files, per language. Save a draft, preview it on the real page, then publish: the live page is regenerated without a deploy. Unpublish or revert to go back to the default.',
  /** aria-label of the tab bar. */
  sectionsLabel: 'Content sections',
  /** aria-label of the content-language bar. */
  languageLabel: 'Language',
  readOnlyRole: 'Your role can read content but not change it.',
  tabs: { seo: 'Pages SEO', tools: 'Tools', home: 'Homepage', blog: 'Blog' },
  /** Names of the pages in the SEO table (tool pages use the tool's own name). */
  pages: { home: 'Homepage', tools: 'All tools', pricing: 'Pricing', blog: 'Blog' },
  status: {
    default: 'Default',
    draft: 'Draft, not published',
    changed: 'Published · newer draft',
    published: 'Published',
  },
  entry: {
    previewDraft: 'Preview draft',
    publish: 'Publish',
    publishConfirm: 'Publish this draft to visitors now? The live page is regenerated within seconds.',
    unpublish: 'Unpublish',
    unpublishConfirm: 'Visitors see the default text again (the draft is kept).',
    revert: 'Revert to default',
    deleteConfirm: 'Delete the draft and the published version of this entry?',
    /** {date} is a date and time. */
    updated: 'Updated {date}',
    /** {date} is a date and time; follows "Updated …". */
    firstPublished: 'first published {date}',
    saveDraft: 'Save draft',
  },
  actions: { edit: 'Edit', view: 'View' },
  seo: {
    /** Followed by the next sentences. */
    keepDefault: 'Empty or unchanged fields keep the default.',
    homeTitleAsIs: 'The homepage title is used as is.',
    /** The suffix is literal. */
    titleSuffix: 'Titles get " | PDF NOVA" appended.',
    /** {title} and {description} are character counts. */
    aim: 'Aim for a title up to {title} and a description up to {description} characters.',
    /** {max} is a character count. */
    metaTitle: 'Meta title (max {max})',
    metaDescription: 'Meta description (max {max})',
    image: 'Social image URL (https:// or /path; empty = default card)',
    searchEngines: 'Search engines',
    indexDefault: 'Default (indexing policy)',
    noindex: 'noindex in this language',
    sitemap: 'Sitemap',
    sitemapInclude: 'Include (default)',
    sitemapExclude: 'Exclude from sitemap.xml',
    head: ['Page', 'Effective title', 'Title', 'Description', 'Flags', 'Status', 'Actions'],
    notInSitemap: 'not in sitemap',
    legalPage: 'Legal page',
    legalReadOnly:
      "Read-only: legal text needs the owner's approval and ships with a deploy (src/components/legal, one file per language).",
  },
  tools: {
    choose: 'Choose a tool',
    /** The bullet marks tools that have an entry. */
    legend: '• = has a draft or published text in this language.',
    intro:
      'Shown on the tool page; the FAQ also feeds its FAQPage structured data. Keep every answer true for what the tool actually does. Unchanged fields keep the default text.',
    /** {max} is a character count. */
    h1: 'H1 (max {max})',
    introField: 'Intro',
    howTo: 'How-to steps (one per line, at most 12)',
    /** {n} is the question number. */
    faqQuestion: 'FAQ {n} — question',
    faqAnswer: 'FAQ {n} — answer',
  },
  home: {
    /** {name} is a language name. */
    title: 'Homepage text — {name}',
    /** Keep {placeholders} and {count} as they are; followed by the draft count. */
    intro:
      'Every text of the homepage, by section. {placeholders} such as {count} are filled in by the page; keep them. The homepage title and description are on the Pages SEO tab.',
    changed: {
      one: '{count} text changed in the draft.',
      other: '{count} texts changed in the draft.',
    } as Plural,
    sectionsLabel: 'Homepage sections',
  },
  blog: {
    deleteArticle: 'Delete article',
    articles: 'Articles',
    head: ['Article', 'Language', 'Status', 'Updated', 'Actions'],
    empty: 'No articles yet.',
    newArticle: 'New article',
    newIntro:
      'One article per language: use the same slug to publish a translation (hreflang links only the languages it is published in). Saving creates a draft; visitors see nothing until you publish.',
    createDraft: 'Create draft',
    slug: 'Slug (a-z, 0-9, -)',
    language: 'Language',
    readOnlyTitle: 'Read-only',
    readOnlyBody: 'Your role can read articles but not write them.',
    /** {max} is a character count. */
    fieldTitle: 'Title / H1 (max {max})',
    fieldDescription: 'Description (meta and list, max {max})',
    fieldImage: 'Social image URL (optional, https:// or /path)',
    fieldBody:
      'Body — ## heading, ### subheading, - list, 1. list, **bold**, *italic*, [text](https://… or /path). No HTML.',
  },
};

export default adminContent;
