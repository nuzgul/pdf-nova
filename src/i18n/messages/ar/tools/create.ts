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
  'resume-builder': {
    // Resume Builder
    name: 'منشئ السيرة الذاتية',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: 'أنشئ سيرتك الذاتية قسمًا بعد قسم، وتحقق من درجة ATS، وأصلح نقاط الضعف بالذكاء الاصطناعي.',
    // Build My Resume
    cta: 'أنشئ سيرتي الذاتية',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: 'منشئ السيرة الذاتية مع درجة ATS ومراجعة الذكاء الاصطناعي',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: 'أنشئ سيرة ذاتية أنيقة من نموذج بسيط، ونزّل ملف PDF جاهزًا للطباعة، وقيّم سيرة ذاتية موجودة لأنظمة ATS ودع الذكاء الاصطناعي يشير إلى الأجزاء الضعيفة مع إعادة صياغتها.',
      // Resume Builder with ATS Check
      h1: 'منشئ السيرة الذاتية مع فحص ATS',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: 'أدخل خبرتك وتعليمك ومهاراتك، واختر تصميمًا ونزّل ملف PDF. يضيف Pro تصميمًا متوافقًا مع ATS، ودرجة ATS لأي سيرة ذاتية، ومراجعة بالذكاء الاصطناعي تعيد كتابة الأجزاء الضعيفة.',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      'أدخل بياناتك، أو ارفع سيرتك الذاتية الحالية لتقييمها.',
      // Check the ATS score and apply the suggested fixes.
      'راجع درجة ATS وطبّق الإصلاحات المقترحة.',
      // Pick a design and download your PDF.
      'اختر تصميمًا ونزّل ملف PDF الخاص بك.',
    ],
    benefits: [
      {
        // ATS score
        title: 'درجة ATS',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: 'ثمانية فحوصات تهم أنظمة تتبع المتقدمين: نص مقروء، وأقسام، وتواريخ، ونقاط، وطول المستند، وكلمات إعلان الوظيفة المفتاحية.',
      },
      {
        // AI weak-point review
        title: 'مراجعة نقاط الضعف بالذكاء الاصطناعي',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: 'يكتشف الذكاء الاصطناعي الأسطر الضعيفة في سيرتك الذاتية ويكتب نسخة أقوى يمكنك تطبيقها بنقرة واحدة.',
      },
      {
        // Files stay on your device
        title: 'ملفاتك تبقى على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يُرفع مستندك أبدًا إلى خادم، لذلك لا يوجد ما يجب حذفه بعد ذلك.',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: 'ما درجة ATS؟',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: 'يقرأ كثير من أصحاب العمل السير الذاتية بنظام تتبع المتقدمين (ATS). توضح الدرجة مدى سهولة قراءة هذا النظام لسيرتك الذاتية ومدى توافقها مع إعلان الوظيفة الذي تلصقه.',
      },
      {
        // Is my resume sent anywhere?
        q: 'هل تُرسل سيرتي الذاتية إلى مكان ما؟',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: 'يعمل النموذج والتصاميم ودرجة ATS على جهازك. فقط مراجعة الذكاء الاصطناعي ترسل نص السيرة الذاتية إلى مزوّد الذكاء الاصطناعي لدينا، وذلك عند طلبك لها.',
      },
      {
        // What is free?
        q: 'ما المجاني؟',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: 'النموذج والتصاميم المجانية بلا تسجيل. أما التصميم المتوافق مع ATS ودرجة ATS ومراجعة الذكاء الاصطناعي فهي ضمن خطة Pro.',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: 'منشئ الفواتير',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: 'أنشئ فواتير بضريبة القيمة المضافة لكل بند، وإجماليات بعملتك، وتوقيعك وختمك.',
    // Create an Invoice
    cta: 'أنشئ فاتورة',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: 'منشئ فواتير مجاني مع ضريبة القيمة المضافة والتوقيع',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: 'أنشئ فاتورة PDF احترافية: ضريبة القيمة المضافة أو ضريبة المبيعات لكل بند، وإجماليات تلقائية، وعملة مضبوطة لبلدك، وتوقيع مرسوم على الشاشة وختم شركتك.',
      // Invoice Generator
      h1: 'منشئ الفواتير',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: 'أضف بنودك وسيُحسب لك كل من الضريبة والإجماليات والعملة. وقّع على الشاشة ونزّل ملف PDF. يحفظ Pro توقيعك في حسابك ويضيف ختم شركتك.',
    },
    howTo: [
      // Enter your business, your client and the items.
      'أدخل بيانات نشاطك وعميلك والبنود.',
      // Check the VAT and totals, then sign the invoice.
      'راجع ضريبة القيمة المضافة والإجماليات ثم وقّع الفاتورة.',
      // Download the PDF invoice.
      'نزّل الفاتورة بصيغة PDF.',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: 'ضريبة محسوبة لك',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: 'ضريبة القيمة المضافة أو GST أو ضريبة المبيعات لكل بند، وتفصيل حسب النسبة، والخصم والشحن، مع تقريب صحيح.',
      },
      {
        // Signature and stamp
        title: 'التوقيع والختم',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: 'وقّع بالفأرة أو بإصبعك. يحتفظ Pro بتوقيعك في حسابك ويضيف ختمك.',
      },
      {
        // Files stay on your device
        title: 'ملفاتك تبقى على جهازك',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'تتم المعالجة في متصفحك. لا يُرفع مستندك أبدًا إلى خادم، لذلك لا يوجد ما يجب حذفه بعد ذلك.',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: 'كيف تُختار العملة؟',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: 'نستنتج بلدك من اتصالك ونضبط مسبقًا عملته واسم ضريبته ونسبتها القياسية. يمكنك تغييرها في أي وقت ونتذكر اختيارك.',
      },
      {
        // Where is my signature stored?
        q: 'أين يُحفظ توقيعي؟',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: 'على جهازك، إلا إذا كنت مشتركًا في Pro واخترت حفظه في حسابك لتستخدمه على أي جهاز. يمكنك حذفه في أي وقت.',
      },
    ],
  },
};

export default tools;
