import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-analytics.ts). Missing or '' keys fall back to English. */
const adminAnalytics: DeepPartial<WorkspaceMessages['admin-analytics']> = {
  page: {
    // Analytics
    title: 'الإحصاءات',
    // Visitors, accounts and PDF tool runs from PDF NOVA’s own cookieless analytics. Days are calendar days in {tz}.
    intro:
      'الزوار والحسابات وتشغيلات أدوات PDF من إحصاءات PDF NOVA الخاصة التي لا تستخدم ملفات تعريف الارتباط. الأيام هي أيام تقويمية بتوقيت {tz}.',
    // Collected since {since}; there is no earlier history.
    since: 'تُجمع البيانات منذ {since}؛ لا يوجد سجل أقدم.',
    // Nothing collected yet: numbers start with the first visit after this release.
    noData: 'لم تُجمع أي بيانات بعد: تبدأ الأرقام من أول زيارة بعد هذا الإصدار.',
    // Server processing times and errors are under PDF Tools and Processing Jobs.
    processing: 'أوقات المعالجة على الخادم والأخطاء موجودة ضمن أدوات PDF ومهام المعالجة.',
    // Showing {range}; changes compare with the day before.
    showingDay: 'الفترة المعروضة: {range}؛ تُقارَن التغيّرات باليوم السابق.',
    // Showing {range}; changes compare with the same number of days before.
    showingRange: 'الفترة المعروضة: {range}؛ تُقارَن التغيّرات بالعدد نفسه من الأيام السابقة.',
  },
  range: {
    // Date range
    label: 'الفترة الزمنية',
    // Today
    today: 'اليوم',
    // Last 7 days
    last7: 'آخر 7 أيام',
    // Last 30 days
    last30: 'آخر 30 يومًا',
    // Custom date range
    customLabel: 'فترة زمنية مخصصة',
    // From
    from: 'من',
    // To
    to: 'إلى',
    // Apply
    apply: 'تطبيق',
  },
  segment: {
    // Guests (no account)
    guest: 'الضيوف (بدون حساب)',
    // Free
    free: 'مجاني',
    // Pro
    pro: 'Pro',
    // Enterprise
    enterprise: 'Enterprise',
    // Registered (signed in)
    registered: 'المسجّلون (مسجّلو الدخول)',
  },
  runsBy: {
    // Guest runs
    guest: 'تشغيلات الضيوف',
    // Free runs
    free: 'تشغيلات المجاني',
    // Pro runs
    pro: 'تشغيلات Pro',
    // Enterprise runs
    enterprise: 'تشغيلات Enterprise',
  },
  limit: {
    // Pro-only tool
    upgrade: 'أداة حصرية لـ Pro',
    // File over plan size
    fileSize: 'ملف يتجاوز حجم الخطة',
    // AI limit (daily cap or monthly allowance)
    aiDaily: 'حد الذكاء الاصطناعي (السقف اليومي أو الرصيد الشهري)',
  },
  device: {
    // Desktop
    desktop: 'حاسوب مكتبي',
    // Mobile
    mobile: 'هاتف',
    // Tablet
    tablet: 'جهاز لوحي',
  },
  // Home (/)
  pageHome: 'الرئيسية (/)',
  // {tool} ({path})
  pageTool: '{tool} ({path})',
  // Direct / unknown
  directSource: 'مباشر / غير معروف',
  // new
  changeNew: 'جديد',
  visitors: {
    // Visitors and accounts
    title: 'الزوار والحسابات',
    // Page views
    pageViews: 'مشاهدات الصفحات',
    // Sessions
    sessions: 'الجلسات',
    // Unique visitors
    unique: 'الزوار الفريدون',
    // Anonymous visitors
    anonymous: 'الزوار المجهولون',
    // {share} of visitors
    anonymousHint: '{share} من الزوار',
    // Active users
    active: 'المستخدمون النشطون',
    // New registrations
    newRegistrations: 'التسجيلات الجديدة',
    // Registered users
    registered: 'المستخدمون المسجّلون',
    // all accounts, today
    registeredHint: 'جميع الحسابات، اليوم',
    // Unique visitors per day
    perDay: 'الزوار الفريدون يوميًا',
    // Unique visitors per week (last 8 weeks)
    perWeek: 'الزوار الفريدون أسبوعيًا (آخر 8 أسابيع)',
    // Unique visitors
    chartDay: 'الزوار الفريدون',
    // Unique visitors per week
    chartWeek: 'الزوار الفريدون أسبوعيًا',
    // Guests and registered users
    guestsTitle: 'الضيوف والمستخدمون المسجّلون',
    guestsHead: [
      // Segment
      'الشريحة',
      // Visitors / users
      'الزوار / المستخدمون',
      // Successful tool runs
      'التشغيلات الناجحة',
      // Share of runs
      'حصة التشغيلات',
    ],
    // Free and Pro
    plansTitle: 'المجاني وPro',
    plansHead: [
      // Plan
      'الخطة',
      // Accounts (today)
      'الحسابات (اليوم)',
      // Active in range
      'النشطون في الفترة',
      // Successful tool runs
      'التشغيلات الناجحة',
    ],
    // “Active” and runs use the plan at the time of each visit or run.
    plansNote: '«النشط» والتشغيلات يعتمدان الخطة وقت كل زيارة أو تشغيل.',
  },
  tools: {
    // PDF tools
    title: 'أدوات PDF',
    // Most used today
    topToday: 'الأكثر استخدامًا اليوم',
    // Most used, last 7 days
    top7: 'الأكثر استخدامًا، آخر 7 أيام',
    // {n} successful runs
    successfulRuns: '{n} تشغيلات ناجحة',
    // No runs today yet
    noRunsToday: 'لا توجد تشغيلات اليوم حتى الآن',
    // No runs in the last 7 days
    noRuns7: 'لا توجد تشغيلات في آخر 7 أيام',
    // Successful runs
    ok: 'التشغيلات الناجحة',
    // Failed runs
    failed: 'التشغيلات الفاشلة',
    // {share} of all runs
    failedHint: '{share} من جميع التشغيلات',
    // Retries
    retries: 'إعادة المحاولة',
    // run again within 10 min of a failure
    retriesHint: 'تُعاد خلال 10 دقائق من الفشل',
    // Tool runs per day (failures in red)
    perDay: 'تشغيلات الأدوات يوميًا (الإخفاقات بالأحمر)',
    // Successful tool runs per week (last 8 weeks)
    perWeek: 'تشغيلات الأدوات الناجحة أسبوعيًا (آخر 8 أسابيع)',
    // Successful tool runs
    chartDay: 'تشغيلات الأدوات الناجحة',
    // Successful tool runs per week
    chartWeek: 'تشغيلات الأدوات الناجحة أسبوعيًا',
    // Most used PDF tools — {range}
    tableTitle: 'أكثر أدوات PDF استخدامًا — {range}',
    tableHead: {
      // Tool
      tool: 'الأداة',
      // Successful
      successful: 'الناجحة',
      // Failed
      failed: 'الفاشلة',
      // Retries
      retries: 'إعادة المحاولة',
      // Unique visitors
      visitors: 'الزوار الفريدون',
      // Accounts
      accounts: 'الحسابات',
      // Change
      change: 'التغيّر',
    },
    // No tool runs in this range.
    tableEmpty: 'لا توجد تشغيلات للأدوات في هذه الفترة.',
  },
  geo: {
    // Where visitors come from
    title: 'من أين يأتي الزوار',
    // Visitors by country — {range}
    countryTitle: 'الزوار حسب البلد — {range}',
    countryHead: [
      // Country
      'البلد',
      // Unique visitors
      'الزوار الفريدون',
      // Page views
      'مشاهدات الصفحات',
      // Successful runs
      'التشغيلات الناجحة',
      // Failed runs
      'التشغيلات الفاشلة',
      // Most used tool
      'الأداة الأكثر استخدامًا',
    ],
    // No visits in this range.
    noVisits: 'لا توجد زيارات في هذه الفترة.',
    // Country of the visitor’s IP address at the time of the visit (VPNs, proxies and mobile networks can show another country). “Unknown”: reserved addresses, addresses not in the database, and visits recorded before country detection was switched on (October 2026).
    note: 'بلد عنوان IP الخاص بالزائر وقت الزيارة (قد تُظهر الشبكات الخاصة الافتراضية ووكلاء الإنترنت وشبكات الهاتف بلدًا آخر). «غير معروف»: العناوين المحجوزة، والعناوين غير الموجودة في قاعدة البيانات، والزيارات المسجّلة قبل تفعيل رصد البلد (أكتوبر 2026).',
    // IP Geolocation by DB-IP
    attribution: 'تحديد الموقع الجغرافي لعنوان IP بواسطة DB-IP',
    // Top pages
    pagesTitle: 'أكثر الصفحات مشاهدة',
    pagesHead: [
      // Page
      'الصفحة',
      // Views
      'المشاهدات',
      // Share
      'الحصة',
    ],
    // No page views in this range.
    noViews: 'لا توجد مشاهدات للصفحات في هذه الفترة.',
    // Traffic sources (first page of a visit)
    sourcesTitle: 'مصادر الزيارات (الصفحة الأولى في الزيارة)',
    sourcesHead: [
      // Source
      'المصدر',
      // Visits
      'الزيارات',
      // Share
      'الحصة',
    ],
    // Languages (page views)
    languagesTitle: 'اللغات (مشاهدات الصفحات)',
    languagesHead: [
      // Language
      'اللغة',
      // Views
      'المشاهدات',
      // Share
      'الحصة',
    ],
    // Devices (visitors)
    devicesTitle: 'الأجهزة (الزوار)',
    devicesHead: [
      // Device
      'الجهاز',
      // Visitors
      'الزوار',
      // Share
      'الحصة',
    ],
    // No visitors in this range.
    noVisitors: 'لا يوجد زوار في هذه الفترة.',
  },
  limits: {
    // Pro limits
    title: 'حدود Pro',
    // Visitors who hit a limit
    hit: 'الزوار الذين بلغوا حدًّا',
    // Free users and guests
    hitHint: 'مستخدمو المجاني والضيوف',
    // …then opened Pricing
    toPricing: '…ثم فتحوا صفحة الأسعار',
    // {share} of them, same day
    toPricingHint: '{share} منهم، في اليوم نفسه',
    // Visitors on Pricing
    pricing: 'الزوار في صفحة الأسعار',
    // for any reason
    pricingHint: 'لأي سبب',
    // What made people want Pro
    tableTitle: 'ما الذي دفع الناس إلى الرغبة في Pro',
    tableHead: [
      // Limit
      'الحد',
      // Tool
      'الأداة',
      // Visitors
      'الزوار',
      // Guests
      'الضيوف',
      // Times refused
      'مرات الرفض',
      // Opened Pricing
      'فتحوا الأسعار',
    ],
    // No plan limits were hit in this range.
    tableEmpty: 'لم يُبلغ أي حد من حدود الخطة في هذه الفترة.',
  },
  funnel: {
    title: 'مسار الترقية',
    tableTitle: 'عروض الترقية والنقر على الشراء وبدء الدفع',
    tableHead: ['الخطوة', 'الأداة', 'المنتج', 'المصدر', 'العدد'],
    tableEmpty: 'لا توجد خطوات ترقية في هذه الفترة.',
    step: { paywall: 'عُرض عرض الترقية', buy: 'نُقر على شراء', checkout: 'بدأ الدفع' },
  },
  howCounted: {
    // How these numbers are counted
    title: 'كيف تُحتسب هذه الأرقام',
    notes: [
      // **Page view**: one page opened in a browser with JavaScript (crawlers, link previews and admin pages are not counted).
      '**مشاهدة الصفحة**: صفحة واحدة تُفتح في متصفح يدعم JavaScript (لا تُحتسب برامج الزحف ومعاينات الروابط وصفحات الإدارة).',
      // **Session**: a series of page views by one visitor with less than 30 minutes between them (a session crossing midnight counts on both days).
      '**الجلسة**: سلسلة من مشاهدات الصفحات لزائر واحد بفارق أقل من 30 دقيقة بينها (الجلسة التي تتجاوز منتصف الليل تُحتسب في اليومين).',
      // **Unique visitor**: a guest is one browser (IP address + browser version) on one day; a signed-in user is one account. No cookie is used and the guests’ daily key is deleted at midnight, so a guest who returns on another day counts again (over several days the guest figure is visitor-days), and a guest who signs in counts once as a guest and once as a user that day.
      '**الزائر الفريد**: الضيف هو متصفح واحد (عنوان IP + إصدار المتصفح) في يوم واحد؛ والمستخدم المسجّل الدخول هو حساب واحد. لا تُستخدم ملفات تعريف الارتباط ويُحذف المفتاح اليومي للضيوف عند منتصف الليل، لذا يُحتسب الضيف العائد في يوم آخر من جديد (على مدى عدة أيام يمثّل رقم الضيوف عدد الزوار-أيام)، ويُحتسب الضيف الذي يسجّل الدخول مرة كضيف ومرة كمستخدم في ذلك اليوم.',
      // **Anonymous visitor**: a visitor who was not signed in. **Authenticated users** (“Active users”) are counted by account.
      '**الزائر المجهول**: زائر لم يكن مسجّل الدخول. أما **المستخدمون المسجّلو الدخول** («المستخدمون النشطون») فيُحتسبون حسب الحساب.',
      // **Active user**: a registered account that opened the site while signed in during the range. **Registered users**: all accounts that exist today.
      '**المستخدم النشط**: حساب مسجّل فتح الموقع وهو مسجّل الدخول خلال الفترة. **المستخدمون المسجّلون**: جميع الحسابات الموجودة اليوم.',
      // **Tool run**: one finished processing job in a tool (e.g. a merge, a compression, an OCR pass, an AI answer), reported once with a random id so it is never counted twice. Opening a tool page or clicking a button is not a run; cancelled jobs are not counted. Failed runs are counted separately; a run within 10 minutes after a failure of the same tool by the same visitor is a retry.
      '**تشغيل الأداة**: مهمة معالجة واحدة منتهية في أداة (مثل الدمج أو الضغط أو التعرّف الضوئي على النص أو إجابة الذكاء الاصطناعي)، تُسجَّل مرة واحدة بمعرّف عشوائي حتى لا تُحتسب مرتين. فتح صفحة أداة أو النقر على زر ليس تشغيلًا؛ والمهام الملغاة لا تُحتسب. تُحتسب التشغيلات الفاشلة على حدة؛ والتشغيل خلال 10 دقائق بعد فشل الأداة نفسها لدى الزائر نفسه هو إعادة محاولة.',
      // **Pages** are known routes only (ids, tokens and query strings are dropped). **Source**: the referring site of the first page of a visit (“Direct / unknown” when the browser sends none). **Device**: from the browser’s User-Agent, once per visitor per day.
      '**الصفحات** هي المسارات المعروفة فقط (تُحذف المعرّفات والرموز وسلاسل الاستعلام). **المصدر**: الموقع المُحيل إلى أول صفحة في الزيارة («مباشر / غير معروف» عندما لا يرسل المتصفح أي مصدر). **الجهاز**: يُستنتج من User-Agent للمتصفح، مرة واحدة لكل زائر في اليوم.',
      // **Pro limits**: a Free user or guest refused by the server — a Pro-only tool, a file over the plan’s size, or the daily AI cap — counted once per visitor, day, limit and tool (“Times refused” counts every attempt). These are not counted as failed runs. “Opened Pricing” means the same visitor viewed /pricing the same day (before or after).
      '**حدود Pro**: مستخدم مجاني أو ضيف رفضه الخادم — أداة حصرية لـ Pro، أو ملف يتجاوز حجم الخطة، أو الحد اليومي للذكاء الاصطناعي — ويُحتسب مرة واحدة لكل زائر ويوم وحد وأداة («مرات الرفض» تحتسب كل محاولة). لا تُحتسب هذه الحالات تشغيلات فاشلة. «فتحوا الأسعار» تعني أن الزائر نفسه شاهد /pricing في اليوم نفسه (قبل ذلك أو بعده).',
      // Visitors with Global Privacy Control or Do Not Track, and visitors whose browser blocks the request, are not counted. Nothing about files is collected: no names, contents, text, sizes or options.
      'لا يُحتسب الزوار الذين يفعّلون Global Privacy Control أو Do Not Track، ولا الزوار الذين يمنع متصفحهم الطلب. لا يُجمع أي شيء عن الملفات: لا أسماء ولا محتويات ولا نصوص ولا أحجام ولا خيارات.',
      // IP addresses are kept only in the Visitor Logs (Super Admin and Admin), for 30 days; the statistics on this page keep the country, never the address.
      'تُحفظ عناوين IP فقط في سجل الزوار (المدير العام والمدير) لمدة 30 يومًا؛ أما إحصاءات هذه الصفحة فتحتفظ بالبلد وليس بالعنوان.',
    ],
  },
  error: {
    // Analytics could not be loaded
    title: 'تعذّر تحميل الإحصاءات',
    // The numbers could not be read from the database. Try again; if it keeps failing, check System Health.
    body: 'تعذّرت قراءة الأرقام من قاعدة البيانات. حاول مرة أخرى؛ وإذا استمر الفشل فتحقق من حالة النظام.',
    // Try again
    retry: 'حاول مرة أخرى',
  },
  // Loading analytics…
  loading: 'جارٍ تحميل الإحصاءات…',
  logs: {
    // Visitor logs
    title: 'سجل الزوار',
    // One row per page view and per finished tool run, with the visitor’s public IP address and its country. Kept {days} days, then deleted. Visitors with Global Privacy Control or Do Not Track and blocked requests are not logged. A country comes from the IP address and can be wrong (VPNs, proxies, mobile networks, shared addresses).
    intro:
      'صف واحد لكل مشاهدة صفحة ولكل تشغيل أداة منتهٍ، مع عنوان IP العام للزائر وبلده. يُحتفظ به {days} يومًا ثم يُحذف. لا يُسجَّل الزوار الذين يفعّلون Global Privacy Control أو Do Not Track ولا الطلبات المحظورة. يُستنتج البلد من عنوان IP وقد يكون خاطئًا (الشبكات الخاصة الافتراضية، وكلاء الإنترنت، شبكات الهاتف، العناوين المشتركة).',
    // From
    from: 'من',
    // To
    to: 'إلى',
    // IP address
    ip: 'عنوان IP',
    // e.g. 203.0.113.
    ipPlaceholder: 'مثال: 203.0.113.',
    // Country
    country: 'البلد',
    // All
    all: 'الكل',
    // Unknown
    unknown: 'غير معروف',
    // User type
    userType: 'نوع المستخدم',
    // Guest
    guest: 'ضيف',
    // Registered
    registered: 'مسجّل',
    // Plan
    plan: 'الخطة',
    // Tool
    tool: 'الأداة',
    // Status
    status: 'الحالة',
    // Page view
    statusView: 'مشاهدة صفحة',
    // Success
    statusOk: 'نجاح',
    // Failure
    statusError: 'فشل',
    // Apply
    apply: 'تطبيق',
    // Reset
    reset: 'إعادة تعيين',
    // Date & time ({tz})
    colDate: 'التاريخ والوقت ({tz})',
    // IP address
    colIp: 'عنوان IP',
    // Country
    colCountry: 'البلد',
    // Device
    colDevice: 'الجهاز',
    // System
    colOs: 'النظام',
    // Browser
    colBrowser: 'المتصفح',
    // Came from
    colSource: 'مصدر الزيارة',
    // User type
    colUserType: 'نوع المستخدم',
    // Account
    colAccount: 'الحساب',
    // Plan
    colPlan: 'الخطة',
    // Page / tool
    colPage: 'الصفحة / الأداة',
    // Status
    colStatus: 'الحالة',
    // deleted account ({id}…)
    deletedAccount: 'حساب محذوف ({id}…)',
    // No visitor activity matches these filters.
    empty: 'لا يوجد نشاط للزوار يطابق هذه المرشحات.',
    // Your own visits
    hiddenTitle: 'زياراتك الخاصة',
    // Hidden addresses are not recorded and their rows are left out of this log; nothing is deleted. An IPv6 address hides its whole /64 block (one home line or phone). Open this page once on each of your devices and press the button: that browser also stops sending visits.
    hiddenIntro:
      'العناوين المخفية لا تُسجَّل وتُستبعد صفوفها من هذا السجل؛ لا يُحذف شيء. عنوان IPv6 يُخفي كتلة /64 كاملة (خط منزلي أو هاتف). افتح هذه الصفحة مرة على كل جهاز من أجهزتك واضغط الزر: يتوقف هذا المتصفح أيضًا عن إرسال الزيارات.',
    // This device’s address:
    yourAddress: 'عنوان هذا الجهاز:',
    // Hide this device’s address
    hideMine: 'إخفاء عنوان هذا الجهاز',
    // Hide
    hideIp: 'إخفاء',
    // Hide {address} from the visitor log and stop recording it? Other people using this address are hidden too.
    hideIpConfirm:
      'إخفاء {address} من سجل الزوار والتوقف عن تسجيله؟ يُخفى أيضًا الآخرون الذين يستخدمون هذا العنوان.',
    // Hidden addresses:
    hiddenList: 'العناوين المخفية:',
    // none yet.
    hiddenNone: 'لا شيء بعد.',
    // Show again
    showAgain: 'إظهار من جديد',
    // Only the IP address Apache received the request from is used (never a header the browser can set).
    footer: 'يُستخدم فقط عنوان IP الذي استلم منه Apache الطلب (وليس أي ترويسة يمكن للمتصفح تعيينها).',
  },
};

export default adminAnalytics;
