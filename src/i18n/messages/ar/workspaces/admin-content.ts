import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-content.ts). Missing or '' keys fall back to English. */
const adminContent: DeepPartial<WorkspaceMessages['admin-content']> = {
  // Content & SEO
  title: 'المحتوى وتحسين محركات البحث (SEO)',
  // Overrides on top of the texts in the code and translation files, per language. Save a draft, preview it on the real page, then publish: the live page is regenerated without a deploy. Unpublish or revert to go back to the default.
  intro:
    'تعديلات فوق النصوص الموجودة في الشيفرة وملفات الترجمة، لكل لغة. احفظ مسودة وعاينها على الصفحة الفعلية ثم انشرها: يُعاد توليد الصفحة المنشورة خلال ثوانٍ دون نشر جديد للموقع. ألغِ النشر أو استرجع الافتراضي للعودة إلى النص الأصلي.',
  // Content sections
  sectionsLabel: 'أقسام المحتوى',
  // Language
  languageLabel: 'اللغة',
  // Your role can read content but not change it.
  readOnlyRole: 'يتيح لك دورك قراءة المحتوى دون تعديله.',
  tabs: {
    // Pages SEO
    seo: 'SEO الصفحات',
    // Tools
    tools: 'الأدوات',
    // Homepage
    home: 'الصفحة الرئيسية',
    // Blog
    blog: 'المدونة',
  },
  pages: {
    // Homepage
    home: 'الصفحة الرئيسية',
    // All tools
    tools: 'جميع الأدوات',
    // Pricing
    pricing: 'الأسعار',
    // Blog
    blog: 'المدونة',
  },
  status: {
    // Default
    default: 'افتراضي',
    // Draft, not published
    draft: 'مسودة، غير منشورة',
    // Published · newer draft
    changed: 'منشور · مسودة أحدث',
    // Published
    published: 'منشور',
  },
  entry: {
    // Preview draft
    previewDraft: 'معاينة المسودة',
    // Publish
    publish: 'نشر',
    // Publish this draft to visitors now? The live page is regenerated within seconds.
    publishConfirm: 'هل تريد نشر هذه المسودة للزوار الآن؟ تُعاد توليد الصفحة المنشورة خلال ثوانٍ.',
    // Unpublish
    unpublish: 'إلغاء النشر',
    // Visitors see the default text again (the draft is kept).
    unpublishConfirm: 'سيرى الزوار النص الافتراضي من جديد (تبقى المسودة محفوظة).',
    // Revert to default
    revert: 'استرجاع الافتراضي',
    // Delete the draft and the published version of this entry?
    deleteConfirm: 'هل تريد حذف المسودة والنسخة المنشورة لهذا العنصر؟',
    // Updated {date}
    updated: 'آخر تحديث {date}',
    // first published {date}
    firstPublished: 'أول نشر {date}',
    // Save draft
    saveDraft: 'حفظ المسودة',
  },
  actions: {
    // Edit
    edit: 'تعديل',
    // View
    view: 'عرض',
  },
  seo: {
    // Empty or unchanged fields keep the default.
    keepDefault: 'الحقول الفارغة أو غير المعدّلة تحتفظ بالقيمة الافتراضية.',
    // The homepage title is used as is.
    homeTitleAsIs: 'يُستخدم عنوان الصفحة الرئيسية كما هو.',
    // Titles get " | PDF NOVA" appended.
    titleSuffix: 'يُلحق بالعناوين " | PDF NOVA".',
    // Aim for a title up to {title} and a description up to {description} characters.
    aim: 'اجعل العنوان بحد أقصى {title} حرفًا والوصف بحد أقصى {description} حرفًا.',
    // Meta title (max {max})
    metaTitle: 'عنوان الميتا (بحد أقصى {max})',
    // Meta description (max {max})
    metaDescription: 'وصف الميتا (بحد أقصى {max})',
    // Social image URL (https:// or /path; empty = default card)
    image: 'رابط صورة المشاركة (https:// أو /مسار؛ فارغ = البطاقة الافتراضية)',
    // Search engines
    searchEngines: 'محركات البحث',
    // Default (indexing policy)
    indexDefault: 'افتراضي (سياسة الفهرسة)',
    // noindex in this language
    noindex: 'noindex في هذه اللغة',
    // Sitemap
    sitemap: 'خريطة الموقع',
    // Include (default)
    sitemapInclude: 'تضمين (افتراضي)',
    // Exclude from sitemap.xml
    sitemapExclude: 'استبعاد من sitemap.xml',
    head: [
      // Page
      'الصفحة',
      // Effective title
      'العنوان الفعلي',
      // Title
      'العنوان',
      // Description
      'الوصف',
      // Flags
      'العلامات',
      // Status
      'الحالة',
      // Actions
      'الإجراءات',
    ],
    // not in sitemap
    notInSitemap: 'خارج خريطة الموقع',
    // Legal page
    legalPage: 'صفحة قانونية',
    // Read-only: legal text needs the owner's approval and ships with a deploy (src/components/legal, one file per language).
    legalReadOnly:
      'للقراءة فقط: يحتاج النص القانوني إلى موافقة المالك ويُنشر مع نشر جديد للموقع (src/components/legal، ملف واحد لكل لغة).',
  },
  tools: {
    // Choose a tool
    choose: 'اختر أداة',
    // • = has a draft or published text in this language.
    legend: '• = لها مسودة أو نص منشور في هذه اللغة.',
    // Shown on the tool page; the FAQ also feeds its FAQPage structured data. Keep every answer true for what the tool actually does. Unchanged fields keep the default text.
    intro:
      'يظهر في صفحة الأداة؛ وتغذّي الأسئلة الشائعة أيضًا بيانات FAQPage المنظّمة الخاصة بها. احرص على أن تبقى كل إجابة صحيحة بالنسبة لما تفعله الأداة فعلًا. الحقول غير المعدّلة تحتفظ بالنص الافتراضي.',
    // H1 (max {max})
    h1: 'H1 (بحد أقصى {max})',
    // Intro
    introField: 'المقدمة',
    // How-to steps (one per line, at most 12)
    howTo: 'خطوات الاستخدام (خطوة في كل سطر، 12 كحد أقصى)',
    // FAQ {n} — question
    faqQuestion: 'سؤال شائع {n} — السؤال',
    // FAQ {n} — answer
    faqAnswer: 'سؤال شائع {n} — الإجابة',
  },
  home: {
    // Homepage text — {name}
    title: 'نصوص الصفحة الرئيسية — {name}',
    // Every text of the homepage, by section. {placeholders} such as {count} are filled in by the page; keep them. The homepage title and description are on the Pages SEO tab.
    intro:
      'كل نصوص الصفحة الرئيسية، حسب القسم. تُملأ العناصر النائبة مثل {count} تلقائيًا من الصفحة، فاحتفظ بها كما هي ({placeholders}). عنوان الصفحة الرئيسية ووصفها في تبويب SEO الصفحات.',
    changed: {
      // zero: {count} texts changed in the draft.
      zero: 'لم يتغير أي نص في المسودة.',
      // one: {count} text changed in the draft.
      one: 'تغيّر نص واحد في المسودة.',
      // two: {count} texts changed in the draft.
      two: 'تغيّر نصان في المسودة.',
      // few: {count} texts changed in the draft.
      few: 'تغيّرت {count} نصوص في المسودة.',
      // many: {count} texts changed in the draft.
      many: 'تغيّر {count} نصًا في المسودة.',
      // other: {count} texts changed in the draft.
      other: 'تغيّر {count} نص في المسودة.',
    },
    // Homepage sections
    sectionsLabel: 'أقسام الصفحة الرئيسية',
  },
  blog: {
    // Delete article
    deleteArticle: 'حذف المقال',
    // Articles
    articles: 'المقالات',
    head: [
      // Article
      'المقال',
      // Language
      'اللغة',
      // Status
      'الحالة',
      // Updated
      'آخر تحديث',
      // Actions
      'الإجراءات',
    ],
    // No articles yet.
    empty: 'لا توجد مقالات بعد.',
    // New article
    newArticle: 'مقال جديد',
    // One article per language: use the same slug to publish a translation (hreflang links only the languages it is published in). Saving creates a draft; visitors see nothing until you publish.
    newIntro:
      'مقال واحد لكل لغة: استخدم المعرّف نفسه (slug) لنشر ترجمة (يربط hreflang اللغات المنشور بها فقط). يؤدي الحفظ إلى إنشاء مسودة؛ ولا يرى الزوار شيئًا حتى تنشرها.',
    // Create draft
    createDraft: 'إنشاء مسودة',
    // Slug (a-z, 0-9, -)
    slug: 'المعرّف Slug (a-z، 0-9، -)',
    // Language
    language: 'اللغة',
    // Read-only
    readOnlyTitle: 'للقراءة فقط',
    // Your role can read articles but not write them.
    readOnlyBody: 'يتيح لك دورك قراءة المقالات دون كتابتها.',
    // Title / H1 (max {max})
    fieldTitle: 'العنوان / H1 (بحد أقصى {max})',
    // Description (meta and list, max {max})
    fieldDescription: 'الوصف (للميتا والقائمة، بحد أقصى {max})',
    // Social image URL (optional, https:// or /path)
    fieldImage: 'رابط صورة المشاركة (اختياري، https:// أو /مسار)',
    // Body — ## heading, ### subheading, - list, 1. list, **bold**, *italic*, [text](https://… or /path). No HTML.
    fieldBody:
      'النص — ## عنوان، ### عنوان فرعي، - قائمة، 1. قائمة مرقمة، **غامق**، *مائل*، [النص](https://… أو /مسار). بدون HTML.',
  },
};

export default adminContent;
