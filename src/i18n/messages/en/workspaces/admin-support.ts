/**
 * Admin dashboard module strings (see admin.ts for the shared ones): Support tickets.
 * Ticket statuses are in admin.ts (`ticketStatus`), topic names in the customer `support` namespace.
 */
const adminSupport = {
  priorities: {
    low: 'low',
    normal: 'normal',
    high: 'high',
    urgent: 'urgent',
  },
  list: {
    title: 'Support',
    intro:
      'Tickets from the Help & Support form. Customers never see internal notes; message text is not written to the audit log.',
    search: 'Search',
    searchPlaceholder: 'Reference, email or subject',
    status: 'Status',
    priority: 'Priority',
    category: 'Category',
    assignee: 'Assignee',
    /** First option of every filter. */
    all: 'All',
    unassigned: 'Unassigned',
    apply: 'Apply',
    /** Table columns. */
    head: ['Ticket', 'Customer', 'Status', 'Priority', 'Category', 'Assignee', 'Created', 'Updated'],
    empty: 'No tickets match.',
    /** Shown after the customer name when the ticket came from a visitor without an account. */
    guestSuffix: ' · guest',
  },
  ticket: {
    /** {priority} is the priority name; {category} the topic. */
    priorityLine: '{priority} priority · {category}',
    reopen: 'Reopen',
    closeTicket: 'Close ticket',
    closeConfirm: 'Close this ticket? The customer can still reply, which reopens it.',
    conversation: 'Conversation',
    /** {name} is the customer's name. */
    customerAuthor: '{name} (customer)',
    staff: 'Staff',
    internalNote: 'Internal note',
    emailSent: 'email sent',
    emailFailed: 'email failed',
    emailNotConfigured: 'email not configured',
    /** {name} file name, {mime} file type, {kb} size in KB. */
    attachment: 'Attachment: {name} ({mime}, {kb} KB)',
    replyTitle: 'Reply to the customer',
    sendReply: 'Send reply',
    reply: 'Reply',
    statusAfterReply: 'Status after the reply',
    /** {email} is the customer's email address. */
    emailedTo: 'Emailed to {email}.',
    emailedToGuest:
      'Emailed to {email} (guest: the email contains the reply; they answer through their private link).',
    noteTitle: 'Internal note',
    addNote: 'Add note',
    noteLabel: 'Note (never shown to the customer)',
    readOnly: 'Your role can read tickets but not answer them.',
    customer: 'Customer',
    name: 'Name',
    email: 'Email',
    account: 'Account',
    openUser: 'Open user',
    guestAccount: 'Guest (private link)',
    accountDeleted: 'Account deleted',
    language: 'Language',
    createdUpdated: 'Created · updated',
    lastMessages: 'Last customer · staff message',
    closed: 'Closed',
    ticketCard: 'Ticket',
    save: 'Save',
  },
};

export default adminSupport;
