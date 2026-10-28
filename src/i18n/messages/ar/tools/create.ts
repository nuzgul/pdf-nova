import type { ToolDictionary } from '@/i18n/tools';

/**
 * ar: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'إنشاء ملف PDF',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'أنشئ صفحات فارغة وفواتير وسيرًا ذاتية وخطابات وتقارير من القوالب.',
    // Browse Templates
    cta: 'تصفّح القوالب',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'إنشاء PDF من القوالب — فواتير وسير ذاتية',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'أنشئ ملفات PDF احترافية من قوالب جاهزة: صفحات فارغة وفواتير وسير ذاتية وخطابات وتقارير. املأ الحقول وعاين النتيجة ونزّلها فورًا.',
      // Create a PDF from a Template
      h1: 'إنشاء ملف PDF من قالب',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'ابدأ من قالب مصمَّم باحترافية، واملأ بياناتك ونزّل ملف PDF متقنًا. لا حاجة إلى برنامج تصميم أو معالج نصوص.',
    },
    howTo: [
      // Pick a template from the gallery.
      'اختر قالبًا من المعرض.',
      // Fill in the fields and adjust the design.
      'املأ الحقول وعدّل التصميم.',
      // Download your PDF.
      'نزّل ملف PDF.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'قوالب مصمَّمة',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'فواتير وسير ذاتية وخطابات تقديم وتقارير بخطوط وتخطيط أنيقين.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // No sign-up, no watermark
        title: 'بلا تسجيل وبلا علامة مائية',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'افتح الصفحة وابدأ العمل. النتائج ملفات PDF نظيفة بلا أي علامة تجارية مضافة.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: 'هل يمكنني حفظ قوالبي الخاصة؟',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'نزّل ملف PDF الناتج للاحتفاظ به. حفظ القوالب المخصصة أو مزامنتها بين الأجهزة غير متاح.',
      },
    ],
  },
};

export default tools;
