import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-security.ts). Missing or '' keys fall back to English. */
const adminSecurity: DeepPartial<WorkspaceMessages['admin-security']> = {
  // Security
  title: 'الأمان',
  // Counters of security-relevant events, alerts and the state of the protections.
  intro: 'عدّادات الأحداث المتعلقة بالأمان، والتنبيهات، وحالة وسائل الحماية.',
  // Counts only: no IP addresses, e-mails or document data are stored. Kept 90 days.
  privacy: 'أعداد فقط: لا يتم تخزين عناوين IP ولا رسائل البريد ولا بيانات المستندات. تُحفظ 90 يومًا.',
  alerts: {
    // Alerts
    title: 'التنبيهات',
    // No alerts. Every counter is within its threshold today and the protections below are configured.
    none: 'لا توجد تنبيهات. جميع العدّادات ضمن حدودها اليوم، ووسائل الحماية أدناه مضبوطة.',
    // {label}: {count} today (alert above {threshold}).
    threshold: '{label}: {count} اليوم (تنبيه عند تجاوز {threshold}).',
    // {label}: {count} today (any occurrence raises an alert).
    capacity: '{label}: {count} اليوم (أي حدوث يطلق تنبيهًا).',
    // Turnstile (bot check) is not configured: sign-up and contact forms have no bot check.
    turnstileMissing:
      'Turnstile (التحقق من الروبوتات) غير مضبوط: لا يوجد تحقق من الروبوتات في التسجيل ونماذج التواصل.',
    // {count} active admin(s) without 2FA. Turn it on in their account security.
    adminWithout2fa: '{count} من المشرفين النشطين بدون 2FA. فعّلها من أمان حساباتهم.',
  },
  counters: {
    // Events
    title: 'الأحداث',
    head: {
      // Event
      event: 'الحدث',
      // Today
      today: 'اليوم',
      // 7 days
      d7: '7 أيام',
      // 30 days
      d30: '30 يومًا',
      // Last seen
      last: 'آخر حدوث',
    },
    // never
    never: 'أبدًا',
  },
  chart: {
    // Last 30 days
    title: 'آخر 30 يومًا',
    // Failed sign-ins, rate limits, bot-check failures, spam blocks and refused admin requests
    label:
      'محاولات تسجيل الدخول الفاشلة، وحدود المعدّل، وإخفاقات التحقق من الروبوتات، والبريد المزعج المحجوب، وطلبات المشرفين المرفوضة',
  },
  errors: {
    // Processing errors by code (7 days)
    title: 'أخطاء المعالجة حسب الرمز (7 أيام)',
    head: {
      // Error code
      code: 'رمز الخطأ',
      // Count
      count: 'العدد',
    },
    // No server-side processing errors in the last 7 days.
    empty: 'لا توجد أخطاء معالجة على الخادم في آخر 7 أيام.',
  },
  audit: {
    // Refused or failed admin actions
    title: 'إجراءات المشرفين المرفوضة أو الفاشلة',
    head: {
      // Time
      time: 'الوقت',
      // Admin
      admin: 'المشرف',
      // Action
      action: 'الإجراء',
      // Result
      result: 'النتيجة',
    },
    // No refused or failed admin actions recorded.
    empty: 'لا توجد إجراءات مشرفين مرفوضة أو فاشلة مسجّلة.',
    result: {
      // denied
      denied: 'مرفوض',
      // error
      error: 'خطأ',
    },
  },
  config: {
    // Configuration
    title: 'الإعدادات',
    // Turnstile bot check
    turnstile: 'التحقق من الروبوتات Turnstile',
    // E-mail sending (SMTP)
    smtp: 'إرسال البريد (SMTP)',
    // Active admins with 2FA
    admins: 'المشرفون النشطون مع 2FA',
    // On
    on: 'مفعّل',
    // Off
    off: 'معطّل',
    // Not configured
    notConfigured: 'غير مضبوط',
    // {with} of {total}
    adminsValue: '{with} من {total}',
    // No active admins
    noAdmins: 'لا يوجد مشرفون نشطون',
  },
  events: {
    signin_failed: {
      // Failed sign-ins
      label: 'محاولات دخول فاشلة',
      // Wrong password or unknown e-mail on sign-in.
      hint: 'كلمة مرور خاطئة أو بريد غير معروف عند تسجيل الدخول.',
    },
    signin_locked: {
      // Locked sign-ins
      label: 'تسجيل دخول مقفل',
      // Sign-in refused after too many failures.
      hint: 'رُفض تسجيل الدخول بعد إخفاقات كثيرة.',
    },
    twofactor_failed: {
      // Failed 2FA codes
      label: 'رموز 2FA فاشلة',
      // Wrong 2FA or backup code.
      hint: 'رمز 2FA أو رمز احتياطي خاطئ.',
    },
    rate_limited: {
      // Rate-limited requests
      label: 'طلبات محدودة المعدّل',
      // Requests refused by a rate limit.
      hint: 'طلبات رُفضت بسبب حد المعدّل.',
    },
    captcha_failed: {
      // Bot check failed
      label: 'فشل التحقق من الروبوتات',
      // Bot check missing or rejected.
      hint: 'التحقق من الروبوتات مفقود أو مرفوض.',
    },
    captcha_unavailable: {
      // Bot check unreachable
      label: 'التحقق من الروبوتات غير متاح',
      // Cloudflare could not be reached; the request was let through.
      hint: 'تعذّر الوصول إلى Cloudflare؛ سُمح بالطلب.',
    },
    spam_blocked: {
      // Spam blocked
      label: 'بريد مزعج محجوب',
      // Hidden form field filled or form sent too fast.
      hint: 'حقل مخفي مملوء أو نموذج أُرسل بسرعة كبيرة.',
    },
    origin_rejected: {
      // Foreign-origin requests
      label: 'طلبات من مصدر غريب',
      // State-changing request without an allowed Origin.
      hint: 'طلب يغيّر الحالة بدون Origin مسموح.',
    },
    admin_denied: {
      // Admin access denied
      label: 'رفض دخول المشرف',
      // Admin page or API opened without role, 2FA or session.
      hint: 'فتح صفحة أو واجهة مشرف بدون دور أو 2FA أو جلسة.',
    },
    upload_rejected: {
      // Uploads rejected
      label: 'رفع مرفوض',
      // Too large, wrong type or content.
      hint: 'حجم كبير أو نوع أو محتوى غير مناسب.',
    },
    processing_error: {
      // Processing errors
      label: 'أخطاء المعالجة',
      // A server-side conversion, processing or AI call failed.
      hint: 'فشل تحويل أو معالجة أو استدعاء ذكاء اصطناعي على الخادم.',
    },
    capacity_full: {
      // Server busy
      label: 'الخادم مشغول',
      // Request refused because too many jobs were already running.
      hint: 'رُفض الطلب لأن مهامًا كثيرة كانت قيد التنفيذ.',
    },
    account_security_change: {
      // Account security changes
      label: 'تغييرات أمان الحساب',
      // Password changed or reset, 2FA turned on or off, sessions revoked.
      hint: 'تغيير أو إعادة تعيين كلمة المرور، تفعيل أو تعطيل 2FA، إلغاء الجلسات.',
    },
    blocked_email: {
      // Blocked e-mail used
      label: 'استخدام بريد محظور',
      // Sign-up or ticket refused because the address is blocked.
      hint: 'رُفض التسجيل أو التذكرة لأن العنوان محظور.',
    },
  },
};

export default adminSecurity;
