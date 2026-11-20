import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-errors.ts). Missing or '' keys fall back to English. */
const adminErrors: DeepPartial<WorkspaceMessages['admin-errors']> = {
  admin: {
    // Accounts are not set up.
    accountsOff: 'الحسابات غير مفعّلة.',
    // Sign in first.
    signIn: 'سجّل الدخول أولاً.',
    // For this action your sign-in must be less than {minutes} minutes old. Sign out, sign in again, then retry.
    signInAgain:
      'يتطلب هذا الإجراء تسجيل دخول لا يتجاوز عمره {minutes} دقيقة. سجّل الخروج ثم سجّل الدخول من جديد وأعد المحاولة.',
    // Turn on two-factor sign-in to use the admin dashboard.
    needs2fa: 'فعّل تسجيل الدخول بخطوتين لاستخدام لوحة الإدارة.',
    // Access denied.
    denied: 'تم رفض الوصول.',
    // Your admin role does not allow this.
    roleNotAllowed: 'دورك الإداري لا يسمح بهذا الإجراء.',
    // Request too large.
    tooLarge: 'الطلب كبير جداً.',
    // Expected JSON.
    expectedJson: 'المتوقع بيانات JSON.',
    // Expected a JSON object.
    expectedObject: 'المتوقع كائن JSON.',
    // Unknown action.
    unknownAction: 'إجراء غير معروف.',
    // Unknown payment.
    unknownPayment: 'دفعة غير معروفة.',
    // Give a reason for the refund.
    refundReason: 'اذكر سبب الاسترداد.',
    // Only a paid, not yet refunded payment can be refunded.
    refundNotPayable: 'لا يمكن استرداد إلا دفعة مدفوعة لم تُسترد بعد.',
    // Stripe is not configured.
    stripeOff: 'Stripe غير مهيّأ.',
    // Stripe refused the refund.
    stripeRefused: 'رفض Stripe عملية الاسترداد.',
    // Invalid path.
    invalidPath: 'مسار غير صالح.',
    // Slug: lowercase letters, digits and hyphens only (at most 80).
    slugInvalid: 'المعرّف (slug): أحرف صغيرة وأرقام وشرطات فقط (80 كحد أقصى).',
    // This page is not editable here.
    pageNotEditable: 'لا يمكن تعديل هذه الصفحة هنا.',
    // Unknown content type.
    unknownContentType: 'نوع محتوى غير معروف.',
    // Unknown language.
    unknownLanguage: 'لغة غير معروفة.',
    // Save a draft first.
    saveDraftFirst: 'احفظ مسودة أولاً.',
    // Nothing to change.
    nothingToChange: 'لا شيء لتغييره.',
    // Unknown tool.
    unknownTool: 'أداة غير معروفة.',
    // Unknown placement.
    unknownPlacement: 'موضع غير معروف.',
    // This setting has no operations.
    noOperations: 'لا توجد عمليات لهذا الإعداد.',
    // Unknown setting.
    unknownSetting: 'إعداد غير معروف.',
    // Invalid value.
    invalidValue: 'قيمة غير صالحة.',
    // No such ticket.
    noSuchTicket: 'التذكرة غير موجودة.',
    // Unknown status.
    unknownStatus: 'حالة غير معروفة.',
    // Unknown priority.
    unknownPriority: 'أولوية غير معروفة.',
    // Unknown category.
    unknownCategory: 'فئة غير معروفة.',
    // Choose an active admin who can answer tickets.
    chooseAssignee: 'اختر مشرفاً نشطاً يمكنه الرد على التذاكر.',
    // Enter the account email.
    enterEmail: 'أدخل البريد الإلكتروني للحساب.',
    // Unknown role.
    unknownRole: 'دور غير معروف.',
    // Missing member.
    missingMember: 'العضو مفقود.',
    // The last active Super Admin cannot be removed, disabled or demoted.
    lastSuperAdmin: 'لا يمكن إزالة آخر مشرف أعلى نشط أو تعطيله أو خفض دوره.',
    // No account uses this email. The person must sign up first.
    noAccountEmail: 'لا يوجد حساب بهذا البريد الإلكتروني. يجب أن يسجّل الشخص أولاً.',
    // This account has not confirmed its email address yet.
    emailUnconfirmed: 'لم يؤكّد هذا الحساب بريده الإلكتروني بعد.',
    // You cannot change your own access.
    cannotChangeOwn: 'لا يمكنك تغيير صلاحية وصولك بنفسك.',
    // This person is not on the admin team.
    notOnTeam: 'هذا الشخص ليس ضمن فريق الإدارة.',
    // No such user.
    noSuchUser: 'المستخدم غير موجود.',
    // You cannot suspend your own account.
    cannotSuspendSelf: 'لا يمكنك تعليق حسابك بنفسك.',
    // Only a Super Admin can suspend an admin.
    onlySuperSuspendAdmin: 'وحده المشرف الأعلى يمكنه تعليق مشرف.',
    // Only a Super Admin can sign out an admin.
    onlySuperRevokeAdmin: 'وحده المشرف الأعلى يمكنه تسجيل خروج مشرف.',
    // Give a reason for the suspension.
    suspendReason: 'اذكر سبب التعليق.',
    // Missing session.
    missingSession: 'الجلسة مفقودة.',
    // That session has already ended.
    sessionEnded: 'انتهت هذه الجلسة بالفعل.',
    // Unknown plan.
    unknownPlan: 'خطة غير معروفة.',
    // Give a reason for the plan change.
    planReason: 'اذكر سبب تغيير الخطة.',
    // {key}: expected true or false
    settingBool: '{key}: المتوقع true أو false',
    // {key}: expected a whole number from 0 to 100000, or empty
    settingCap: '{key}: المتوقع عدد صحيح من 0 إلى 100000، أو فارغ',
    // {key}: expected text
    settingText: '{key}: المتوقع نص',
    // {key}: expected an object
    settingObject: '{key}: المتوقع كائن',
    // {key}: bad tool id "{id}"
    settingToolId: '{key}: معرّف أداة غير صالح "{id}"',
    // {key}: expected a message per tool
    settingToolMessage: '{key}: المتوقع رسالة لكل أداة',
    // {key}: bad model id "{id}"
    settingModelId: '{key}: معرّف نموذج غير صالح "{id}"',
    // {key}: {model}: prices must be numbers from 0 to 1000
    settingPrices: '{key}: {model}: يجب أن تكون الأسعار أرقاماً من 0 إلى 1000',
    // {key}: enabled: expected true or false
    settingAdsEnabled: '{key}: enabled: المتوقع true أو false',
    // {key}: placements: expected an object
    settingPlacements: '{key}: placements: المتوقع كائن',
    // {key}: unknown placement "{name}"
    settingPlacement: '{key}: موضع غير معروف "{name}"',
    // {key}: {name}: enabled must be true or false
    settingPlacementEnabled: '{key}: {name}: يجب أن تكون enabled بقيمة true أو false',
    // {key}: {name}: the ad unit id is the number from AdSense (data-ad-slot, digits only)
    settingSlot: '{key}: {name}: معرّف وحدة الإعلان هو الرقم من AdSense (data-ad-slot، أرقام فقط)',
    // {key}: {name}: enter the ad unit id before switching it on
    settingSlotNeeded: '{key}: {name}: أدخل معرّف وحدة الإعلان قبل تفعيله',
    // {key}: unknown setting
    settingUnknown: '{key}: إعداد غير معروف',
    // Title: expected text.
    titleInvalid: 'العنوان: المتوقع نص.',
    // Title: at most {max} characters (now {length}).
    titleTooLong: 'العنوان: {max} حرفاً كحد أقصى (الآن {length}).',
    // Description: expected text.
    descriptionInvalid: 'الوصف: المتوقع نص.',
    // Description: at most {max} characters (now {length}).
    descriptionTooLong: 'الوصف: {max} حرفاً كحد أقصى (الآن {length}).',
    // Image URL: expected text.
    imageUrlInvalid: 'رابط الصورة: المتوقع نص.',
    // Image URL: at most {max} characters (now {length}).
    imageUrlTooLong: 'رابط الصورة: {max} حرفاً كحد أقصى (الآن {length}).',
    // H1: expected text.
    h1Invalid: 'H1: المتوقع نص.',
    // H1: at most {max} characters (now {length}).
    h1TooLong: 'H1: {max} حرفاً كحد أقصى (الآن {length}).',
    // Intro: expected text.
    introInvalid: 'المقدمة: المتوقع نص.',
    // Intro: at most {max} characters (now {length}).
    introTooLong: 'المقدمة: {max} حرفاً كحد أقصى (الآن {length}).',
    // Body: expected text.
    bodyInvalid: 'النص: المتوقع نص.',
    // Body: at most {max} characters (now {length}).
    bodyTooLong: 'النص: {max} حرفاً كحد أقصى (الآن {length}).',
    // How-to step {n}: expected text.
    howToStepInvalid: 'خطوة {n} من طريقة الاستخدام: المتوقع نص.',
    // How-to step {n}: at most {max} characters (now {length}).
    howToStepTooLong: 'خطوة {n} من طريقة الاستخدام: {max} حرفاً كحد أقصى (الآن {length}).',
    // FAQ {n} question: expected text.
    faqQuestionInvalid: 'سؤال {n} في الأسئلة الشائعة: المتوقع نص.',
    // FAQ {n} question: at most {max} characters (now {length}).
    faqQuestionTooLong: 'سؤال {n} في الأسئلة الشائعة: {max} حرفاً كحد أقصى (الآن {length}).',
    // FAQ {n} answer: expected text.
    faqAnswerInvalid: 'جواب {n} في الأسئلة الشائعة: المتوقع نص.',
    // FAQ {n} answer: at most {max} characters (now {length}).
    faqAnswerTooLong: 'جواب {n} في الأسئلة الشائعة: {max} حرفاً كحد أقصى (الآن {length}).',
    // {field}: expected text.
    homeTextInvalid: '{field}: المتوقع نص.',
    // {field}: at most {max} characters (now {length}).
    homeTextTooLong: '{field}: {max} حرفاً كحد أقصى (الآن {length}).',
    // Image URL: use an https:// address or a path on this site starting with "/".
    imageUrlBad: 'رابط الصورة: استخدم عنوان https:// أو مساراً في هذا الموقع يبدأ بـ "/".',
    // {field}: expected true or false.
    contentBool: '{field}: المتوقع true أو false.',
    // Expected an object.
    contentObject: 'المتوقع كائن.',
    // How-to: expected a list.
    howToList: 'طريقة الاستخدام: المتوقع قائمة.',
    // How-to: at most 12 steps.
    howToTooMany: 'طريقة الاستخدام: 12 خطوة كحد أقصى.',
    // FAQ: expected a list.
    faqList: 'الأسئلة الشائعة: المتوقع قائمة.',
    // FAQ {n}: both the question and the answer are required.
    faqBoth: 'السؤال {n}: السؤال والجواب كلاهما مطلوب.',
    // FAQ: at most 20 questions.
    faqTooMany: 'الأسئلة الشائعة: 20 سؤالاً كحد أقصى.',
    // Unknown homepage text "{key}".
    homeUnknown: 'نص غير معروف في الصفحة الرئيسية "{key}".',
    // Title is required.
    titleRequired: 'العنوان مطلوب.',
    // Description is required.
    descriptionRequired: 'الوصف مطلوب.',
    // Body is required.
    bodyRequired: 'النص مطلوب.',
    // You cannot delete your own account here. Use Account → Delete account.
    cannotDeleteSelf: 'لا يمكنك حذف حسابك من هنا. استخدم الحساب ← حذف الحساب.',
    // Remove this person from the admin team first.
    deleteAdminFirst: 'أزل هذا الشخص من فريق الإدارة أولًا.',
    // Give a reason for deleting the account.
    deleteReason: 'اذكر سبب حذف الحساب.',
    // This account has a running subscription. Cancel it in Stripe first, then delete the account.
    deleteHasSubscription: 'لدى هذا الحساب اشتراك جارٍ. ألغِه في Stripe أولًا، ثم احذف الحساب.',
    // Enter a valid email address.
    emailInvalid: 'أدخل عنوان بريد إلكتروني صالحًا.',
    // Give a reason for blocking the email.
    blockReason: 'اذكر سبب حظر البريد الإلكتروني.',
    // This email is not blocked.
    notBlocked: 'هذا البريد الإلكتروني غير محظور.',
  },
};

export default adminErrors;
