import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translations of ../../en/workspaces/admin-security.ts. Missing or '' keys fall back to English. */
const adminSecurity: DeepPartial<WorkspaceMessages['admin-security']> = {
  title: 'الأمان',
  intro: 'عدّادات الأحداث المتعلقة بالأمان، والتنبيهات، وحالة وسائل الحماية.',
  privacy: 'أعداد فقط: لا يتم تخزين عناوين IP ولا رسائل البريد ولا بيانات المستندات. تُحفظ 90 يومًا.',
  alerts: {
    title: 'التنبيهات',
    none: 'لا توجد تنبيهات. جميع العدّادات ضمن حدودها اليوم، ووسائل الحماية أدناه مضبوطة.',
    threshold: '{label}: {count} اليوم (تنبيه عند تجاوز {threshold}).',
    capacity: '{label}: {count} اليوم (أي حدوث يطلق تنبيهًا).',
    turnstileMissing:
      'Turnstile (التحقق من الروبوتات) غير مضبوط: لا يوجد تحقق من الروبوتات في التسجيل ونماذج التواصل.',
    adminWithout2fa: '{count} من المشرفين النشطين بدون 2FA. فعّلها من أمان حساباتهم.',
  },
  counters: {
    title: 'الأحداث',
    head: { event: 'الحدث', today: 'اليوم', d7: '7 أيام', d30: '30 يومًا', last: 'آخر حدوث' },
    never: 'أبدًا',
  },
  chart: {
    title: 'آخر 30 يومًا',
    label:
      'محاولات تسجيل الدخول الفاشلة، وحدود المعدّل، وإخفاقات التحقق من الروبوتات، والبريد المزعج المحجوب، وطلبات المشرفين المرفوضة',
  },
  errors: {
    title: 'أخطاء المعالجة حسب الرمز (7 أيام)',
    head: { code: 'رمز الخطأ', count: 'العدد' },
    empty: 'لا توجد أخطاء معالجة على الخادم في آخر 7 أيام.',
  },
  audit: {
    title: 'إجراءات المشرفين المرفوضة أو الفاشلة',
    head: { time: 'الوقت', admin: 'المشرف', action: 'الإجراء', result: 'النتيجة' },
    empty: 'لا توجد إجراءات مشرفين مرفوضة أو فاشلة مسجّلة.',
    result: { denied: 'مرفوض', error: 'خطأ' },
  },
  config: {
    title: 'الإعدادات',
    turnstile: 'التحقق من الروبوتات Turnstile',
    smtp: 'إرسال البريد (SMTP)',
    admins: 'المشرفون النشطون مع 2FA',
    on: 'مفعّل',
    off: 'معطّل',
    notConfigured: 'غير مضبوط',
    adminsValue: '{with} من {total}',
    noAdmins: 'لا يوجد مشرفون نشطون',
  },
  events: {
    signin_failed: {
      label: 'محاولات دخول فاشلة',
      hint: 'كلمة مرور خاطئة أو بريد غير معروف عند تسجيل الدخول.',
    },
    signin_locked: { label: 'تسجيل دخول مقفل', hint: 'رُفض تسجيل الدخول بعد إخفاقات كثيرة.' },
    twofactor_failed: { label: 'رموز 2FA فاشلة', hint: 'رمز 2FA أو رمز احتياطي خاطئ.' },
    rate_limited: { label: 'طلبات محدودة المعدّل', hint: 'طلبات رُفضت بسبب حد المعدّل.' },
    captcha_failed: { label: 'فشل التحقق من الروبوتات', hint: 'التحقق من الروبوتات مفقود أو مرفوض.' },
    captcha_unavailable: {
      label: 'التحقق من الروبوتات غير متاح',
      hint: 'تعذّر الوصول إلى Cloudflare؛ سُمح بالطلب.',
    },
    spam_blocked: { label: 'بريد مزعج محجوب', hint: 'حقل مخفي مملوء أو نموذج أُرسل بسرعة كبيرة.' },
    origin_rejected: { label: 'طلبات من مصدر غريب', hint: 'طلب يغيّر الحالة بدون Origin مسموح.' },
    admin_denied: { label: 'رفض دخول المشرف', hint: 'فتح صفحة أو واجهة مشرف بدون دور أو 2FA أو جلسة.' },
    upload_rejected: { label: 'رفع مرفوض', hint: 'حجم كبير أو نوع أو محتوى غير مناسب.' },
    processing_error: {
      label: 'أخطاء المعالجة',
      hint: 'فشل تحويل أو معالجة أو استدعاء ذكاء اصطناعي على الخادم.',
    },
    capacity_full: { label: 'الخادم مشغول', hint: 'رُفض الطلب لأن مهامًا كثيرة كانت قيد التنفيذ.' },
    account_security_change: {
      label: 'تغييرات أمان الحساب',
      hint: 'تغيير أو إعادة تعيين كلمة المرور، تفعيل أو تعطيل 2FA، إلغاء الجلسات.',
    },
    blocked_email: { label: 'استخدام بريد محظور', hint: 'رُفض التسجيل أو التذكرة لأن العنوان محظور.' },
  },
};

export default adminSecurity;
