import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-system.ts). Missing or '' keys fall back to English. */
const adminSystem: DeepPartial<WorkspaceMessages['admin-system']> = {
  audit: {
    // Audit log
    title: 'Journal d’audit',
    // Every admin change and every refused admin request. The log is append-only: the database refuses edits and deletions.
    intro:
      'Chaque modification faite par un administrateur et chaque requête d’administration refusée. Le journal est en ajout seul : la base de données refuse toute modification et toute suppression.',
    // Action starts with
    actionStartsWith: 'L’action commence par',
    // Admin email
    adminEmail: 'E-mail de l’administrateur',
    // Apply
    apply: 'Appliquer',
    head: {
      // Time
      time: 'Heure',
      // Admin
      admin: 'Administrateur',
      // Action
      action: 'Action',
      // Target
      target: 'Cible',
      // Result
      result: 'Résultat',
      // Summary
      summary: 'Résumé',
    },
    // No admin activity yet.
    empty: 'Aucune activité d’administration pour l’instant.',
    result: {
      // ok
      ok: 'ok',
      // denied
      denied: 'refusé',
      // error
      error: 'erreur',
    },
    // Refused: needs {permission}
    refused: 'Refusé : nécessite {permission}',
    actions: {
      // Suspend account
      'user.suspend': 'Suspension du compte',
      // Reactivate account
      'user.reactivate': 'Réactivation du compte',
      // Sign out one session
      'user.sessions.revoke': 'Déconnexion d’une session',
      // Sign out all sessions
      'user.sessions.revoke-all': 'Déconnexion de toutes les sessions',
      // Change plan
      'user.plan.set': 'Changement de formule',
      // Delete account
      'user.delete': 'Suppression du compte',
      // Block email
      'email.block': 'Blocage d’e-mail',
      // Unblock email
      'email.unblock': 'Déblocage d’e-mail',
      // First Super Admin created
      'team.bootstrap': 'Premier Super Admin créé',
      // Grant admin role
      'team.grant': 'Attribution d’un rôle d’administration',
      // Disable admin access
      'team.disable': 'Accès d’administration désactivé',
      // Re-enable admin access
      'team.enable': 'Accès d’administration réactivé',
      // Remove from admin team
      'team.remove': 'Retrait de l’équipe d’administration',
      // Refund
      'billing.refund': 'Remboursement',
      // Stripe check (run now)
      'billing.reconcile': 'Vérification Stripe (lancée à la main)',
      // Resync from Stripe
      'billing.resync': 'Resynchronisation depuis Stripe',
      // Save content draft
      'content.save': 'Enregistrement d’un brouillon de contenu',
      // Publish content
      'content.publish': 'Publication de contenu',
      // Reply to ticket
      'support.reply': 'Réponse à un ticket',
      // Internal ticket note
      'support.note': 'Note interne sur un ticket',
      // Update ticket
      'support.update': 'Mise à jour d’un ticket',
      // Change new sign-ups switch
      'setting.registrationsOpen': 'Modification de l’interrupteur des inscriptions',
      // Change server processing switch
      'setting.serverProcessingEnabled': 'Modification de l’interrupteur du traitement serveur',
      // Change AI switch
      'setting.aiEnabled': 'Modification de l’interrupteur IA',
      // Change AI daily cap
      'setting.aiDailyCapPerUser': 'Modification du plafond quotidien IA',
      // Change AI model prices
      'setting.aiPrices': 'Modification des prix des modèles IA',
      // Change operational notice
      'setting.notice': 'Modification de l’avis d’exploitation',
      // Change tool maintenance
      'setting.disabledTools': 'Modification de la maintenance des outils',
      // Change advertising settings
      'setting.ads': 'Modification des réglages publicitaires',
    },
  },
  team: {
    // Admin team
    title: 'Équipe d’administration',
    // Access is granted to an existing account with a confirmed email. Every admin must turn on two-factor sign-in before the dashboard opens for them. Nobody can change their own access, and the last Super Admin cannot be removed.
    intro:
      'L’accès est accordé à un compte existant dont l’e-mail est confirmé. Chaque administrateur doit activer la connexion à deux facteurs avant que le tableau de bord ne s’ouvre pour lui. Personne ne peut modifier son propre accès, et le dernier Super Admin ne peut pas être retiré.',
    // Members
    members: 'Membres',
    head: [
      // Account
      'Compte',
      // Role
      'Rôle',
      // Status
      'Statut',
      // 2FA
      '2FA',
      // Since
      'Depuis',
      // Last activity
      'Dernière activité',
      // Actions
      'Actions',
    ],
    // Active
    active: 'Actif',
    // Disabled
    disabledStatus: 'Désactivé',
    // On
    twoFactorOn: 'Activée',
    // Off — no access
    twoFactorOff: 'Désactivée — pas d’accès',
    // Disable
    disable: 'Désactiver',
    // Enable
    enable: 'Activer',
    // Remove
    remove: 'Retirer',
    // Disable admin access for {email} and sign them out everywhere?
    confirmDisable: 'Désactiver l’accès d’administration de {email} et le déconnecter partout ?',
    // Give {email} admin access again?
    confirmEnable: 'Rendre l’accès d’administration à {email} ?',
    // Remove {email} from the admin team? Their customer account stays.
    confirmRemove: 'Retirer {email} de l’équipe d’administration ? Son compte client est conservé.',
    // Grant or change a role
    grantTitle: 'Attribuer ou modifier un rôle',
    // Grant role
    grantSubmit: 'Attribuer le rôle',
    // Give this account admin access with the selected role?
    grantConfirm: 'Donner à ce compte l’accès d’administration avec le rôle choisi ?',
    // Account email
    accountEmail: 'E-mail du compte',
    // Role
    role: 'Rôle',
    // What each role can do
    rolesTitle: 'Ce que chaque rôle peut faire',
    rolesHead: [
      // Role
      'Rôle',
      // Permissions
      'Permissions',
    ],
  },
  settings: {
    // Settings
    title: 'Réglages',
    // Site switches stored in the database and enforced by the server. Secrets (API keys, passwords) are not here: they live only in the server .env.
    intro:
      'Interrupteurs du site, stockés dans la base de données et appliqués par le serveur. Les secrets (clés API, mots de passe) ne sont pas ici : ils se trouvent uniquement dans le fichier .env du serveur.',
    // On
    on: 'Activé',
    // Off
    off: 'Désactivé',
    // Switch on
    switchOn: 'Activer',
    // Switch off
    switchOff: 'Désactiver',
    // Switch on “{title}” on the live site?
    confirmOn: 'Activer « {title} » sur le site en ligne ?',
    // Switch off “{title}” on the live site?
    confirmOff: 'Désactiver « {title} » sur le site en ligne ?',
    signups: {
      // New sign-ups
      title: 'Nouvelles inscriptions',
      // New accounts (email sign-up and first social sign-in). Existing accounts always sign in.
      describe:
        'Nouveaux comptes (inscription par e-mail et première connexion via un réseau social). Les comptes existants peuvent toujours se connecter.',
    },
    serverProcessing: {
      // Server processing
      title: 'Traitement sur le serveur',
      // Conversions and processing that run on the server. Browser tools keep working when this is off.
      describe:
        'Conversions et traitements exécutés sur le serveur. Les outils du navigateur continuent de fonctionner lorsque ce réglage est désactivé.',
    },
    notice: {
      // Operational notice
      title: 'Avis d’exploitation',
      // A short message shown at the top of every tool page (for example planned maintenance). Leave empty to hide it.
      describe:
        'Un court message affiché en haut de chaque page d’outil (par exemple une maintenance programmée). Laissez vide pour le masquer.',
      // Save notice
      submit: 'Enregistrer l’avis',
      // Publish this notice on every tool page?
      confirm: 'Publier cet avis sur toutes les pages d’outils ?',
      // Notice
      label: 'Avis',
      // No notice.
      none: 'Aucun avis.',
    },
    // AI switches and the AI fair-use cap are on the AI & APIs page; tool maintenance is on the PDF Tools page.
    footer:
      'Les interrupteurs IA et le plafond d’usage équitable de l’IA se trouvent sur la page IA et API ; la maintenance des outils est sur la page Outils PDF.',
  },
  advertising: {
    // Advertising
    title: 'Publicité',
    // Google AdSense on the website. Every number here is counted by this site or read from its configuration; nothing is estimated.
    intro:
      'Google AdSense sur le site web. Chaque chiffre ici est compté par ce site ou lu dans sa configuration ; rien n’est estimé.',
    // On
    on: 'Activé',
    // Off
    off: 'Désactivé',
    where: {
      // Tool pages, below the tool workspace (never inside it)
      'tool-below': 'Pages d’outils, sous l’espace de travail de l’outil (jamais à l’intérieur)',
      // All tools page, after the first category
      'tools-directory': 'Page de tous les outils, après la première catégorie',
      // Homepage, after the tool catalog
      'home-mid': 'Page d’accueil, après le catalogue d’outils',
      // Blog articles (when the blog pages use it)
      article: 'Articles du blog (quand les pages du blog l’utilisent)',
    },
    adsTxt: {
      // {origin}/ads.txt answered HTTP {status}
      httpError: '{origin}/ads.txt a répondu HTTP {status}',
      // Found at {origin}/ads.txt with the AdSense line
      found: 'Trouvé à {origin}/ads.txt avec la ligne AdSense',
      // {origin}/ads.txt exists but has no line for this publisher id
      noLine: '{origin}/ads.txt existe mais ne contient aucune ligne pour cet identifiant d’éditeur',
      // {origin}/ads.txt could not be fetched from the server
      unreachable: '{origin}/ads.txt n’a pas pu être récupéré depuis le serveur',
    },
    stats: {
      // Publisher id
      publisherId: 'Identifiant d’éditeur',
      // ADSENSE_PUBLISHER_ID (server .env)
      publisherHint: 'ADSENSE_PUBLISHER_ID (.env du serveur)',
      // Invalid format: expected ca-pub- and 16 digits
      publisherInvalid: 'Format invalide : « ca-pub- » suivi de 16 chiffres attendu',
      // Configuration required: ADSENSE_PUBLISHER_ID is not set
      publisherMissing: 'Configuration requise : ADSENSE_PUBLISHER_ID n’est pas défini',
      // ads.txt
      adsTxt: 'ads.txt',
      // Found
      found: 'Trouvé',
      // Missing
      missing: 'Absent',
      // Served only once the publisher id is set
      adsTxtHint: 'Servi uniquement une fois l’identifiant d’éditeur défini',
      // Ads on the site
      adsOnSite: 'Publicités sur le site',
      // Serving
      serving: 'Diffusées',
      servingHint: {
        // one: {count} placement, Free plan only
        one: '{count} emplacement, formule Gratuite uniquement',
        // other: {count} placements, Free plan only
        other: '{count} emplacements, formule Gratuite uniquement',
      },
      // Configuration required
      configRequired: 'Configuration requise',
      // Global switch is off
      globalOff: 'L’interrupteur général est désactivé',
      // No placement with an ad unit id is on
      noPlacement: 'Aucun emplacement avec un identifiant de bloc d’annonces n’est activé',
      // Fill rate ({range})
      fillRate: 'Taux de remplissage ({range})',
      // Filled ÷ (filled + unfilled) as AdSense reported to the slots
      fillRateHint: 'Remplies ÷ (remplies + non remplies), tel que rapporté par AdSense aux emplacements',
    },
    configCard: {
      // Configuration required
      title: 'Configuration requise',
      // No AdSense publisher id is configured, so no ad script, ads.txt line or ad slot exists on the site. Once AdSense approves the site, set {code} in the server .env and rebuild (steps in {docs}). The settings below can be prepared in the meantime.
      body: 'Aucun identifiant d’éditeur AdSense n’est configuré : il n’existe donc ni script publicitaire, ni ligne ads.txt, ni emplacement d’annonce sur le site. Une fois le site approuvé par AdSense, définissez {code} dans le .env du serveur et reconstruisez le site (étapes dans {docs}). Les réglages ci-dessous peuvent être préparés d’ici là.',
    },
    whoSees: {
      // Who sees ads
      title: 'Qui voit les publicités',
      // Only visitors on the {free} plan (without an account, or signed in on Free). Pro, Lifetime and Enterprise accounts see none: "no ads" is a paid benefit, decided by the server on every request from the account’s plan ({api}). Ads are shown below tool workspaces and between content, never over tool controls.
      body: 'Seuls les visiteurs de la formule {free} (sans compte, ou connectés avec une formule Gratuite) en voient. Les comptes Pro, À vie et Entreprise n’en voient aucune : « sans publicité » est un avantage payant, décidé par le serveur à chaque requête d’après la formule du compte ({api}). Les publicités s’affichent sous les espaces de travail des outils et entre les contenus, jamais sur les commandes des outils.',
    },
    global: {
      // Global switch
      title: 'Interrupteur général',
      // Turns every placement on or off at once (takes effect on the next page view).
      describe: 'Active ou désactive tous les emplacements d’un coup (effet à la prochaine page vue).',
      // Switch ads off
      switchOff: 'Désactiver les publicités',
      // Switch ads on
      switchOn: 'Activer les publicités',
      // Stop showing ads on the website?
      confirmOff: 'Arrêter d’afficher des publicités sur le site web ?',
      // Show ads to Free-plan visitors on the configured placements?
      confirmOn:
        'Afficher des publicités aux visiteurs de la formule Gratuite sur les emplacements configurés ?',
    },
    placements: {
      // Placements
      title: 'Emplacements',
      // Create one display ad unit per placement in AdSense (Ads → By ad unit → Display ads) and paste its ad unit id: the number in {attr}.
      body: 'Créez un bloc d’annonces display par emplacement dans AdSense (Annonces → Par bloc d’annonces → Annonces display) et collez son identifiant : le nombre indiqué dans {attr}.',
      // Save {placement}
      save: 'Enregistrer {placement}',
      // Status of {placement}
      statusOf: 'État de {placement}',
      // Ad unit id of {placement}
      slotOf: 'Identifiant de bloc d’annonces de {placement}',
      // Ad unit id: {id}
      slotLine: 'Identifiant de bloc d’annonces : {id}',
    },
    charts: {
      // Ad requests per day (counted by this site)
      requestsTitle: 'Requêtes publicitaires par jour (comptées par ce site)',
      // Ad requests
      requestsLabel: 'Requêtes publicitaires',
      // Filled ads per day (as reported by AdSense to the slot)
      filledTitle: 'Annonces remplies par jour (telles que rapportées par AdSense à l’emplacement)',
      // Filled ads
      filledLabel: 'Annonces remplies',
    },
    byPlacement: {
      // By placement
      title: 'Par emplacement',
      head: [
        // Placement
        'Emplacement',
        // Requested
        'Demandées',
        // Filled
        'Remplies',
        // Unfilled
        'Non remplies',
        // Fill rate
        'Taux de remplissage',
      ],
      // A request is counted when a slot asks AdSense for an ad; filled/unfilled is what AdSense then wrote on the slot. These are not AdSense’s billed impressions — those are in your AdSense reports.
      note: 'Une requête est comptée lorsqu’un emplacement demande une annonce à AdSense ; remplie ou non remplie correspond à ce qu’AdSense a ensuite inscrit sur l’emplacement. Ce ne sont pas les impressions facturées par AdSense — celles-ci figurent dans vos rapports AdSense.',
    },
    revenue: {
      // Revenue
      title: 'Revenus',
      // AdSense revenue is in your AdSense account (Management API not connected). This dashboard never estimates earnings.
      body: 'Les revenus AdSense se trouvent dans votre compte AdSense (API de gestion non connectée). Ce tableau de bord n’estime jamais les gains.',
      // Open AdSense
      open: 'Ouvrir AdSense',
    },
    android: {
      // Android app
      title: 'Application Android',
      // The Android app’s AdMob ad units belong to the app only: AdMob app units don’t serve on the website, and these website settings don’t change the app.
      body: 'Les blocs d’annonces AdMob de l’application Android appartiennent à l’application seule : les blocs AdMob de l’application ne s’affichent pas sur le site web, et ces réglages du site ne modifient pas l’application.',
    },
    checklist: {
      // Launch checklist
      title: 'Liste de contrôle du lancement',
      // Done
      done: 'Fait',
      // To do
      todo: 'À faire',
      // Owner
      owner: 'Propriétaire',
      approved: {
        // AdSense account approved
        item: 'Compte AdSense approuvé',
        // Shown in your AdSense account only (no API connected).
        note: 'Visible uniquement dans votre compte AdSense (aucune API connectée).',
      },
      siteAdded: {
        // Site added and verified in AdSense (Sites)
        item: 'Site ajouté et validé dans AdSense (Sites)',
        // AdSense → Sites → add pdf-nova.com; verification uses the ads.txt line or the AdSense code.
        note: 'AdSense → Sites → ajouter pdf-nova.com ; la validation utilise la ligne ads.txt ou le code AdSense.',
      },
      publisherSet: {
        // ADSENSE_PUBLISHER_ID set and site rebuilt
        item: 'ADSENSE_PUBLISHER_ID défini et site reconstruit',
        // Set.
        noteOk: 'Défini.',
        // Server .env, then rebuild (the CSP is built from it).
        noteTodo: '.env du serveur, puis reconstruction (la CSP en est dérivée).',
      },
      adsTxt: {
        // ads.txt found
        item: 'ads.txt trouvé',
      },
      consent: {
        // Consent message published (Privacy & messaging → European regulations)
        item: 'Message de consentement publié (Confidentialité et messages → Réglementations européennes)',
        // Google’s certified CMP, configured in AdSense; no banner of our own.
        note: 'CMP certifiée de Google, configurée dans AdSense ; nous n’avons pas de bandeau propre.',
      },
      privacy: {
        // Privacy policy text about ads and cookies approved
        item: 'Texte de la politique de confidentialité sur les publicités et les cookies approuvé',
        // Draft waiting for owner approval in docs/ADVERTISING.md. The current privacy page says the site has no advertising cookies: update it before switching ads on.
        note: 'Brouillon en attente de l’approbation du propriétaire dans docs/ADVERTISING.md. La page de confidentialité actuelle indique que le site n’utilise aucun cookie publicitaire : mettez-la à jour avant d’activer les publicités.',
      },
      placements: {
        // Placements configured
        item: 'Emplacements configurés',
        // {count} active
        noteActive: '{count} actifs',
        // None yet: add ad unit ids below.
        noteNone: 'Aucun pour l’instant : ajoutez des identifiants de blocs d’annonces ci-dessous.',
      },
    },
  },
};

export default adminSystem;
