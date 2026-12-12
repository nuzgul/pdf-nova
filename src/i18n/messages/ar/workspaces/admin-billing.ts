import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-billing.ts). Missing or '' keys fall back to English. */
const adminBilling: DeepPartial<WorkspaceMessages['admin-billing']> = {
  // Subscriptions & billing
  title: 'الاشتراكات والفوترة',
  // Payments and subscriptions come from verified Stripe events. Merchant status, balance and payouts are read live from Stripe.
  intro:
    'تأتي المدفوعات والاشتراكات من أحداث Stripe الموثّقة. تُقرأ حالة حساب التاجر والرصيد والتحويلات مباشرة من Stripe.',
  // Stripe LIVE mode
  modeLive: 'Stripe في الوضع الفعلي (LIVE)',
  // Stripe TEST mode
  modeTest: 'Stripe في الوضع التجريبي (TEST)',
  setup: {
    // Stripe: configuration required
    title: 'Stripe: الإعداد مطلوب',
    // Add these to the server .env, then rebuild (docs/BILLING.md explains each step):
    intro: 'أضف ما يلي إلى ملف .env في الخادم ثم أعد البناء (يشرح docs/BILLING.md كل خطوة):',
    // STRIPE_SECRET_KEY (sk_test_… first, sk_live_… after verification)
    secretKey: 'STRIPE_SECRET_KEY (sk_test_… أولًا، ثم sk_live_… بعد التحقق)',
    // STRIPE_WEBHOOK_SECRET (endpoint https://pdf-nova.com/api/billing/webhook)
    webhook: 'STRIPE_WEBHOOK_SECRET (نقطة النهاية https://pdf-nova.com/api/billing/webhook)',
    // STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY
    prices: 'STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY',
    // Stripe key found, but checkout stays off until STRIPE_WEBHOOK_SECRET and at least one Price id are set.
    partial:
      'تم العثور على مفتاح Stripe، لكن الدفع يبقى متوقفًا حتى يتم تعيين STRIPE_WEBHOOK_SECRET ومعرّف سعر (Price id) واحد على الأقل.',
  },
  sandbox: {
    // Sandbox checkout (test mode — admins only)
    title: 'دفع تجريبي (الوضع التجريبي — للمشرفين فقط)',
    // Buys for your own account with Stripe test cards (4242 4242 4242 4242, any future date, any CVC; 4000 0000 0000 0341 fails). Visitors cannot check out while the keys are test keys.
    intro:
      'يشتري لحسابك الخاص ببطاقات Stripe التجريبية (4242 4242 4242 4242، أي تاريخ مستقبلي، أي رمز CVC؛ البطاقة 4000 0000 0000 0341 تفشل). لا يمكن للزوار الدفع ما دامت المفاتيح مفاتيح تجريبية.',
    // {product} ({price})
    option: '{product} ({price})',
    // /mo
    perMonthShort: '/شهر',
    perYearShort: '/سنة',
    // Opening Stripe…
    opening: 'جارٍ فتح Stripe…',
    // Checkout failed ({status}).
    failed: 'فشلت عملية الدفع ({status}).',
    // Network error.
    network: 'خطأ في الشبكة.',
  },
  // Stripe API error: {message}
  stripeError: 'خطأ في واجهة Stripe: {message}',
  // Stripe did not answer.
  stripeNoAnswer: 'لم يستجب Stripe.',
  account: {
    // Merchant account (Stripe)
    title: 'حساب التاجر (Stripe)',
    // Account
    account: 'الحساب',
    // Country / currency
    countryCurrency: 'البلد / العملة',
    // Details submitted
    detailsSubmitted: 'تم تقديم البيانات',
    // Can accept payments
    chargesEnabled: 'يمكنه قبول المدفوعات',
    // Payouts enabled
    payoutsEnabled: 'التحويلات مفعّلة',
    // Payout schedule
    payoutSchedule: 'جدول التحويلات',
    // Yes
    yes: 'نعم',
    // No
    no: 'لا',
    // Stripe still needs: {due}{reason}. Complete them in the Stripe dashboard.
    stillNeeds: 'لا يزال Stripe يحتاج إلى: {due}{reason}. أكمِلها من لوحة تحكم Stripe.',
  },
  balance: {
    // Stripe balance (not yet in your bank)
    title: 'رصيد Stripe (لم يصل بعد إلى مصرفك)',
    // Pending
    pending: 'قيد الانتظار',
    // Available
    available: 'متاح',
    // Payment received → pending → available → payout initiated → paid to your bank.
    flow: 'استلام الدفعة ← قيد الانتظار ← متاح ← بدء التحويل ← دُفع إلى مصرفك.',
  },
  payouts: {
    // Recent payouts
    title: 'التحويلات الأخيرة',
    head: [
      // Created
      'تاريخ الإنشاء',
      // Amount
      'المبلغ',
      // Status
      'الحالة',
      // Arrives
      'الوصول',
    ],
    // No payouts yet.
    empty: 'لا توجد تحويلات بعد.',
  },
  revenue: {
    // Revenue (USD, from verified payments)
    title: 'الإيرادات (بالدولار الأمريكي، من المدفوعات الموثّقة)',
    periods: {
      // Today
      today: 'اليوم',
      // Last 7 days
      last7: 'آخر 7 أيام',
      // Last 30 days
      last30: 'آخر 30 يومًا',
      // This month
      month: 'هذا الشهر',
      // Custom range
      custom: 'نطاق مخصص',
    },
    // {paid} paid · refunds {refunds} · fees {fees} · net {net} · {failed} failed
    hint: '{paid} مدفوعة · المبالغ المستردة {refunds} · الرسوم {fees} · الصافي {net} · {failed} فاشلة',
  },
  stats: {
    // Active Pro subscriptions
    activePro: 'اشتراكات Pro النشطة',
    // Active Enterprise
    activeEnterprise: 'اشتراكات Enterprise النشطة',
    // Lifetime customers
    lifetime: 'عملاء مدى الحياة',
    // Cancelling / past due
    cancelingPastDue: 'قيد الإلغاء / متأخرة السداد',
    // Free accounts
    free: 'الحسابات المجانية',
  },
  payments: {
    // Payments
    title: 'المدفوعات',
    // From
    from: 'من',
    // To
    to: 'إلى',
    // Product
    product: 'المنتج',
    // Status
    status: 'الحالة',
    // All
    all: 'الكل',
    // Apply
    apply: 'تطبيق',
    head: [
      // Date
      'التاريخ',
      // Customer
      'العميل',
      // Product
      'المنتج',
      // Amount
      'المبلغ',
      // Status
      'الحالة',
      // Fee
      'الرسوم',
      // Subscription
      'الاشتراك',
      // Stripe
      'Stripe',
      // Actions
      'الإجراءات',
    ],
    // No payments recorded yet.
    empty: 'لا توجد مدفوعات مسجّلة بعد.',
    filter: {
      // Paid
      succeeded: 'مدفوعة',
      // Refunded
      refunded: 'مستردة',
      // Failed
      failed: 'فاشلة',
      // Pending
      pending: 'قيد الانتظار',
      // Disputed
      disputed: 'متنازع عليها',
    },
    // paid
    paid: 'مدفوعة',
    // disputed
    disputed: 'متنازع عليها',
    // refunded
    refunded: 'مستردة',
    // partly refunded {amount}
    partlyRefunded: 'مستردة جزئيًا {amount}',
    // one-time
    oneTime: 'دفعة واحدة',
    // invoice
    invoice: 'فاتورة',
    // receipt
    receipt: 'إيصال',
    // Refund
    refund: 'استرداد',
    // Refund {amount} to {customer} through Stripe? This cannot be undone.
    refundConfirm: 'هل تريد استرداد {amount} إلى {customer} عبر Stripe؟ لا يمكن التراجع عن ذلك.',
    // this customer
    thisCustomer: 'هذا العميل',
    // Reason (kept in the audit log)
    refundReason: 'السبب (يُحفظ في سجل التدقيق)',
  },
  subscriptions: {
    // Subscriptions
    title: 'الاشتراكات',
    head: [
      // Customer
      'العميل',
      // Product
      'المنتج',
      // Status
      'الحالة',
      // Renews / ends
      'التجديد / الانتهاء',
      // Amount
      'المبلغ',
    ],
    // No subscriptions yet.
    empty: 'لا توجد اشتراكات بعد.',
    // cancels at period end
    cancelsAtEnd: 'يُلغى في نهاية الفترة',
    // {amount}/mo
    perMonth: '{amount}/شهر',
  },
  health: {
    // Billing health
    title: 'سلامة الفوترة',
    // Checked against Stripe every day after 03:00 UTC: missed checkouts are added, every subscription is re-read and every plan recomputed. Only rows of the current mode (test or live) count.
    intro:
      'يُفحص يوميًا مقابل Stripe بعد الساعة 03:00 بتوقيت UTC: تُضاف عمليات الدفع الفائتة، ويُعاد قراءة كل اشتراك، وتُعاد حساب كل باقة. تُحتسب صفوف الوضع الحالي فقط (تجريبي أو حقيقي).',
    // Webhook errors (24 h)
    webhookErrors: 'أخطاء Webhook (24 ساعة)',
    // Deliveries stuck
    stuck: 'عمليات تسليم عالقة',
    // Plan mismatches
    mismatches: 'باقات غير متطابقة',
    // Past due
    pastDue: 'متأخرة السداد',
    // Last Stripe check
    lastRun: 'آخر فحص لـ Stripe',
    // Not run yet
    never: 'لم يُشغَّل بعد',
    // {date}: {checked} checked, {changed} changed, {errors} errors
    lastRunValue: '{date}: فُحص {checked}، تغيّر {changed}، أخطاء {errors}',
    // Run Stripe check now
    runNow: 'تشغيل فحص Stripe الآن',
    // Re-read all subscriptions from Stripe and recompute every plan now?
    runConfirm: 'إعادة قراءة كل الاشتراكات من Stripe وإعادة حساب كل الباقات الآن؟',
    // {email}: stored {plan}, billing gives {expected}
    mismatch: '{email}: المخزَّن {plan}، والفوترة تعطي {expected}',
    // {email}: {product}, since {date}
    pastDueRow: '{email}: {product}، منذ {date}',
    // Changes and errors of the last check
    details: 'تغييرات وأخطاء آخر فحص',
  },
  events: {
    // Webhook deliveries (latest)
    title: 'عمليات تسليم Webhook (الأحدث)',
    head: [
      // Received
      'وقت الاستلام',
      // Event
      'الحدث',
      // Result
      'النتيجة',
    ],
    // No Stripe events received yet.
    empty: 'لم يتم استلام أي أحداث من Stripe بعد.',
  },
  catalog: {
    // Plan catalogue (code + Stripe Price ids)
    title: 'كتالوج الخطط (الشيفرة + معرّفات أسعار Stripe)',
    head: [
      // Product
      'المنتج',
      // Grants
      'يمنح',
      // Price
      'السعر',
      // Stripe Price id
      'معرّف سعر Stripe',
      // Check
      'الفحص',
    ],
    // {amount} / month
    perMonth: '{amount} / شهر',
    // {amount} once
    once: '{amount} مرة واحدة',
    perYear: '{amount} / سنة',
    // {env} not set
    notSet: '{env} غير معيّن',
    // Prices are versioned in Stripe: to change a price, create a new Price in Stripe, update the Price id in the server .env and the amount in src/services/billing/catalog.ts, then deploy. Existing subscribers keep their price until moved in Stripe. Checkout refuses a Price whose amount does not match the catalogue.
    note: 'الأسعار مُصدَّرة بنسخ في Stripe: لتغيير سعر، أنشئ Price جديدًا في Stripe، ثم حدّث معرّف السعر في ملف .env بالخادم والمبلغ في src/services/billing/catalog.ts، ثم انشر. يحتفظ المشتركون الحاليون بسعرهم حتى يتم نقلهم في Stripe. يرفض الدفع أي Price لا يطابق مبلغه الكتالوج.',
    check: {
      // ok
      ok: 'سليم',
      // not set
      'not set': 'غير معيّن',
      // mismatch
      mismatch: 'غير مطابق',
      // missing in Stripe
      'missing in Stripe': 'غير موجود في Stripe',
    },
  },
  state: {
    // paid
    paid: 'مدفوعة',
    // failed
    failed: 'فاشلة',
    // canceled
    canceled: 'ملغاة',
    // pending
    pending: 'قيد الانتظار',
    // in transit
    in_transit: 'في الطريق',
    // processing
    processing: 'قيد المعالجة',
    // requires payment method
    requires_payment_method: 'تتطلب وسيلة دفع',
    // requires action
    requires_action: 'تتطلب إجراءً',
    // requires confirmation
    requires_confirmation: 'تتطلب تأكيدًا',
    // active
    active: 'نشط',
    // trialing
    trialing: 'تجريبي',
    // past due
    past_due: 'متأخر السداد',
    // unpaid
    unpaid: 'غير مدفوع',
    // incomplete
    incomplete: 'غير مكتمل',
    // incomplete expired
    incomplete_expired: 'غير مكتمل ومنتهي',
    // paused
    paused: 'متوقف مؤقتًا',
  },
};

export default adminBilling;
