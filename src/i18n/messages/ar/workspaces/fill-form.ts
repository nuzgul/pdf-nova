import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: 'اختيار نموذج PDF',
  // Reading the form…
  reading: 'جارٍ قراءة النموذج…',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: 'هذا نموذج ديناميكي (XFA)',
    // This PDF has no fillable fields
    title: 'لا يحتوي ملف PDF هذا على حقول قابلة للتعبئة',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa: 'تحتاج نماذج XFA إلى Adobe Acrobat أو Reader لتعبئتها. لا يمكن تعبئتها في المتصفح.',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: 'لا يزال بإمكانك الكتابة عليه: أضف مربعات نص وعلامات صح وتوقيعًا باستخدام «محرر PDF».',
    // Open in Edit PDF
    openEditor: 'فتح في محرر PDF',
  },
  fields: {
    // Fields
    title: 'الحقول',
    count: {
      // zero: {count} fields
      zero: '{count} حقل',
      // one: {count} field
      one: 'حقل واحد',
      // two: {count} fields
      two: 'حقلان',
      // few: {count} fields
      few: '{count} حقول',
      // many: {count} fields
      many: '{count} حقلًا',
      // other: {count} fields
      other: '{count} حقل',
    },
    // Form fields
    label: 'حقول النموذج',
    // Page {page}
    page: 'الصفحة {page}',
    // Not placed on a page
    unplaced: 'غير موضوع على صفحة',
    // (read-only)
    readOnly: '(للقراءة فقط)',
    // Clear
    clear: 'مسح',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '{label}: حقل توقيع (استخدم «توقيع ملف PDF») — لا يُعبَّأ هنا.',
    // {label}: button — not filled here.
    button: '{label}: زر — لا يُعبَّأ هنا.',
  },
  preview: {
    // Previous page
    previous: 'الصفحة السابقة',
    // Next page
    next: 'الصفحة التالية',
    // Page {page} of {count}
    pageOf: 'الصفحة {page} من {count}',
    // Click a field on the page to edit it
    hint: 'انقر على حقل في الصفحة لتحريره',
    // Page {page} with the current values
    pageLabel: 'الصفحة {page} بالقيم الحالية',
    // Rendering the form…
    rendering: 'جارٍ عرض النموذج…',
    // Preview unavailable.
    unavailable: 'المعاينة غير متاحة.',
  },
  save: {
    // Save
    title: 'حفظ',
    // Save filled PDF
    button: 'حفظ ملف PDF المعبّأ',
    // Flatten the form
    flatten: 'تسطيح النموذج',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint: 'يجعل الإجابات جزءًا من الصفحة فلا يمكن تغييرها. تُزال الحقول.',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved: 'يحتوي هذا النموذج أيضًا على إصدار XFA. يُزال حتى يعرض كل تطبيق PDF القيم التي تدخلها.',
    missing: {
      // zero: {count} required fields still empty: {names}
      zero: '{count} حقل مطلوب ما زال فارغًا: {names}',
      // one: {count} required field still empty: {names}
      one: 'حقل مطلوب واحد ما زال فارغًا: {names}',
      // two: {count} required fields still empty: {names}
      two: 'حقلان مطلوبان ما زالا فارغين: {names}',
      // few: {count} required fields still empty: {names}
      few: '{count} حقول مطلوبة ما زالت فارغة: {names}',
      // many: {count} required fields still empty: {names}
      many: '{count} حقلًا مطلوبًا ما زال فارغًا: {names}',
      // other: {count} required fields still empty: {names}
      other: '{count} حقل مطلوب ما زال فارغًا: {names}',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: 'يُكتب النص بخط Helvetica (أحرف لاتينية). حقول التوقيع: استخدم «توقيع ملف PDF».',
    // filled
    suffix: 'معبأ',
  },
  steps: {
    // Filling the form…
    filling: 'جارٍ تعبئة النموذج…',
    // Filling and flattening…
    fillingFlatten: 'جارٍ التعبئة والتسطيح…',
    // Checking the filled form…
    checking: 'جارٍ فحص النموذج المعبّأ…',
    // The filled form could not be verified, so it was not saved.
    unverified: 'تعذّر التحقق من النموذج المعبّأ، لذلك لم يُحفظ.',
  },
  result: {
    filled: {
      // zero: {count} fields filled
      zero: 'تمت تعبئة {count} حقل',
      // one: {count} field filled
      one: 'تمت تعبئة حقل واحد',
      // two: {count} fields filled
      two: 'تمت تعبئة حقلين',
      // few: {count} fields filled
      few: 'تمت تعبئة {count} حقول',
      // many: {count} fields filled
      many: 'تمت تعبئة {count} حقلًا',
      // other: {count} fields filled
      other: 'تمت تعبئة {count} حقل',
    },
    // flattened
    flattened: 'مُسطَّح',
  },
};

export default fillForm;
