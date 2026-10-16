import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/pricing.ts). Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    // Pricing — Free PDF Tools & PDF NOVA Pro
    title: 'الأسعار — أدوات PDF مجانية وPDF NOVA Pro',
    // Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.
    description:
      'استخدم أدوات PDF المجانية وOCR وتحويل PDF إلى Word دون حساب. اطّلع على معاينة ميزات PDF NOVA Pro المخطط لها وأسعاره. الاشتراكات المدفوعة غير متاحة بعد.',
  },
  hero: {
    // Free core tools • Pro preview
    badge: 'أدوات أساسية مجانية • معاينة Pro',
    // Subscription & Plans
    heading: 'الاشتراك والخطط',
    // Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.
    intro:
      'استخدم أدوات المتصفح المجانية، بما في ذلك OCR وتحويل PDF إلى Word. إن Pro وEnterprise عرضان مخطط لهما؛ والاشتراكات والمعالجة الدفعية والتخزين السحابي غير متاحة بعد.',
  },
  price: {
    // / month
    perMonth: '/ شهر',
    // Free forever — no card needed
    freeForever: 'مجاني للأبد — دون الحاجة إلى بطاقة',
    billedMonthly: 'تتم الفوترة شهريًا، ويمكنك الإلغاء في أي وقت',
  },
  plans: {
    free: {
      // Free Forever
      name: 'مجاني للأبد',
      // Community Tier
      eyebrow: 'باقة المجتمع',
      // Essential document tools for everyday reading and quick light edits.
      tagline: 'أدوات مستندات أساسية للقراءة اليومية والتعديلات الخفيفة السريعة.',
      highlights: [
        // Merge, split, organize, rotate, crop and compress PDFs
        'دمج ملفات PDF وتقسيمها وتنظيمها وتدويرها واقتصاصها وضغطها',
        // Core tools run in your browser — files stay on your device
        'تعمل الأدوات الأساسية في متصفحك — وتبقى الملفات على جهازك',
        // PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word
        'PDF إلى JPG/PNG، والصور إلى PDF، وPDF إلى نص، وPDF إلى Word',
        // OCR and searchable PDFs in your browser
        'OCR وملفات PDF القابلة للبحث في متصفحك',
        // Page numbers, watermarks and metadata cleanup
        'ترقيم الصفحات والعلامات المائية وتنظيف البيانات الوصفية',
        // No account required
        'لا حاجة إلى حساب',
      ],
      // No sign-up
      badge: 'دون تسجيل',
      // Use free tools
      cta: 'استخدم الأدوات المجانية',
    },
    pro: {
      // PDF NOVA Pro
      name: 'PDF NOVA Pro',
      // Individual & Pro
      eyebrow: 'الأفراد والمحترفون',
      // Planned paid offer for AI, batch processing and cloud storage.
      tagline: 'عرض مدفوع مخطط له للذكاء الاصطناعي والمعالجة الدفعية والتخزين السحابي.',
      highlights: [
        // Everything in Free
        'كل ما في الباقة المجانية',
        // AI chat, summaries, study guides and PDF translation
        'المحادثة بالذكاء الاصطناعي والملخصات وأدلة الدراسة وترجمة ملفات PDF',
        // 2 GB cloud conversions planned (current server upload cap: 100 MB)
        'تحويلات سحابية بحجم 2 GB مخطط لها (الحد الحالي للرفع إلى الخادم: 100 MB)',
        // Batch processing planned (up to 100 files per job)
        'معالجة دفعية مخطط لها (حتى 100 ملف لكل مهمة)',
        // 50 GB cloud storage with 90-day history planned
        'تخزين سحابي بسعة 50 GB مع سجل لمدة 90 يومًا مخطط له',
      ],
      // Planned
      badge: 'مخطط له',
      // RECOMMENDED FOR POWER USERS
      recommended: 'موصى به للمستخدمين المحترفين',
      // Upgrade to {name}
      upgrade: 'الترقية إلى {name}',
      // Pro is launching soon
      soon: 'إطلاق Pro قريبًا',
      // Payments aren't enabled yet — free tools work now.
      paymentsOff: 'المدفوعات غير مفعّلة بعد — الأدوات المجانية تعمل الآن.',
    },
    enterprise: {
      // Enterprise
      name: 'Enterprise',
      // Teams & Legal
      eyebrow: 'الفرق والشؤون القانونية',
      // Planned team offer; administration and SSO are not available yet.
      tagline: 'عرض مخطط له للفرق؛ الإدارة وSSO غير متاحتين بعد.',
      highlights: [
        // Everything in Pro
        'كل ما في Pro',
        // Centralized team administration planned
        'إدارة مركزية للفريق مخطط لها',
        // SSO / SAML integration planned
        'تكامل SSO / SAML مخطط له',
        // Audit logging planned
        'تسجيل التدقيق مخطط له',
        // Priority support planned
        'دعم ذو أولوية مخطط له',
      ],
      // Teams
      badge: 'الفرق',
      // Contact sales
      contactSales: 'التواصل مع المبيعات',
      // Enterprise coming soon
      soon: 'Enterprise قريبًا',
    },
    // {item}, plus:
    plus: '{item}، بالإضافة إلى:',
    badges: {
      // FREE
      free: 'مجاني',
      // PRO
      pro: 'PRO',
      // ENTERPRISE
      enterprise: 'ENTERPRISE',
    },
  },
  highlights: [
    {
      // Instant
      title: 'فوري',
      // Core tools run in your browser
      body: 'تعمل الأدوات الأساسية في متصفحك',
    },
    {
      // No upload
      title: 'بلا رفع',
      // Local tools never send files
      body: 'لا ترسل الأدوات المحلية الملفات أبدًا',
    },
    {
      // Cited AI
      title: 'ذكاء اصطناعي مع استشهادات',
      // Requires a configured provider and access
      body: 'يتطلب مزوّدًا مُعدًّا ووصولًا',
    },
    {
      // Cloud storage
      title: 'التخزين السحابي',
      // Planned for Pro; not available yet
      body: 'مخطط له لخطة Pro؛ غير متاح بعد',
    },
  ],
  matrix: {
    // Compare plans
    eyebrow: 'مقارنة الخطط',
    // Feature Comparison
    heading: 'مقارنة الميزات',
    // What each plan includes, in plain terms.
    intro: 'ما تتضمنه كل خطة، بعبارات واضحة.',
    columns: {
      // Feature
      feature: 'الميزة',
      // Free
      free: 'مجانية',
      // Pro
      pro: 'Pro',
      // Enterprise
      enterprise: 'Enterprise',
    },
    // Included
    included: 'مشمول',
    // Not included
    notIncluded: 'غير مشمول',
    cells: {
      // Unlimited
      unlimited: 'غير محدود',
      // Not available
      notAvailable: 'غير متاح',
      // In your browser
      inBrowser: 'في متصفحك',
      // Planned
      planned: 'مخطط له',
      // Provider + access required
      providerAccess: 'يتطلب مزوّدًا ووصولًا',
      // Not implemented
      notImplemented: 'غير منفَّذ',
      // {size} MB per file
      mbPerFile: '{size} MB لكل ملف',
      // {size} GB per file
      gbPerFile: '{size} GB لكل ملف',
      // {size} GB
      gb: '{size} GB',
      // {size} TB
      tb: '{size} TB',
      // {value} planned
      withPlanned: '{value} (مخطط له)',
      // {count} files per job planned
      filesPerJobPlanned: '{count} ملف لكل مهمة (مخطط له)',
      // {count} days planned
      daysPlanned: '{count} يومًا (مخطط له)',
    },
    processing: {
      // Processing
      title: 'المعالجة',
      // In-browser tools (merge, split, compress…)
      inBrowser: 'أدوات المتصفح (الدمج والتقسيم والضغط…)',
      // Cloud file size (provider required; current cap 100 MB)
      cloudFile: 'حجم الملف السحابي (يتطلب مزوّدًا؛ الحد الحالي 100 MB)',
      // Batch processing (not available yet)
      batch: 'المعالجة الدفعية (غير متاحة بعد)',
    },
    security: {
      // Security & privacy
      title: 'الأمان والخصوصية',
      // Local processing for core tools
      localCore: 'معالجة محلية للأدوات الأساسية',
      // Password protection
      password: 'الحماية بكلمة مرور',
      // Permanent redaction
      redaction: 'التنقيح الدائم',
      // SSO / SAML
      sso: 'SSO / SAML',
    },
    ai: {
      // AI & OCR
      title: 'الذكاء الاصطناعي وOCR',
      // Ask PDF, summaries & study guides
      askPdf: 'اسأل ملف PDF والملخصات وأدلة الدراسة',
      // Translation
      translation: 'الترجمة',
      // Ask across multiple PDFs
      askMultiple: 'السؤال عبر عدة ملفات PDF',
      // OCR & searchable PDFs
      ocr: 'OCR وملفات PDF القابلة للبحث',
      // PDF to Word
      pdfToWord: 'PDF إلى Word',
    },
    storage: {
      // Storage & signatures
      title: 'التخزين والتوقيعات',
      // Cloud storage
      cloudStorage: 'التخزين السحابي',
      // Simple e-signatures
      simpleSignatures: 'التوقيعات الإلكترونية البسيطة',
      // Certificate-based digital signatures
      certificateSignatures: 'التوقيعات الرقمية المعتمدة على الشهادات',
      // Version history
      history: 'سجل الإصدارات',
    },
  },
  // Frequently Asked Questions
  faqHeading: 'الأسئلة الشائعة',
  // Plans, privacy and how the tools work.
  faqIntro: 'الخطط والخصوصية وكيفية عمل الأدوات.',
  faqs: [
    {
      // Can I use PDF NOVA without paying?
      q: 'هل يمكنني استخدام PDF NOVA دون دفع؟',
      // Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.
      a: 'نعم. الأدوات الأساسية مثل الدمج والتقسيم والضغط والتنظيم وPDF إلى JPG مجانية، ولا تحتاج إلى حساب، ولا تضيف علامة مائية.',
    },
    {
      // Does PDF NOVA store or inspect my documents?
      q: 'هل يخزّن PDF NOVA مستنداتي أو يفحصها؟',
      // Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.
      a: 'لا تؤدي المعالجة المحلية إلى رفع ملفك. وترسل الأدوات السحابية الملفات أو النص المستخرج إلى المزوّد المُعدّ لإنتاج النتيجة. لا يحتفظ PDF NOVA بسجل للمستندات؛ وللمزوّدين الخارجيين شروطهم الخاصة للاحتفاظ بالبيانات.',
    },
    {
      // What does Pro add?
      q: 'ماذا تضيف خطة Pro؟',
      // Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.
      a: 'Pro عرض مدفوع مخطط له. تحتوي أدوات الذكاء الاصطناعي وبعض أدوات التحويل على تكاملات تتطلب مزوّدًا مُعدًّا ووصولًا. الترجمة والمعالجة الدفعية والتخزين السحابي وسجل الإصدارات غير متاحة بعد. أما OCR داخل المتصفح وتحويل PDF إلى Word فمجانيان بالفعل.',
    },
    {
      // Can I subscribe to Pro now?
      q: 'هل يمكنني الاشتراك في Pro الآن؟',
      // Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.
      a: 'الاشتراكات المدفوعة غير متاحة بعد. الأسعار والميزات المدفوعة المعروضة هنا مجرد معاينة. ستتوفر شروط الشراء والإلغاء واسترداد المبالغ عند إطلاق الفوترة.',
    },
  ],
  cta: {
    // Not sure which plan you need?
    heading: 'لست متأكدًا من الخطة التي تحتاجها؟',
    // Start with the free tools — no account required. See exactly how your files are handled before you decide.
    body: 'ابدأ بالأدوات المجانية — دون الحاجة إلى حساب. اطّلع بالتفصيل على كيفية التعامل مع ملفاتك قبل أن تقرر.',
    // How files are handled
    privacy: 'كيف يتم التعامل مع الملفات',
    // Browse free tools
    tools: 'تصفّح الأدوات المجانية',
  },
  snapshot: {
    // Transparent, honest pricing
    heading: 'أسعار شفافة وصريحة',
    // Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.
    intro:
      'أدوات PDF اليومية وOCR وتحويل PDF إلى Word مجانية. اطّلع على معاينة عرض Pro المخطط له؛ والاشتراكات المدفوعة والمعالجة الدفعية والتخزين السحابي غير متاحة بعد.',
    // $0 / month
    freePrice: '$0 / شهر',
    // AI summaries and chat
    noAi: 'ملخصات الذكاء الاصطناعي والمحادثة',
    // Use Free Tools Now
    useFree: 'استخدم الأدوات المجانية الآن',
    // Planned Pro offer
    plannedOffer: 'عرض Pro المخطط له',
    // / month
    perMonth: '/ شهر',
    // Preview {name}
    preview: 'معاينة {name}',
    // Ready to transform your document workflow?
    readyHeading: 'هل أنت مستعد لتطوير سير عمل مستنداتك؟',
    // Private, fast PDF tools that work right in your browser — no installation and no sign-up.
    readyBody: 'أدوات PDF خاصة وسريعة تعمل مباشرةً في متصفحك — دون تثبيت ودون تسجيل.',
    // Get Started with {name}
    getStarted: 'ابدأ مع {name}',
  },
  live: {
    metaDescription:
      'استخدم أدوات PDF المجانية وOCR وتحويل PDF إلى Word دون حساب. انتقل إلى PDF NOVA Pro شهريًا أو بشراء لمرة واحدة مدى الحياة، مع دفع آمن عبر Stripe.',
    heroBadge: 'أدوات أساسية مجانية • Pro متاح',
    heroIntro:
      'استخدم أدوات المتصفح المجانية، ومنها OCR وتحويل PDF إلى Word. خطتا Pro وEnterprise متاحتان الآن؛ أما المعالجة المجمّعة والتخزين السحابي وإدارة الفرق فما زالت مخططًا لها.',
    proTagline: 'خطة مدفوعة لأدوات الذكاء الاصطناعي؛ المعالجة المجمّعة والتخزين السحابي مخطط لهما.',
    proBadge: 'متاح',
    enterpriseTagline: 'خطة للأعمال؛ إدارة الفرق وتسجيل الدخول الموحّد (SSO) وسجل التدقيق غير متاحة بعد.',
    busy: 'جارٍ فتح صفحة الدفع الآمنة…',
    cancelled: 'أُلغيت عملية الدفع — لم يُخصم منك أي مبلغ.',
    paymentNote: 'دفع آمن عبر Stripe. الأسعار بالدولار الأمريكي؛ وقد تُطبَّق ضرائب.',
    lifetime: {
      name: 'Pro مدى الحياة',
      body: 'كل ميزات Pro إلى الأبد بدفعة واحدة. دون تجديد.',
      once: 'مرة واحدة',
      buy: 'اشترِ مدى الحياة',
    },
    faqPro: {
      q: 'ماذا يضيف Pro؟',
      a: 'يفتح Pro الأدوات المدفوعة، مثل الدردشة بالذكاء الاصطناعي والملخصات وبعض أدوات التحويل؛ وهي تتطلب مزوّدًا مُعدًّا. الترجمة والمعالجة المجمّعة والتخزين السحابي وسجل الإصدارات غير متاحة بعد. ويبقى OCR في المتصفح وتحويل PDF إلى Word مجانيين.',
    },
    faqSubscribe: {
      q: 'كيف أشترك أو ألغي الاشتراك؟',
      a: 'اختر Pro (شهريًا أو مدى الحياة) أو Enterprise في هذه الصفحة وادفع عبر صفحة دفع آمنة من Stripe. تتجدد الخطط الشهرية كل شهر حتى تلغيها؛ ويمكنك الإلغاء وتغيير البطاقة وتنزيل الفواتير من قسم الفوترة في صفحة حسابك. أما خطة مدى الحياة فهي دفعة واحدة دون تجديد.',
    },
    snapshotIntro:
      'أدوات PDF اليومية وOCR وتحويل PDF إلى Word مجانية. يضيف Pro أدوات الذكاء الاصطناعي مقابل سعر شهري بسيط أو دفعة واحدة مدى الحياة؛ أما المعالجة المجمّعة والتخزين السحابي فما زالا مخططًا لهما.',
    snapshotRibbon: 'خطة Pro',
    snapshotCta: 'احصل على {name}',
  },
};

export default pricing;
