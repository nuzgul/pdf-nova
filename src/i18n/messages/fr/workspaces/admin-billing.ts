import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-billing.ts). Missing or '' keys fall back to English. */
const adminBilling: DeepPartial<WorkspaceMessages['admin-billing']> = {
  // Subscriptions & billing
  title: 'Abonnements et facturation',
  // Payments and subscriptions come from verified Stripe events. Merchant status, balance and payouts are read live from Stripe.
  intro:
    'Les paiements et abonnements proviennent d’événements Stripe vérifiés. Le statut du compte marchand, le solde et les virements sont lus en direct depuis Stripe.',
  // Stripe LIVE mode
  modeLive: 'Stripe en mode LIVE',
  // Stripe TEST mode
  modeTest: 'Stripe en mode TEST',
  setup: {
    // Stripe: configuration required
    title: 'Stripe : configuration requise',
    // Add these to the server .env, then rebuild (docs/BILLING.md explains each step):
    intro:
      'Ajoutez ceci au fichier .env du serveur, puis reconstruisez (docs/BILLING.md détaille chaque étape) :',
    // STRIPE_SECRET_KEY (sk_test_… first, sk_live_… after verification)
    secretKey: 'STRIPE_SECRET_KEY (sk_test_… d’abord, sk_live_… après vérification)',
    // STRIPE_WEBHOOK_SECRET (endpoint https://pdf-nova.com/api/billing/webhook)
    webhook: 'STRIPE_WEBHOOK_SECRET (point de terminaison https://pdf-nova.com/api/billing/webhook)',
    // STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY
    prices: 'STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY',
    // Stripe key found, but checkout stays off until STRIPE_WEBHOOK_SECRET and at least one Price id are set.
    partial:
      'Clé Stripe trouvée, mais le paiement reste désactivé tant que STRIPE_WEBHOOK_SECRET et au moins un identifiant de prix (Price id) ne sont pas définis.',
  },
  sandbox: {
    // Sandbox checkout (test mode — admins only)
    title: 'Paiement de test (mode test — administrateurs uniquement)',
    // Buys for your own account with Stripe test cards (4242 4242 4242 4242, any future date, any CVC; 4000 0000 0000 0341 fails). Visitors cannot check out while the keys are test keys.
    intro:
      'Achète pour votre propre compte avec les cartes de test Stripe (4242 4242 4242 4242, n’importe quelle date future, n’importe quel CVC ; 4000 0000 0000 0341 échoue). Les visiteurs ne peuvent pas payer tant que les clés sont des clés de test.',
    // {product} ({price})
    option: '{product} ({price})',
    // /mo
    perMonthShort: '/mois',
    perYearShort: '/an',
    // Opening Stripe…
    opening: 'Ouverture de Stripe…',
    // Checkout failed ({status}).
    failed: 'Le paiement a échoué ({status}).',
    // Network error.
    network: 'Erreur réseau.',
  },
  // Stripe API error: {message}
  stripeError: 'Erreur de l’API Stripe : {message}',
  // Stripe did not answer.
  stripeNoAnswer: 'Stripe n’a pas répondu.',
  account: {
    // Merchant account (Stripe)
    title: 'Compte marchand (Stripe)',
    // Account
    account: 'Compte',
    // Country / currency
    countryCurrency: 'Pays / devise',
    // Details submitted
    detailsSubmitted: 'Informations soumises',
    // Can accept payments
    chargesEnabled: 'Peut accepter des paiements',
    // Payouts enabled
    payoutsEnabled: 'Virements activés',
    // Payout schedule
    payoutSchedule: 'Calendrier des virements',
    // Yes
    yes: 'Oui',
    // No
    no: 'Non',
    // Stripe still needs: {due}{reason}. Complete them in the Stripe dashboard.
    stillNeeds: 'Stripe attend encore : {due}{reason}. Complétez-les dans le tableau de bord Stripe.',
  },
  balance: {
    // Stripe balance (not yet in your bank)
    title: 'Solde Stripe (pas encore dans votre banque)',
    // Pending
    pending: 'En attente',
    // Available
    available: 'Disponible',
    // Payment received → pending → available → payout initiated → paid to your bank.
    flow: 'Paiement reçu → en attente → disponible → virement initié → versé à votre banque.',
  },
  payouts: {
    // Recent payouts
    title: 'Virements récents',
    head: [
      // Created
      'Créé le',
      // Amount
      'Montant',
      // Status
      'Statut',
      // Arrives
      'Arrivée',
    ],
    // No payouts yet.
    empty: 'Aucun virement pour l’instant.',
  },
  revenue: {
    // Revenue (USD, from verified payments)
    title: 'Revenus (USD, d’après les paiements vérifiés)',
    periods: {
      // Today
      today: 'Aujourd’hui',
      // Last 7 days
      last7: '7 derniers jours',
      // Last 30 days
      last30: '30 derniers jours',
      // This month
      month: 'Ce mois-ci',
      // Custom range
      custom: 'Période personnalisée',
    },
    // {paid} paid · refunds {refunds} · fees {fees} · net {net} · {failed} failed
    hint: '{paid} payés · remboursements {refunds} · frais {fees} · net {net} · {failed} échoués',
  },
  stats: {
    // Active Pro subscriptions
    activePro: 'Abonnements Pro actifs',
    // Active Enterprise
    activeEnterprise: 'Entreprise actifs',
    // Lifetime customers
    lifetime: 'Clients à vie',
    // Cancelling / past due
    cancelingPastDue: 'En résiliation / en retard',
    // Free accounts
    free: 'Comptes gratuits',
  },
  payments: {
    // Payments
    title: 'Paiements',
    // From
    from: 'Du',
    // To
    to: 'Au',
    // Product
    product: 'Produit',
    // Status
    status: 'Statut',
    // All
    all: 'Tous',
    // Apply
    apply: 'Appliquer',
    head: [
      // Date
      'Date',
      // Customer
      'Client',
      // Product
      'Produit',
      // Amount
      'Montant',
      // Status
      'Statut',
      // Fee
      'Frais',
      // Subscription
      'Abonnement',
      // Stripe
      'Stripe',
      // Actions
      'Actions',
    ],
    // No payments recorded yet.
    empty: 'Aucun paiement enregistré pour l’instant.',
    filter: {
      // Paid
      succeeded: 'Payé',
      // Refunded
      refunded: 'Remboursé',
      // Failed
      failed: 'Échoué',
      // Pending
      pending: 'En attente',
      // Disputed
      disputed: 'Contesté',
    },
    // paid
    paid: 'payé',
    // disputed
    disputed: 'contesté',
    // refunded
    refunded: 'remboursé',
    // partly refunded {amount}
    partlyRefunded: 'partiellement remboursé {amount}',
    // one-time
    oneTime: 'unique',
    // invoice
    invoice: 'facture',
    // receipt
    receipt: 'reçu',
    // Refund
    refund: 'Rembourser',
    // Refund {amount} to {customer} through Stripe? This cannot be undone.
    refundConfirm: 'Rembourser {amount} à {customer} via Stripe ? Cette action est irréversible.',
    // this customer
    thisCustomer: 'ce client',
    // Reason (kept in the audit log)
    refundReason: 'Motif (conservé dans le journal d’audit)',
  },
  subscriptions: {
    // Subscriptions
    title: 'Abonnements',
    head: [
      // Customer
      'Client',
      // Product
      'Produit',
      // Status
      'Statut',
      // Renews / ends
      'Renouvellement / fin',
      // Amount
      'Montant',
    ],
    // No subscriptions yet.
    empty: 'Aucun abonnement pour l’instant.',
    // cancels at period end
    cancelsAtEnd: 'se résilie à la fin de la période',
    // {amount}/mo
    perMonth: '{amount}/mois',
  },
  health: {
    // Billing health
    title: 'Santé de la facturation',
    // Checked against Stripe every day after 03:00 UTC: missed checkouts are added, every subscription is re-read and every plan recomputed. Only rows of the current mode (test or live) count.
    intro:
      'Vérifiée auprès de Stripe chaque jour après 03:00 UTC : les paiements manqués sont ajoutés, chaque abonnement est relu et chaque formule recalculée. Seules les lignes du mode actuel (test ou réel) comptent.',
    // Webhook errors (24 h)
    webhookErrors: 'Erreurs de webhook (24 h)',
    // Deliveries stuck
    stuck: 'Livraisons bloquées',
    // Plan mismatches
    mismatches: 'Formules incohérentes',
    // Past due
    pastDue: 'En retard de paiement',
    // Last Stripe check
    lastRun: 'Dernière vérification Stripe',
    // Not run yet
    never: 'Pas encore lancée',
    // {date}: {checked} checked, {changed} changed, {errors} errors
    lastRunValue: '{date} : {checked} vérifiés, {changed} modifiés, {errors} erreurs',
    // Run Stripe check now
    runNow: 'Lancer la vérification Stripe',
    // Re-read all subscriptions from Stripe and recompute every plan now?
    runConfirm: 'Relire tous les abonnements depuis Stripe et recalculer toutes les formules maintenant ?',
    // {email}: stored {plan}, billing gives {expected}
    mismatch: '{email} : enregistré {plan}, la facturation donne {expected}',
    // {email}: {product}, since {date}
    pastDueRow: '{email} : {product}, depuis le {date}',
    // Changes and errors of the last check
    details: 'Modifications et erreurs de la dernière vérification',
  },
  events: {
    // Webhook deliveries (latest)
    title: 'Envois de webhooks (derniers)',
    head: [
      // Received
      'Reçu le',
      // Event
      'Événement',
      // Result
      'Résultat',
    ],
    // No Stripe events received yet.
    empty: 'Aucun événement Stripe reçu pour l’instant.',
  },
  catalog: {
    // Plan catalogue (code + Stripe Price ids)
    title: 'Catalogue des offres (code + identifiants de prix Stripe)',
    head: [
      // Product
      'Produit',
      // Grants
      'Accorde',
      // Price
      'Prix',
      // Stripe Price id
      'Price id Stripe',
      // Check
      'Contrôle',
    ],
    // {amount} / month
    perMonth: '{amount} / mois',
    // {amount} once
    once: '{amount} une fois',
    perYear: '{amount} / an',
    // {env} not set
    notSet: '{env} non défini',
    // Prices are versioned in Stripe: to change a price, create a new Price in Stripe, update the Price id in the server .env and the amount in src/services/billing/catalog.ts, then deploy. Existing subscribers keep their price until moved in Stripe. Checkout refuses a Price whose amount does not match the catalogue.
    note: 'Les prix sont versionnés dans Stripe : pour changer un prix, créez un nouveau Price dans Stripe, mettez à jour son identifiant dans le .env du serveur et le montant dans src/services/billing/catalog.ts, puis déployez. Les abonnés existants gardent leur prix tant qu’ils ne sont pas migrés dans Stripe. Le paiement refuse un Price dont le montant ne correspond pas au catalogue.',
    check: {
      // ok
      ok: 'ok',
      // not set
      'not set': 'non défini',
      // mismatch
      mismatch: 'écart',
      // missing in Stripe
      'missing in Stripe': 'absent de Stripe',
    },
  },
  state: {
    // paid
    paid: 'payé',
    // failed
    failed: 'échoué',
    // canceled
    canceled: 'annulé',
    // pending
    pending: 'en attente',
    // in transit
    in_transit: 'en transit',
    // processing
    processing: 'en cours',
    // requires payment method
    requires_payment_method: 'moyen de paiement requis',
    // requires action
    requires_action: 'action requise',
    // requires confirmation
    requires_confirmation: 'confirmation requise',
    // active
    active: 'actif',
    // trialing
    trialing: 'en essai',
    // past due
    past_due: 'en retard',
    // unpaid
    unpaid: 'impayé',
    // incomplete
    incomplete: 'incomplet',
    // incomplete expired
    incomplete_expired: 'incomplet expiré',
    // paused
    paused: 'en pause',
  },
};

export default adminBilling;
