import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin.ts). Missing or '' keys fall back to English. */
const admin: DeepPartial<WorkspaceMessages['admin']> = {
  meta: {
    // Admin
    title: 'الإدارة',
  },
  gate: {
    // Accounts are not set up
    accountsOffTitle: 'الحسابات غير مُعدّة',
    // The admin dashboard needs accounts (AUTH_SECRET in the server .env).
    accountsOffBody: 'تحتاج لوحة الإدارة إلى نظام الحسابات (AUTH_SECRET في ملف ‎.env على الخادم).',
    // Access denied
    deniedTitle: 'تم رفض الوصول',
    // This account does not have access to the PDF NOVA admin dashboard.
    deniedBody: 'لا يملك هذا الحساب صلاحية الوصول إلى لوحة إدارة PDF NOVA.',
    // Back to PDF NOVA
    backHome: 'العودة إلى PDF NOVA',
    // Two-factor sign-in required
    needs2faTitle: 'تسجيل الدخول بخطوتين مطلوب',
    // Every admin account must use two-factor sign-in (an authenticator app). Turn it on in your account, then sign in again.
    needs2faBody:
      'يجب على كل حساب إداري استخدام تسجيل الدخول بخطوتين (تطبيق مصادقة). فعّله في حسابك، ثم سجّل الدخول من جديد.',
    // Open account security
    openSecurity: 'فتح أمان الحساب',
  },
  shell: {
    // Admin
    sidebar: 'الإدارة',
    // Admin dashboard
    home: 'لوحة الإدارة',
    // ADMIN
    badge: 'إدارة',
    // Production
    production: 'الإنتاج',
    // Development
    development: 'التطوير',
    // Changes here affect the live site and are audited.
    warning: 'التغييرات هنا تؤثر على الموقع المباشر ويتم تسجيلها في سجل التدقيق.',
    // Account
    account: 'الحساب',
    // Admin language
    language: 'لغة لوحة الإدارة',
  },
  nav: {
    // Dashboard
    dashboard: 'لوحة التحكم',
    // Users
    users: 'المستخدمون',
    // Subscriptions
    subscriptions: 'الاشتراكات',
    // AI & APIs
    ai: 'الذكاء الاصطناعي وواجهات API',
    // PDF Tools
    tools: 'أدوات PDF',
    // Processing Jobs
    jobs: 'مهام المعالجة',
    // Cloud Storage
    storage: 'التخزين السحابي',
    // Advertising
    advertising: 'الإعلانات',
    // Content & SEO
    content: 'المحتوى وتحسين محركات البحث',
    // Support
    support: 'الدعم',
    // Analytics
    analytics: 'الإحصاءات',
    // Visitor Logs
    visitors: 'سجل الزوار',
    // System Health
    health: 'حالة النظام',
    // Security
    security: 'الأمان',
    // Audit Logs
    audit: 'سجل التدقيق',
    // Admin Team
    team: 'فريق الإدارة',
    // Settings
    settings: 'الإعدادات',
  },
  roles: {
    // Super Admin
    SUPER_ADMIN: 'مدير أعلى',
    // Admin
    ADMIN: 'مدير',
    // Billing manager
    BILLING_MANAGER: 'مسؤول الفوترة',
    // Support agent
    SUPPORT_AGENT: 'وكيل دعم',
    // Content editor
    CONTENT_EDITOR: 'محرر محتوى',
    // Read-only analyst
    READ_ONLY_ANALYST: 'محلل (قراءة فقط)',
  },
  ticketStatus: {
    // Open
    open: 'مفتوحة',
    // In progress
    in_progress: 'قيد المعالجة',
    // Waiting for customer
    waiting_customer: 'بانتظار العميل',
    // Resolved
    resolved: 'تم حلها',
    // Closed
    closed: 'مغلقة',
  },
  ui: {
    // No access
    noAccessTitle: 'لا توجد صلاحية',
    // Your admin role does not include this module. Ask a Super Admin if you need it.
    noAccessBody: 'دورك الإداري لا يشمل هذا القسم. اطلبه من مدير أعلى إذا كنت تحتاج إليه.',
    // Nothing yet.
    nothingYet: 'لا شيء بعد.',
    // Date range
    dateRange: 'الفترة',
    // 7 days
    range7: '7 أيام',
    // 30 days
    range30: '30 يومًا',
    // 90 days
    range90: '90 يومًا',
    // new this period
    newThisPeriod: 'جديد في هذه الفترة',
    // {pct}% vs previous period
    vsPrevious: '{pct}% مقارنة بالفترة السابقة',
    // {label}: {total} in total
    chartLabel: '{label}: {total} إجمالًا',
    // {day}: {value}
    barTitle: '{day}: {value}',
    // {day}: {value} ({errors} errors)
    barTitleErrors: '{day}: {value} ({errors} أخطاء)',
    // No data in this range
    chartEmpty: 'لا توجد بيانات في هذه الفترة',
    // {total} total · peak {peak}/day
    chartTotal: '{total} إجمالًا · الذروة {peak} في اليوم',
    results: {
      // zero: {count} results
      zero: '{count} نتيجة',
      // one: {count} result
      one: 'نتيجة واحدة',
      // two: {count} results
      two: 'نتيجتان',
      // few: {count} results
      few: '{count} نتائج',
      // many: {count} results
      many: '{count} نتيجة',
      // other: {count} results
      other: '{count} نتيجة',
    },
    // page {page} of {pages}
    pageOf: 'الصفحة {page} من {pages}',
    // Previous
    previous: 'السابق',
    // Next
    next: 'التالي',
    // Unknown
    unknownCountry: 'غير معروف',
    // —
    none: '—',
    // Actions
    actions: 'الإجراءات',
    // Open
    open: 'فتح',
  },
  actions: {
    // Cancel
    cancel: 'إلغاء',
    // Confirm
    confirm: 'تأكيد',
    // Working…
    working: 'جارٍ التنفيذ…',
    // Saving…
    saving: 'جارٍ الحفظ…',
    // Saved.
    saved: 'تم الحفظ.',
    // Request failed ({status}).
    requestFailed: 'فشل الطلب ({status}).',
    // Network error. Nothing was changed.
    networkError: 'خطأ في الشبكة. لم يتم تغيير أي شيء.',
  },
};

export default admin;
