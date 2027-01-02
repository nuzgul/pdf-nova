import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: 'اختيار ملف PDF',
  kinds: {
    // text field
    text: 'حقل نصي',
    // checkbox field
    checkbox: 'حقل مربع اختيار',
    // dropdown field
    dropdown: 'حقل قائمة منسدلة',
    // radio field
    radio: 'حقل زر اختيار',
  },
  properties: {
    // Field properties
    titleSelected: 'خصائص الحقل',
    // New field defaults
    titleDefaults: 'الإعدادات الافتراضية للحقل الجديد',
    // Field name
    name: 'اسم الحقل',
    // Automatic unique name
    namePlaceholder: 'اسم فريد تلقائي',
    // Required field
    required: 'حقل مطلوب',
    // Checked by default
    checkedByDefault: 'محدّد افتراضيًا',
    // Default value
    defaultValue: 'القيمة الافتراضية',
    // Multiline text
    multiline: 'نص متعدد الأسطر',
    // Options (one per line)
    options: 'الخيارات (خيار في كل سطر)',
    // Field options
    optionsLabel: 'خيارات الحقل',
    // Option {n}
    defaultOption: 'الخيار {n}',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: 'اسحب على ملف PDF لوضع حقل. اسحب حقلًا موجودًا لتحريكه. تستخدم قيم النموذج نصًا متوافقًا مع اللاتينية. تظهر خيارات أزرار الاختيار من الأعلى إلى الأسفل؛ ضعها بجانب التسميات الموجودة.',
    // Delete field
    delete: 'حذف الحقل',
  },
  list: {
    // Form fields
    label: 'حقول النموذج',
    // {name} — page {page}
    item: '{name} — صفحة {page}',
  },
  // Save fillable PDF
  save: 'حفظ ملف PDF قابل للتعبئة',
  // fillable-form
  defaultName: 'نموذج-قابل-للتعبئة',
  // Building fillable form…
  building: 'جارٍ إنشاء النموذج القابل للتعبئة…',
};

export default formBuilder;
