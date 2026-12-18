import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-support.ts). Missing or '' keys fall back to English. */
const adminSupport: DeepPartial<WorkspaceMessages['admin-support']> = {
  priorities: {
    // low
    low: 'منخفضة',
    // normal
    normal: 'عادية',
    // high
    high: 'عالية',
    // urgent
    urgent: 'عاجلة',
  },
  list: {
    // Support
    title: 'الدعم',
    // Tickets from the Help & Support form. Customers never see internal notes; message text is not written to the audit log.
    intro:
      'التذاكر الواردة من نموذج المساعدة والدعم. لا يرى العملاء الملاحظات الداخلية أبدًا، ولا يُكتب نص الرسائل في سجل التدقيق.',
    // Search
    search: 'بحث',
    // Reference, email or subject
    searchPlaceholder: 'المرجع أو البريد الإلكتروني أو الموضوع',
    // Status
    status: 'الحالة',
    // Priority
    priority: 'الأولوية',
    // Category
    category: 'الفئة',
    // Assignee
    assignee: 'المسؤول',
    // All
    all: 'الكل',
    // Unassigned
    unassigned: 'غير مُسنَد',
    // Apply
    apply: 'تطبيق',
    head: [
      // Ticket
      'التذكرة',
      // Customer
      'العميل',
      // Status
      'الحالة',
      // Priority
      'الأولوية',
      // Category
      'الفئة',
      // Assignee
      'المسؤول',
      // Created
      'تاريخ الإنشاء',
      // Updated
      'آخر تحديث',
    ],
    // No tickets match.
    empty: 'لا توجد تذاكر مطابقة.',
    //  · guest
    guestSuffix: ' · زائر',
  },
  ticket: {
    // {priority} priority · {category}
    priorityLine: 'أولوية {priority} · {category}',
    // Reopen
    reopen: 'إعادة فتح',
    // Close ticket
    closeTicket: 'إغلاق التذكرة',
    // Close this ticket? The customer can still reply, which reopens it.
    closeConfirm: 'هل تريد إغلاق هذه التذكرة؟ يمكن للعميل الرد عليها، وسيؤدي ذلك إلى إعادة فتحها.',
    // Conversation
    conversation: 'المحادثة',
    // {name} (customer)
    customerAuthor: '{name} (عميل)',
    // Staff
    staff: 'الفريق',
    // Internal note
    internalNote: 'ملاحظة داخلية',
    // email sent
    emailSent: 'أُرسل البريد',
    // email failed
    emailFailed: 'فشل إرسال البريد',
    // email not configured
    emailNotConfigured: 'البريد غير مُهيَّأ',
    // Attachment: {name} ({mime}, {kb} KB)
    attachment: 'مرفق: {name} ({mime}، {kb} ك.ب)',
    // Reply to the customer
    replyTitle: 'الرد على العميل',
    // Send reply
    sendReply: 'إرسال الرد',
    // Reply
    reply: 'الرد',
    // Status after the reply
    statusAfterReply: 'الحالة بعد الرد',
    // Emailed to {email}.
    emailedTo: 'أُرسل بالبريد الإلكتروني إلى {email}.',
    // Emailed to {email} (guest: the email contains the reply; they answer through their private link).
    emailedToGuest:
      'أُرسل بالبريد الإلكتروني إلى {email} (زائر: يحتوي البريد على الرد، ويجيب عبر رابطه الخاص).',
    // Internal note
    noteTitle: 'ملاحظة داخلية',
    // Add note
    addNote: 'إضافة الملاحظة',
    // Note (never shown to the customer)
    noteLabel: 'ملاحظة (لا تظهر للعميل أبدًا)',
    // Your role can read tickets but not answer them.
    readOnly: 'يمكن لدورك قراءة التذاكر ولكن لا يمكنه الرد عليها.',
    // Customer
    customer: 'العميل',
    // Name
    name: 'الاسم',
    // Email
    email: 'البريد الإلكتروني',
    // Account
    account: 'الحساب',
    // Open user
    openUser: 'فتح المستخدم',
    // Guest (private link)
    guestAccount: 'زائر (رابط خاص)',
    // Account deleted
    accountDeleted: 'الحساب محذوف',
    // Language
    language: 'اللغة',
    // Created · updated
    createdUpdated: 'الإنشاء · التحديث',
    // Last customer · staff message
    lastMessages: 'آخر رسالة من العميل · من الفريق',
    // Closed
    closed: 'تاريخ الإغلاق',
    // Ticket
    ticketCard: 'التذكرة',
    // Save
    save: 'حفظ',
  },
};

export default adminSupport;
