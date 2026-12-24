import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-overview.ts). Missing or '' keys fall back to English. */
const adminOverview: DeepPartial<WorkspaceMessages['admin-overview']> = {
  dashboard: {
    // Dashboard
    title: 'لوحة التحكم',
    // Live numbers from the accounts database and server telemetry. Usage telemetry started {since}; earlier history was never collected.
    intro:
      'أرقام مباشرة من قاعدة بيانات الحسابات وقياسات الخادم. بدأ قياس الاستخدام {since}؛ ولم يُجمع أي سجل سابق.',
    // with this release (no data yet)
    sinceNone: 'مع هذا الإصدار (لا توجد بيانات بعد)',
    range: {
      // 7d
      '7d': '7 أيام',
      // 30d
      '30d': '30 يومًا',
      // 90d
      '90d': '90 يومًا',
    },
    hero: {
      // PDF NOVA, {accent}
      title: 'PDF NOVA {accent}',
      // at a glance
      accent: 'في لمحة',
      // Last {range}
      period: 'آخر {range}',
      // new users
      newUsers: 'مستخدمون جدد',
      // revenue
      revenue: 'إيرادات',
      // server jobs
      serverJobs: 'مهام الخادم',
      // Nothing needs your attention right now.
      calm: 'لا شيء يحتاج إلى انتباهك الآن.',
      attention: {
        // zero: {count} things need your attention
        zero: 'لا شيء يحتاج إلى انتباهك',
        // one: {count} thing needs your attention
        one: 'أمر واحد يحتاج إلى انتباهك',
        // two: {count} things need your attention
        two: 'أمران يحتاجان إلى انتباهك',
        // few: {count} things need your attention
        few: '{count} أمور تحتاج إلى انتباهك',
        // many: {count} things need your attention
        many: '{count} أمرًا يحتاج إلى انتباهك',
        // other: {count} things need your attention
        other: '{count} أمر يحتاج إلى انتباهك',
      },
      // Reply to tickets
      openSupport: 'الرد على التذاكر',
      // View traffic
      openAnalytics: 'عرض الزيارات',
      // Recent admin activity
      activityTitle: 'آخر نشاط للمشرفين',
      // View all
      activityAll: 'عرض الكل',
      // No admin actions recorded yet.
      activityEmpty: 'لم تُسجَّل أي إجراءات إدارية بعد.',
      // accounts
      accounts: 'حسابات',
      // Accounts by plan: {list}
      planChart: 'الحسابات حسب الخطة: {list}',
    },
    alerts: {
      waiting: {
        // zero: {count} support tickets waiting for a reply (Support).
        zero: 'لا توجد تذاكر دعم تنتظر الرد (الدعم).',
        // one: {count} support ticket waiting for a reply (Support).
        one: 'تذكرة دعم واحدة تنتظر الرد (الدعم).',
        // two: {count} support tickets waiting for a reply (Support).
        two: 'تذكرتا دعم تنتظران الرد (الدعم).',
        // few: {count} support tickets waiting for a reply (Support).
        few: '{count} تذاكر دعم تنتظر الرد (الدعم).',
        // many: {count} support tickets waiting for a reply (Support).
        many: '{count} تذكرة دعم تنتظر الرد (الدعم).',
        // other: {count} support tickets waiting for a reply (Support).
        other: '{count} تذكرة دعم تنتظر الرد (الدعم).',
      },
      // AI tools are switched off (Settings).
      aiOff: 'أدوات الذكاء الاصطناعي متوقفة (الإعدادات).',
      // Server processing is switched off (Settings).
      processingOff: 'المعالجة على الخادم متوقفة (الإعدادات).',
      // New sign-ups are paused (Settings).
      signupsPaused: 'التسجيلات الجديدة متوقفة مؤقتًا (الإعدادات).',
      // {count} tool(s) in maintenance (PDF Tools).
      toolsMaintenance: '{count} أداة قيد الصيانة (أدوات PDF).',
      // Server job error rate {pct}.
      jobsErrorRate: 'معدل أخطاء مهام الخادم {pct}.',
      // AI error rate {pct}.
      aiErrorRate: 'معدل أخطاء الذكاء الاصطناعي {pct}.',
    },
    users: {
      // Users
      heading: 'المستخدمون',
      // Registered
      registered: 'المسجّلون',
      // {verified} verified · {twoFactor} with 2FA
      registeredHint: '{verified} موثّق · {twoFactor} بمصادقة 2FA',
      // New ({range})
      newInRange: 'الجدد ({range})',
      // Signed in ({range})
      signedIn: 'سجّلوا الدخول ({range})',
      // Accounts with a session used in the range
      signedInHint: 'حسابات استُخدمت لها جلسة خلال الفترة',
      // Suspended
      suspended: 'الموقوفون',
      // New registrations per day
      registrationsTitle: 'التسجيلات الجديدة يوميًا',
      // Registrations
      registrationsChart: 'التسجيلات',
      // Accounts by plan
      byPlanTitle: 'الحسابات حسب الخطة',
      // Lifetime
      lifetime: 'مدى الحياة',
      // not offered yet
      notOffered: 'غير متاحة بعد',
      // Plans are the stored account plan. No payment provider is connected, so paid plans here were granted manually.
      plansNote:
        'الخطط هي الخطة المخزّنة في الحساب. لا يوجد مزوّد دفع متصل، لذا مُنحت الخطط المدفوعة هنا يدويًا.',
    },
    business: {
      // Business
      heading: 'الأعمال',
      // Revenue ({range})
      revenue: 'الإيرادات ({range})',
      // net {net} · {failed} failed
      revenueHint: 'الصافي {net} · {failed} فاشلة',
      // MRR
      mrr: 'MRR',
      // ARR {arr}
      mrrHint: 'ARR {arr}',
      // Active subscriptions
      activeSubs: 'الاشتراكات النشطة',
      // {canceling} cancelling · {canceled} ended
      activeSubsHint: '{canceling} قيد الإلغاء · {canceled} منتهية',
      // Lifetime customers
      lifetimeCustomers: 'عملاء مدى الحياة',
      // Paying accounts
      paying: 'الحسابات المدفوعة',
      // {paying} of {total} accounts
      payingHint: '{paying} من أصل {total} حساب',
      // Stripe is not configured yet, so these stay at zero. See {link}.
      stripeOff: 'لم يُعدّ Stripe بعد، لذا تبقى هذه القيم صفرًا. انظر {link}.',
      // Subscriptions & billing
      stripeLink: 'الاشتراكات والفوترة',
    },
    ops: {
      // Operations & AI
      heading: 'العمليات والذكاء الاصطناعي',
      // Server jobs ({range})
      serverJobs: 'مهام الخادم ({range})',
      // {failed} failed · avg {avg}
      jobsHint: '{failed} فاشلة · المتوسط {avg}',
      // AI requests ({range})
      aiRequests: 'طلبات الذكاء الاصطناعي ({range})',
      // AI tokens
      aiTokens: 'رموز الذكاء الاصطناعي',
      // {input} in · {output} out
      aiTokensHint: '{input} مدخلة · {output} مخرجة',
      // AI cost
      aiCost: 'تكلفة الذكاء الاصطناعي',
      // see AI & APIs
      aiCostValue: 'انظر الذكاء الاصطناعي وAPI',
      // Estimates use the prices you enter
      aiCostHint: 'التقديرات تعتمد الأسعار التي تدخلها',
      // Server jobs per day (errors in red)
      jobsChartTitle: 'مهام الخادم يوميًا (الأخطاء بالأحمر)',
      // Server jobs
      jobsChart: 'مهام الخادم',
      // AI requests per day (errors in red)
      aiChartTitle: 'طلبات الذكاء الاصطناعي يوميًا (الأخطاء بالأحمر)',
      // AI requests
      aiChart: 'طلبات الذكاء الاصطناعي',
      // Browser tools (merge, split, edit…) run on the visitor's device and send no telemetry, so they are not counted here.
      footnote:
        'أدوات المتصفح (الدمج والتقسيم والتحرير…) تعمل على جهاز الزائر ولا ترسل أي قياسات، لذلك لا تُحتسب هنا.',
    },
  },
  users: {
    // Users
    title: 'المستخدمون',
    // Search runs on the server; passwords, OAuth tokens and documents are never shown.
    intro: 'يجري البحث على الخادم؛ ولا تُعرض كلمات المرور ورموز OAuth والمستندات أبدًا.',
    // Search
    search: 'بحث',
    // Email, name or user id
    searchPlaceholder: 'البريد الإلكتروني أو الاسم أو معرّف المستخدم',
    // Plan
    plan: 'الخطة',
    // All
    all: 'الكل',
    // Status
    status: 'الحالة',
    // Active
    statusActive: 'نشط',
    // Suspended
    statusSuspended: 'موقوف',
    // Email not verified
    statusUnverified: 'البريد غير موثّق',
    // Registered since
    since: 'مسجّل منذ',
    // Apply
    apply: 'تطبيق',
    head: {
      // User
      user: 'المستخدم',
      // Plan
      plan: 'الخطة',
      // Status
      status: 'الحالة',
      // Security
      security: 'الأمان',
      // Registered
      registered: 'التسجيل',
      // Last activity
      lastActivity: 'آخر نشاط',
    },
    // No users match.
    empty: 'لا يوجد مستخدمون مطابقون.',
    // Verified
    verified: 'موثّق',
    // Unverified
    unverified: 'غير موثّق',
    // 2FA on
    twoFactorOn: 'مصادقة 2FA مفعّلة',
    // People can delete their own account (Account page → Delete account). A Super Admin can also delete an account from its page.
    footnote:
      'يمكن لأي شخص حذف حسابه بنفسه (صفحة الحساب ← حذف الحساب). ويمكن للمدير الأعلى أيضًا حذف حساب من صفحته.',
    blocked: {
      // Blocked emails
      title: 'عناوين البريد المحظورة',
      // A blocked address cannot sign up (email or Google/Microsoft/Facebook) and no account can switch to it. Blocking also suspends the account that uses it; unblocking does not reactivate it.
      intro:
        'لا يمكن لعنوان محظور إنشاء حساب (بالبريد الإلكتروني أو Google/Microsoft/Facebook)، ولا يمكن لأي حساب التحويل إليه. الحظر يوقف أيضًا الحساب الذي يستخدمه؛ وإلغاء الحظر لا يعيد تفعيله.',
      // Email to block
      email: 'البريد الإلكتروني المراد حظره',
      // Reason (kept in the audit log)
      reason: 'السبب (يُحفظ في سجل التدقيق)',
      // Block email
      submit: 'حظر البريد الإلكتروني',
      head: [
        // Email
        'البريد الإلكتروني',
        // Reason
        'السبب',
        // Blocked by
        'حظره',
        // Date
        'التاريخ',
        // Actions
        'الإجراءات',
      ],
      // Unblock
      unblock: 'إلغاء الحظر',
      // Unblock {email}? It can be used to sign up again (a suspended account stays suspended).
      unblockConfirm: 'إلغاء حظر {email}؟ يمكن استخدامه لإنشاء حساب من جديد (يبقى الحساب الموقوف موقوفًا).',
      // No blocked emails.
      empty: 'لا توجد عناوين محظورة.',
    },
  },
  user: {
    // Users
    back: 'المستخدمون',
    // No name
    noName: 'بلا اسم',
    // {name} · user id {id}
    intro: '{name} · معرّف المستخدم {id}',
    // Sign out everywhere
    signOutAll: 'تسجيل الخروج من كل مكان',
    // Resync from Stripe
    resyncStripe: 'إعادة المزامنة من Stripe',
    // Re-read the subscriptions of {email} from Stripe and recompute the plan?
    resyncConfirm: 'إعادة قراءة اشتراكات {email} من Stripe وإعادة حساب الباقة؟',
    signOutAllConfirm: {
      // zero: End all {count} active sessions of {email}?
      zero: 'إنهاء جميع الجلسات النشطة لـ {email}؟',
      // one: End all {count} active session of {email}?
      one: 'إنهاء الجلسة النشطة الواحدة لـ {email}؟',
      // two: End all {count} active sessions of {email}?
      two: 'إنهاء جلستَي {email} النشطتين؟',
      // few: End all {count} active sessions of {email}?
      few: 'إنهاء جميع الجلسات النشطة ({count}) لـ {email}؟',
      // many: End all {count} active sessions of {email}?
      many: 'إنهاء جميع الجلسات النشطة ({count}) لـ {email}؟',
      // other: End all {count} active sessions of {email}?
      other: 'إنهاء جميع الجلسات النشطة ({count}) لـ {email}؟',
    },
    // Reactivate
    reactivate: 'إعادة التفعيل',
    // Allow {email} to sign in again?
    reactivateConfirm: 'السماح لـ {email} بتسجيل الدخول مجددًا؟',
    verifyEmail: 'توثيق البريد',
    verifyEmailConfirm: 'وضع علامة "موثَّق" على {email} دون رابط البريد الإلكتروني؟',
    makePro: 'ترقية إلى Pro',
    makeProConfirm: 'منح {email} خطة Pro مجانًا؟ هذا منح يدوي وليس دفعة.',
    stopPro: 'إيقاف Pro',
    stopProConfirm:
      'إزالة خطة Pro الممنوحة مجانًا لـ {email}؟ لا يُلغى اشتراك Stripe المدفوع من هنا (راجع الاشتراكات).',
    // Suspend
    suspend: 'إيقاف',
    // Suspend {email}? They are signed out everywhere and cannot sign in until reactivated.
    suspendConfirm:
      'إيقاف {email}؟ سيُسجَّل خروجه من كل مكان ولن يتمكن من تسجيل الدخول حتى تتم إعادة تفعيله.',
    // Reason (kept in the audit log)
    suspendReason: 'السبب (يُحفظ في سجل التدقيق)',
    // Block email
    blockEmail: 'حظر البريد الإلكتروني',
    // Block {email}? The account is suspended and this address can never sign up again until unblocked.
    blockEmailConfirm: 'حظر {email}؟ يُوقف الحساب ولن يتمكن هذا العنوان من إنشاء حساب أبدًا حتى يُلغى الحظر.',
    // Unblock email
    unblockEmail: 'إلغاء حظر البريد الإلكتروني',
    // Unblock {email}? The account stays suspended until you reactivate it.
    unblockEmailConfirm: 'إلغاء حظر {email}؟ يبقى الحساب موقوفًا حتى تعيد تفعيله.',
    // Email blocked
    emailBlocked: 'البريد الإلكتروني محظور',
    // Delete account
    delete: 'حذف الحساب',
    // Delete {email} for good? The account, its sessions and sign-in methods are erased; payments stay in Subscriptions for accounting. This cannot be undone.
    deleteConfirm:
      'حذف {email} نهائيًا؟ يُمحى الحساب وجلساته وطرق تسجيل دخوله؛ وتبقى المدفوعات في الاشتراكات لأغراض المحاسبة. لا يمكن التراجع عن ذلك.',
    // Reason (kept in the audit log)
    deleteReason: 'السبب (يُحفظ في سجل التدقيق)',
    account: {
      // Account
      title: 'الحساب',
      // Status
      status: 'الحالة',
      // Active
      active: 'نشط',
      // Suspended
      suspended: 'موقوف',
      // Email
      email: 'البريد الإلكتروني',
      // Verified
      verified: 'موثّق',
      // Not verified
      notVerified: 'غير موثّق',
      // Sign-in methods
      signInMethods: 'طرق تسجيل الدخول',
      // Two-factor
      twoFactor: 'المصادقة الثنائية',
      // On
      on: 'مفعّلة',
      // Off
      off: 'غير مفعّلة',
      // Registered
      registered: 'التسجيل',
      // Last activity
      lastActivity: 'آخر نشاط',
      // Admin role
      adminRole: 'دور الإدارة',
    },
    plan: {
      // Plan & quotas
      title: 'الخطة والحصص',
      // Subscription {product}: {status}
      subscription: 'اشتراك {product}: {status}',
      // (cancels at period end)
      cancelsAtEnd: '(يُلغى عند نهاية الفترة)',
      // period ends {date}
      periodEnds: 'تنتهي الفترة في {date}',
      // ,
      comma: '، ',
      // Lifetime purchase (paid through Stripe)
      lifetime: 'شراء مدى الحياة (مدفوع عبر Stripe)',
      // Complimentary plan granted by an admin
      grant: 'خطة مجانية منحها مسؤول',
      // No paid plan
      none: 'لا توجد خطة مدفوعة',
      // {payments}, last {amount} {status}
      payments: '{payments}، آخرها {amount} {status}',
      paymentCount: {
        // zero: {count} payments
        zero: 'لا توجد دفعات',
        // one: {count} payment
        one: 'دفعة واحدة',
        // two: {count} payments
        two: 'دفعتان',
        // few: {count} payments
        few: '{count} دفعات',
        // many: {count} payments
        many: '{count} دفعة',
        // other: {count} payments
        other: '{count} دفعة',
      },
      // AI tokens this month
      aiMonth: 'رموز الذكاء الاصطناعي هذا الشهر',
      // {used} of {limit}
      aiMonthValue: '{used} من {limit}',
      // Server file size
      fileSize: 'حجم الملف على الخادم',
      // {mb} MB
      fileSizeValue: '{mb} ميغابايت',
      // Sessions
      sessions: 'الجلسات',
      // Unlimited
      unlimited: 'غير محدود',
      // AI requests (30 d)
      ai30d: 'طلبات الذكاء الاصطناعي (30 يومًا)',
      // Server jobs (30 d)
      jobs30d: 'مهام الخادم (30 يومًا)',
      // Plan: make Pro / Enterprise or back to Free (Super Admin, audited)
      grantTitle: 'الخطة: الترقية إلى Pro / Enterprise أو العودة إلى Free (مدير أعلى، مُسجَّل في التدقيق)',
      // This is a free grant, not a payment. Free removes the grant only: a paid Stripe subscription keeps its plan until it is cancelled.
      grantHint:
        'هذه منحة مجانية وليست دفعة. اختيار Free يزيل المنحة فقط: يحتفظ اشتراك Stripe المدفوع بخطته حتى يُلغى.',
      // Set plan
      setPlan: 'تعيين الخطة',
      // Change this account's plan? This is a manual grant, not a payment.
      setPlanConfirm: 'تغيير خطة هذا الحساب؟ هذا منح يدوي وليس دفعة.',
      // Plan
      planField: 'الخطة',
      // Reason
      reasonField: 'السبب',
    },
    sessions: {
      // Active sessions ({count})
      title: 'الجلسات النشطة ({count})',
      head: {
        // Device
        device: 'الجهاز',
        // Last active
        lastActive: 'آخر نشاط',
      },
      // No active sessions.
      empty: 'لا توجد جلسات نشطة.',
      // IP hidden
      ipHidden: 'عنوان IP مخفي',
      // End
      end: 'إنهاء',
      // End this session?
      endConfirm: 'إنهاء هذه الجلسة؟',
    },
    // Admins cannot open a user's documents, drives or account (no impersonation). PDF NOVA does not store documents: browser tools never upload them and server tools delete them after each request.
    footnote:
      'لا يستطيع المسؤولون فتح مستندات المستخدم أو محركاته أو حسابه (لا انتحال للهوية). لا يخزّن PDF NOVA المستندات: أدوات المتصفح لا ترفعها أبدًا، وأدوات الخادم تحذفها بعد كل طلب.',
  },
};

export default adminOverview;
