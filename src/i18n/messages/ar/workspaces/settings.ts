import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: 'الإعدادات',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description: 'إعدادات الخصوصية والمعالجة والخدمات السحابية لـ PDF NOVA في هذا المتصفح.',
  },
  // Workspace settings
  eyebrow: 'إعدادات مساحة العمل',
  // Settings
  heading: 'الإعدادات',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro: 'تحكّم فيما يتذكره PDF NOVA في هذا المتصفح، واطّلع على كيفية معالجة الملفات.',
  // Engine: in-browser
  engineStatus: 'المحرّك: داخل المتصفح',
  // Cloud: {count} of {total} services
  cloudStatus: 'السحابة: {count} من {total} خدمات',
  // Settings sections
  sectionsLabel: 'أقسام الإعدادات',
  sections: {
    // Privacy & data
    privacy: 'الخصوصية والبيانات',
    // Processing engine
    engine: 'محرّك المعالجة',
    // Cloud services
    cloud: 'الخدمات السحابية',
    // Account
    account: 'الحساب',
  },
  privacy: {
    // Privacy & data
    title: 'الخصوصية والبيانات',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: 'يُخزَّن في هذا المتصفح فقط. لا يُرسل أي شيء من هنا إلى خادم.',
  },
  engine: {
    // Processing engine
    title: 'محرّك المعالجة',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro: 'كيف تعمل الأدوات داخل المتصفح. لا شيء يحتاج إلى ضبط — فهي تعمل على جهازك تلقائيًا.',
    items: {
      pdf: {
        // PDF engine
        title: 'محرّك PDF',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: 'pdf-lib في Web Worker — دمج الملفات وتقسيمها وتحريرها وضغطها دون تجميد الصفحة.',
      },
      rendering: {
        // Rendering & text
        title: 'العرض والنص',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: 'يعرض pdf.js المعاينات ويستخرج النص، ولا يُحمَّل إلا عندما تحتاج إليه أداة ما.',
      },
      images: {
        // Images
        title: 'الصور',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: 'يرمّز لوح الرسم (canvas) في متصفحك صيغ JPG وPNG وWebP — دون أي خدمة صور.',
      },
      checksums: {
        // Checksums
        title: 'المجاميع الاختبارية',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: 'تحسب Web Crypto مجموعًا اختباريًا SHA-256 لكل نتيجة، على جهازك.',
      },
    },
  },
  account: {
    // Account & billing
    title: 'الحساب والفوترة',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro:
      'سجّل الدخول أو أدر أجهزتك أو احذف حسابك من صفحة الحساب. تعمل كل الأدوات المجانية دون تسجيل الدخول.',
    // Current plan: {plan}
    currentPlan: 'الخطة الحالية: {plan}',
    // Free
    free: 'مجانية',
    // Account
    account: 'الحساب',
    // Compare plans
    comparePlans: 'مقارنة الخطط',
  },
  cloud: {
    // Cloud services
    title: 'الخدمات السحابية',
    // Set by the site operator, not per user.
    intro: 'يحددها مشغّل الموقع، وليس كل مستخدم.',
    services: {
      conversion: {
        // Office conversion
        name: 'تحويل Office',
        // Word, Excel, PowerPoint ↔ PDF
        detail: 'Word وExcel وPowerPoint ↔ PDF',
      },
      ocr: {
        // OCR
        name: 'OCR',
        // Text recognition for scans
        detail: 'التعرّف على النص في الملفات الممسوحة ضوئيًا',
      },
      ai: {
        // AI assistant
        name: 'مساعد الذكاء الاصطناعي',
        // Ask, summarize and translate with citations
        detail: 'اسأل ولخّص وترجم مع الاستشهادات',
      },
      'pdf-security': {
        // Encryption
        name: 'التشفير',
        // Protect and unlock PDFs
        detail: 'حماية ملفات PDF وفتح قفلها',
      },
      repair: {
        // Repair
        name: 'الإصلاح',
        // Rebuild damaged PDFs
        detail: 'إعادة بناء ملفات PDF التالفة',
      },
      signing: {
        // Digital signatures
        name: 'التوقيعات الرقمية',
        // Certificate-based signing
        detail: 'التوقيع المستند إلى الشهادات',
      },
    },
    tools: {
      // zero: {count} tools
      zero: '{count} أداة',
      // one: {count} tool
      one: 'أداة واحدة',
      // two: {count} tools
      two: 'أداتان',
      // few: {count} tools
      few: '{count} أدوات',
      // many: {count} tools
      many: '{count} أداة',
      // other: {count} tools
      other: '{count} أداة',
    },
    // Active
    active: 'مفعّلة',
    // Not set up
    notSetUp: 'غير مُعدّة',
  },
  localData: {
    // Local data
    title: 'البيانات المحلية',
    // Clear what this browser holds for PDF NOVA.
    intro: 'امسح ما يحتفظ به هذا المتصفح لـ PDF NOVA.',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: 'إعادة استخدام الملفات بين الأدوات',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description:
        'احتفظ بالملفات التي تفتحها أو تنشئها في علامة التبويب هذه لتتمكن من إرسالها إلى أداة أخرى. في الذاكرة فقط — لا تُحفظ ولا تُرفع أبدًا.',
      on: {
        // zero: On • {count} files in this tab
        zero: 'مفعّل • {count} ملف في علامة التبويب هذه',
        // one: On • {count} file in this tab
        one: 'مفعّل • ملف واحد في علامة التبويب هذه',
        // two: On • {count} files in this tab
        two: 'مفعّل • ملفان في علامة التبويب هذه',
        // few: On • {count} files in this tab
        few: 'مفعّل • {count} ملفات في علامة التبويب هذه',
        // many: On • {count} files in this tab
        many: 'مفعّل • {count} ملفًا في علامة التبويب هذه',
        // other: On • {count} files in this tab
        other: 'مفعّل • {count} ملف في علامة التبويب هذه',
      },
      // Off • files are forgotten when you leave a tool
      off: 'متوقف • تُنسى الملفات عند مغادرة الأداة',
    },
    recent: {
      // Remember recently used tools
      label: 'تذكّر الأدوات المستخدمة مؤخرًا',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description:
        'يعرض أدواتك الأخيرة على لوحة التحكم. لا تُخزَّن سوى أسماء الأدوات وأوقاتها، في هذا المتصفح.',
      on: {
        // zero: On • {count} tools remembered
        zero: 'مفعّل • {count} أداة محفوظة',
        // one: On • {count} tool remembered
        one: 'مفعّل • أداة واحدة محفوظة',
        // two: On • {count} tools remembered
        two: 'مفعّل • أداتان محفوظتان',
        // few: On • {count} tools remembered
        few: 'مفعّل • {count} أدوات محفوظة',
        // many: On • {count} tools remembered
        many: 'مفعّل • {count} أداة محفوظة',
        // other: On • {count} tools remembered
        other: 'مفعّل • {count} أداة محفوظة',
      },
      // Off • nothing is recorded
      off: 'متوقف • لا يُسجَّل شيء',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: 'ما يحتفظ به هذا الموقع في متصفحك',
    // Files in this tab — memory only
    files: 'الملفات في علامة التبويب هذه — في الذاكرة فقط',
    // Released when you close or reload the tab.
    filesHint: 'تُحرَّر عند إغلاق علامة التبويب أو إعادة تحميلها.',
    // Preferences and recent tool names — local storage
    prefs: 'التفضيلات وأسماء الأدوات الأخيرة — التخزين المحلي',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint:
      'لا تُخزَّن أسماء الملفات ولا محتوياتها أبدًا. لا تضبط الأدوات داخل المتصفح أي ملفات تعريف ارتباط أو متتبعات.',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: 'مسح الملفات من علامة التبويب هذه',
    clearFilesBody: {
      // zero: Releases {count} files held in memory. Downloads you saved are not affected.
      zero: 'يحرّر {count} ملف محفوظ في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: 'يحرّر ملفًا واحدًا محفوظًا في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
      // two: Releases {count} files held in memory. Downloads you saved are not affected.
      two: 'يحرّر ملفين محفوظين في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
      // few: Releases {count} files held in memory. Downloads you saved are not affected.
      few: 'يحرّر {count} ملفات محفوظة في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
      // many: Releases {count} files held in memory. Downloads you saved are not affected.
      many: 'يحرّر {count} ملفًا محفوظًا في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other: 'يحرّر {count} ملف محفوظ في الذاكرة. لا تتأثر التنزيلات التي حفظتها.',
    },
    clearFilesButton: {
      // zero: Clear {count} files
      zero: 'مسح {count} ملف',
      // one: Clear {count} file
      one: 'مسح ملف واحد',
      // two: Clear {count} files
      two: 'مسح ملفين',
      // few: Clear {count} files
      few: 'مسح {count} ملفات',
      // many: Clear {count} files
      many: 'مسح {count} ملفًا',
      // other: Clear {count} files
      other: 'مسح {count} ملف',
    },
    // Files cleared from this tab.
    filesCleared: 'تم مسح الملفات من علامة التبويب هذه.',
    // Reset local data
    resetTitle: 'إعادة تعيين البيانات المحلية',
    resetBody: {
      // zero: Forgets {count} recent tools and restores default preferences in this browser.
      zero: 'ينسى {count} أداة حديثة ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: 'ينسى أداة حديثة واحدة ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
      // two: Forgets {count} recent tools and restores default preferences in this browser.
      two: 'ينسى أداتين حديثتين ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
      // few: Forgets {count} recent tools and restores default preferences in this browser.
      few: 'ينسى {count} أدوات حديثة ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
      // many: Forgets {count} recent tools and restores default preferences in this browser.
      many: 'ينسى {count} أداة حديثة ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other: 'ينسى {count} أداة حديثة ويستعيد التفضيلات الافتراضية في هذا المتصفح.',
    },
    // Reset everything
    resetButton: 'إعادة تعيين كل شيء',
    // Local data reset.
    resetDone: 'تمت إعادة تعيين البيانات المحلية.',
  },
  diagnostics: {
    // Browser diagnostics
    title: 'تشخيص المتصفح',
    // Checking…
    checking: 'جارٍ الفحص…',
    // READY
    ready: 'جاهز',
    // LIMITED
    limited: 'محدود',
    // CPU threads
    cpuThreads: 'خيوط المعالج',
    // Device memory
    deviceMemory: 'ذاكرة الجهاز',
    // Max local file
    maxFile: 'أقصى حجم لملف محلي',
    // Available
    available: 'متاح',
    // Missing
    missing: 'مفقود',
    // Fallback
    fallback: 'بديل',
    // SHA-256 ready
    sha256Ready: 'SHA-256 جاهز',
    // Unknown
    unknown: 'غير معروف',
    // Not reported
    notReported: 'غير مُبلَّغ عنه',
    // ≥ {size} GB
    memory: '{size} GB فأكثر',
    // {size} MB
    maxSize: '{size} MB',
  },
};

export default settings;
