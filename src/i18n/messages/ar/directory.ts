import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/directory.ts). Missing or '' keys fall back to English. */
const directory: DeepPartial<Messages['directory']> = {
  meta: {
    // All PDF Tools — Merge, Convert, Compress & More
    title: 'جميع أدوات PDF — دمج وتحويل وضغط والمزيد',
    // Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.
    description:
      'استكشف {count} من أدوات PDF NOVA والإضافات المخطط لها. اعثر على أدوات مجانية في المتصفح للدمج والتحرير والتحويل وOCR وغيرها، مع بيان حالة التوفر.',
  },
  // Tools directory
  eyebrow: 'دليل الأدوات',
  // {count} tools run in your browser
  localCount: 'الأدوات التي تعمل في متصفحك: {count}',
  // PDF Utilities & Tools Directory
  h1: 'دليل أدوات PDF',
  // Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.
  intro:
    'تصفّح الأدوات المتاحة والإضافات المخطط لها لتنظيم ملفات PDF وتحريرها وتحويلها وتأمينها وتوقيعها. تعرض كل بطاقة حالة التوفر وطريقة المعالجة.',
  // {count} Available
  availableCount: 'المتاحة الآن: {count}',
  // {count} free to use
  soonCount: 'قريبًا: {count}',
  // Tool categories
  categoriesLabel: 'فئات الأدوات',
  // Catalog index
  catalogIndex: 'فهرس الكتالوج',
  // All Tools
  allTools: 'جميع الأدوات',
  // Batch processing
  batchTitle: 'المعالجة الدفعية',
  // Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.
  batchBody: 'تشغيل عملية واحدة على عدة ملفات مخطط له في PDF NOVA Pro. المعالجة الدفعية غير متاحة بعد.',
  // See Pro plans
  batchCta: 'عرض خطط Pro',
  // {count} Tools
  categoryCount: 'الأدوات: {count}',
  // No tools match your search. Try a different word, like “merge” or “convert”.
  empty: 'لا توجد أدوات تطابق بحثك. جرّب كلمة أخرى، مثل «دمج» أو «تحويل».',
  // Local processing guarantee
  guaranteeTitle: 'ضمان المعالجة المحلية',
  // Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.
  guaranteeBody:
    'تعالج الأدوات الموسومة بعبارة «يعمل في متصفحك» الملفات في ذاكرة جهازك، ولا يتم رفع الملفات أبدًا.',
  // How it works
  howItWorks: 'كيف يعمل',
  // View planned Pro features
  proFeatures: 'عرض ميزات Pro المخطط لها',
};

export default directory;
