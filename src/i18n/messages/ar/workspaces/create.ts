import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'مكتبة القوالب',
    // blank
    blank: 'فارغ',
    // letter
    letter: 'رسالة',
    // resume
    resume: 'سيرة ذاتية',
    // report
    report: 'تقرير',
    // invoice
    invoice: 'فاتورة',
    // Five local starting layouts. No account or cloud storage required.
    note: 'خمسة تخطيطات محلية للبدء. لا حاجة إلى حساب أو تخزين سحابي.',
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
    // Document title
    documentTitle: 'عنوان المستند',
    // Subtitle / contact details
    subtitle: 'العنوان الفرعي / بيانات الاتصال',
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
    // Seller, recipient and payment details
    contentInvoice: 'بيانات البائع والمستلم والدفع',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint: 'ابدأ السطر بالرمز # لإنشاء عنوان قسم. تُقسَّم المستندات الطويلة إلى صفحات تلقائيًا.',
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
  steps: {
    // Creating your PDF…
    creating: 'جارٍ إنشاء ملف PDF…',
  },
};

export default create;
