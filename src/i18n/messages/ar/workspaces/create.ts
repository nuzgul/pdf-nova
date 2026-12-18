import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'مكتبة القوالب',
    // Template type
    types: 'نوع القالب',
    kinds: {
      // Blank
      blank: 'فارغ',
      // Letter
      letter: 'رسالة',
      // Resume
      resume: 'سيرة ذاتية',
      // Report
      report: 'تقرير',
      // Invoice
      invoice: 'فاتورة',
    },
    // Blank page
    blankCard: 'صفحة فارغة',
    // One empty page in the size you choose, ready to fill in another tool.
    blankNote: 'صفحة فارغة بالحجم الذي تختاره، جاهزة للتعبئة في أداة أخرى.',
    // Pro
    pro: 'Pro',
    // Free
    free: 'مجاني',
    // {count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.
    note: '{count} تصميمًا: 5 مجانية و7 احترافية (Pro) لكل نوع، ولكل منها نص نموذجي جاهز للتعديل. يُنشأ كل شيء في متصفحك. النص النموذجي ونصوص ملف PDF باللغة الإنجليزية لأن خطوط القوالب لاتينية.',
    names: {
      // Classic Cover Letter
      'letter-classic': 'خطاب تقديم كلاسيكي',
      // Business Letter
      'letter-business': 'رسالة عمل',
      // Minimal Thank-You Note
      'letter-minimal': 'رسالة شكر بسيطة',
      // Complaint Letter
      'letter-complaint': 'رسالة شكوى',
      // Resignation Letter
      'letter-resignation': 'خطاب استقالة',
      // Executive Proposal Letter
      'letter-executive': 'خطاب عرض تنفيذي',
      // Monogram Recommendation
      'letter-recommendation': 'خطاب توصية بحروف أولى',
      // Sidebar Cover Letter
      'letter-sidebar': 'خطاب تقديم بعمود جانبي',
      // Lease Renewal Notice
      'letter-notice': 'إشعار تجديد عقد الإيجار',
      // Creative Pitch Letter
      'letter-pitch': 'خطاب عرض إبداعي',
      // Formal Termination Notice
      'letter-legal': 'إشعار رسمي بإنهاء العقد',
      // Elegant Client Thank-You
      'letter-gratitude': 'رسالة شكر أنيقة للعميل',
      // Classic Finance Resume
      'resume-classic': 'سيرة ذاتية كلاسيكية في المالية',
      'resume-ats': 'سيرة ذاتية متوافقة مع ATS',
      // Modern Developer Resume
      'resume-modern': 'سيرة ذاتية حديثة لمطوّر',
      // Graduate Two-Column Resume
      'resume-graduate': 'سيرة ذاتية لخريج بعمودين',
      // Sales Manager Resume
      'resume-sales': 'سيرة ذاتية لمدير مبيعات',
      // Registered Nurse Resume
      'resume-nurse': 'سيرة ذاتية لممرضة مسجّلة',
      // Executive Sidebar Resume
      'resume-executive': 'سيرة ذاتية تنفيذية بعمود جانبي',
      // Designer Resume with Photo
      'resume-designer': 'سيرة ذاتية لمصممة مع صورة',
      // Tech Lead Resume
      'resume-tech': 'سيرة ذاتية لقائد تقني',
      // Elegant Marketing Resume
      'resume-elegant': 'سيرة ذاتية أنيقة في التسويق',
      // Bold Project Manager Resume
      'resume-bold': 'سيرة ذاتية جريئة لمدير مشاريع',
      // Teacher Resume
      'resume-teacher': 'سيرة ذاتية لمعلّم',
      // Minimal Architect Resume
      'resume-architect': 'سيرة ذاتية بسيطة لمهندس معماري',
      // Business Report
      'report-business': 'تقرير أعمال',
      // Project Status Report
      'report-status': 'تقرير حالة المشروع',
      // Meeting Minutes
      'report-minutes': 'محضر اجتماع',
      // Research Paper
      'report-research': 'ورقة بحثية',
      // Monthly KPI Report
      'report-kpi': 'تقرير مؤشرات الأداء الشهري',
      // Annual Report with Cover
      'report-annual': 'تقرير سنوي بغلاف',
      // Business Proposal
      'report-proposal': 'عرض تجاري',
      // Quarterly Business Review
      'report-quarterly': 'مراجعة الأعمال الفصلية',
      // White Paper
      'report-whitepaper': 'ورقة بيضاء',
      // Marketing Plan
      'report-marketing': 'خطة تسويق',
      // Case Study
      'report-casestudy': 'دراسة حالة',
      // Board Executive Summary
      'report-board': 'ملخص تنفيذي لمجلس الإدارة',
      // Freelance Design Invoice
      'invoice-freelance': 'فاتورة تصميم مستقل',
      // Hourly Consulting Invoice
      'invoice-consulting': 'فاتورة استشارات بالساعة',
      // Product Sales Invoice
      'invoice-product': 'فاتورة بيع منتجات',
      // Home Services Invoice
      'invoice-services': 'فاتورة خدمات منزلية',
      // Classic Accounting Invoice
      'invoice-classic': 'فاتورة محاسبة كلاسيكية',
      // Agency Retainer Invoice
      'invoice-agency': 'فاتورة اشتراك وكالة',
      // Construction Quote
      'invoice-quote': 'عرض سعر للبناء',
      // Photography Studio Invoice
      'invoice-photo': 'فاتورة استوديو تصوير',
      // IT Services Invoice
      'invoice-it': 'فاتورة خدمات تقنية المعلومات',
      // Legal & Advisory Invoice
      'invoice-legal': 'فاتورة خدمات قانونية واستشارية',
      // Wholesale Order Invoice
      'invoice-wholesale': 'فاتورة طلب بالجملة',
      // Interior Design Invoice
      'invoice-interior': 'فاتورة تصميم داخلي',
    },
  },
  pro: {
    // Pro template: preview it for free; downloading it is part of the {plan} plan.
    note: 'قالب Pro: المعاينة مجانية، والتنزيل جزء من خطة {plan}.',
    // This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.
    required: 'هذا القالب جزء من خطة {plan}. يمكنك مواصلة معاينته أو اختيار قالب مجاني.',
  },
  preview: {
    // Document preview
    title: 'معاينة المستند',
    // Choose a template, enter your details and preview your PDF.
    empty: 'اختر قالبًا، وأدخل بياناتك، ثم عاين ملف PDF الخاص بك.',
    // Previous page
    previous: 'الصفحة السابقة',
    // Next page
    next: 'الصفحة التالية',
    // Page {page} of {count}
    pageOf: 'الصفحة {page} من {count}',
    // Created PDF page {page}
    thumbnail: 'صفحة ملف PDF المُنشأ {page}',
    // Settings changed. Update preview to see the new PDF.
    stale: 'تغيّرت الإعدادات. حدّث المعاينة لرؤية ملف PDF الجديد.',
  },
  settings: {
    // Document settings
    title: 'إعدادات المستند',
    fields: {
      blank: {
        // Document title
        title: 'عنوان المستند',
        // Subtitle
        subtitle: 'العنوان الفرعي',
        //
        subtitleHint: '',
      },
      letter: {
        // Your name
        title: 'اسمك',
        // Your contact details
        subtitle: 'بيانات الاتصال الخاصة بك',
        // Separate items with |, for example: email | phone | city.
        subtitleHint: 'افصل بين العناصر بالرمز |، مثلًا: البريد | الهاتف | المدينة. استخدم حروفًا لاتينية.',
      },
      resume: {
        // Full name
        title: 'الاسم الكامل',
        // Headline and contact details
        subtitle: 'المسمّى المهني وبيانات الاتصال',
        // The first item is your headline. Separate items with |.
        subtitleHint: 'العنصر الأول هو مسمّاك المهني. افصل بين العناصر بالرمز |. استخدم حروفًا لاتينية.',
      },
      report: {
        // Document title
        title: 'عنوان المستند',
        // Subtitle and details
        subtitle: 'العنوان الفرعي والتفاصيل',
        // The first item is the subtitle, then details such as author and date. Separate items with |.
        subtitleHint: 'العنصر الأول هو العنوان الفرعي، ثم تفاصيل مثل المؤلف والتاريخ. افصل بينها بالرمز |.',
      },
      invoice: {
        // Business name
        title: 'اسم النشاط التجاري',
        // Business details
        subtitle: 'بيانات النشاط التجاري',
        // Address, email, phone, tax number… separated by |.
        subtitleHint: 'العنوان والبريد والهاتف والرقم الضريبي… مفصولة بالرمز |.',
      },
    },
    // Page size
    pageSize: 'حجم الصفحة',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // Accent color
    accent: 'لون التمييز',
    // Document content
    content: 'محتوى المستند',
    // Use sample text
    useSample: 'استخدام النص النموذجي',
    syntax: {
      // Formatting help
      title: 'مساعدة التنسيق',
      heading: [
        // # Experience
        '# Experience',
        // Section heading
        'عنوان قسم',
      ],
      entry: [
        // ## Job title | 2022 – 2026
        '## Job title | 2022 – 2026',
        // Entry with a date on the right
        'بند مع تاريخ على الجانب',
      ],
      bullet: [
        // - Text
        '- Text',
        // Bullet point
        'نقطة تعداد',
      ],
      numbered: [
        // 1. Text
        '1. Text',
        // Numbered item
        'عنصر مرقّم',
      ],
      meter: [
        // - Skill [80%]
        '- Skill [80%]',
        // Skill meter
        'مقياس مهارة',
      ],
      callout: [
        // > Text
        '> Text',
        // Highlighted box
        'مربع مميّز',
      ],
      table: [
        // | Item | Price |
        '| Item | Price |',
        // Table row (the first row is the header)
        'صف جدول (الصف الأول هو العناوين)',
      ],
      stat: [
        // ! 42% | Growth
        '! 42% | Growth',
        // Key figure
        'رقم رئيسي',
      ],
      columns: [
        // ---
        '---',
        // Two-column designs: lines above it go to the side column
        'التصاميم ذات العمودين: الأسطر التي فوقه تذهب إلى العمود الجانبي',
      ],
      // Leave an empty line between paragraphs. Long documents continue on new pages.
      paragraphs: 'اترك سطرًا فارغًا بين الفقرات. تستمر المستندات الطويلة في صفحات جديدة.',
    },
    image: {
      // Choose picture
      choose: 'اختيار صورة',
      // Change picture
      change: 'تغيير الصورة',
      // Logo
      logo: 'الشعار',
      // Photo
      photo: 'الصورة',
      // PNG or JPG, up to 5 MB.
      hint: 'PNG أو JPG، حتى 5 ميغابايت.',
      // Remove picture
      remove: 'إزالة الصورة',
      // Use a PNG or JPG picture of at most 5 MB.
      invalid: 'استخدم صورة PNG أو JPG بحجم 5 ميغابايت على الأكثر.',
    },
    // Your letter
    defaultTitle: 'رسالتك',
    // document
    defaultName: 'مستند',
    // Update preview
    update: 'تحديث المعاينة',
    // Create & Download PDF
    create: 'إنشاء وتنزيل PDF',
  },
  invoice: {
    // Invoice number
    number: 'رقم الفاتورة',
    // Currency code
    currency: 'رمز العملة',
    // Issue date
    issueDate: 'تاريخ الإصدار',
    // Due date
    dueDate: 'تاريخ الاستحقاق',
    // Valid until
    validUntil: 'صالح حتى',
    // Tax rate (%)
    taxRate: 'نسبة الضريبة (%)',
    // Discount (%)
    discount: 'الخصم (%)',
    // Bill to (client details)
    billTo: 'فاتورة إلى (بيانات العميل)',
    // Notes and payment details
    notes: 'ملاحظات وبيانات الدفع',
    // Item {n}
    item: 'البند {n}',
    // description {n}
    description: 'الوصف {n}',
    // quantity {n}
    quantity: 'الكمية {n}',
    // price {n}
    price: 'السعر {n}',
    // Remove item {n}
    remove: 'إزالة البند {n}',
    // Add invoice item
    add: 'إضافة بند فاتورة',
  },
  pdf: {
    // Invoice
    invoice: 'Invoice',
    // Quote
    quote: 'Quote',
    // No.
    number: 'No.',
    // Issue date
    issueDate: 'Issue date',
    // Due date
    dueDate: 'Due date',
    // Valid until
    validUntil: 'Valid until',
    // Bill to
    billTo: 'Bill to',
    // Description
    description: 'Description',
    // Qty
    quantity: 'Qty',
    // Unit price
    unitPrice: 'Unit price',
    // Amount
    amount: 'Amount',
    // Subtotal
    subtotal: 'Subtotal',
    // Discount ({rate}%)
    discount: 'Discount ({rate}%)',
    // Tax ({rate}%)
    tax: 'Tax ({rate}%)',
    // Total
    total: 'Total',
    // Total due
    totalDue: 'Total due',
    // Notes
    notes: 'Notes',
    // Accepted by (name and signature)
    acceptance: 'Accepted by (name and signature)',
    // Date
    date: 'Date',
    // Page {n} of {count}
    vat: 'VAT',
    shipping: 'Shipping',
    taxId: 'Tax ID',
    payment: 'Payment details',
    page: 'Page {n} of {count}',
  },
  steps: {
    // Creating your PDF…
    creating: 'جارٍ إنشاء ملف PDF…',
  },
};

export default create;
