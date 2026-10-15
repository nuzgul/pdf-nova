import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/home.ts). Missing or '' keys fall back to English. */
const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign
    title: 'PDF NOVA — أدوات PDF مجانية: تحرير وتحويل ودمج وتوقيع',
    // Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.
    description:
      'أدوات PDF مجانية عبر الإنترنت لدمج الملفات وتقسيمها وضغطها وتحويلها وتحريرها وتوقيعها. تعمل الأدوات الأساسية في متصفحك، فتبقى ملفاتك على جهازك.',
  },
  hero: {
    // All-in-one PDF workspace • Core tools run in your browser
    eyebrow: 'مساحة عمل PDF متكاملة • تعمل الأدوات الأساسية في متصفحك',
    // Everything you need for PDFs.
    titleLine1: 'كل ما تحتاجه لملفات PDF.',
    // In one place.
    titleLine2: 'في مكان واحد.',
    // Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.
    intro:
      'حرّر ملفات PDF وادمجها وحوّلها ووقّعها ونظّمها بأدوات مجانية تعمل في المتصفح، بما في ذلك التعرف الضوئي على الحروف (OCR) والحماية بكلمة مرور. استكشف الدليل الكامل لتجد الأداة المناسبة للمهمة.',
    // No upload for local tools
    noUpload: 'لا رفع للملفات في الأدوات المحلية',
    // No sign-up required
    noSignUp: 'لا يلزم التسجيل',
    // No watermarks
    noWatermarks: 'بلا علامات مائية',
    // Illustrative studio preview. AI features require a configured provider and are not currently available.
    previewNote:
      'معاينة توضيحية للاستوديو. تتطلب ميزات الذكاء الاصطناعي مزوّدًا مُعدًّا وهي غير متاحة حاليًا.',
  },
  // All {count} tools
  marquee: 'جميع الأدوات ({count})',
  preview: {
    // SAVED LOCALLY
    savedLocally: 'تم الحفظ محليًا',
    // Page 1 of 8
    pageOf: 'صفحة 1 من 8',
    // Export
    export: 'تصدير',
    // Pages (8)
    pages: 'الصفحات (8)',
    // Edit mode
    editMode: 'وضع التحرير',
    // Text edit
    textEdit: 'تحرير النص',
    // “Section 4.1: The liability limitation clause applies to all parties…”
    quote: '«البند 4.1: يسري شرط تحديد المسؤولية على جميع الأطراف…»',
    // Font: Inter Bold (embedded)
    font: 'الخط: Inter Bold (مضمَّن)',
    // ✓ Saved
    saved: '✓ تم الحفظ',
    // Signed electronically
    signedElectronically: 'موقّع إلكترونيًا',
    // AI Copilot
    aiCopilot: 'مساعد الذكاء الاصطناعي',
    // PLANNED
    planned: 'مخطط له',
    // Executive Summary
    summaryTitle: 'ملخص تنفيذي',
    // Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
    summaryText: 'أبرز المخاطر: يحدّد البند 4.1 سقف مسؤولية التعويض بأتعاب 30 يومًا.',
    // Jump to Page 1, §4.1
    jumpTo: 'انتقل إلى الصفحة 1، البند 4.1',
    // Language
    language: 'اللغة',
    // English
    languageValue: 'الإنجليزية',
    // Translation is planned and requires a provider.
    translationPlanned: 'الترجمة مخطط لها وتتطلب مزوّدًا.',
    // Ask anything about this PDF…
    askPlaceholder: 'اسأل أي شيء عن ملف PDF هذا…',
  },
  // Document Engine
  brandTagline: 'محرك المستندات',
  catalog: {
    // Architectural dock // document tools
    eyebrow: 'الرصيف المعماري // أدوات المستندات',
    // Precision Instruments Catalog
    title: 'كتالوج أدوات الدقة',
    // Focused tools for everyday document work. Choose an instrument and get started.
    intro: 'أدوات مركّزة للعمل اليومي على المستندات. اختر أداة وابدأ.',
    // Filter tools
    filterLabel: 'تصفية الأدوات',
    // Popular tools
    popular: 'الأدوات الشائعة',
    groups: {
      edit: {
        // Edit & Markup
        label: 'التحرير والتعليق التوضيحي',
        // Edit & document markup
        title: 'تحرير المستندات والتعليق التوضيحي عليها',
      },
      convert: {
        // Convert
        label: 'تحويل',
        // Convert, collate & text extraction
        title: 'التحويل والتجميع واستخراج النص',
      },
      organize: {
        // Organize
        label: 'تنظيم',
        // Pages & document structure
        title: 'الصفحات وبنية المستند',
      },
      security: {
        // Security
        label: 'الأمان',
        // Security & privacy
        title: 'الأمان والخصوصية',
      },
      sign: {
        // Sign & Forms
        label: 'التوقيع والنماذج',
        // Signatures & interactive forms
        title: 'التوقيعات والنماذج التفاعلية',
      },
      ai: {
        // Intelligence
        label: 'الذكاء',
        // Compare & document intelligence
        title: 'المقارنة وذكاء المستندات',
      },
    },
    // ■ Category {number}: {title}
    groupHeading: '■ الفئة {number}: {title}',
    // {count} instruments // suite {suite}
    groupMeta: 'الأدوات: {count} // المجموعة {suite}',
    // Flagship instrument
    flagshipEyebrow: 'الأداة الرئيسية',
    // {tool} & Document Markup
    flagshipTitle: '{tool} والتعليق التوضيحي على المستندات',
    // Add text, images and annotations. Match detected text styles with visual replacement overlays.
    flagshipBody:
      'أضف نصوصًا وصورًا وتعليقات توضيحية. طابِق أنماط النص المكتشفة باستخدام طبقات استبدال مرئية.',
    // Direct object manipulation
    flagshipDetail: 'التعامل المباشر مع العناصر',
    // In your browser
    inBrowser: 'في متصفحك',
    // Not available yet
    notAvailable: 'غير متاح بعد',
    // Open {tool}
    openTool: 'فتح {tool}',
    // Launch Editor
    launchEditor: 'فتح المحرر',
    // Explore
    explore: 'استكشاف',
    // Explore all {count} tools in the directory
    allTools: 'استكشف جميع الأدوات ({count}) في الدليل',
  },
  workflows: {
    // Document workflow suites // 5 starting points
    eyebrow: 'مجموعات سير عمل المستندات // 5 نقاط انطلاق',
    // Engineered Document Workflows // 5
    titleLine1: 'سير عمل مستندات مصمَّم بعناية // 5',
    // Purposeful Pipelines
    titleLine2: 'مسارات هادفة',
    // A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.
    intro:
      'مسار عملي من الملف المصدر إلى المستند النهائي. افتح كل مرحلة عند الحاجة؛ وتتشارك الأدوات المتوافقة ملف PDF النشط الخاص بك. هذه مسارات عمل موجَّهة وليست مهام دفعية تلقائية.',
    // Start workflow
    start: 'بدء سير العمل',
    // Stage {number}
    stage: 'المرحلة {number}',
    // Local tool
    localTool: 'أداة محلية',
    // Provider required
    providerRequired: 'يتطلب مزوّدًا',
    // Open tool
    openTool: 'فتح الأداة',
    // View availability
    viewAvailability: 'عرض حالة التوفر',
    items: [
      {
        // Legal & Document Sanitization
        name: 'الشؤون القانونية وتنقية المستندات',
        // Review / Redact / Protect
        tag: 'مراجعة / تنقيح / حماية',
        notes: [
          // Review text and mark the areas you want to change.
          'راجع النص وحدّد المناطق التي تريد تغييرها.',
          // Permanently remove marked content by rebuilding affected pages.
          'أزل المحتوى المحدد نهائيًا عبر إعادة بناء الصفحات المتأثرة.',
          // Remove supported document information and metadata.
          'أزل معلومات المستند والبيانات الوصفية المدعومة.',
          // Save a password-protected copy with AES-256 encryption.
          'احفظ نسخة محمية بكلمة مرور بتشفير AES-256.',
        ],
      },
      {
        // Architectural & Blueprint Collation
        name: 'تجميع المخططات والرسومات المعمارية',
        // PDF sheets / Page layout
        tag: 'أوراق PDF / تخطيط الصفحة',
        notes: [
          // Combine your existing PDF sheets into one document.
          'ادمج أوراق PDF الحالية لديك في مستند واحد.',
          // Reorder, rotate and remove pages from your drawing set.
          'أعد ترتيب الصفحات في مجموعة رسوماتك، وأدِرها، واحذف منها.',
          // Trim page margins with visual crop controls.
          'قصّ هوامش الصفحات بأدوات اقتصاص مرئية.',
          // Fit the assembled document to your chosen page size.
          'اضبط المستند المجمَّع على حجم الصفحة الذي تختاره.',
        ],
      },
      {
        // Financial Reports & Text Extraction
        name: 'التقارير المالية واستخراج النص',
        // Reports / Scans / Documents
        tag: 'تقارير / مسح ضوئي / مستندات',
        notes: [
          // Capture paper statements or import existing photos.
          'التقط كشوفات ورقية أو استورد صورًا موجودة.',
          // Recognize printed text in six supported languages.
          'تعرّف على النص المطبوع بست لغات مدعومة.',
          // Extract selectable text as plain text or Markdown.
          'استخرج النص القابل للتحديد كنص عادي أو بصيغة Markdown.',
          // Reconstruct an editable Word document from PDF content.
          'أعد بناء مستند Word قابل للتحرير من محتوى PDF.',
        ],
      },
      {
        // Forms, Signatures & Secure Sharing
        name: 'النماذج والتوقيعات والمشاركة الآمنة',
        // AcroForms / Simple signatures
        tag: 'AcroForms / توقيعات بسيطة',
        notes: [
          // Add text fields, checkboxes, dropdowns and radio groups.
          'أضف حقولًا نصية ومربعات اختيار وقوائم منسدلة ومجموعات أزرار اختيار.',
          // Complete form fields and keep them editable or flatten them.
          'أكمل حقول النموذج واتركها قابلة للتحرير أو سطّحها.',
          // Draw, type or reuse a saved signature image.
          'ارسم توقيعك أو اكتبه أو أعد استخدام صورة توقيع محفوظة.',
          // Encrypt the finished PDF before sharing it yourself.
          'شفّر ملف PDF النهائي قبل أن تشاركه بنفسك.',
        ],
      },
      {
        // Research & Document Intelligence
        name: 'البحث وذكاء المستندات',
        // Text / Compare / AI options
        tag: 'النص / المقارنة / خيارات الذكاء الاصطناعي',
        notes: [
          // Make scanned pages searchable before reviewing them.
          'اجعل الصفحات الممسوحة ضوئيًا قابلة للبحث قبل مراجعتها.',
          // Read and export the document’s existing text layer.
          'اقرأ طبقة النص الموجودة في المستند وصدّرها.',
          // Compare extracted text between two document versions.
          'قارن النص المستخرج بين نسختين من المستند.',
          // AI summaries require a configured provider and visitor access.
          'تتطلب ملخصات الذكاء الاصطناعي مزوّدًا مُعدًّا وإتاحة الوصول للزائر.',
        ],
      },
    ],
  },
  security: {
    // Document architecture // Privacy & performance
    eyebrow: 'بنية المستندات // الخصوصية والأداء',
    // A Lighter Way to Work with PDFs.
    title: 'طريقة أخف للعمل مع ملفات PDF.',
    // Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.
    intro: 'ابدأ في متصفحك. اختر الأدوات المحلية للعمل اليومي، مع حدود واضحة للميزات التي تعتمد على الخادم.',
    light: {
      // Know your processing route
      eyebrow: 'اعرف مسار المعالجة',
      // Choose the right tool for the job
      title: 'اختر الأداة المناسبة للمهمة',
      items: [
        {
          // Provider-dependent conversions
          title: 'تحويلات تعتمد على مزوّد',
          // Office conversions need an available server engine. Availability is shown before you begin.
          body: 'تحتاج تحويلات Office إلى محرك خادم متاح. تُعرض حالة التوفر قبل أن تبدأ.',
        },
        {
          // AI is an optional service
          title: 'الذكاء الاصطناعي خدمة اختيارية',
          // AI tools require a configured provider. Their data handling differs from local PDF processing.
          body: 'تتطلب أدوات الذكاء الاصطناعي مزوّدًا مُعدًّا. ويختلف تعاملها مع البيانات عن معالجة PDF المحلية.',
        },
        {
          // Understand editing limits
          title: 'افهم حدود التحرير',
          // Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.
          body: 'يستخدم استبدال النص طبقة مرئية. أما التنقيح الدائم فهو أداة منفصلة تعيد بناء الصفحات المتأثرة.',
        },
      ],
      // Check tool availability
      link: 'تحقق من توفر الأداة',
    },
    dark: {
      // Browser-based document workspace
      eyebrow: 'مساحة عمل للمستندات داخل المتصفح',
      // Local core tools
      tag: 'أدوات أساسية محلية',
      // PDF NOVA Browser Runtime
      title: 'بيئة تشغيل PDF NOVA في المتصفح',
      items: [
        {
          // No desktop installation
          title: 'لا حاجة إلى تثبيت على سطح المكتب',
          // Open a tool and work in your browser. PDF engines load when you need them.
          body: 'افتح أداة واعمل في متصفحك. تُحمَّل محركات PDF عند الحاجة إليها.',
        },
        {
          // Your files stay on your device
          title: 'تبقى ملفاتك على جهازك',
          // Local tools process documents in browser workers. Files are not uploaded for those operations.
          body: 'تعالج الأدوات المحلية المستندات في عمليات خلفية داخل المتصفح. لا يتم رفع الملفات في هذه العمليات.',
        },
        {
          // Continue where you left off
          title: 'تابع من حيث توقفت',
          // The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.
          body: 'ينتقل ملف PDF النشط بين الأدوات المتوافقة. ويستعيد الاسترداد المحلي النسخة المعتمدة من الملف بعد تحديث الصفحة.',
        },
      ],
      // Read our privacy approach
      link: 'اطّلع على نهجنا في الخصوصية',
    },
  },
  metrics: {
    // Workspace capabilities
    label: 'قدرات مساحة العمل',
    // 01 // Local tools
    localLabel: '01 // الأدوات المحلية',
    // Implemented browser tools
    localNote: 'أدوات المتصفح المنفَّذة',
    // 02 // Access
    accessLabel: '02 // الوصول',
    // No sign-up
    accessValue: 'دون تسجيل',
    // Start with free local tools
    accessNote: 'ابدأ بالأدوات المحلية المجانية',
    // 03 // Documents
    documentsLabel: '03 // المستندات',
    // One session
    documentsValue: 'جلسة واحدة',
    // Reuse your PDF across compatible tools
    documentsNote: 'أعد استخدام ملف PDF نفسه في الأدوات المتوافقة',
    // 04 // Privacy
    privacyLabel: '04 // الخصوصية',
    // Your device
    privacyValue: 'جهازك',
    // Local processing for core tools
    privacyNote: 'معالجة محلية للأدوات الأساسية',
  },
  footer: {
    // A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.
    about:
      'مساحة عمل مركّزة للمستندات. تعمل أدوات PDF الأساسية محليًا، مع بيان واضح لتوفر الميزات التي تعتمد على مزوّد.',
    // Read our privacy policy
    privacyLink: 'اقرأ سياسة الخصوصية',
    columns: {
      // Editing & composing
      editing: 'التحرير والإنشاء',
      // Convert & organize
      convert: 'التحويل والتنظيم',
      // Sign & protect
      sign: 'التوقيع والحماية',
      // Workspace
      workspace: 'مساحة العمل',
    },
    links: {
      // Add Header & Footer
      addHeaderFooter: 'إضافة رأس وتذييل',
      // Form Builder
      formBuilder: 'منشئ النماذج',
      // All tools
      allTools: 'جميع الأدوات',
      // Dashboard
      dashboard: 'لوحة التحكم',
      // Files
      files: 'الملفات',
      // Pricing
      pricing: 'الأسعار',
    },
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. جميع الحقوق محفوظة.',
    // Built for focused document work
    tagline: 'مصمّم للعمل المركّز على المستندات',
  },
};

export default home;
