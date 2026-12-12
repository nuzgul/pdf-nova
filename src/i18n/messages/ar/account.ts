import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/account.ts). Missing or '' keys fall back to English. */
const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      // Sign in
      title: 'تسجيل الدخول',
      // Sign in to your PDF NOVA account.
      description: 'سجّل الدخول إلى حسابك في PDF NOVA.',
    },
    // Sign in
    title: 'تسجيل الدخول',
    // Welcome back. Your files stay in your browser either way.
    intro: 'مرحبًا بعودتك. تبقى ملفاتك في متصفحك في كلتا الحالتين.',
    // Your email is verified. Sign in to continue.
    verified: 'تم التحقق من بريدك الإلكتروني. سجّل الدخول للمتابعة.',
    // Your password was changed. Sign in with the new one.
    passwordChanged: 'تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.',
    // New to PDF NOVA?
    footer: 'هل أنت جديد في PDF NOVA؟',
    // Create an account
    footerLink: 'أنشئ حسابًا',
  },
  signUp: {
    meta: {
      // Create account
      title: 'إنشاء حساب',
      // Create a free PDF NOVA account.
      description: 'أنشئ حساب PDF NOVA مجانيًا.',
    },
    // Create account
    title: 'إنشاء حساب',
    // Free, with any email address. Every free tool also works without one.
    intro: 'مجاني، بأي عنوان بريد إلكتروني. وتعمل كل الأدوات المجانية أيضًا بدون حساب.',
    // Already have an account?
    footer: 'لديك حساب بالفعل؟',
    // Sign in
    footerLink: 'سجّل الدخول',
  },
  forgotPassword: {
    meta: {
      // Reset password
      title: 'إعادة تعيين كلمة المرور',
      // Reset the password of your PDF NOVA account.
      description: 'أعد تعيين كلمة مرور حسابك في PDF NOVA.',
    },
    // Reset password
    title: 'إعادة تعيين كلمة المرور',
    // Enter your email and we will send you a link to choose a new password.
    intro: 'أدخل بريدك الإلكتروني وسنرسل إليك رابطًا لاختيار كلمة مرور جديدة.',
    // Password reset by email is not available yet on this site, because it cannot send email.
    unavailableIntro:
      'إعادة تعيين كلمة المرور عبر البريد الإلكتروني غير متاحة بعد على هذا الموقع، لأنه لا يستطيع إرسال البريد الإلكتروني.',
    // If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.
    unavailableBody:
      'إذا تعذّر عليك تسجيل الدخول، يمكنك إنشاء حساب جديد بعنوان بريد إلكتروني مختلف. وتستمر الأدوات المجانية في العمل بدون حساب.',
    // Back to sign in
    backToSignIn: 'العودة إلى تسجيل الدخول',
  },
  resetPassword: {
    meta: {
      // Choose a new password
      title: 'اختيار كلمة مرور جديدة',
      // Choose a new password for your PDF NOVA account.
      description: 'اختر كلمة مرور جديدة لحسابك في PDF NOVA.',
    },
    // Choose a new password
    title: 'اختيار كلمة مرور جديدة',
    // Pick a password you do not use anywhere else.
    intro: 'اختر كلمة مرور لا تستخدمها في أي مكان آخر.',
    // This link has expired or was already used.
    linkExpired: 'انتهت صلاحية هذا الرابط أو سبق استخدامه.',
    // Password reset by email is not available yet on this site.
    unavailableIntro: 'إعادة تعيين كلمة المرور عبر البريد الإلكتروني غير متاحة بعد على هذا الموقع.',
    // Request a new link
    requestNewLink: 'طلب رابط جديد',
    // Back to sign in
    backToSignIn: 'العودة إلى تسجيل الدخول',
  },
  page: {
    meta: {
      // Account
      title: 'الحساب',
      // Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.
      description: 'حسابك في PDF NOVA: الملف الشخصي والخطة وطرق تسجيل الدخول والجلسات والأمان.',
    },
    notConfigured: {
      // Account
      title: 'الحساب',
      // Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.
      body: 'لم يتم إعداد الحسابات على هذا الموقع بعد. تعمل كل الأدوات المجانية بدون حساب، وتبقى ملفاتك في متصفحك.',
      // Browse tools
      browseTools: 'تصفّح الأدوات',
    },
    // Account
    eyebrow: 'الحساب',
    // Your account
    heading: 'حسابك',
    // Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
    intro: 'أدِر ملفك الشخصي وطرق تسجيل الدخول وأجهزتك. تستمر الأدوات المجانية في العمل دون تسجيل الدخول.',
    plan: {
      // Plan
      title: 'الخطة',
      // What your account includes.
      description: 'ما يتضمنه حسابك.',
      // Current plan
      current: 'الخطة الحالية',
      // Subscription
      subscription: 'الاشتراك',
      // No subscription — payments are not enabled yet.
      noSubscription: 'لا يوجد اشتراك — المدفوعات غير مفعّلة بعد.',
      // Devices
      devices: 'الأجهزة',
      // Up to {count} devices can be signed in at once.
      devicesLimit: 'الحد الأقصى للأجهزة المسجّل دخولها في وقت واحد: {count}.',
      // Compare plans
      compare: 'مقارنة الخطط',
    },
    // Not available yet
    notAvailable: 'غير متاح بعد',
    cloudDrives: {
      // Cloud drives
      title: 'الأقراص السحابية',
      // Google Drive, Dropbox, OneDrive and SharePoint.
      description: 'Google Drive وDropbox وOneDrive وSharePoint.',
      // Open files from your own drives and save results back to them. Files travel directly between this browser and the drive, never through PDF NOVA. A connection lasts until you disconnect or close the tab.
      body: 'افتح الملفات من أقراصك السحابية واحفظ النتائج فيها. تنتقل الملفات مباشرةً بين هذا المتصفح والقرص، ولا تمر أبدًا عبر PDF NOVA. يبقى الربط قائمًا حتى تلغيه أو تغلق علامة التبويب.',
      // No cloud drive is set up on this site yet.
      notConfigured: 'لم يتم إعداد أي قرص سحابي على هذا الموقع بعد.',
    },
    storage: {
      // Storage usage
      title: 'استخدام مساحة التخزين',
      // Cloud storage for your documents.
      description: 'التخزين السحابي لمستنداتك.',
      // PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
      body: 'لا يخزّن PDF NOVA المستندات للحسابات بعد، لذا لا يوجد ما يمكن قياسه. تبقى ملفاتك في هذا المتصفح ما لم تستخدم أداة سحابية، وهي تحذفها بعد المعالجة بوقت قصير.',
    },
    billing: {
      // Billing
      title: 'الفوترة والاشتراك',
      description: 'خطتك ومدفوعاتك وفواتيرك.',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: 'المدفوعات غير مفعّلة بعد. لا يتم تحصيل أي مبلغ منك ولا يتم تخزين أي بيانات دفع.',
      status: 'الحالة',
      price: 'السعر',
      perMonth: '{amount} / شهر',
      perYear: '{amount} / سنة',
      renewal: 'التجديد القادم',
      ends: 'ينتهي في {date}',
      statuses: {
        active: 'نشط',
        trialing: 'فترة تجريبية',
        past_due: 'فشل الدفع — يعيد Stripe المحاولة. حدّث بطاقتك.',
        unpaid: 'غير مدفوع — انتهت الميزات المدفوعة',
        canceled: 'ملغى',
        incomplete: 'بانتظار الدفع',
        incomplete_expired: 'منتهي الصلاحية',
        paused: 'متوقف مؤقتًا',
      },
      lifetime: 'مدى الحياة — دون تجديد',
      /** {date} = the day the pass ends. */
      pass: 'تذكرة Pro لمدة 7 أيام، حتى {date}',
      grant: 'ممنوحة من PDF NOVA',
      none: 'لا يوجد اشتراك',
      upgrade: 'الترقية إلى Pro',
      manage: 'إدارة الفوترة',
      manageHint: 'غيّر بطاقتك أو ألغِ اشتراكك أو استأنفه ونزّل الفواتير عبر صفحة Stripe الآمنة.',
      paymentProblem: {
        pastDue:
          'لم تكتمل عملية الدفع الأخيرة. ستعيد Stripe محاولة الخصم من بطاقتك خلال الأيام القادمة؛ حدّث وسيلة الدفع عبر «إدارة الفوترة» للاحتفاظ بخطتك.',
        unpaid:
          'اشتراكك غير مدفوع، لذا أُوقفت الخطة المدفوعة. حدّث وسيلة الدفع عبر «إدارة الفوترة» لإعادة تفعيلها.',
      },
      opening: 'جارٍ الفتح…',
      history: 'سجل المدفوعات',
      noPayments: 'لا توجد مدفوعات بعد.',
      columns: {
        date: 'التاريخ',
        product: 'المنتج',
        amount: 'المبلغ',
        status: 'الحالة',
        documents: 'المستندات',
      },
      products: {
        'pro-monthly': 'Pro (شهري)',
        'pro-annual': 'Pro (سنوي)',
        'pass-7day': 'تذكرة Pro لمدة 7 أيام',
        lifetime: 'Pro مدى الحياة',
        'enterprise-monthly': 'Enterprise (شهري)',
      },
      paymentStatuses: {
        paid: 'مدفوع',
        refunded: 'مسترد',
        partlyRefunded: 'مسترد جزئيًا',
        processing: 'قيد المعالجة',
        notCompleted: 'غير مكتمل',
      },
      receipt: 'الإيصال',
      invoice: 'الفاتورة',
      checkout: {
        confirming: 'جارٍ تأكيد عملية الدفع…',
        active: '{name} مفعّل الآن. شكرًا لك!',
        processing: 'عملية الدفع قيد المعالجة؛ قد يستغرق التفعيل دقيقة.',
        notConfirmed:
          'لم يتم تأكيد الدفع بعد. تتغير خطتك فور تأكيد Stripe له — حدّث هذه الصفحة بعد بضع دقائق.',
      },
    },
    signOut: {
      // Sign out
      title: 'تسجيل الخروج',
      // Ends the session in this browser only.
      body: 'ينهي الجلسة في هذا المتصفح فقط.',
    },
    exportData: {
      title: 'تنزيل بياناتي',
      body: 'نسخة بصيغة JSON مما نحتفظ به عنك: الملف الشخصي وطرق تسجيل الدخول والجلسات والفوترة وتذاكر الدعم والاستخدام. لا تتضمن كلمات المرور ولا الأسرار أبدًا.',
      button: 'تنزيل بياناتي',
    },
  },
};

export default account;
