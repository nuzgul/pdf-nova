import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: 'اختيار ملف PDF تالف',
  // Repair PDF
  button: 'إصلاح ملف PDF',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: 'جارٍ قراءة الملف وإعادة بناء بنيته…',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: 'لا يمكن فتح هذا الملف كما هو.',
    // This PDF is password-protected.
    encrypted: 'ملف PDF هذا محمي بكلمة مرور.',
    // This PDF opens, but it may still have structural problems.
    ready: 'يُفتح ملف PDF هذا، لكن قد تكون به مشكلات في البنية.',
    // Checking the file…
    checking: 'جارٍ فحص الملف…',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint: 'افتح قفله أولًا بكلمة المرور، ثم أصلح النسخة المفتوحة القفل.',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: 'يعيد الإصلاح بناء بنية الملف ويخبرك بما وجده. لا يتم رفع أي شيء.',
  },
  // Recovered pages
  recovered: 'الصفحات المستردة',
  panel: {
    // Repair report
    title: 'تقرير الإصلاح',
    // Found
    found: 'ما تم العثور عليه',
    // No structural problems. The file was rewritten cleanly.
    noProblems: 'لا توجد مشكلات في البنية. أُعيدت كتابة الملف بشكل سليم.',
    // Problems found
    problemsLabel: 'المشكلات المكتشفة',
    // Done
    done: 'تم',
    // Repairs made
    repairsLabel: 'الإصلاحات المنفّذة',
    resultTitle: {
      // zero: {count} pages recovered
      zero: 'تم استرداد {count} صفحة',
      // one: {count} page recovered
      one: 'تم استرداد صفحة واحدة',
      // two: {count} pages recovered
      two: 'تم استرداد صفحتين',
      // few: {count} pages recovered
      few: 'تم استرداد {count} صفحات',
      // many: {count} pages recovered
      many: 'تم استرداد {count} صفحة',
      // other: {count} pages recovered
      other: 'تم استرداد {count} صفحة',
    },
    pages: {
      // zero: {count} pages
      zero: '{count} صفحة',
      // one: {count} page
      one: 'صفحة واحدة',
      // two: {count} pages
      two: 'صفحتان',
      // few: {count} pages
      few: '{count} صفحات',
      // many: {count} pages
      many: '{count} صفحة',
      // other: {count} pages
      other: '{count} صفحة',
    },
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: 'يصلح بيانات الإسناد المرجعي الخاطئة أو المفقودة، والنهايات المقطوعة، والبيانات الزائدة قبل الترويسة، وقوائم الصفحات المفقودة. لا يمكن استعادة المحتوى المفقود من الملف.',
  },
  report: {
    // The PDF header is missing.
    headerMissing: 'ترويسة PDF مفقودة.',
    headerJunk: {
      // zero: There are {count} bytes of unexpected data before the PDF header.
      zero: 'هناك {count} بايت من البيانات غير المتوقعة قبل ترويسة PDF.',
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: 'هناك بايت واحد من البيانات غير المتوقعة قبل ترويسة PDF.',
      // two: There are {count} bytes of unexpected data before the PDF header.
      two: 'هناك بايتان من البيانات غير المتوقعة قبل ترويسة PDF.',
      // few: There are {count} bytes of unexpected data before the PDF header.
      few: 'هناك {count} بايتات من البيانات غير المتوقعة قبل ترويسة PDF.',
      // many: There are {count} bytes of unexpected data before the PDF header.
      many: 'هناك {count} بايتًا من البيانات غير المتوقعة قبل ترويسة PDF.',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: 'هناك {count} بايت من البيانات غير المتوقعة قبل ترويسة PDF.',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: 'نهاية الملف مفقودة (ربما قُطعت).',
    // The cross-reference pointer is missing.
    xrefPointerMissing: 'مؤشر الإسناد المرجعي مفقود.',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace:
      'يشير جدول الإسناد المرجعي إلى موضع خاطئ، لذلك لا تستطيع برامج القراءة العثور على الكائنات.',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: 'تشير بعض مدخلات الإسناد المرجعي إلى موضع خاطئ.',
    // The end of the file is damaged.
    endDamaged: 'نهاية الملف تالفة.',
    // The list of pages is missing.
    pageListMissing: 'قائمة الصفحات مفقودة.',
    // Removed the data before the header.
    removedHeaderData: 'أُزيلت البيانات الموجودة قبل الترويسة.',
    removedEndData: {
      // zero: Removed {count} bytes of damaged data at the end.
      zero: 'تمت إزالة {count} بايت من البيانات التالفة في النهاية.',
      // one: Removed {count} bytes of damaged data at the end.
      one: 'تمت إزالة بايت واحد من البيانات التالفة في النهاية.',
      // two: Removed {count} bytes of damaged data at the end.
      two: 'تمت إزالة بايتين من البيانات التالفة في النهاية.',
      // few: Removed {count} bytes of damaged data at the end.
      few: 'تمت إزالة {count} بايتات من البيانات التالفة في النهاية.',
      // many: Removed {count} bytes of damaged data at the end.
      many: 'تمت إزالة {count} بايتًا من البيانات التالفة في النهاية.',
      // other: Removed {count} bytes of damaged data at the end.
      other: 'تمت إزالة {count} بايت من البيانات التالفة في النهاية.',
    },
    foundPages: {
      // zero: Found {count} pages and put them back in file order (check the order).
      zero: 'عُثر على {count} صفحة وأُعيدت بترتيب الملف (تحقق من الترتيب).',
      // one: Found {count} page and put them back in file order (check the order).
      one: 'عُثر على صفحة واحدة وأُعيدت بترتيب الملف (تحقق من الترتيب).',
      // two: Found {count} pages and put them back in file order (check the order).
      two: 'عُثر على صفحتين وأُعيدتا بترتيب الملف (تحقق من الترتيب).',
      // few: Found {count} pages and put them back in file order (check the order).
      few: 'عُثر على {count} صفحات وأُعيدت بترتيب الملف (تحقق من الترتيب).',
      // many: Found {count} pages and put them back in file order (check the order).
      many: 'عُثر على {count} صفحة وأُعيدت بترتيب الملف (تحقق من الترتيب).',
      // other: Found {count} pages and put them back in file order (check the order).
      other: 'عُثر على {count} صفحة وأُعيدت بترتيب الملف (تحقق من الترتيب).',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages: 'نُسخت الصفحات إلى ملف جديد (تعذّر الإبقاء على الإشارات المرجعية وحقول النماذج).',
    // Wrote a new cross-reference table and file trailer.
    newXref: 'كُتب جدول إسناد مرجعي جديد وذيل جديد للملف.',
  },
};

export default repair;
