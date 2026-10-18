import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-ops.ts). Missing or '' keys fall back to English. */
const adminOps: DeepPartial<WorkspaceMessages['admin-ops']> = {
  plans: {
    // Free Forever
    free: 'مجاني دائمًا',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Enterprise
    enterprise: 'المؤسسات',
  },
  ai: {
    // AI & APIs
    title: 'الذكاء الاصطناعي وواجهات API',
    // Requests and tokens are measured on every AI call (provider-reported token counts). Costs are estimates from the prices you set below; the provider's invoice is the authority.
    intro:
      'يتم قياس الطلبات والرموز (tokens) عند كل استدعاء للذكاء الاصطناعي (أعداد الرموز كما يبلغ عنها المزوّد). التكاليف تقديرات مبنية على الأسعار التي تحددها أدناه، وفاتورة المزوّد هي المرجع.',
    stats: {
      // Requests
      requests: 'الطلبات',
      // {count} failed
      failed: 'فشل {count}',
      // Tokens in / out
      tokens: 'الرموز الواردة / الصادرة',
      // Avg duration
      avgDuration: 'متوسط المدة',
      // Estimated cost
      estimatedCost: 'التكلفة التقديرية',
      // Some models have no price set
      someUnpriced: 'بعض النماذج بلا سعر محدد',
      // From your price table
      fromPriceTable: 'حسب جدول أسعارك',
    },
    daily: {
      // Requests per day (errors in red)
      title: 'الطلبات يوميًا (الأخطاء بالأحمر)',
      // AI requests
      chartLabel: 'طلبات الذكاء الاصطناعي',
    },
    engine: {
      // Engine
      title: 'المحرّك',
      // Provider
      provider: 'المزوّد',
      // Document tools
      documentTools: 'أدوات المستندات',
      // Translate
      translate: 'الترجمة',
      // Status
      status: 'الحالة',
      // Enabled
      enabled: 'مفعّل',
      // Switched off
      switchedOff: 'متوقف',
      // No AI key is configured on the server (ANTHROPIC_API_KEY or GROQ_API_KEY).
      noKey: 'لم يتم ضبط أي مفتاح للذكاء الاصطناعي على الخادم (ANTHROPIC_API_KEY أو GROQ_API_KEY).',
      // Provider and model come from the server .env (Claude when ANTHROPIC_API_KEY is set, otherwise Groq). Keys are never shown or sent to the browser; changing them is a server change.
      note: 'يأتي المزوّد والنموذج من ملف .env على الخادم (Claude عند ضبط ANTHROPIC_API_KEY، وإلا Groq). لا تُعرض المفاتيح ولا تُرسل إلى المتصفح أبدًا، وتغييرها يتم من جهة الخادم.',
      // Emergency: switch AI off
      switchOff: 'طوارئ: إيقاف الذكاء الاصطناعي',
      // Switch AI back on
      switchOn: 'إعادة تشغيل الذكاء الاصطناعي',
      // Switch every AI tool off now? Visitors see "temporarily unavailable" until you switch it back on.
      confirmOff:
        'إيقاف جميع أدوات الذكاء الاصطناعي الآن؟ سيرى الزوار «غير متاح مؤقتًا» إلى أن تعيد تشغيلها.',
      // Switch the AI tools back on?
      confirmOn: 'إعادة تشغيل أدوات الذكاء الاصطناعي؟',
    },
    byModel: {
      // By model
      title: 'حسب النموذج',
      head: {
        // Model
        model: 'النموذج',
        // Requests
        requests: 'الطلبات',
        // Errors
        errors: 'الأخطاء',
        // Tokens in
        tokensIn: 'الرموز الواردة',
        // Tokens out
        tokensOut: 'الرموز الصادرة',
        // Est. cost
        cost: 'التكلفة التقديرية',
      },
      // No AI requests in this range.
      empty: 'لا توجد طلبات ذكاء اصطناعي في هذه الفترة.',
    },
    byTool: {
      // By tool
      title: 'حسب الأداة',
      head: {
        // Tool
        tool: 'الأداة',
        // Requests
        requests: 'الطلبات',
        // Errors
        errors: 'الأخطاء',
        // Avg
        avg: 'المتوسط',
      },
      // No AI requests in this range.
      empty: 'لا توجد طلبات ذكاء اصطناعي في هذه الفترة.',
      // Errors: {codes}
      errors: 'الأخطاء: {codes}',
    },
    topAccounts: {
      // Top accounts by AI requests
      title: 'أكثر الحسابات طلبًا للذكاء الاصطناعي',
      head: {
        // Account
        account: 'الحساب',
        // Requests
        requests: 'الطلبات',
        // Tokens
        tokens: 'الرموز',
      },
      // No signed-in AI usage in this range.
      empty: 'لا يوجد استخدام للذكاء الاصطناعي من حسابات مسجّلة في هذه الفترة.',
      // deleted account
      deleted: 'حساب محذوف',
    },
    quotas: {
      // Quotas
      title: 'الحصص',
      head: {
        // Plan
        plan: 'الباقة',
        // AI requests per day
        requests: 'طلبات الذكاء الاصطناعي يوميًا',
      },
      // Fair use
      fairUse: 'استخدام عادل',
      // No AI (Pro feature)
      noAi: 'بلا ذكاء اصطناعي (ميزة Pro)',
      // Plan quotas are part of the plan catalogue (code). The fair-use cap below applies to every signed-in account on top of it, enforced by /api/ai on the server.
      note: 'حصص الباقات جزء من كتالوج الباقات (في الشيفرة). ويُضاف إليها سقف الاستخدام العادل أدناه على كل حساب مسجّل، ويفرضه /api/ai على الخادم.',
      // Save cap
      saveCap: 'حفظ السقف',
      // Fair-use cap: AI requests per account per day (empty = none)
      capLabel: 'سقف الاستخدام العادل: طلبات الذكاء الاصطناعي لكل حساب يوميًا (فارغ = بلا سقف)',
    },
    prices: {
      // Price table for cost estimates (USD per 1M tokens)
      title: 'جدول الأسعار لتقدير التكاليف (دولار أمريكي لكل مليون رمز)',
      head: {
        // Model
        model: 'النموذج',
        // Input
        input: 'الإدخال',
        // Output
        output: 'الإخراج',
      },
      // No prices set: costs are not estimated.
      empty: 'لم تُحدد أسعار: لا يتم تقدير التكاليف.',
      // Remove
      remove: 'إزالة',
      // Save price
      save: 'حفظ السعر',
      // Model
      model: 'النموذج',
      // Input $/1M
      inputLabel: 'الإدخال $/مليون',
      // Output $/1M
      outputLabel: 'الإخراج $/مليون',
      // Copy prices from the provider's pricing page. A free plan (Groq free tier) costs $0 — enter 0 to say so.
      note: 'انسخ الأسعار من صفحة أسعار المزوّد. الباقة المجانية (الطبقة المجانية في Groq) تكلّف 0 دولار — أدخل 0 للإشارة إلى ذلك.',
    },
  },
  tools: {
    // PDF Tools
    title: 'أدوات PDF',
    // Every tool in the registry. Executions are counted for server tools (AI, conversion, processing); browser tools run on the visitor's device and are not tracked.
    intro:
      'كل أداة في السجل. تُحتسب عمليات التنفيذ لأدوات الخادم (الذكاء الاصطناعي والتحويل والمعالجة)، أما أدوات المتصفح فتعمل على جهاز الزائر ولا تُتتبّع.',
    maintenance: {
      // Maintenance
      title: 'الصيانة',
      // A tool in maintenance shows “Under maintenance — we’ll be back soon with cooler features” (in the visitor’s language) and your note, if any, instead of its workspace; its server API (if any) refuses requests. Browser tools already loaded in an open tab keep working until the page is reloaded.
      body: 'تعرض الأداة الموضوعة في الصيانة عبارة «قيد الصيانة — سنعود قريبًا بميزات أروع» (بلغة الزائر) وملاحظتك إن وُجدت بدل مساحة عملها، وترفض واجهة الخادم الخاصة بها (إن وجدت) الطلبات. أما أدوات المتصفح المحمّلة مسبقًا في علامة تبويب مفتوحة فتواصل العمل إلى حين إعادة تحميل الصفحة.',
      // Put in maintenance
      submit: 'وضع في الصيانة',
      // Take this tool offline for visitors now?
      confirm: 'إيقاف هذه الأداة عن الزوار الآن؟',
      // Tool
      tool: 'الأداة',
      // Note for visitors, shown under the message (optional, not translated)
      message: 'ملاحظة للزوار تظهر تحت الرسالة (اختيارية، غير مترجمة)',
      // Back on Monday.
      placeholder: 'نعود يوم الاثنين.',
      // Maintenance
      badge: 'صيانة',
      // Bring back online
      backOnline: 'إعادة التشغيل',
      // Bring /{slug} back online?
      confirmOnline: 'إعادة تشغيل /{slug}؟',
    },
    head: {
      // Tool
      tool: 'الأداة',
      // Category
      category: 'الفئة',
      // Status
      status: 'الحالة',
      // Plan
      plan: 'الباقة',
      // Processing
      processing: 'المعالجة',
      // Runs
      runs: 'مرات التنفيذ',
      // Failures
      failures: 'حالات الفشل',
      // Avg time
      avgTime: 'متوسط الزمن',
    },
    rowActions: {
      // Deactivate
      deactivate: 'تعطيل',
      // Activate
      activate: 'تفعيل',
      // Turn off /{slug} for visitors? Its page will show “Under maintenance — we’ll be back soon with cooler features” and its server API will refuse requests.
      deactivateConfirm:
        'تعطيل ‎/{slug} للزوار؟ ستعرض صفحتها «قيد الصيانة — سنعود قريبًا بميزات أروع» وسترفض واجهة الخادم الخاصة بها الطلبات.',
      // Turn /{slug} back on for visitors?
      activateConfirm: 'إعادة تفعيل ‎/{slug} للزوار؟',
    },
    // Live
    live: 'يعمل',
    // Not available ({status})
    notAvailable: 'غير متاحة ({status})',
    toolStatus: {
      // live
      live: 'تعمل',
      // needs backend
      'needs-backend': 'تحتاج إلى خادم',
      // planned
      planned: 'مخطط لها',
    },
    // Pro
    pro: 'Pro',
    // Free
    free: 'مجانية',
    processingMode: {
      // local
      local: 'محلية',
      // cloud
      cloud: 'سحابية',
      // hybrid
      hybrid: 'مختلطة',
    },
    // needs {backend}
    needs: 'تحتاج إلى: {backend}',
    backend: {
      // conversion
      conversion: 'التحويل',
      // AI
      ai: 'الذكاء الاصطناعي',
      // OCR
      ocr: 'التعرّف الضوئي على الحروف (OCR)',
      // PDF security
      'pdf-security': 'أمان PDF',
      // repair
      repair: 'الإصلاح',
      // signing
      signing: 'التوقيع',
    },
    // {count} ({pct})
    failures: '{count} ({pct})',
  },
  jobs: {
    // Processing jobs
    title: 'مهام المعالجة',
    // One row per server request (AI, conversion, processing). Server jobs are synchronous: each finishes or fails inside its request, the file is deleted right after, and the visitor simply tries again — so there is no queue to retry or cancel. No file names or contents are recorded.
    intro:
      'صف واحد لكل طلب إلى الخادم (ذكاء اصطناعي، تحويل، معالجة). مهام الخادم متزامنة: تنتهي كل مهمة بنجاح أو بفشل داخل طلبها، ويُحذف الملف مباشرة بعد ذلك، ويعيد الزائر المحاولة ببساطة — لذلك لا توجد قائمة انتظار لإعادة المحاولة أو الإلغاء. لا تُسجَّل أسماء الملفات ولا محتواها.',
    filter: {
      // Type
      type: 'النوع',
      // All
      all: 'الكل',
      // Outcome
      outcome: 'النتيجة',
      // Apply
      apply: 'تطبيق',
    },
    kind: {
      // AI
      ai: 'ذكاء اصطناعي',
      // Conversion
      convert: 'تحويل',
      // Processing
      process: 'معالجة',
    },
    outcome: {
      // Succeeded
      ok: 'نجحت',
      // Failed
      error: 'فشلت',
    },
    head: {
      // Job
      job: 'المهمة',
      // Time
      time: 'الوقت',
      // Type
      type: 'النوع',
      // Tool
      tool: 'الأداة',
      // Provider / model
      provider: 'المزوّد / النموذج',
      // State
      state: 'الحالة',
      // Duration
      duration: 'المدة',
    },
    // No server jobs recorded yet.
    empty: 'لم تُسجَّل أي مهام على الخادم بعد.',
  },
  storage: {
    // Cloud storage
    title: 'التخزين السحابي',
    // PDF NOVA-managed storage only. Users' own Google Drive, Dropbox and OneDrive are never accessible here.
    intro:
      'التخزين الذي تديره PDF NOVA فقط. لا يمكن الوصول هنا إلى Google Drive أو Dropbox أو OneDrive الخاصة بالمستخدمين.',
    none: {
      // PDF NOVA cloud storage does not exist yet
      title: 'التخزين السحابي لـ PDF NOVA غير موجود بعد',
      // No document is stored by PDF NOVA: browser tools never upload files, and server tools keep an upload only in a private temporary folder during the request (deleted right after, and swept after {minutes} minutes at the latest). There is therefore no used capacity, no orphaned files and no sync jobs to show.
      body1:
        'لا تحتفظ PDF NOVA بأي مستند: أدوات المتصفح لا ترفع الملفات أبدًا، وأدوات الخادم لا تُبقي الملف المرفوع إلا في مجلد مؤقت خاص أثناء الطلب (يُحذف مباشرة بعده، ويُنظَّف بعد {minutes} دقيقة على الأكثر). لذلك لا توجد سعة مستخدمة ولا ملفات يتيمة ولا مهام مزامنة لعرضها.',
      // The plan catalogue already reserves storage quotas (below). Building PDF NOVA storage needs a storage provider (e.g. S3-compatible object storage), per-account accounting and a retention policy first.
      body2:
        'يحجز كتالوج الباقات حصص تخزين بالفعل (أدناه). أما بناء تخزين PDF NOVA فيتطلب أولًا مزوّد تخزين (مثل تخزين كائنات متوافق مع S3) ومحاسبة لكل حساب وسياسة احتفاظ.',
    },
    quota: {
      // Storage quota by plan (entitlement configuration)
      title: 'حصة التخزين حسب الباقة (إعداد الاستحقاقات)',
      head: {
        // Plan
        plan: 'الباقة',
        // Quota
        quota: 'الحصة',
        // Accounts
        accounts: 'الحسابات',
        // Allocated if built
        allocated: 'المخصّص عند البناء',
      },
      // {n} GB
      gb: '{n} غيغابايت',
    },
  },
  health: {
    // System health
    title: 'سلامة النظام',
    // Checks run now, from the server, each time this page loads. Not-configured services are shown as such, never as operational.
    intro:
      'تُنفَّذ الفحوصات الآن من الخادم عند كل تحميل لهذه الصفحة. تُعرض الخدمات غير المضبوطة على حقيقتها، ولا تُعرض أبدًا على أنها تعمل.',
    failing: {
      // zero: {count} checks failing
      zero: '{count} فحص فاشل',
      // one: {count} check failing
      one: 'فحص واحد فاشل',
      // two: {count} checks failing
      two: 'فحصان فاشلان',
      // few: {count} checks failing
      few: '{count} فحوصات فاشلة',
      // many: {count} checks failing
      many: '{count} فحصًا فاشلًا',
      // other: {count} checks failing
      other: '{count} فحص فاشل',
    },
    degraded: {
      // zero: {count} checks degraded
      zero: '{count} فحص متدهور',
      // one: {count} check degraded
      one: 'فحص واحد متدهور',
      // two: {count} checks degraded
      two: 'فحصان متدهوران',
      // few: {count} checks degraded
      few: '{count} فحوصات متدهورة',
      // many: {count} checks degraded
      many: '{count} فحصًا متدهورًا',
      // other: {count} checks degraded
      other: '{count} فحص متدهور',
    },
    // All configured checks passed
    allOk: 'نجحت جميع الفحوصات المضبوطة',
    // Checks
    checksTitle: 'الفحوصات',
    head: {
      // Service
      service: 'الخدمة',
      // State
      state: 'الحالة',
      // Detail
      detail: 'التفاصيل',
      // Time
      time: 'الزمن',
    },
    // Deployment
    deployment: 'النشر',
    checks: {
      // Accounts database (SQLite)
      db: 'قاعدة بيانات الحسابات (SQLite)',
      // Sign-in & email
      auth: 'تسجيل الدخول والبريد الإلكتروني',
      // AI provider (Groq)
      aiGroq: 'مزوّد الذكاء الاصطناعي (Groq)',
      // AI provider (Anthropic)
      aiAnthropic: 'مزوّد الذكاء الاصطناعي (Anthropic)',
      // AI provider
      ai: 'مزوّد الذكاء الاصطناعي',
      // Document conversion (Gotenberg)
      gotenberg: 'تحويل المستندات (Gotenberg)',
      // Processing service
      processing: 'خدمة المعالجة',
      // Billing (Stripe)
      billing: 'الفوترة (Stripe)',
      // Server jobs, last 24 h
      jobs: 'مهام الخادم، آخر 24 ساعة',
    },
    state: {
      // ok
      ok: 'سليم',
      // degraded
      degraded: 'متدهور',
      // down
      down: 'متوقف',
      // not configured
      'not-configured': 'غير مضبوط',
    },
    detail: {
      // HTTP {status}
      httpStatus: 'HTTP {status}',
      // No answer within 5 s
      noAnswer: 'لا استجابة خلال 5 ثوانٍ',
      // Unreachable
      unreachable: 'يتعذر الوصول',
      // {mb} MB
      dbSize: '{mb} ميغابايت',
      // Query failed
      queryFailed: 'فشل الاستعلام',
      // Providers: {providers} · email configured
      authEmailOn: 'المزوّدون: {providers} · البريد الإلكتروني مضبوط',
      // Providers: {providers} · email NOT configured
      authEmailOff: 'المزوّدون: {providers} · البريد الإلكتروني غير مضبوط',
      // AUTH_SECRET not set
      authNotSet: 'AUTH_SECRET غير معيَّن',
      // No ANTHROPIC_API_KEY or GROQ_API_KEY
      noAiKey: 'لا ANTHROPIC_API_KEY ولا GROQ_API_KEY',
      // GOTENBERG_URL not set
      gotenbergNotSet: 'GOTENBERG_URL غير معيَّن',
      // Configured (no health endpoint to call)
      processingConfigured: 'مضبوط (لا توجد نقطة فحص للاستعلام عنها)',
      // PROCESSING_SERVICE_URL not set
      processingNotSet: 'PROCESSING_SERVICE_URL غير معيَّن',
      // Checkout, subscriptions and webhooks are not built yet
      billingTest: 'Stripe متصل في وضع الاختبار (لا مدفوعات حقيقية)',
      billingLive: 'Stripe متصل في الوضع الفعلي (مدفوعات حقيقية)',
      billingNotSet: 'لم يتم تعيين STRIPE_SECRET_KEY أو سر الـ webhook أو الأسعار',
      // {requests} requests, {errors} errors ({rate}%)
      jobsSummary: '{requests} طلب، {errors} خطأ ({rate}٪)',
      // No server jobs recorded
      jobsNone: 'لم تُسجَّل أي مهام على الخادم',
    },
    build: {
      // Build ID
      buildId: 'معرّف البناء',
      // Node
      node: 'Node',
      // Started at
      startedAt: 'بدأ في',
      // Environment
      environment: 'البيئة',
    },
  },
};

export default adminOps;
