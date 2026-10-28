import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: 'اختيار ملف PDF',
  properties: {
    // Hidden document properties
    title: 'خصائص المستند المخفية',
    // Reading metadata…
    reading: 'جارٍ قراءة البيانات الوصفية…',
    // Present
    present: 'موجود',
    // Not set
    notSet: 'غير محدد',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: 'لا يتغيّر محتوى الصفحات. النص داخل الصفحات (مثل الأسماء في رسالة) ليس بيانات وصفية — استخدم «تنقيح ملف PDF» لذلك.',
  },
  fields: {
    // Title
    title: 'العنوان',
    // Author
    author: 'المؤلف',
    // Subject
    subject: 'الموضوع',
    // Keywords
    keywords: 'الكلمات المفتاحية',
    // Creator (app)
    creator: 'المنشئ (التطبيق)',
    // Producer
    producer: 'المُنتِج',
    // Created
    created: 'تاريخ الإنشاء',
    // Modified
    modified: 'تاريخ التعديل',
    // XMP metadata packet
    xmp: 'حزمة بيانات XMP الوصفية',
  },
  clean: {
    // Clean or edit
    title: 'تنظيف أو تعديل',
    // Remove all metadata
    removeAll: 'إزالة جميع البيانات الوصفية',
    // Clears every property above, including the XMP packet.
    removeAllHint: 'يمسح كل خاصية مذكورة أعلاه، بما فيها حزمة XMP.',
    // Leave empty to remove
    placeholder: 'اتركه فارغًا للإزالة',
    // Remove Metadata & Download
    removeButton: 'إزالة البيانات الوصفية والتنزيل',
    // Save Properties & Download
    saveButton: 'حفظ الخصائص والتنزيل',
    // Metadata removed
    removedTitle: 'تمت إزالة البيانات الوصفية',
    // Properties updated
    updatedTitle: 'تم تحديث الخصائص',
  },
  steps: {
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Removing metadata…
    removing: 'جارٍ إزالة البيانات الوصفية…',
    // Updating properties…
    updating: 'جارٍ تحديث الخصائص…',
  },
};

export default metadata;
