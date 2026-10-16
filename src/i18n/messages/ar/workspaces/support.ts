import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: 'المساعدة والدعم',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description:
      'تواصل مع فريق PDF NOVA: اطرح سؤالًا أو أبلغ عن مشكلة، وتابع الردود على طلبات الدعم الخاصة بك.',
    // Support ticket {ref}
    ticketTitle: 'طلب الدعم {ref}',
  },
  page: {
    // Help & Support
    eyebrow: 'المساعدة والدعم',
    // How can we help?
    heading: 'كيف يمكننا مساعدتك؟',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro: 'اطرح سؤالًا أو أخبرنا بمشكلة. لا حاجة إلى حساب: نرد عبر البريد الإلكتروني وعلى صفحة طلبك.',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured: 'نموذج الدعم غير متاح على هذا الموقع حاليًا. يُرجى مراسلتنا على {email} بدلًا من ذلك.',
    // Prefer email? Write to {email}.
    emailUs: 'تفضّل البريد الإلكتروني؟ راسلنا على {email}.',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy:
      'لا ترسل كلمات المرور أبدًا. أرفق مستندًا فقط إذا كان يساعدنا على فهم المشكلة، واحذف منه أولًا أي محتوى سري.',
  },
  form: {
    // Send a request
    title: 'إرسال طلب',
    // Name
    name: 'الاسم',
    // Email
    email: 'البريد الإلكتروني',
    // We reply to the email address of your account.
    emailAccount: 'نرد على عنوان البريد الإلكتروني لحسابك.',
    // Subject
    subject: 'العنوان',
    // Topic
    category: 'الموضوع',
    // Message
    message: 'الرسالة',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: 'ماذا فعلت، وماذا توقعت، وماذا حدث؟ حتى {max} حرف.',
    // Attachment (optional)
    attachment: 'مرفق (اختياري)',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: 'ملف واحد بصيغة PDF أو PNG أو JPEG أو TXT، حتى {size} ميغابايت.',
    // Leave this field empty
    honeypot: 'اترك هذا الحقل فارغًا',
    // Send request
    submit: 'إرسال الطلب',
    // Sending…
    sending: 'جارٍ الإرسال…',
    // Request sent
    successTitle: 'تم إرسال الطلب',
    // Your ticket number is {ref}.
    successRef: 'رقم طلبك هو {ref}.',
    // We sent a confirmation to {email}.
    successEmailed: 'أرسلنا تأكيدًا إلى {email}.',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed:
      'أرسلنا إلى {email} تأكيدًا يحتوي على رابط خاص بهذا الطلب. احتفظ بهذه الرسالة: الرابط هو وسيلتك لمتابعة المحادثة.',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail: 'تعذّر إرسال رسالة التأكيد الآن. يمكنك متابعة هذا الطلب في «طلبات الدعم الخاصة بي».',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail:
      'تعذّر إرسال رسالة التأكيد، لذلك لن تتلقى رابطًا لهذا الطلب. احتفظ بهذا الرقم واذكره إذا راسلتنا على {email}.',
    // Could not reach the server. Check your connection and try again.
    networkError: 'تعذّر الوصول إلى الخادم. تحقّق من اتصالك وحاول مرة أخرى.',
    // Open the ticket
    viewTicket: 'فتح الطلب',
    // Send another request
    another: 'إرسال طلب آخر',
  },
  categories: {
    // General question
    general: 'سؤال عام',
    // A PDF tool
    pdf_tool: 'إحدى أدوات PDF',
    // File conversion
    conversion: 'تحويل الملفات',
    // AI features
    ai: 'ميزات الذكاء الاصطناعي',
    // Account and sign-in
    account: 'الحساب وتسجيل الدخول',
    // Billing
    billing: 'الفوترة',
    // Payment
    payment: 'الدفع',
    // Refund
    refund: 'استرداد المبلغ',
    // Bug report
    bug: 'الإبلاغ عن خطأ',
    // Feature request
    feature: 'اقتراح ميزة',
    // Other
    other: 'أخرى',
  },
  statuses: {
    // Open
    open: 'مفتوح',
    // In progress
    in_progress: 'قيد المعالجة',
    // Waiting for your reply
    waiting_customer: 'بانتظار ردّك',
    // Resolved
    resolved: 'تم الحل',
    // Closed
    closed: 'مغلق',
  },
  list: {
    // My support tickets
    title: 'طلبات الدعم الخاصة بي',
    // You have not opened any support tickets yet.
    empty: 'لم تفتح أي طلب دعم بعد.',
    // {signIn} to see the support tickets of your account.
    signIn: '{signIn} لعرض طلبات الدعم الخاصة بحسابك.',
    // Sign in
    signInLink: 'سجّل الدخول',
  },
  ticket: {
    // Help & Support
    back: 'المساعدة والدعم',
    // Opened {date}
    opened: 'فُتح في {date}',
    // Topic
    category: 'الموضوع',
    // Status
    status: 'الحالة',
    // Conversation
    conversation: 'المحادثة',
    // You
    you: 'أنت',
    // PDF NOVA support
    team: 'دعم PDF NOVA',
    // Attachment
    attachment: 'مرفق',
    // Your reply
    replyLabel: 'ردّك',
    // Send reply
    send: 'إرسال الرد',
    // Sending…
    sending: 'جارٍ الإرسال…',
    // Reply sent.
    sent: 'تم إرسال الرد.',
    // Replying reopens the ticket.
    reopenNote: 'الرد يعيد فتح الطلب.',
    // Close ticket
    close: 'إغلاق الطلب',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: 'هل تريد إغلاق هذا الطلب؟ يمكنك الرد لاحقًا لإعادة فتحه.',
    // This ticket is closed. Reply to reopen it.
    closed: 'هذا الطلب مغلق. ردّ عليه لإعادة فتحه.',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote: 'هذه الصفحة خاصة: يمكن لأي شخص لديه رابطها قراءة هذا الطلب والرد عليه. لا تشارك الرابط.',
  },
  accountCard: {
    // Help & Support
    title: 'المساعدة والدعم',
    // Questions, problems and your support tickets
    description: 'الأسئلة والمشكلات وطلبات الدعم الخاصة بك',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: 'تواصل مع فريق PDF NOVA وتابع الردود على طلباتك.',
    // Open Help & Support
    link: 'فتح المساعدة والدعم',
  },
  email: {
    // We received your request {ref}
    confirmSubject: 'استلمنا طلبك {ref}',
    // We received your request
    confirmHeading: 'استلمنا طلبك',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody:
      'شكرًا لتواصلك مع PDF NOVA. رقم طلبك هو {ref} («{subject}»). سنرد عبر البريد الإلكتروني وعلى صفحة الطلب.',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest:
      'الزر أدناه هو رابطك الخاص بهذا الطلب. احتفظ بهذه الرسالة ولا تعِد توجيهها: يمكن لأي شخص لديه الرابط قراءة الطلب والرد عليه.',
    // Open your ticket
    open: 'فتح طلبك',
    // New reply to your request {ref}
    replySubject: 'رد جديد على طلبك {ref}',
    // The PDF NOVA team replied
    replyHeading: 'ردّ فريق PDF NOVA',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: 'رد على طلبك {ref} («{subject}»):',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: 'للرد، افتح الرابط الخاص الموجود في رسالة تأكيد الطلب {ref}.',
    // If the button does not work, copy this link into your browser:
    linkFallback: 'إذا لم يعمل الزر، انسخ هذا الرابط في متصفحك:',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: 'تتعلق هذه الرسالة بطلب الدعم الخاص بك على موقع PDF NOVA ({url}).',
  },
};

export default support;
