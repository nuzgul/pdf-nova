import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-support.ts). Missing or '' keys fall back to English. */
const adminSupport: DeepPartial<WorkspaceMessages['admin-support']> = {
  priorities: {
    // low
    low: 'basse',
    // normal
    normal: 'normale',
    // high
    high: 'haute',
    // urgent
    urgent: 'urgente',
  },
  list: {
    // Support
    title: 'Support',
    // Tickets from the Help & Support form. Customers never see internal notes; message text is not written to the audit log.
    intro:
      "Tickets du formulaire Aide et support. Les clients ne voient jamais les notes internes ; le texte des messages n'est pas écrit dans le journal d'audit.",
    // Search
    search: 'Recherche',
    // Reference, email or subject
    searchPlaceholder: 'Référence, e-mail ou objet',
    // Status
    status: 'Statut',
    // Priority
    priority: 'Priorité',
    // Category
    category: 'Catégorie',
    // Assignee
    assignee: 'Responsable',
    // All
    all: 'Tous',
    // Unassigned
    unassigned: 'Non assigné',
    // Apply
    apply: 'Appliquer',
    head: [
      // Ticket
      'Ticket',
      // Customer
      'Client',
      // Status
      'Statut',
      // Priority
      'Priorité',
      // Category
      'Catégorie',
      // Assignee
      'Responsable',
      // Created
      'Créé',
      // Updated
      'Mis à jour',
    ],
    // No tickets match.
    empty: 'Aucun ticket ne correspond.',
    //  · guest
    guestSuffix: ' · invité',
  },
  ticket: {
    // {priority} priority · {category}
    priorityLine: 'Priorité {priority} · {category}',
    // Reopen
    reopen: 'Rouvrir',
    // Close ticket
    closeTicket: 'Fermer le ticket',
    // Close this ticket? The customer can still reply, which reopens it.
    closeConfirm: 'Fermer ce ticket ? Le client peut encore répondre, ce qui le rouvre.',
    // Conversation
    conversation: 'Conversation',
    // {name} (customer)
    customerAuthor: '{name} (client)',
    // Staff
    staff: 'Équipe',
    // Internal note
    internalNote: 'Note interne',
    // email sent
    emailSent: 'e-mail envoyé',
    // email failed
    emailFailed: "échec de l'e-mail",
    // email not configured
    emailNotConfigured: 'e-mail non configuré',
    // Attachment: {name} ({mime}, {kb} KB)
    attachment: 'Pièce jointe : {name} ({mime}, {kb} Ko)',
    // Reply to the customer
    replyTitle: 'Répondre au client',
    // Send reply
    sendReply: 'Envoyer la réponse',
    // Reply
    reply: 'Réponse',
    // Status after the reply
    statusAfterReply: 'Statut après la réponse',
    // Emailed to {email}.
    emailedTo: 'Envoyé par e-mail à {email}.',
    // Emailed to {email} (guest: the email contains the reply; they answer through their private link).
    emailedToGuest:
      "Envoyé par e-mail à {email} (invité : l'e-mail contient la réponse ; il répond via son lien privé).",
    // Internal note
    noteTitle: 'Note interne',
    // Add note
    addNote: 'Ajouter la note',
    // Note (never shown to the customer)
    noteLabel: 'Note (jamais visible par le client)',
    // Your role can read tickets but not answer them.
    readOnly: 'Votre rôle peut lire les tickets mais pas y répondre.',
    // Customer
    customer: 'Client',
    // Name
    name: 'Nom',
    // Email
    email: 'E-mail',
    // Account
    account: 'Compte',
    // Open user
    openUser: "Ouvrir l'utilisateur",
    // Guest (private link)
    guestAccount: 'Invité (lien privé)',
    // Account deleted
    accountDeleted: 'Compte supprimé',
    // Language
    language: 'Langue',
    // Created · updated
    createdUpdated: 'Créé · mis à jour',
    // Last customer · staff message
    lastMessages: 'Dernier message client · équipe',
    // Closed
    closed: 'Fermé',
    // Ticket
    ticketCard: 'Ticket',
    // Save
    save: 'Enregistrer',
  },
};

export default adminSupport;
