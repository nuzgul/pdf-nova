import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-overview.ts). Missing or '' keys fall back to English. */
const adminOverview: DeepPartial<WorkspaceMessages['admin-overview']> = {
  dashboard: {
    // Dashboard
    title: 'Tableau de bord',
    // Live numbers from the accounts database and server telemetry. Usage telemetry started {since}; earlier history was never collected.
    intro:
      'Chiffres en direct issus de la base des comptes et de la télémétrie du serveur. La télémétrie d’usage a démarré {since} ; l’historique antérieur n’a jamais été collecté.',
    // with this release (no data yet)
    sinceNone: 'avec cette version (pas encore de données)',
    range: {
      // 7d
      '7d': '7 j',
      // 30d
      '30d': '30 j',
      // 90d
      '90d': '90 j',
    },
    hero: {
      // PDF NOVA, {accent}
      title: 'PDF NOVA, {accent}',
      // at a glance
      accent: 'en un coup d’œil',
      // Last {range}
      period: 'Derniers {range}',
      // new users
      newUsers: 'nouveaux utilisateurs',
      // revenue
      revenue: 'de revenus',
      // server jobs
      serverJobs: 'tâches serveur',
      // Nothing needs your attention right now.
      calm: 'Rien ne demande votre attention pour le moment.',
      attention: {
        // one: {count} thing needs your attention
        one: '{count} point demande votre attention',
        // other: {count} things need your attention
        other: '{count} points demandent votre attention',
      },
      // Reply to tickets
      openSupport: 'Répondre aux tickets',
      // View traffic
      openAnalytics: 'Voir le trafic',
      // Recent admin activity
      activityTitle: 'Activité admin récente',
      // View all
      activityAll: 'Tout voir',
      // No admin actions recorded yet.
      activityEmpty: 'Aucune action admin enregistrée pour l’instant.',
      // accounts
      accounts: 'comptes',
      // Accounts by plan: {list}
      planChart: 'Comptes par offre : {list}',
    },
    alerts: {
      waiting: {
        // one: {count} support ticket waiting for a reply (Support).
        one: '{count} ticket de support en attente de réponse (Support).',
        // other: {count} support tickets waiting for a reply (Support).
        other: '{count} tickets de support en attente de réponse (Support).',
      },
      // AI tools are switched off (Settings).
      aiOff: 'Les outils d’IA sont désactivés (Paramètres).',
      // Server processing is switched off (Settings).
      processingOff: 'Le traitement sur le serveur est désactivé (Paramètres).',
      // New sign-ups are paused (Settings).
      signupsPaused: 'Les nouvelles inscriptions sont suspendues (Paramètres).',
      // {count} tool(s) in maintenance (PDF Tools).
      toolsMaintenance: '{count} outil(s) en maintenance (Outils PDF).',
      // Server job error rate {pct}.
      jobsErrorRate: 'Taux d’erreur des tâches serveur : {pct}.',
      // AI error rate {pct}.
      aiErrorRate: 'Taux d’erreur de l’IA : {pct}.',
    },
    users: {
      // Users
      heading: 'Utilisateurs',
      // Registered
      registered: 'Inscrits',
      // {verified} verified · {twoFactor} with 2FA
      registeredHint: '{verified} vérifiés · {twoFactor} avec 2FA',
      // New ({range})
      newInRange: 'Nouveaux ({range})',
      // Signed in ({range})
      signedIn: 'Connectés ({range})',
      // Accounts with a session used in the range
      signedInHint: 'Comptes ayant utilisé une session sur la période',
      // Suspended
      suspended: 'Suspendus',
      // New registrations per day
      registrationsTitle: 'Nouvelles inscriptions par jour',
      // Registrations
      registrationsChart: 'Inscriptions',
      // Accounts by plan
      byPlanTitle: 'Comptes par offre',
      // Lifetime
      lifetime: 'À vie',
      // not offered yet
      notOffered: 'pas encore proposé',
      // Plans are the stored account plan. No payment provider is connected, so paid plans here were granted manually.
      plansNote:
        'Les offres sont celles enregistrées sur le compte. Aucun prestataire de paiement n’est connecté : les offres payantes ci-dessus ont été attribuées manuellement.',
    },
    business: {
      // Business
      heading: 'Activité commerciale',
      // Revenue ({range})
      revenue: 'Revenus ({range})',
      // net {net} · {failed} failed
      revenueHint: 'net {net} · {failed} échecs',
      // MRR
      mrr: 'MRR',
      // ARR {arr}
      mrrHint: 'ARR {arr}',
      // Active subscriptions
      activeSubs: 'Abonnements actifs',
      // {canceling} cancelling · {canceled} ended
      activeSubsHint: '{canceling} en cours d’annulation · {canceled} terminés',
      // Lifetime customers
      lifetimeCustomers: 'Clients à vie',
      // Paying accounts
      paying: 'Comptes payants',
      // {paying} of {total} accounts
      payingHint: '{paying} sur {total} comptes',
      // Stripe is not configured yet, so these stay at zero. See {link}.
      stripeOff: 'Stripe n’est pas encore configuré, ces valeurs restent donc à zéro. Voir {link}.',
      // Subscriptions & billing
      stripeLink: 'Abonnements et facturation',
    },
    ops: {
      // Operations & AI
      heading: 'Opérations et IA',
      // Server jobs ({range})
      serverJobs: 'Tâches serveur ({range})',
      // {failed} failed · avg {avg}
      jobsHint: '{failed} échecs · moy. {avg}',
      // AI requests ({range})
      aiRequests: 'Requêtes IA ({range})',
      // AI tokens
      aiTokens: 'Jetons IA',
      // {input} in · {output} out
      aiTokensHint: '{input} en entrée · {output} en sortie',
      // AI cost
      aiCost: 'Coût de l’IA',
      // see AI & APIs
      aiCostValue: 'voir IA et API',
      // Estimates use the prices you enter
      aiCostHint: 'Les estimations utilisent les prix que vous saisissez',
      // Server jobs per day (errors in red)
      jobsChartTitle: 'Tâches serveur par jour (erreurs en rouge)',
      // Server jobs
      jobsChart: 'Tâches serveur',
      // AI requests per day (errors in red)
      aiChartTitle: 'Requêtes IA par jour (erreurs en rouge)',
      // AI requests
      aiChart: 'Requêtes IA',
      // Browser tools (merge, split, edit…) run on the visitor's device and send no telemetry, so they are not counted here.
      footnote:
        'Les outils du navigateur (fusion, découpage, édition…) s’exécutent sur l’appareil du visiteur et n’envoient aucune télémétrie : ils ne sont donc pas comptés ici.',
    },
  },
  users: {
    // Users
    title: 'Utilisateurs',
    // Search runs on the server; passwords, OAuth tokens and documents are never shown.
    intro:
      'La recherche s’exécute sur le serveur ; les mots de passe, jetons OAuth et documents ne sont jamais affichés.',
    // Search
    search: 'Recherche',
    // Email, name or user id
    searchPlaceholder: 'E-mail, nom ou identifiant',
    // Plan
    plan: 'Offre',
    // All
    all: 'Toutes',
    // Status
    status: 'Statut',
    // Active
    statusActive: 'Actif',
    // Suspended
    statusSuspended: 'Suspendu',
    // Email not verified
    statusUnverified: 'E-mail non vérifié',
    // Registered since
    since: 'Inscrit depuis',
    // Apply
    apply: 'Appliquer',
    head: {
      // User
      user: 'Utilisateur',
      // Plan
      plan: 'Offre',
      // Status
      status: 'Statut',
      // Security
      security: 'Sécurité',
      // Registered
      registered: 'Inscription',
      // Last activity
      lastActivity: 'Dernière activité',
    },
    // No users match.
    empty: 'Aucun utilisateur ne correspond.',
    // Verified
    verified: 'Vérifié',
    // Unverified
    unverified: 'Non vérifié',
    // 2FA on
    twoFactorOn: '2FA activée',
    // People can delete their own account (Account page → Delete account). A Super Admin can also delete an account from its page.
    footnote:
      'Chacun peut supprimer son propre compte (page Compte → Supprimer le compte). Un super administrateur peut aussi supprimer un compte depuis sa page.',
    blocked: {
      // Blocked emails
      title: 'E-mails bloqués',
      // A blocked address cannot sign up (email or Google/Microsoft/Facebook) and no account can switch to it. Blocking also suspends the account that uses it; unblocking does not reactivate it.
      intro:
        'Une adresse bloquée ne peut pas s’inscrire (par e-mail ou Google/Microsoft/Facebook) et aucun compte ne peut passer à cette adresse. Le blocage suspend aussi le compte qui l’utilise ; le déblocage ne le réactive pas.',
      // Email to block
      email: 'E-mail à bloquer',
      // Reason (kept in the audit log)
      reason: 'Motif (conservé dans le journal d’audit)',
      // Block email
      submit: 'Bloquer l’e-mail',
      head: [
        // Email
        'E-mail',
        // Reason
        'Motif',
        // Blocked by
        'Bloqué par',
        // Date
        'Date',
        // Actions
        'Actions',
      ],
      // Unblock
      unblock: 'Débloquer',
      // Unblock {email}? It can be used to sign up again (a suspended account stays suspended).
      unblockConfirm:
        'Débloquer {email} ? Cette adresse pourra de nouveau servir à s’inscrire (un compte suspendu reste suspendu).',
      // No blocked emails.
      empty: 'Aucun e-mail bloqué.',
    },
  },
  user: {
    // Users
    back: 'Utilisateurs',
    // No name
    noName: 'Sans nom',
    // {name} · user id {id}
    intro: '{name} · identifiant {id}',
    // Sign out everywhere
    signOutAll: 'Déconnecter partout',
    // Resync from Stripe
    resyncStripe: 'Resynchroniser depuis Stripe',
    // Re-read the subscriptions of {email} from Stripe and recompute the plan?
    resyncConfirm: 'Relire les abonnements de {email} depuis Stripe et recalculer la formule ?',
    signOutAllConfirm: {
      // one: End all {count} active session of {email}?
      one: 'Terminer la {count} session active de {email} ?',
      // other: End all {count} active sessions of {email}?
      other: 'Terminer les {count} sessions actives de {email} ?',
    },
    // Reactivate
    reactivate: 'Réactiver',
    // Allow {email} to sign in again?
    reactivateConfirm: 'Autoriser {email} à se reconnecter ?',
    verifyEmail: 'Vérifier l’e-mail',
    verifyEmailConfirm: 'Marquer {email} comme vérifié sans le lien envoyé par e-mail ?',
    makePro: 'Passer en Pro',
    makeProConfirm: 'Offrir Pro à {email} ? C’est un accord manuel, pas un paiement.',
    stopPro: 'Arrêter Pro',
    stopProConfirm:
      'Retirer le Pro offert à {email} ? Un abonnement Stripe payé n’est pas annulé ici (voir Abonnements).',
    // Suspend
    suspend: 'Suspendre',
    // Suspend {email}? They are signed out everywhere and cannot sign in until reactivated.
    suspendConfirm:
      'Suspendre {email} ? Le compte est déconnecté partout et ne peut plus se connecter tant qu’il n’est pas réactivé.',
    // Reason (kept in the audit log)
    suspendReason: 'Motif (conservé dans le journal d’audit)',
    // Block email
    blockEmail: 'Bloquer l’e-mail',
    // Block {email}? The account is suspended and this address can never sign up again until unblocked.
    blockEmailConfirm:
      'Bloquer {email} ? Le compte est suspendu et cette adresse ne pourra plus jamais s’inscrire tant qu’elle n’est pas débloquée.',
    // Unblock email
    unblockEmail: 'Débloquer l’e-mail',
    // Unblock {email}? The account stays suspended until you reactivate it.
    unblockEmailConfirm: 'Débloquer {email} ? Le compte reste suspendu jusqu’à ce que vous le réactiviez.',
    // Email blocked
    emailBlocked: 'E-mail bloqué',
    // Delete account
    delete: 'Supprimer le compte',
    // Delete {email} for good? The account, its sessions and sign-in methods are erased; payments stay in Subscriptions for accounting. This cannot be undone.
    deleteConfirm:
      'Supprimer définitivement {email} ? Le compte, ses sessions et ses moyens de connexion sont effacés ; les paiements restent dans Abonnements pour la comptabilité. Cette action est irréversible.',
    // Reason (kept in the audit log)
    deleteReason: 'Motif (conservé dans le journal d’audit)',
    account: {
      // Account
      title: 'Compte',
      // Status
      status: 'Statut',
      // Active
      active: 'Actif',
      // Suspended
      suspended: 'Suspendu',
      // Email
      email: 'E-mail',
      // Verified
      verified: 'Vérifié',
      // Not verified
      notVerified: 'Non vérifié',
      // Sign-in methods
      signInMethods: 'Méthodes de connexion',
      // Two-factor
      twoFactor: 'Double authentification',
      // On
      on: 'Activée',
      // Off
      off: 'Désactivée',
      // Registered
      registered: 'Inscription',
      // Last activity
      lastActivity: 'Dernière activité',
      // Admin role
      adminRole: 'Rôle d’administration',
    },
    plan: {
      // Plan & quotas
      title: 'Offre et quotas',
      // Subscription {product}: {status}
      subscription: 'Abonnement {product} : {status}',
      // (cancels at period end)
      cancelsAtEnd: '(s’arrête à la fin de la période)',
      // period ends {date}
      periodEnds: 'fin de période le {date}',
      // ,
      comma: ', ',
      // Lifetime purchase (paid through Stripe)
      lifetime: 'Achat à vie (payé via Stripe)',
      // Complimentary plan granted by an admin
      grant: 'Offre gratuite attribuée par un administrateur',
      // No paid plan
      none: 'Aucune offre payante',
      // {payments}, last {amount} {status}
      payments: '{payments}, dernier : {amount} {status}',
      paymentCount: {
        // one: {count} payment
        one: '{count} paiement',
        // other: {count} payments
        other: '{count} paiements',
      },
      // AI tokens this month
      aiMonth: 'Jetons IA ce mois-ci',
      // {used} of {limit}
      aiMonthValue: '{used} sur {limit}',
      // Server file size
      fileSize: 'Taille de fichier serveur',
      // {mb} MB
      fileSizeValue: '{mb} Mo',
      // Sessions
      sessions: 'Sessions',
      // Unlimited
      unlimited: 'Illimité',
      // AI requests (30 d)
      ai30d: 'Requêtes IA (30 j)',
      // Server jobs (30 d)
      jobs30d: 'Tâches serveur (30 j)',
      // Plan: make Pro / Enterprise or back to Free (Super Admin, audited)
      grantTitle: 'Offre : passer en Pro / Enterprise ou revenir à Free (super administrateur, audité)',
      // This is a free grant, not a payment. Free removes the grant only: a paid Stripe subscription keeps its plan until it is cancelled.
      grantHint:
        'Il s’agit d’une offre gratuite, pas d’un paiement. Free retire seulement l’offre gratuite : un abonnement Stripe payé garde son offre jusqu’à son annulation.',
      // Set plan
      setPlan: 'Définir l’offre',
      // Change this account's plan? This is a manual grant, not a payment.
      setPlanConfirm:
        'Changer l’offre de ce compte ? Il s’agit d’une attribution manuelle, pas d’un paiement.',
      // Plan
      planField: 'Offre',
      // Reason
      reasonField: 'Motif',
    },
    sessions: {
      // Active sessions ({count})
      title: 'Sessions actives ({count})',
      head: {
        // Device
        device: 'Appareil',
        // Last active
        lastActive: 'Dernière activité',
      },
      // No active sessions.
      empty: 'Aucune session active.',
      // IP hidden
      ipHidden: 'IP masquée',
      // End
      end: 'Terminer',
      // End this session?
      endConfirm: 'Terminer cette session ?',
    },
    // Admins cannot open a user's documents, drives or account (no impersonation). PDF NOVA does not store documents: browser tools never upload them and server tools delete them after each request.
    footnote:
      'Les administrateurs ne peuvent pas ouvrir les documents, les disques ni le compte d’un utilisateur (pas d’usurpation d’identité). PDF NOVA ne stocke pas de documents : les outils du navigateur ne les envoient jamais et les outils serveur les suppriment après chaque requête.',
  },
};

export default adminOverview;
