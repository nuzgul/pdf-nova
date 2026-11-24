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
  'resume-invoice-report-maker': {
    // Resume, Invoice & Report Maker
    name: 'صانع السيرة الذاتية والفواتير والتقارير',
    // Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.
    summary: 'أنشئ سيرة ذاتية أو فاتورة أو تقريرًا من تصاميم جاهزة بنص نموذجي، ثم نزّل ملف PDF.',
    // Start a Document
    cta: 'ابدأ مستندًا',
    seo: {
      // Resume, Invoice & Report Maker — PDF Templates
      title: 'صانع السيرة الذاتية والفواتير والتقارير — قوالب PDF',
      // Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.
      description:
        'أنشئ سيرة ذاتية أو فاتورة أو تقرير أعمال في دقائق: اختر أحد 36 تصميمًا، واستبدل النص النموذجي، ونزّل ملف PDF نظيفًا. التصاميم المجانية لا تحتاج إلى تسجيل.',
      // Make a Resume, Invoice or Report
      h1: 'أنشئ سيرة ذاتية أو فاتورة أو تقريرًا',
      // Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.
      intro:
        'اختر تصميمًا، واستبدل النص النموذجي بنصك، ونزّل ملف PDF جاهزًا للطباعة. 15 تصميمًا مجانية، و21 تصميمًا من فئة Pro تضيف صفحات غلاف وصورًا وأعمدة جانبية وخطوطًا مميزة.',
    },
    howTo: [
      // Choose Resume, Invoice or Report and pick a design.
      'اختر السيرة الذاتية أو الفاتورة أو التقرير، ثم اختر تصميمًا.',
      // Replace the sample text with your own details.
      'استبدل النص النموذجي ببياناتك.',
      // Preview it and download your PDF.
      'عاين المستند ونزّل ملف PDF.',
    ],
    benefits: [
      {
        // 36 ready designs
        title: '36 تصميمًا جاهزًا',
        // Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.
        body: 'سير ذاتية وفواتير وتقارير بنص نموذجي مكتوب لوظائف وشركات حقيقية، جاهزة للتعديل.',
      },
      {
        // Files stay on your device
        title: 'تبقى الملفات على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يتم رفع مستندك إلى أي خادم أبدًا، لذا لا يوجد ما يلزم حذفه بعد ذلك.',
      },
      {
        // Free and Pro designs
        title: 'تصاميم مجانية وتصاميم Pro',
        // 15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.
        body: '15 تصميمًا مجانية دون تسجيل. تضيف تصاميم Pro صفحات غلاف وصورًا وتخطيطات بعمودين وخطوطًا مميزة.',
      },
    ],
    faqs: [
      {
        // Are the templates free?
        q: 'هل القوالب مجانية؟',
        // Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.
        a: 'خمسة تصاميم من كل نوع مجانية ولا تحتاج إلى حساب. أما السبعة الأخرى من كل نوع فهي ضمن خطة Pro، ويمكنك معاينتها مجانًا.',
      },
      {
        // Can I add my photo or logo?
        q: 'هل يمكنني إضافة صورتي أو شعاري؟',
        // Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.
        a: 'نعم. تقبل التصاميم التي تحتوي على مساحة للصورة أو الشعار ملف PNG أو JPG حتى 5 ميغابايت. تبقى الصورة على جهازك.',
      },
    ],
  },
};

export default tools;
