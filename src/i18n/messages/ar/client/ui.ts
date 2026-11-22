import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/client/ui.ts). Missing or '' keys fall back to English. */
const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    // Account menu
    menuLabel: 'قائمة الحساب',
    // Account menu for {name}
    menuLabelFor: 'قائمة الحساب لـ {name}',
    // Account
    menu: 'الحساب',
    // Account
    dashboard: 'لوحة التحكم',
    account: 'الحساب',
    // Billing & subscription
    billing: 'الفوترة والاشتراك',
    // Sign out
    signOut: 'تسجيل الخروج',
    // Accounts are not set up on this site yet. Every free tool works without one.
    notConfigured: 'لم يتم إعداد الحسابات على هذا الموقع بعد. تعمل كل الأدوات المجانية بدون حساب.',
    // Accounts are unavailable right now. The free tools still work.
    unavailable: 'الحسابات غير متاحة حاليًا. ما زالت الأدوات المجانية تعمل.',
    // Continue as guest
    continueAsGuest: 'المتابعة كضيف',
    // Sign in
    signIn: 'تسجيل الدخول',
    // Create account
    createAccount: 'إنشاء حساب',
    // Free tools work without an account.
    freeWithoutAccount: 'تعمل الأدوات المجانية بدون حساب.',
  },
  finder: {
    // Find a tool
    dialogLabel: 'البحث عن أداة',
    // Search tools
    searchLabel: 'البحث في الأدوات',
    // Search tools, e.g. merge, compress, OCR
    searchPlaceholder: 'ابحث في الأدوات، مثل دمج أو ضغط أو OCR',
    // Tools
    resultsLabel: 'الأدوات',
    // Could not load tools. Please try again.
    loadFailed: 'تعذّر تحميل الأدوات. يُرجى المحاولة مرة أخرى.',
    // Loading…
    loading: 'جارٍ التحميل…',
    // No tools match “{query}”.
    noMatch: 'لا توجد أدوات تطابق «{query}».',
    fieldPlaceholder: 'ابحث عن أي أداة PDF…',
    clear: 'مسح البحث',
    suggested: 'الأدوات الشائعة',
    browseAll: 'تصفح كل الأدوات ({count})',
    hintNavigate: 'للتنقل',
    hintOpen: 'للفتح',
    hintClose: 'للإغلاق',
    hintEscape: 'esc',
    notAvailable: 'غير متاح بعد',
  },
  quickOpen: {
    // New / Upload
    newUpload: 'جديد / رفع',
    // Open a file
    dialogLabel: 'فتح ملف',
    // Close
    close: 'إغلاق',
  },
  sidebar: {
    // Show sidebar
    show: 'توسيع الشريط الجانبي',
    // Hide sidebar
    hide: 'تصغير الشريط الجانبي',
  },
  theme: {
    // Switch light or dark theme
    toggle: 'التبديل بين المظهر الفاتح والداكن',
  },
  documentGuard: {
    // Unsaved changes
    title: 'تغييرات غير محفوظة',
    // Close this document and remove its local recovery data? You have changes that have not been saved.
    closeAndRemove:
      'هل تريد إغلاق هذا المستند وإزالة بيانات الاسترداد المحلية الخاصة به؟ لديك تغييرات لم يتم تنزيلها بعد.',
    // Save your changes before leaving this tool?
    saveBeforeLeaving: 'هل تريد حفظ تغييراتك قبل مغادرة هذه الأداة؟',
    // The document could not be saved. Stay here to resolve the error, or discard your changes.
    saveFailed: 'تعذّر حفظ المستند. ابقَ هنا لمعالجة الخطأ، أو تجاهل تغييراتك.',
    // Cancel
    cancel: 'إلغاء',
    // Discard Changes
    discard: 'تجاهل التغييرات',
    // Saving…
    saving: 'جارٍ الحفظ…',
    // Browser storage is unavailable or full. This document is available in this tab only; keep a downloaded copy before closing.
    storageFull:
      'مساحة تخزين المتصفح غير متاحة أو ممتلئة. هذا المستند متاح في علامة التبويب هذه فقط؛ احتفظ بنسخة منزّلة قبل الإغلاق.',
    // Document recovery is unavailable in this browser. Keep a downloaded copy before closing.
    recoveryUnavailable: 'استعادة المستندات غير متاحة في هذا المتصفح. احتفظ بنسخة منزّلة قبل الإغلاق.',
    // Save & Continue
    saveAndContinue: 'حفظ ومتابعة',
  },
  quickStart: {
    // Please choose a PDF or an image file (JPG, PNG, WebP).
    unsupported: 'يُرجى اختيار ملف PDF أو ملف صورة (JPG أو PNG أو WebP).',
    // Files larger than {max} MB are not supported in the browser.
    tooLarge: 'الملفات التي يزيد حجمها على {max} MB غير مدعومة في المتصفح.',
    // Choose Local File
    chooseLocalFile: 'اختيار ملف من جهازك',
    // Choose a PDF
    choosePdf: 'اختيار ملف PDF',
    choosePdfOrImage: 'اختيار ملف PDF أو صورة',
    // Explore all {count} tools
    exploreAll: 'استكشف جميع الأدوات ({count})',
    // or drop files here (max {max} MB)
    dropHint: 'أو أفلت الملفات هنا (بحد أقصى {max} MB)',
    // {count} files selected
    filesSelected: 'الملفات المحددة: {count}',
    // Clear selection
    clearSelection: 'مسح التحديد',
    // What would you like to do?
    whatToDo: 'ماذا تريد أن تفعل؟',
    // Pick a tool from the {directory} to continue.
    pickFromDirectory: 'اختر أداة من {directory} للمتابعة.',
    // tools directory
    toolsDirectory: 'دليل الأدوات',
    // Instant in-browser processing
    instantInBrowser: 'معالجة فورية داخل المتصفح',
    // Files stay on your device
    staysOnDevice: 'تبقى الملفات على جهازك',
    // Multi-file support
    multiFile: 'دعم الملفات المتعددة',
  },
  directory: {
    // Search tools
    searchLabel: 'البحث في الأدوات',
    // Search {count} tools, e.g. OCR, merge, redact
    searchPlaceholder: 'ابحث في {count} أداة، مثل OCR أو الدمج أو التنقيح',
    // Filter by plan
    filterLabel: 'التصفية حسب الخطة',
    // All ({count})
    filterAll: 'الكل',
    // Free ({count})
    filterFree: 'مجانية',
    // Pro Features ({count})
    filterPro: 'ميزات Pro',
    // Layout
    layoutLabel: 'طريقة العرض',
    // Grid view
    gridView: 'عرض الشبكة',
    // List view
    listView: 'عرض القائمة',
  },
  toolList: {
    // Could not load the list view.
    loadFailed: 'تعذّر تحميل عرض القائمة.',
    // No tools match your search.
    noMatch: 'لا توجد أدوات تطابق بحثك.',
    // Tool & function
    columnTool: 'الأداة والوظيفة',
    // Category
    columnCategory: 'الفئة',
    // Processing
    columnProcessing: 'المعالجة',
    // Tier
    columnTier: 'الخطة',
    // Action
    columnAction: 'الإجراء',
    // Runs in your browser
    processingLocal: 'يعمل في متصفحك',
    // Browser + secure cloud
    processingHybrid: 'المتصفح + السحابة الآمنة',
    // Secure cloud processing
    processingCloud: 'معالجة سحابية آمنة',
    // Available now
    available: 'متاح الآن',
    // Coming soon
    comingSoon: 'قريبًا',
    // Free
    free: 'مجاني',
    // Pro
    pro: 'Pro',
    // Run
    run: 'تشغيل',
    // Launch
    launch: 'فتح',
  },
};

export default ui;
