import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/nav.ts). Missing or '' keys fall back to English. */
const nav: DeepPartial<Messages['nav']> = {
  items: {
    // Tools & Features
    toolsFeatures: 'الأدوات والميزات',
    // AI Copilot
    aiCopilot: 'مساعد الذكاء الاصطناعي',
    // Convert
    convert: 'تحويل',
    // Edit PDF
    editPdf: 'تحرير ملف PDF',
    // Create PDF
    createPdf: 'إنشاء ملف PDF',
    // Pricing
    pricing: 'الأسعار',
    // Home, PDF Tools, AI Workspace
    home: 'الرئيسية',
    pdfTools: 'أدوات PDF',
    aiWorkspace: 'مساحة الذكاء الاصطناعي',
    // Dashboard
    dashboard: 'لوحة التحكم',
    // All Tools
    allTools: 'جميع الأدوات',
    // Files & Cloud
    filesCloud: 'الملفات والسحابة',
    // Merge PDF
    mergePdf: 'دمج ملفات PDF',
    // Split PDF
    splitPdf: 'تقسيم ملف PDF',
    // Compress PDF
    compressPdf: 'ضغط ملف PDF',
    // PDF to JPG
    pdfToJpg: 'PDF إلى JPG',
    // Image to PDF
    imageToPdf: 'صورة إلى PDF',
    // Organize Pages
    organizePages: 'تنظيم الصفحات',
    // Unlock PDF
    unlockPdf: 'فتح قفل ملف PDF',
    // Crop PDF
    cropPdf: 'اقتصاص ملف PDF',
    // Account
    account: 'الحساب',
    // Sign in or account
    signInOrAccount: 'تسجيل الدخول أو الحساب',
    // Subscription
    subscription: 'الاشتراك',
    // Settings
    settings: 'الإعدادات',
    // Help & Support
    helpSupport: 'المساعدة والدعم',
    blog: 'المدونة',
    // PDF Editor
    pdfEditor: 'محرر PDF',
    // Ask PDF
    askPdf: 'اسأل ملف PDF',
    // AI Summarizer
    aiSummarizer: 'تلخيص بالذكاء الاصطناعي',
    // PDF to Word
    pdfToWord: 'PDF إلى Word',
    // Protect PDF
    protectPdf: 'حماية ملف PDF',
    // Redact PDF
    redactPdf: 'تنقيح ملف PDF',
    // Privacy & Files
    privacyFiles: 'الخصوصية والملفات',
    privacyPolicy: 'سياسة الخصوصية',
    termsOfUse: 'شروط الاستخدام',
    deleteAccount: 'حذف الحساب',
    about: 'من نحن',
    contact: 'اتصل بنا',
  },
  // Primary
  primary: 'التنقل الرئيسي',
  // Try Premium
  tryPremium: 'جرّب Premium',
  sections: {
    // Popular tools
    popularTools: 'الأدوات الشائعة',
    // Account
    account: 'الحساب',
    // Workspace
    workspace: 'مساحة العمل',
  },
  app: {
    // Workspace navigation
    workspaceNav: 'التنقل في مساحة العمل',
    // Core tools
    coreTools: 'الأدوات الأساسية',
    // Search tools…
    searchPlaceholder: 'ابحث في الأدوات…',
    // Local tools • Files stay on this device
    localStatus: 'أدوات محلية • تبقى الملفات على هذا الجهاز',
  },
  footer: {
    // Online PDF tools for editing, converting, organizing and understanding documents. Core tools run entirely in your browser.
    about:
      'أدوات PDF عبر الإنترنت لتحرير المستندات وتحويلها وتنظيمها وفهمها. تعمل الأدوات الأساسية بالكامل داخل متصفحك.',
    // Browser-based processing
    browserProcessing: 'معالجة داخل المتصفح',
    // No sign-up required
    noSignUp: 'لا يلزم التسجيل',
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. جميع الحقوق محفوظة.',

    legalNav: 'المعلومات القانونية',
    // Core tools run locally in your browser
    localNote: 'تعمل الأدوات الأساسية محليًا داخل متصفحك',
    // Created by {brand}
    credit: 'من إنشاء {brand}',
    // Contact
    contact: 'التواصل',
    // Support
    support: 'الدعم',
    columns: {
      // Editing & composing
      editing: 'التحرير والإنشاء',
      // Convert & organize
      convert: 'التحويل والتنظيم',
      // Sign & protect
      sign: 'التوقيع والحماية',
      // Workspace
      workspace: 'مساحة العمل',
    },
  },
};

export default nav;
