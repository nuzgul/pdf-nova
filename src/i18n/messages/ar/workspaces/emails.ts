import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/emails.ts). Missing or '' keys fall back to English. */
const emails: DeepPartial<WorkspaceMessages['emails']> = {
  common: {
    // If the button does not work, copy this link into your browser:
    linkFallback: 'إذا لم يعمل الزر، انسخ هذا الرابط في متصفحك:',
    // This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}
    aboutWebsite:
      'تتعلق هذه الرسالة بحسابك على موقع {site} ({url})، وليس بتطبيق {site} للهاتف. للاستفسارات: {support}',
  },
  account: {
    verify: {
      // Verify your email for {site}
      subject: 'أكّد بريدك الإلكتروني لدى {site}',
      // Verify your email address
      heading: 'أكّد عنوان بريدك الإلكتروني',
      // Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.
      body: 'أكّد أن هذا العنوان يخصك لإكمال إعداد حسابك في {site}. الرابط صالح لمدة 24 ساعة.',
      // Verify email
      action: 'تأكيد البريد الإلكتروني',
      // If you did not create this account, you can ignore this email.
      footer: 'إذا لم تنشئ هذا الحساب، يمكنك تجاهل هذه الرسالة.',
    },
    reset: {
      // Reset your {site} password
      subject: 'إعادة تعيين كلمة مرور {site}',
      // Reset your password
      heading: 'إعادة تعيين كلمة المرور',
      // Someone asked to reset the password for this account. The link works for one hour and can be used once.
      body: 'طلب شخص ما إعادة تعيين كلمة مرور هذا الحساب. الرابط صالح لمدة ساعة واحدة ويمكن استخدامه مرة واحدة.',
      // Choose a new password
      action: 'اختيار كلمة مرور جديدة',
      // If you did not ask for this, ignore this email — your password stays the same.
      footer: 'إذا لم تطلب ذلك، فتجاهل هذه الرسالة — تبقى كلمة مرورك كما هي.',
    },
    existing: {
      // You already have a {site} account
      subject: 'لديك حساب في {site} بالفعل',
      // You already have an account
      heading: 'لديك حساب بالفعل',
      // Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.
      body: 'حاول شخص ما إنشاء حساب في {site} بهذا البريد الإلكتروني، لكن يوجد حساب به بالفعل. يمكنك تسجيل الدخول، أو إعادة تعيين كلمة المرور من صفحة تسجيل الدخول إذا نسيتها.',
      // Go to sign in
      action: 'الانتقال إلى تسجيل الدخول',
      // If this was not you, you can ignore this email.
      footer: 'إذا لم تكن أنت، يمكنك تجاهل هذه الرسالة.',
    },
  },
  billing: {
    // Payments are processed by Stripe. Questions about a charge: reply to the support address below.
    footer: 'تتم معالجة المدفوعات عبر Stripe. للاستفسار عن عملية خصم: راسل عنوان الدعم أدناه.',
    // Open your account
    openAccount: 'فتح حسابك',
    started: {
      // {product} is active
      subject: '{product} مفعّل',
      // Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.
      body: 'شكرًا لك! أكّدت Stripe عملية الدفع، وأصبحت الميزات المدفوعة متاحة في حسابك. يصلك الإيصال من Stripe.',
    },
    lifetime: {
      // PDF NOVA Pro Lifetime is yours
      subject: 'PDF NOVA Pro Lifetime أصبح لك',
      // Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.
      body: 'شكرًا لك! أكّدت Stripe دفعتك لمرة واحدة بقيمة {amount}. تبقى ميزات Pro في حسابك دون أي تجديد.',
      // View receipt
      receipt: 'عرض الإيصال',
    },
    canceling: {
      // {product} will not renew
      subject: 'لن يتجدد {product}',
      // Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.
      body: 'يُلغى اشتراكك في نهاية فترة الفوترة الحالية. تحتفظ بالميزات المدفوعة حتى ذلك الحين ولن يُخصم منك أي مبلغ آخر. يمكنك استئنافه من حسابك قبل انتهائه.',
      // Manage billing
      action: 'إدارة الفوترة',
    },
    ended: {
      // {product} has ended
      subject: 'انتهى {product}',
      // Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.
      body: 'انتهى اشتراكك وعاد حسابك إلى الخطة المجانية. يبقى حسابك والأدوات المجانية متاحة.',
      // See plans
      action: 'عرض الخطط',
    },
    failed: {
      // Your PDF NOVA payment did not go through
      subject: 'لم تكتمل عملية الدفع في PDF NOVA',
      // Your payment did not go through
      heading: 'لم تكتمل عملية الدفع',
      // Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.
      body: 'تعذّر على Stripe خصم {amount} مقابل {product}. ستعيد Stripe المحاولة تلقائيًا؛ يرجى تحديث وسيلة الدفع للاحتفاظ بخطتك.',
      // Update payment method
      action: 'تحديث وسيلة الدفع',
    },
    refunded: {
      // Your PDF NOVA refund
      subject: 'استرداد مبلغك من PDF NOVA',
      // Refund issued
      heading: 'تم إصدار الاسترداد',
      // A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.
      body: 'تم إصدار استرداد بقيمة {amount} مقابل {product} عبر Stripe. يصل عادةً إلى بطاقتك خلال 5 إلى 10 أيام عمل.',
    },
  },
};

export default emails;
