import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: 'لوحة التحكم',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description:
      'مساحة عمل PDF NOVA الخاصة بك: الأدوات المستخدمة مؤخرًا والملفات المفتوحة في علامة التبويب هذه والإجراءات السريعة.',
  },
  // Workspace • This device
  eyebrow: 'مساحة العمل • هذا الجهاز',
  // Your PDF workspace
  heading: 'مساحة عمل PDF الخاصة بك',
  toolsReady: {
    // zero: {count} in-browser tools ready • {zero} of your files uploaded by them
    zero: '{count} أداة جاهزة في المتصفح • {zero} من ملفاتك مرفوعة بواسطتها',
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: 'أداة واحدة جاهزة في المتصفح • {zero} من ملفاتك مرفوعة بواسطتها',
    // two: {count} in-browser tools ready • {zero} of your files uploaded by them
    two: 'أداتان جاهزتان في المتصفح • {zero} من ملفاتك مرفوعة بواسطتهما',
    // few: {count} in-browser tools ready • {zero} of your files uploaded by them
    few: '{count} أدوات جاهزة في المتصفح • {zero} من ملفاتك مرفوعة بواسطتها',
    // many: {count} in-browser tools ready • {zero} of your files uploaded by them
    many: '{count} أداة جاهزة في المتصفح • {zero} من ملفاتك مرفوعة بواسطتها',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '{count} أداة جاهزة في المتصفح • {zero} من ملفاتك مرفوعة بواسطتها',
  },
  // 0 bytes
  zeroBytes: '0 بايت',
  // How files are handled
  howFilesAreHandled: 'كيف تُعالَج الملفات',
  // Settings
  settings: 'الإعدادات',
  // Workspace status
  status: 'حالة مساحة العمل',
  // Browser tools
  browserTools: 'أدوات المتصفح',
  // ready
  ready: 'جاهزة',
  // Run on this device
  runOnDevice: 'تعمل على هذا الجهاز',
  // • no upload
  noUpload: '• بلا رفع',
  // Cloud services
  cloudServices: 'الخدمات السحابية',
  // of {total} on
  servicesOn: 'من {total} مفعّلة',
  // Cloud service status
  serviceStatus: 'حالة الخدمات السحابية',
  capabilities: {
    // Office
    conversion: 'Office',
    // OCR
    ocr: 'OCR',
    // AI
    ai: 'الذكاء الاصطناعي',
    // Security
    'pdf-security': 'الأمان',
    // Repair
    repair: 'الإصلاح',
    // Signing
    signing: 'التوقيع',
  },
  // (configured)
  configured: '(مُعدّة)',
  // (not configured)
  notConfigured: '(غير مُعدّة)',
  // Plan
  plan: 'الخطة',
  // Free
  free: 'مجانية',
  // No account needed •
  noAccountNeeded: 'لا حاجة إلى حساب •',
  // Compare plans
  comparePlans: 'مقارنة الخطط',
  // Quick actions:
  quickActions: 'إجراءات سريعة:',
  actions: {
    // Images to PDF
    imagesToPdf: 'تحويل الصور إلى PDF',
    // Combine files
    combine: 'دمج الملفات',
    // Shrink a PDF
    shrink: 'تصغير حجم ملف PDF',
    // Clean metadata
    cleanMetadata: 'تنظيف البيانات الوصفية',
  },
  // Popular tools
  popularTools: 'الأدوات الشائعة',
  // • All run in your browser
  allInBrowser: '• كلها تعمل في متصفحك',
  // Explore all {count} tools
  exploreAll: 'استكشاف جميع الأدوات ({count})',
  // Tool categories
  categoriesLabel: 'فئات الأدوات',
  categoryTools: {
    // zero: {count} tools • {ready} ready
    zero: '{count} أداة • {ready} جاهزة',
    // one: {count} tool • {ready} ready
    one: 'أداة واحدة • {ready} جاهزة',
    // two: {count} tools • {ready} ready
    two: 'أداتان • {ready} جاهزة',
    // few: {count} tools • {ready} ready
    few: '{count} أدوات • {ready} جاهزة',
    // many: {count} tools • {ready} ready
    many: '{count} أداة • {ready} جاهزة',
    // other: {count} tools • {ready} ready
    other: '{count} أداة • {ready} جاهزة',
  },
  dropzone: {
    // In-browser engine
    engine: 'المحرّك داخل المتصفح',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: 'PDF أو JPG أو PNG أو WebP حتى {max} MB',
    // Drop a document to get started
    title: 'أفلت مستندًا للبدء',
    // Files stay in your browser — choose what to do with them next.
    intro: 'تبقى الملفات في متصفحك — اختر ما تريد فعله بها بعد ذلك.',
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
    // {size} • What would you like to do?
    whatNext: '{size} • ماذا تريد أن تفعل؟',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed: 'لا يمكن إرسال ملفات PDF وصور مختلطة إلى أداة واحدة — اختر ملفات من نوع واحد.',
    // Choose different files
    chooseOther: 'اختيار ملفات مختلفة',
    // Browse files
    browse: 'تصفّح الملفات',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: 'يُرجى اختيار ملفات PDF أو صور (JPG أو PNG أو WebP).',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: 'لا يمكن معالجة الملفات التي يزيد حجمها على {max} MB في المتصفح.',
  },
  memory: {
    // Files in this tab
    title: 'الملفات في علامة التبويب هذه',
    files: {
      // zero: files
      zero: 'ملف',
      // one: file
      one: 'ملف',
      // two: files
      two: 'ملفان',
      // few: files
      few: 'ملفات',
      // many: files
      many: 'ملفًا',
      // other: files
      other: 'ملف',
    },
    // {size} in memory
    inMemory: '{size} في الذاكرة',
    // Not uploaded
    notUploaded: 'لم يُرفع',
  },
  recent: {
    // Recently used tools
    title: 'الأدوات المستخدمة مؤخرًا',
    // On this device
    onDevice: 'على هذا الجهاز',
    // No tools used yet
    empty: 'لم تُستخدم أي أداة بعد',
    // History is turned off
    off: 'السجل متوقف',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint: 'تظهر هنا الأدوات التي تفتحها. يُحفظ اسم الأداة فقط — ولا تُحفظ ملفاتك أبدًا.',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint: 'فعّل «تذكّر الأدوات المستخدمة مؤخرًا» في الإعدادات لعرضها هنا.',
    remembered: {
      // zero: {count} tools remembered in this browser
      zero: '{count} أداة محفوظة في هذا المتصفح',
      // one: {count} tool remembered in this browser
      one: 'أداة واحدة محفوظة في هذا المتصفح',
      // two: {count} tools remembered in this browser
      two: 'أداتان محفوظتان في هذا المتصفح',
      // few: {count} tools remembered in this browser
      few: '{count} أدوات محفوظة في هذا المتصفح',
      // many: {count} tools remembered in this browser
      many: '{count} أداة محفوظة في هذا المتصفح',
      // other: {count} tools remembered in this browser
      other: '{count} أداة محفوظة في هذا المتصفح',
    },
    // Manage
    manage: 'إدارة',
  },
};

export default dashboard;
