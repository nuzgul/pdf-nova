import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-system.ts). Missing or '' keys fall back to English. */
const adminSystem: DeepPartial<WorkspaceMessages['admin-system']> = {
  audit: {
    // Audit log
    title: 'سجل التدقيق',
    // Every admin change and every refused admin request. The log is append-only: the database refuses edits and deletions.
    intro:
      'كل تغيير يجريه المشرفون وكل طلب إداري مرفوض. السجل للإضافة فقط: تمنع قاعدة البيانات التعديل والحذف.',
    // Action starts with
    actionStartsWith: 'الإجراء يبدأ بـ',
    // Admin email
    adminEmail: 'البريد الإلكتروني للمشرف',
    // Apply
    apply: 'تطبيق',
    head: {
      // Time
      time: 'الوقت',
      // Admin
      admin: 'المشرف',
      // Action
      action: 'الإجراء',
      // Target
      target: 'الهدف',
      // Result
      result: 'النتيجة',
      // Summary
      summary: 'الملخص',
    },
    // No admin activity yet.
    empty: 'لا يوجد نشاط إداري بعد.',
    result: {
      // ok
      ok: 'نجح',
      // denied
      denied: 'مرفوض',
      // error
      error: 'خطأ',
    },
    // Refused: needs {permission}
    refused: 'مرفوض: يتطلب {permission}',
    actions: {
      // Suspend account
      'user.suspend': 'تعليق الحساب',
      // Reactivate account
      'user.reactivate': 'إعادة تفعيل الحساب',
      // Sign out one session
      'user.sessions.revoke': 'تسجيل الخروج من جلسة واحدة',
      // Sign out all sessions
      'user.sessions.revoke-all': 'تسجيل الخروج من كل الجلسات',
      // Change plan
      'user.plan.set': 'تغيير الخطة',
      // Delete account
      'user.delete': 'حذف الحساب',
      // Block email
      'email.block': 'حظر بريد إلكتروني',
      // Unblock email
      'email.unblock': 'إلغاء حظر بريد إلكتروني',
      // First Super Admin created
      'team.bootstrap': 'إنشاء أول مشرف عام',
      // Grant admin role
      'team.grant': 'منح دور إداري',
      // Disable admin access
      'team.disable': 'تعطيل الوصول الإداري',
      // Re-enable admin access
      'team.enable': 'إعادة تفعيل الوصول الإداري',
      // Remove from admin team
      'team.remove': 'الإزالة من فريق الإدارة',
      // Refund
      'billing.refund': 'استرداد المبلغ',
      // Stripe check (run now)
      'billing.reconcile': 'فحص Stripe (تشغيل يدوي)',
      // Resync from Stripe
      'billing.resync': 'إعادة المزامنة من Stripe',
      // Save content draft
      'content.save': 'حفظ مسودة المحتوى',
      // Publish content
      'content.publish': 'نشر المحتوى',
      // Reply to ticket
      'support.reply': 'الرد على تذكرة',
      // Internal ticket note
      'support.note': 'ملاحظة داخلية على تذكرة',
      // Update ticket
      'support.update': 'تحديث تذكرة',
      // Change new sign-ups switch
      'setting.registrationsOpen': 'تغيير مفتاح التسجيلات الجديدة',
      // Change server processing switch
      'setting.serverProcessingEnabled': 'تغيير مفتاح المعالجة على الخادم',
      // Change AI switch
      'setting.aiEnabled': 'تغيير مفتاح الذكاء الاصطناعي',
      // Change AI daily cap
      'setting.aiDailyCapPerUser': 'تغيير الحد اليومي للذكاء الاصطناعي',
      // Change AI model prices
      'setting.aiPrices': 'تغيير أسعار نماذج الذكاء الاصطناعي',
      // Change operational notice
      'setting.notice': 'تغيير الإشعار التشغيلي',
      // Change tool maintenance
      'setting.disabledTools': 'تغيير صيانة الأدوات',
      // Change advertising settings
      'setting.ads': 'تغيير إعدادات الإعلانات',
    },
  },
  team: {
    // Admin team
    title: 'فريق الإدارة',
    // Access is granted to an existing account with a confirmed email. Every admin must turn on two-factor sign-in before the dashboard opens for them. Nobody can change their own access, and the last Super Admin cannot be removed.
    intro:
      'يُمنح الوصول لحساب موجود بريده الإلكتروني مؤكَّد. على كل مشرف تفعيل تسجيل الدخول بخطوتين قبل أن تُفتح له لوحة التحكم. لا يمكن لأحد تغيير صلاحياته بنفسه، ولا يمكن إزالة آخر مشرف عام.',
    // Members
    members: 'الأعضاء',
    head: [
      // Account
      'الحساب',
      // Role
      'الدور',
      // Status
      'الحالة',
      // 2FA
      '2FA',
      // Since
      'منذ',
      // Last activity
      'آخر نشاط',
      // Actions
      'الإجراءات',
    ],
    // Active
    active: 'نشط',
    // Disabled
    disabledStatus: 'معطَّل',
    // On
    twoFactorOn: 'مفعَّل',
    // Off — no access
    twoFactorOff: 'غير مفعَّل — لا وصول',
    // Disable
    disable: 'تعطيل',
    // Enable
    enable: 'تفعيل',
    // Remove
    remove: 'إزالة',
    // Disable admin access for {email} and sign them out everywhere?
    confirmDisable: 'تعطيل الوصول الإداري لـ {email} وتسجيل خروجه من كل مكان؟',
    // Give {email} admin access again?
    confirmEnable: 'إعادة منح {email} الوصول الإداري؟',
    // Remove {email} from the admin team? Their customer account stays.
    confirmRemove: 'إزالة {email} من فريق الإدارة؟ يبقى حسابه كعميل كما هو.',
    // Grant or change a role
    grantTitle: 'منح دور أو تغييره',
    // Grant role
    grantSubmit: 'منح الدور',
    // Give this account admin access with the selected role?
    grantConfirm: 'منح هذا الحساب الوصول الإداري بالدور المحدد؟',
    // Account email
    accountEmail: 'البريد الإلكتروني للحساب',
    // Role
    role: 'الدور',
    // What each role can do
    rolesTitle: 'ما يستطيع كل دور فعله',
    rolesHead: [
      // Role
      'الدور',
      // Permissions
      'الصلاحيات',
    ],
  },
  settings: {
    // Settings
    title: 'الإعدادات',
    // Site switches stored in the database and enforced by the server. Secrets (API keys, passwords) are not here: they live only in the server .env.
    intro:
      'مفاتيح الموقع محفوظة في قاعدة البيانات ويفرضها الخادم. الأسرار (مفاتيح API وكلمات المرور) ليست هنا: توجد فقط في ملف .env على الخادم.',
    // On
    on: 'مفعَّل',
    // Off
    off: 'متوقف',
    // Switch on
    switchOn: 'تشغيل',
    // Switch off
    switchOff: 'إيقاف',
    // Switch on “{title}” on the live site?
    confirmOn: 'تشغيل «{title}» على الموقع المباشر؟',
    // Switch off “{title}” on the live site?
    confirmOff: 'إيقاف «{title}» على الموقع المباشر؟',
    signups: {
      // New sign-ups
      title: 'التسجيلات الجديدة',
      // New accounts (email sign-up and first social sign-in). Existing accounts always sign in.
      describe:
        'الحسابات الجديدة (التسجيل بالبريد الإلكتروني وأول تسجيل دخول عبر وسائل التواصل). الحسابات الموجودة تستطيع تسجيل الدخول دائمًا.',
    },
    serverProcessing: {
      // Server processing
      title: 'المعالجة على الخادم',
      // Conversions and processing that run on the server. Browser tools keep working when this is off.
      describe:
        'التحويلات والمعالجات التي تعمل على الخادم. تستمر أدوات المتصفح في العمل عند إيقاف هذا الخيار.',
    },
    notice: {
      // Operational notice
      title: 'إشعار تشغيلي',
      // A short message shown at the top of every tool page (for example planned maintenance). Leave empty to hide it.
      describe: 'رسالة قصيرة تظهر في أعلى كل صفحة أداة (مثل صيانة مجدولة). اتركها فارغة لإخفائها.',
      // Save notice
      submit: 'حفظ الإشعار',
      // Publish this notice on every tool page?
      confirm: 'نشر هذا الإشعار على كل صفحات الأدوات؟',
      // Notice
      label: 'الإشعار',
      // No notice.
      none: 'لا يوجد إشعار.',
    },
    // AI switches and the AI fair-use cap are on the AI & APIs page; tool maintenance is on the PDF Tools page.
    footer:
      'مفاتيح الذكاء الاصطناعي وحد الاستخدام العادل له في صفحة الذكاء الاصطناعي وواجهات API؛ وصيانة الأدوات في صفحة أدوات PDF.',
  },
  advertising: {
    // Advertising
    title: 'الإعلانات',
    // Google AdSense on the website. Every number here is counted by this site or read from its configuration; nothing is estimated.
    intro: 'Google AdSense على الموقع. كل رقم هنا يحسبه هذا الموقع أو يُقرأ من إعداداته؛ لا شيء يُقدَّر.',
    // On
    on: 'مفعَّل',
    // Off
    off: 'متوقف',
    where: {
      // Tool pages, below the tool workspace (never inside it)
      'tool-below': 'صفحات الأدوات، أسفل مساحة عمل الأداة (وليس داخلها أبدًا)',
      // All tools page, after the first category
      'tools-directory': 'صفحة كل الأدوات، بعد الفئة الأولى',
      // Homepage, after the tool catalog
      'home-mid': 'الصفحة الرئيسية، بعد كتالوج الأدوات',
      // Blog articles (when the blog pages use it)
      article: 'مقالات المدونة (عندما تستخدمه صفحات المدونة)',
    },
    adsTxt: {
      // {origin}/ads.txt answered HTTP {status}
      httpError: 'ردّ {origin}/ads.txt بالرمز HTTP {status}',
      // Found at {origin}/ads.txt with the AdSense line
      found: 'موجود في {origin}/ads.txt مع سطر AdSense',
      // {origin}/ads.txt exists but has no line for this publisher id
      noLine: 'الملف {origin}/ads.txt موجود لكنه لا يحتوي على سطر لمعرّف الناشر هذا',
      // {origin}/ads.txt could not be fetched from the server
      unreachable: 'تعذّر جلب {origin}/ads.txt من الخادم',
    },
    stats: {
      // Publisher id
      publisherId: 'معرّف الناشر',
      // ADSENSE_PUBLISHER_ID (server .env)
      publisherHint: 'ADSENSE_PUBLISHER_ID (ملف .env على الخادم)',
      // Invalid format: expected ca-pub- and 16 digits
      publisherInvalid: 'تنسيق غير صالح: المتوقع ca-pub- يليه 16 رقمًا',
      // Configuration required: ADSENSE_PUBLISHER_ID is not set
      publisherMissing: 'الإعداد مطلوب: لم يتم تعيين ADSENSE_PUBLISHER_ID',
      // ads.txt
      adsTxt: 'ads.txt',
      // Found
      found: 'موجود',
      // Missing
      missing: 'مفقود',
      // Served only once the publisher id is set
      adsTxtHint: 'لا يُقدَّم إلا بعد تعيين معرّف الناشر',
      // Ads on the site
      adsOnSite: 'الإعلانات على الموقع',
      // Serving
      serving: 'تُعرض',
      servingHint: {
        // zero: {count} placements, Free plan only
        zero: 'لا مواضع، للخطة المجانية فقط',
        // one: {count} placement, Free plan only
        one: 'موضع واحد، للخطة المجانية فقط',
        // two: {count} placements, Free plan only
        two: 'موضعان، للخطة المجانية فقط',
        // few: {count} placements, Free plan only
        few: '{count} مواضع، للخطة المجانية فقط',
        // many: {count} placements, Free plan only
        many: '{count} موضعًا، للخطة المجانية فقط',
        // other: {count} placements, Free plan only
        other: '{count} موضع، للخطة المجانية فقط',
      },
      // Configuration required
      configRequired: 'الإعداد مطلوب',
      // Global switch is off
      globalOff: 'المفتاح العام متوقف',
      // No placement with an ad unit id is on
      noPlacement: 'لا يوجد موضع مفعَّل له معرّف وحدة إعلانية',
      // Fill rate ({range})
      fillRate: 'معدل الملء ({range})',
      // Filled ÷ (filled + unfilled) as AdSense reported to the slots
      fillRateHint: 'المملوءة ÷ (المملوءة + غير المملوءة) كما أبلغ بها AdSense المواضع',
    },
    configCard: {
      // Configuration required
      title: 'الإعداد مطلوب',
      // No AdSense publisher id is configured, so no ad script, ads.txt line or ad slot exists on the site. Once AdSense approves the site, set {code} in the server .env and rebuild (steps in {docs}). The settings below can be prepared in the meantime.
      body: 'لم يُعدّ معرّف ناشر AdSense، لذلك لا يوجد نص إعلاني ولا سطر ads.txt ولا موضع إعلان على الموقع. بعد أن يوافق AdSense على الموقع، عيّن {code} في ملف .env على الخادم وأعد بناء الموقع (الخطوات في {docs}). يمكن تجهيز الإعدادات أدناه في الأثناء.',
    },
    whoSees: {
      // Who sees ads
      title: 'من يرى الإعلانات',
      // Only visitors on the {free} plan (without an account, or signed in on Free). Pro, Lifetime and Enterprise accounts see none: "no ads" is a paid benefit, decided by the server on every request from the account’s plan ({api}). Ads are shown below tool workspaces and between content, never over tool controls.
      body: 'فقط الزوار على الخطة {free} (بدون حساب، أو مسجّلون الدخول بخطة مجانية). حسابات Pro وLifetime وEnterprise لا ترى أي إعلان: «بدون إعلانات» ميزة مدفوعة، يقرّرها الخادم عند كل طلب بحسب خطة الحساب ({api}). تظهر الإعلانات أسفل مساحات عمل الأدوات وبين المحتوى، ولا تظهر أبدًا فوق عناصر التحكم في الأدوات.',
    },
    global: {
      // Global switch
      title: 'المفتاح العام',
      // Turns every placement on or off at once (takes effect on the next page view).
      describe: 'يشغّل كل المواضع أو يوقفها دفعة واحدة (يسري عند عرض الصفحة التالية).',
      // Switch ads off
      switchOff: 'إيقاف الإعلانات',
      // Switch ads on
      switchOn: 'تشغيل الإعلانات',
      // Stop showing ads on the website?
      confirmOff: 'إيقاف عرض الإعلانات على الموقع؟',
      // Show ads to Free-plan visitors on the configured placements?
      confirmOn: 'عرض الإعلانات لزوار الخطة المجانية في المواضع المُعدّة؟',
    },
    placements: {
      // Placements
      title: 'المواضع',
      // Create one display ad unit per placement in AdSense (Ads → By ad unit → Display ads) and paste its ad unit id: the number in {attr}.
      body: 'أنشئ وحدة إعلانية واحدة من نوع الإعلانات display لكل موضع في AdSense (الإعلانات ← حسب الوحدة الإعلانية ← إعلانات display) والصق معرّفها: الرقم الموجود في {attr}.',
      // Save {placement}
      save: 'حفظ {placement}',
      // Status of {placement}
      statusOf: 'حالة {placement}',
      // Ad unit id of {placement}
      slotOf: 'معرّف الوحدة الإعلانية لـ {placement}',
      // Ad unit id: {id}
      slotLine: 'معرّف الوحدة الإعلانية: {id}',
    },
    charts: {
      // Ad requests per day (counted by this site)
      requestsTitle: 'طلبات الإعلانات يوميًا (يحسبها هذا الموقع)',
      // Ad requests
      requestsLabel: 'طلبات الإعلانات',
      // Filled ads per day (as reported by AdSense to the slot)
      filledTitle: 'الإعلانات المملوءة يوميًا (كما أبلغ بها AdSense الموضع)',
      // Filled ads
      filledLabel: 'الإعلانات المملوءة',
    },
    byPlacement: {
      // By placement
      title: 'حسب الموضع',
      head: [
        // Placement
        'الموضع',
        // Requested
        'المطلوبة',
        // Filled
        'المملوءة',
        // Unfilled
        'غير المملوءة',
        // Fill rate
        'معدل الملء',
      ],
      // A request is counted when a slot asks AdSense for an ad; filled/unfilled is what AdSense then wrote on the slot. These are not AdSense’s billed impressions — those are in your AdSense reports.
      note: 'يُحتسب الطلب عندما يطلب موضع إعلانًا من AdSense؛ والمملوء/غير المملوء هو ما يكتبه AdSense بعد ذلك على الموضع. هذه ليست مرات الظهور التي يحاسب عليها AdSense — تجدها في تقارير AdSense الخاصة بك.',
    },
    revenue: {
      // Revenue
      title: 'الإيرادات',
      // AdSense revenue is in your AdSense account (Management API not connected). This dashboard never estimates earnings.
      body: 'إيرادات AdSense موجودة في حسابك على AdSense (واجهة الإدارة غير متصلة). لا تُقدِّر هذه اللوحة الأرباح أبدًا.',
      // Open AdSense
      open: 'فتح AdSense',
    },
    android: {
      // Android app
      title: 'تطبيق Android',
      // The Android app’s AdMob ad units belong to the app only: AdMob app units don’t serve on the website, and these website settings don’t change the app.
      body: 'وحدات AdMob الإعلانية الخاصة بتطبيق Android تخص التطبيق وحده: لا تُعرض وحدات AdMob الخاصة بالتطبيق على الموقع، وإعدادات الموقع هذه لا تغيّر التطبيق.',
    },
    checklist: {
      // Launch checklist
      title: 'قائمة التحقق للإطلاق',
      // Done
      done: 'تم',
      // To do
      todo: 'مطلوب',
      // Owner
      owner: 'المالك',
      approved: {
        // AdSense account approved
        item: 'الموافقة على حساب AdSense',
        // Shown in your AdSense account only (no API connected).
        note: 'تظهر في حسابك على AdSense فقط (لا توجد واجهة API متصلة).',
      },
      siteAdded: {
        // Site added and verified in AdSense (Sites)
        item: 'إضافة الموقع والتحقق منه في AdSense (المواقع)',
        // AdSense → Sites → add pdf-nova.com; verification uses the ads.txt line or the AdSense code.
        note: 'AdSense ← المواقع ← أضف pdf-nova.com؛ يستخدم التحقق سطر ads.txt أو شيفرة AdSense.',
      },
      publisherSet: {
        // ADSENSE_PUBLISHER_ID set and site rebuilt
        item: 'تعيين ADSENSE_PUBLISHER_ID وإعادة بناء الموقع',
        // Set.
        noteOk: 'معيَّن.',
        // Server .env, then rebuild (the CSP is built from it).
        noteTodo: 'ملف .env على الخادم، ثم إعادة البناء (تُبنى CSP منه).',
      },
      adsTxt: {
        // ads.txt found
        item: 'العثور على ads.txt',
      },
      consent: {
        // Consent message published (Privacy & messaging → European regulations)
        item: 'نشر رسالة الموافقة (الخصوصية والرسائل ← اللوائح الأوروبية)',
        // Google’s certified CMP, configured in AdSense; no banner of our own.
        note: 'منصة إدارة الموافقة المعتمدة من Google، تُضبط في AdSense؛ ولا يوجد شريط خاص بنا.',
      },
      privacy: {
        // Privacy policy text about ads and cookies approved
        item: 'اعتماد نص سياسة الخصوصية المتعلق بالإعلانات وملفات تعريف الارتباط',
        // Draft waiting for owner approval in docs/ADVERTISING.md. The current privacy page says the site has no advertising cookies: update it before switching ads on.
        note: 'مسودة بانتظار موافقة المالك في docs/ADVERTISING.md. تذكر صفحة الخصوصية الحالية أن الموقع لا يستخدم ملفات تعريف ارتباط إعلانية: حدّثها قبل تشغيل الإعلانات.',
      },
      placements: {
        // Placements configured
        item: 'ضبط المواضع',
        // {count} active
        noteActive: '{count} مفعَّل',
        // None yet: add ad unit ids below.
        noteNone: 'لا شيء بعد: أضف معرّفات الوحدات الإعلانية أدناه.',
      },
    },
  },
};

export default adminSystem;
