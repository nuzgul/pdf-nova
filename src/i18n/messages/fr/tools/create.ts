import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "create" category. Translate every '' from ../../en/tools/create.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    name: 'Créer un PDF',
    summary: 'Créez des pages vierges, factures, CV, lettres et rapports à partir de modèles.',
    cta: 'Parcourir les modèles',
    seo: {
      title: 'Créer un PDF à partir de modèles — factures, CV',
      description:
        'Créez des PDF professionnels à partir de modèles : pages vierges, factures, CV, lettres et rapports. Remplissez les champs, prévisualisez et téléchargez.',
      h1: 'Créer un PDF à partir d’un modèle',
      intro:
        'Partez d’un modèle conçu par des professionnels, saisissez vos informations et téléchargez un PDF soigné. Aucun logiciel de design ni traitement de texte n’est nécessaire.',
    },
    howTo: [
      'Choisissez un modèle dans la galerie.',
      'Remplissez les champs et ajustez la mise en page.',
      'Téléchargez votre PDF.',
    ],
    benefits: [
      {
        title: 'Modèles soignés',
        body: 'Factures, CV, lettres de motivation et rapports, avec une typographie et une mise en page propres.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Puis-je enregistrer mes propres modèles ?',
        a: 'Téléchargez le PDF généré pour le conserver. L’enregistrement de modèles personnalisés ou leur synchronisation entre appareils n’est pas disponible.',
      },
    ],
  },
};

export default tools;
