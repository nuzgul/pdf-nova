import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: 'الملفات',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description:
      'الملفات المفتوحة أو المنشأة في علامة تبويب المتصفح هذه — أعد استخدامها في أي أداة من أدوات PDF NOVA داخل المتصفح.',
  },
  // Files
  heading: 'الملفات',
  // Local session
  localSession: 'جلسة محلية',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro:
    'الملفات التي تفتحها أو تنشئها في علامة التبويب هذه جاهزة للاستخدام في أداة أخرى. تبقى في ذاكرة متصفحك — لا يُرفع أي شيء، وتُمسح القائمة عند إغلاق علامة التبويب.',
  // Storage
  storage: 'التخزين',
  device: {
    // Your device
    title: 'جهازك',
    // Downloads folder
    subtitle: 'مجلد التنزيلات',
    // Always
    badge: 'دائمًا',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: 'تُحفظ النتائج في المكان الذي يضع فيه متصفحك التنزيلات. احتفظ بكل ما تحتاجه قبل إغلاق علامة التبويب.',
    // SHA-256 checksum shown for each result
    checksum: 'يظهر المجموع الاختباري SHA-256 لكل نتيجة',
  },
  cloud: {
    // Cloud storage
    title: 'التخزين السحابي',
    // Saved files & sync
    subtitle: 'الملفات المحفوظة والمزامنة',
    // Not set up
    badge: 'غير مُعدّ',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: 'يتطلب حفظ الملفات في حساب خدمة تخزين، وهي غير مفعّلة في هذا النشر.',
    // See plans
    plans: 'عرض الخطط',
  },
  drives: {
    // Cloud drives
    title: 'التخزين السحابي',
    // Google Drive, Dropbox, OneDrive
    subtitle: 'Google Drive وDropbox وOneDrive',
    // Connected per tab
    badge: 'متصل لكل علامة تبويب',
    // Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.
    body: 'افتح ملفات من حسابك السحابي في هذه القائمة، أو حدّد ملفات أدناه واحفظها فيه. تنتقل الملفات مباشرة بين علامة التبويب هذه وحسابك السحابي.',
  },
  local: {
    // In-browser processing
    title: 'المعالجة داخل المتصفح',
    // Local tools only
    subtitle: 'الأدوات المحلية فقط',
    // On-device
    badge: 'على الجهاز',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: 'تعالج الأدوات الموسومة بعبارة «يعمل في متصفحك» الملفات بمعالج جهازك. وتذكر الأدوات السحابية ذلك قبل أن ترفع أي شيء.',
    // Privacy details
    privacy: 'تفاصيل الخصوصية',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '{several} — حدّدها أدناه واختر {openIn}، أو ابدأ أداة:',
  // Work with several files
  batchStrong: 'العمل مع عدة ملفات',
  tab: {
    // This tab
    title: 'علامة التبويب هذه',
    // Memory only
    subtitle: 'الذاكرة فقط',
    // Active
    active: 'نشطة',
    // {used} of {total}
    usage: '{used} من {total}',
    // Cleared when the tab closes
    cleared: 'تُمسح عند إغلاق علامة التبويب',
    // Clear
    clear: 'مسح',
  },
  add: {
    // Add files
    button: 'إضافة ملفات',
    skipped: {
      // zero: Skipped {count} files: only PDFs and images up to {max} MB.
      zero: 'تم تخطّي {count} ملف: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: 'تم تخطّي ملف واحد: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
      // two: Skipped {count} files: only PDFs and images up to {max} MB.
      two: 'تم تخطّي ملفين: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
      // few: Skipped {count} files: only PDFs and images up to {max} MB.
      few: 'تم تخطّي {count} ملفات: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
      // many: Skipped {count} files: only PDFs and images up to {max} MB.
      many: 'تم تخطّي {count} ملفًا: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: 'تم تخطّي {count} ملف: لا يُقبل سوى ملفات PDF والصور التي لا يزيد حجمها على {max} MB.',
    },
  },
  // Open in…
  openIn: 'فتح في…',
  // No in-browser tool accepts this selection
  noTarget: 'لا توجد أداة داخل المتصفح تقبل هذا التحديد',
  table: {
    // Files in this tab
    heading: 'الملفات في علامة التبويب هذه',
    // Filter files
    filterLabel: 'تصفية الملفات',
    // All files ({count})
    all: 'جميع الملفات ({count})',
    // Opened ({count})
    opened: 'المفتوحة ({count})',
    // Created ({count})
    created: 'المنشأة ({count})',
    // Filter by name
    nameFilter: 'التصفية حسب الاسم',
    // Filter by name…
    namePlaceholder: 'التصفية حسب الاسم…',
    // Oldest
    oldest: 'الأقدم',
    // Newest
    newest: 'الأحدث',
    selected: {
      // zero: {count} files selected
      zero: '{count} ملف محدد',
      // one: {count} file selected
      one: 'ملف واحد محدد',
      // two: {count} files selected
      two: 'ملفان محددان',
      // few: {count} files selected
      few: '{count} ملفات محددة',
      // many: {count} files selected
      many: '{count} ملفًا محددًا',
      // other: {count} files selected
      other: '{count} ملف محدد',
    },
    // Download
    download: 'تنزيل',
    // Remove from list
    removeFromList: 'إزالة من القائمة',
    // Session file list is turned off
    off: 'قائمة ملفات الجلسة متوقفة',
    // No files match this filter
    noMatch: 'لا توجد ملفات تطابق هذه التصفية',
    // No files in this tab yet
    empty: 'لا توجد ملفات في علامة التبويب هذه بعد',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: 'أعد تفعيلها من {settings} لإعادة استخدام الملفات بين الأدوات.',
    // Settings
    settingsLink: 'الإعدادات',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint:
      'تظهر هنا الملفات التي تفتحها أو تنشئها بأدوات المتصفح لتتمكن من استخدامها في أداة أخرى. تُحفظ قائمة الملفات الأخيرة هذه في ذاكرة علامة التبويب وتُمسح عند إغلاقها. وبشكل منفصل، يُحفظ ملف PDF النشط محليًا للاسترداد بعد تحديث الصفحة؛ استخدم «إغلاق المستند» لإزالته.',
    // Select all visible files
    selectAll: 'تحديد كل الملفات المعروضة',
    // Document
    document: 'المستند',
    // Details
    details: 'التفاصيل',
    // Added
    added: 'تاريخ الإضافة',
    // Source
    source: 'المصدر',
    // Stored
    stored: 'التخزين',
    // Actions
    actions: 'الإجراءات',
    // Select {name}
    select: 'تحديد {name}',
    // Created by {tool}
    createdBy: 'أُنشئ بواسطة {tool}',
    // Opened in {tool}
    openedIn: 'فُتح في {tool}',
    places: {
      // Dashboard
      dashboard: 'لوحة التحكم',
      // Files
      files: 'الملفات',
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
    // File
    file: 'ملف',
    // Created
    createdBadge: 'منشأ',
    // Opened
    openedBadge: 'مفتوح',
    // This tab only
    tabOnly: 'هذه العلامة فقط',
    // Download {name}
    downloadFile: 'تنزيل {name}',
    // Remove {name} from this list
    removeFile: 'إزالة {name} من هذه القائمة',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '{list} • {size} في ذاكرة علامة التبويب هذه • لم يُرفع شيء',
    // Showing {shown} of {total} files
    showing: 'عرض {shown} من {total} ملف',
    count: {
      // zero: {count} files
      zero: '{count} ملف',
      // one: {count} file
      one: 'ملف واحد',
      // two: {count} files
      two: 'ملفان',
      // few: {count} files
      few: '{count} ملفات',
      // many: {count} files
      many: '{count} ملفًا',
      // other: {count} files
      other: '{count} ملف',
    },
    // Manage files
    manage: 'إدارة الملفات',
  },
};

export default files;
