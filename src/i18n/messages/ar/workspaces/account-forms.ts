import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: 'البريد الإلكتروني',
    // Password
    password: 'كلمة المرور',
    // Name
    name: 'الاسم',
    // New password
    newPassword: 'كلمة المرور الجديدة',
    // Current password
    currentPassword: 'كلمة المرور الحالية',
    // or
    or: 'أو',
    // Continue as guest
    continueAsGuest: 'المتابعة كضيف',
    // Back to sign in
    backToSignIn: 'العودة إلى تسجيل الدخول',
    // Cancel
    cancel: 'إلغاء',
    // Sign out
    signOut: 'تسجيل الخروج',
    // Signing out…
    signingOut: 'جارٍ تسجيل الخروج…',
    // Change password
    changePassword: 'تغيير كلمة المرور',
    // Show password
    showPassword: 'إظهار كلمة المرور',
    // Hide password
    hidePassword: 'إخفاء كلمة المرور',
    // Checking…
    checking: 'جارٍ التحقق…',
    // Opening…
    opening: 'جارٍ الفتح…',
    // Confirm with your password
    confirmWithPassword: 'أكّد باستخدام كلمة مرورك',
    // Authenticator or backup code
    authenticatorOrBackupCode: 'رمز المصادقة أو الرمز الاحتياطي',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: 'تعمل كل الأدوات المجانية بدون حساب، وتبقى ملفاتك في متصفحك.',
  },
  password: {
    // Enter a password.
    required: 'أدخل كلمة مرور.',
    // Use at least {min} characters.
    tooShort: 'استخدم {min} من الأحرف على الأقل.',
    // Use at most {max} characters.
    tooLong: 'استخدم {max} من الأحرف على الأكثر.',
    // That password is too common. Choose something less guessable.
    common: 'كلمة المرور هذه شائعة جدًا. اختر كلمة مرور يصعب تخمينها.',
    // That password is too repetitive. Choose something less guessable.
    repetitive: 'كلمة المرور هذه متكررة أكثر من اللازم. اختر كلمة مرور يصعب تخمينها.',
    // Do not use your name or email address as your password.
    personal: 'لا تستخدم اسمك أو عنوان بريدك الإلكتروني ككلمة مرور.',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: 'حدث خطأ ما. يُرجى المحاولة مرة أخرى.',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: 'محاولات كثيرة جدًا. يُرجى الانتظار قليلًا ثم المحاولة مرة أخرى.',
    // Accounts are not set up on this site yet.
    notSetUp: 'لم يتم إعداد الحسابات على هذا الموقع بعد.',
    // Incorrect email or password.
    invalidEmailOrPassword: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    // That password is not correct.
    wrongPassword: 'كلمة المرور هذه غير صحيحة.',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: 'تحقق من بريدك الإلكتروني أولًا. أرسلنا إليك رابطًا جديدًا.',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: 'محاولات تسجيل دخول كثيرة جدًا. يُرجى المحاولة مرة أخرى بعد بضع دقائق.',
    // An account with this email already exists. Try signing in instead.
    accountExists: 'يوجد حساب بهذا البريد الإلكتروني بالفعل. جرّب تسجيل الدخول بدلًا من ذلك.',
    // Enter a valid email address.
    invalidEmail: 'أدخل عنوان بريد إلكتروني صالحًا.',
    // Enter your password to delete your account.
    passwordRequired: 'أدخل كلمة مرورك لحذف حسابك.',
    // For your security, sign in again and retry within 10 minutes.
    freshSession: 'حفاظًا على أمانك، سجّل الدخول مرة أخرى وأعد المحاولة خلال 10 دقائق.',
    // This link has expired or was already used. Request a new one.
    linkExpired: 'انتهت صلاحية هذا الرابط أو سبق استخدامه. اطلب رابطًا جديدًا.',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod: 'لا يمكنك إزالة طريقة تسجيل الدخول الوحيدة لديك. أضف طريقة أخرى أولًا.',
    // That account is already connected.
    alreadyConnected: 'هذا الحساب مرتبط بالفعل.',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword: 'لا توجد كلمة مرور لهذا الحساب. سجّل الدخول عبر الجهة التي استخدمتها لإنشائه.',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode: 'الرمز غير صحيح. تحقق من تطبيق المصادقة وأعد المحاولة.',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: 'الرمز الاحتياطي غير صحيح، أو سبق استخدامه.',
    // This step expired. Sign in again with your password.
    stepExpired: 'انتهت صلاحية هذه الخطوة. سجّل الدخول مرة أخرى بكلمة مرورك.',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: 'رموز خاطئة كثيرة جدًا. سجّل الدخول مرة أخرى بكلمة مرورك.',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: 'رموز خاطئة كثيرة جدًا. يُرجى المحاولة مرة أخرى بعد بضع دقائق.',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp: 'لم يتم إعداد تسجيل الدخول بخطوتين بعد. ابدأ الإعداد من جديد.',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: 'تسجيل الدخول بخطوتين مفعّل بالفعل.',
    // Two-factor sign-in is not on.
    twoFactorNotOn: 'تسجيل الدخول بخطوتين غير مفعّل.',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: 'لهذا الحساب كلمة مرور بالفعل. استخدم «{action}» بدلًا من ذلك.',
    // This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.
    emailBlocked:
      'لا يمكن استخدام عنوان البريد الإلكتروني هذا على PDF NOVA. تواصل مع الدعم إذا كنت تعتقد أن هذا خطأ.',
    // This account is suspended. Contact support.
    accountSuspended: 'هذا الحساب موقوف. تواصل مع الدعم.',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin: 'لم يصدر هذا الطلب من الموقع. أعد تحميل الصفحة وحاول مرة أخرى.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'يُرجى إكمال التحقق الأمني ثم المحاولة مرة أخرى. إذا لم يظهر، فاسمح بـ challenges.cloudflare.com لهذا الموقع أو راسلنا على support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'فشل التحقق الأمني أو انتهت صلاحيته. يُرجى إعادة المحاولة.',
    sessionLimit: {
      // zero: You already have {count} active sessions.
      zero: 'لديك بالفعل {count} جلسة نشطة.',
      // one: You already have {count} active session.
      one: 'لديك بالفعل جلسة نشطة واحدة.',
      // two: You already have {count} active sessions.
      two: 'لديك بالفعل جلستان نشطتان.',
      // few: You already have {count} active sessions.
      few: 'لديك بالفعل {count} جلسات نشطة.',
      // many: You already have {count} active sessions.
      many: 'لديك بالفعل {count} جلسة نشطة.',
      // other: You already have {count} active sessions.
      other: 'لديك بالفعل {count} جلسة نشطة.',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked:
      'يوجد حساب بهذا البريد الإلكتروني بالفعل. سجّل الدخول بالطريقة التي استخدمتها سابقًا، ثم اربط هذه الجهة من صفحة الحساب.',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound: 'لم تشارك تلك الجهة عنوان بريد إلكتروني، لذلك تعذّر علينا إنشاء حساب.',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch: 'يستخدم ذلك الحساب عنوان بريد إلكتروني مختلفًا عن حساب PDF NOVA الخاص بك.',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: 'ذلك الحساب مرتبط بالفعل بحساب PDF NOVA آخر.',
    // Sign-in was cancelled.
    cancelled: 'أُلغي تسجيل الدخول.',
    // Signing in with that provider did not complete. Please try again.
    failed: 'لم يكتمل تسجيل الدخول عبر تلك الجهة. يُرجى المحاولة مرة أخرى.',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: 'تعذّر تسجيل الدخول. يُرجى المحاولة مرة أخرى.',
    // Sign in
    submit: 'تسجيل الدخول',
    // Signing in…
    pending: 'جارٍ تسجيل الدخول…',
    // Forgot your password?
    forgotPassword: 'هل نسيت كلمة المرور؟',
  },
  providers: {
    // Sign in with another account
    list: 'تسجيل الدخول بحساب آخر',
    // Continue with {provider}
    continueWith: 'المتابعة باستخدام {provider}',
    // Sign up with {provider}
    signUpWith: 'التسجيل باستخدام {provider}',
    // Could not start that sign-in. Please try again.
    failed: 'تعذّر بدء تسجيل الدخول هذا. يُرجى المحاولة مرة أخرى.',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: 'تعذّر إنشاء الحساب. يُرجى المحاولة مرة أخرى.',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint: '{min} من الأحرف على الأقل. تجنّب كلمات المرور الشائعة. جملة قصيرة خيار جيد.',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail: 'لا يستطيع هذا الموقع إرسال البريد الإلكتروني بعد، لذلك سيظهر عنوانك غير موثَّق.',
    // Create account
    submit: 'إنشاء حساب',
    // Creating account…
    pending: 'جارٍ إنشاء الحساب…',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal: 'بإنشاء حساب فإنك توافق على {terms} و{privacy}. لا يؤدي إنشاء الحساب إلى رفع أي مستندات.',
    // Terms of Use
    terms: 'شروط الاستخدام',
    // Privacy Policy
    privacy: 'سياسة الخصوصية',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox:
      'تحقق من بريدك الوارد. إذا كان بإمكان {email} استقبال البريد، فهناك رابط تأكيد في طريقه إليك.',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext: 'افتح الرابط لإكمال إعداد حسابك، ثم سجّل الدخول. يعمل الرابط لمدة 24 ساعة.',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: 'شكرًا. سجّل الدخول الآن باستخدام {email} وكلمة مرورك للمتابعة.',
    // If you already had an account with this address, use the password you set back then.
    thanksNext: 'إذا كان لديك حساب بهذا العنوان من قبل، فاستخدم كلمة المرور التي عيّنتها حينذاك.',
    // Go to sign in
    goToSignIn: 'الانتقال إلى تسجيل الدخول',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: 'تعذّر إرسال البريد الإلكتروني. يُرجى المحاولة لاحقًا.',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: 'إذا كان هناك حساب لهذا العنوان، فقد أرسلنا رابطًا لإعادة تعيين كلمة المرور. يعمل لمدة ساعة واحدة.',
    // Sending…
    sendPending: 'جارٍ الإرسال…',
    // Send reset link
    send: 'إرسال رابط إعادة التعيين',
    // Could not change the password. Please request a new link.
    changeFailed: 'تعذّر تغيير كلمة المرور. اطلب رابطًا جديدًا.',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: '{min} من الأحرف على الأقل. سيتم تسجيل خروجك من كل الأجهزة الأخرى.',
    // Saving…
    savePending: 'جارٍ الحفظ…',
  },
  signInChallenge: {
    // Two-step verification
    title: 'التحقق بخطوتين',
    // Enter one of your backup codes. Each code works once.
    backupIntro: 'أدخل أحد رموزك الاحتياطية. يعمل كل رمز مرة واحدة.',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: 'افتح تطبيق المصادقة وأدخل الرمز المكوّن من 6 أرقام الخاص بـ PDF NOVA.',
    // Backup code
    backupLabel: 'الرمز الاحتياطي',
    // Authentication code
    totpLabel: 'رمز المصادقة',
    // Verify and sign in
    submit: 'تحقق وسجّل الدخول',
    // Use my authenticator app instead
    useApp: 'استخدام تطبيق المصادقة بدلًا من ذلك',
    // Use a backup code instead
    useBackup: 'استخدام رمز احتياطي بدلًا من ذلك',
  },
  twoFactor: {
    // Two-factor sign-in
    title: 'تسجيل الدخول بخطوتين',
    // Signing in also asks for a code from your authenticator app.
    onDescription: 'يطلب تسجيل الدخول أيضًا رمزًا من تطبيق المصادقة.',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: 'اطلب رمزًا من تطبيق المصادقة في كل مرة تسجّل فيها الدخول.',
    // On
    on: 'مفعّل',
    // Off
    off: 'متوقف',
    // Could not start the set-up. Please try again.
    startFailed: 'تعذّر بدء الإعداد. يُرجى المحاولة مرة أخرى.',
    // Could not check that code. Please try again.
    checkFailed: 'تعذّر التحقق من ذلك الرمز. يُرجى المحاولة مرة أخرى.',
    // Could not make new backup codes.
    backupFailed: 'تعذّر إنشاء رموز احتياطية جديدة.',
    // Two-factor sign-in is off.
    disabled: 'تسجيل الدخول بخطوتين متوقف.',
    // Done. Keep your backup codes safe.
    done: 'تم. احتفظ برموزك الاحتياطية في مكان آمن.',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1: 'افتح تطبيق مصادقة (Google Authenticator أو Microsoft Authenticator أو Aegis أو 1Password…).',
    // Scan this code, or enter the key by hand.
    step2: 'امسح هذا الرمز، أو أدخل المفتاح يدويًا.',
    // Type the 6-digit code the app shows.
    step3: 'اكتب الرمز المكوّن من 6 أرقام الذي يعرضه التطبيق.',
    // QR code for your authenticator app
    qrLabel: 'رمز QR لتطبيق المصادقة',
    // Key for manual entry
    keyLabel: 'مفتاح الإدخال اليدوي',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: 'قائم على الوقت، 6 أرقام، كل 30 ثانية.',
    // 6-digit code
    codeLabel: 'رمز من 6 أرقام',
    // Turn on
    turnOn: 'تفعيل',
    // Your password
    yourPassword: 'كلمة مرورك',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: 'رمز من 6 أرقام من تطبيقك، أو أحد رموزك الاحتياطية.',
    // Please wait…
    wait: 'يُرجى الانتظار…',
    // Continue
    continue: 'متابعة',
    // Make new backup codes
    makeBackupCodes: 'إنشاء رموز احتياطية جديدة',
    // Turn off two-factor
    turnOff: 'إيقاف تسجيل الدخول بخطوتين',
    // Turn off…
    turnOffEllipsis: 'إيقاف…',
    // Set up two-factor sign-in
    setUp: 'إعداد تسجيل الدخول بخطوتين',
    // Backup codes are available.
    backupAvailable: 'الرموز الاحتياطية متاحة.',
    // You have no backup codes left. Make new ones.
    noBackupLeft: 'لم يتبقَّ لديك أي رموز احتياطية. أنشئ رموزًا جديدة.',
    backupLeft: {
      // zero: You have {count} unused backup codes.
      zero: 'لديك {count} رمز احتياطي غير مستخدم.',
      // one: You have {count} unused backup code.
      one: 'لديك رمز احتياطي واحد غير مستخدم.',
      // two: You have {count} unused backup codes.
      two: 'لديك رمزان احتياطيان غير مستخدمين.',
      // few: You have {count} unused backup codes.
      few: 'لديك {count} رموز احتياطية غير مستخدمة.',
      // many: You have {count} unused backup codes.
      many: 'لديك {count} رمزًا احتياطيًا غير مستخدم.',
      // other: You have {count} unused backup codes.
      other: 'لديك {count} رمز احتياطي غير مستخدم.',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword:
      'أضف كلمة مرور أعلاه أولًا. يتطلب تسجيل الدخول بخطوتين وجودها، كما تتيح لك تسجيل الدخول ببريدك الإلكتروني.',
  },
  backupCodes: {
    // Save your backup codes
    title: 'احفظ رموزك الاحتياطية',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro:
      'إذا فقدت هاتفك، يتيح لك كل رمز من هذه الرموز تسجيل الدخول مرة واحدة. تُعرض الآن فقط: احفظها قبل المتابعة.',
    // Backup codes
    listLabel: 'الرموز الاحتياطية',
    // Copy codes
    copy: 'نسخ الرموز',
    // Download as a file
    download: 'تنزيل كملف',
    // I have saved my backup codes
    saved: 'لقد حفظت رموزي الاحتياطية',
    // Done
    done: 'تم',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: 'تم النسخ. الصقها في مكان آمن، مثل مدير كلمات المرور.',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: 'تعذّر النسخ تلقائيًا. حدّد الرموز وانسخها يدويًا.',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: 'تم الحفظ باسم {file}. احتفظ به في مكان آمن وخاص.',
    // PDF NOVA backup codes for {email}
    fileTitle: 'رموز PDF NOVA الاحتياطية لـ {email}',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote: 'يعمل كل رمز مرة واحدة. احتفظ بهذا الملف في مكان آمن وخاص.',
  },
  sessions: {
    // No active sessions.
    empty: 'لا توجد جلسات نشطة.',
    // This device
    thisDevice: 'هذا الجهاز',
    // Last active {when}
    lastActive: 'آخر نشاط {when}',
    // {browser} on {os}
    deviceOn: '{browser} على {os}',
    // Unknown device
    unknownDevice: 'جهاز غير معروف',
    // Sign out {device}
    signOutDevice: 'تسجيل الخروج من {device}',
    // Active sessions
    title: 'الجلسات النشطة',
    // Browsers and devices that are signed in to your account.
    description: 'المتصفحات والأجهزة المسجّل دخولها إلى حسابك.',
    // Sign out all other devices
    signOutOthers: 'تسجيل الخروج من جميع الأجهزة الأخرى',
    // Could not sign out the other devices.
    signOutOthersFailed: 'تعذّر تسجيل الخروج من الأجهزة الأخرى.',
    // “Last active” is updated about once a day.
    updateNote: 'يُحدَّث «آخر نشاط» مرة واحدة يوميًا تقريبًا.',
  },
  sessionLimit: {
    title: {
      // zero: You already have {count} active sessions
      zero: 'لديك بالفعل {count} جلسة نشطة',
      // one: You already have {count} active session
      one: 'لديك بالفعل جلسة نشطة واحدة',
      // two: You already have {count} active sessions
      two: 'لديك بالفعل جلستان نشطتان',
      // few: You already have {count} active sessions
      few: 'لديك بالفعل {count} جلسات نشطة',
      // many: You already have {count} active sessions
      many: 'لديك بالفعل {count} جلسة نشطة',
      // other: You already have {count} active sessions
      other: 'لديك بالفعل {count} جلسة نشطة',
    },
    // You already have the maximum number of active sessions
    titleUnknown: 'لديك بالفعل الحد الأقصى من الجلسات النشطة',
    intro: {
      // zero: Your plan allows {count} devices at once. Sign one out to continue.
      zero: 'تسمح خطتك بـ {count} جهاز في وقت واحد. سجّل الخروج من أحدها للمتابعة.',
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: 'تسمح خطتك بجهاز واحد في وقت واحد. سجّل الخروج منه للمتابعة.',
      // two: Your plan allows {count} devices at once. Sign one out to continue.
      two: 'تسمح خطتك بجهازين في وقت واحد. سجّل الخروج من أحدهما للمتابعة.',
      // few: Your plan allows {count} devices at once. Sign one out to continue.
      few: 'تسمح خطتك بـ {count} أجهزة في وقت واحد. سجّل الخروج من أحدها للمتابعة.',
      // many: Your plan allows {count} devices at once. Sign one out to continue.
      many: 'تسمح خطتك بـ {count} جهازًا في وقت واحد. سجّل الخروج من أحدها للمتابعة.',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: 'تسمح خطتك بـ {count} جهاز في وقت واحد. سجّل الخروج من أحدها للمتابعة.',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown: 'تسمح خطتك بعدد محدود من الأجهزة في وقت واحد. سجّل الخروج من أحدها للمتابعة.',
    // Signed out. Now sign in again.
    freed: 'تم تسجيل الخروج. سجّل الدخول الآن مرة أخرى.',
    // Loading your sessions…
    loading: 'جارٍ تحميل جلساتك…',
  },
  profile: {
    // Profile
    title: 'الملف الشخصي',
    // How you appear in PDF NOVA.
    description: 'كيف تظهر في PDF NOVA.',
    // Could not save your name.
    saveFailed: 'تعذّر حفظ اسمك.',
    // Saved.
    saved: 'تم الحفظ.',
    // Could not send the email.
    resendFailed: 'تعذّر إرسال البريد الإلكتروني.',
    // Verification email sent. Check your inbox.
    resent: 'تم إرسال بريد التحقق. تحقق من بريدك الوارد.',
    // Verified
    verified: 'موثَّق',
    // Not verified
    notVerified: 'غير موثَّق',
    // Send the verification email again
    resend: 'إرسال بريد التحقق مرة أخرى',
    // Email verification is not available yet because this site cannot send email.
    noMail: 'التحقق من البريد الإلكتروني غير متاح بعد لأن هذا الموقع لا يستطيع إرسال البريد الإلكتروني.',
    // Save name
    save: 'حفظ الاسم',
    // Saving…
    saving: 'جارٍ الحفظ…',
  },
  methods: {
    // Sign-in methods
    title: 'طرق تسجيل الدخول',
    // Ways you can sign in to this account.
    description: 'الطرق التي يمكنك بها تسجيل الدخول إلى هذا الحساب.',
    // Email and password
    emailPassword: 'البريد الإلكتروني وكلمة المرور',
    // Password
    passwordBadge: 'كلمة المرور',
    // Could not connect that account.
    connectFailed: 'تعذّر ربط ذلك الحساب.',
    // Could not disconnect that account.
    disconnectFailed: 'تعذّر فك ارتباط ذلك الحساب.',
    // This is your only way to sign in
    onlyOne: 'هذه هي طريقة تسجيل الدخول الوحيدة لديك',
    // Disconnect {provider}
    disconnectLabel: 'فك ارتباط {provider}',
    // Disconnect
    disconnect: 'فك الارتباط',
    // Disconnecting…
    disconnecting: 'جارٍ فك الارتباط…',
    // Connect another account
    connectAnother: 'ربط حساب آخر',
    // Only an account with the same verified email address can be connected.
    sameEmail: 'لا يمكن ربط سوى حساب له عنوان البريد الإلكتروني الموثَّق نفسه.',
  },
  security: {
    // Security
    title: 'الأمان',
    // Password and sign-in protection.
    description: 'كلمة المرور وحماية تسجيل الدخول.',
    // Could not change the password.
    changeFailed: 'تعذّر تغيير كلمة المرور.',
    // Password changed.
    changed: 'تم تغيير كلمة المرور.',
    // At least {min} characters. Avoid common passwords.
    passwordHint: '{min} من الأحرف على الأقل. تجنّب كلمات المرور الشائعة.',
    // Changing the password also signs out your other devices.
    othersSignedOut: 'يؤدي تغيير كلمة المرور أيضًا إلى تسجيل الخروج من أجهزتك الأخرى.',
    // Changing…
    changing: 'جارٍ التغيير…',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: 'تمت إضافة كلمة المرور. يمكنك الآن أيضًا تسجيل الدخول ببريدك الإلكتروني.',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro:
      'تسجّل الدخول عبر {via}، لذلك لا توجد كلمة مرور لهذا الحساب بعد. أضف واحدة لتتمكن أيضًا من تسجيل الدخول بعنوان بريدك الإلكتروني.',
    // a connected account
    viaFallback: 'حساب مرتبط',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint:
      '{min} من الأحرف على الأقل. تجنّب كلمات المرور الشائعة. حفاظًا على أمانك، يجب أن تكون قد سجّلت الدخول خلال آخر 10 دقائق.',
    // Add password
    submit: 'إضافة كلمة مرور',
    // Adding…
    pending: 'جارٍ الإضافة…',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst:
      'تحقق من عنوان بريدك الإلكتروني أولًا (راجع «{resend}» في ملفك الشخصي)، ثم عُد لإضافة كلمة مرور.',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail:
      'تتطلب إضافة كلمة مرور عنوان بريد إلكتروني موثَّقًا، ولا يستطيع هذا الموقع إرسال بريد التحقق بعد.',
  },
  deleteAccount: {
    // Delete account
    title: 'حذف الحساب',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description: 'يحذف حسابك وطرق تسجيل الدخول والجلسات نهائيًا. لا يمكن التراجع عن ذلك.',
    // Delete my account…
    open: 'حذف حسابي…',
    // Delete this account?
    dialogTitle: 'حذف هذا الحساب؟',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning:
      'سيؤدي هذا إلى حذف الحساب {email} نهائيًا. سيتم تسجيل خروجك من كل الأجهزة. ولا تتأثر الملفات الموجودة في متصفحك.',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword:
      'سجّلت الدخول دون كلمة مرور. حفاظًا على أمانك، لا يعمل هذا إلا إذا سجّلت الدخول خلال آخر 10 دقائق.',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint: 'تسجيل الدخول بخطوتين مفعّل: أدخل رمزًا من 6 أرقام من تطبيقك، أو أحد رموزك الاحتياطية.',
    // Deleting…
    deleting: 'جارٍ الحذف…',
    // Delete account
    confirm: 'حذف الحساب',
  },
};

export default accountForms;
