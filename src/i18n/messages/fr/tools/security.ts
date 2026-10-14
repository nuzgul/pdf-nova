import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "security" category. Translate every '' from ../../en/tools/security.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    name: 'Protéger un PDF',
    summary: 'Ajoutez un mot de passe et définissez les autorisations d’impression et de copie.',
    cta: 'Protéger le fichier',
    seo: {
      title: 'Protéger un PDF par mot de passe — Chiffrement AES',
      description:
        'Protégez un PDF par mot de passe avec un chiffrement AES-256, dans votre navigateur. Limitez l’impression, la copie et la modification.',
      h1: 'Protéger un PDF par mot de passe',
      intro:
        'Chiffrez un PDF pour que seules les personnes disposant du mot de passe puissent l’ouvrir. Vous pouvez aussi définir un mot de passe propriétaire qui limite l’impression, la copie du texte et la modification.',
    },
    howTo: [
      'Ajoutez le PDF à protéger.',
      'Saisissez un mot de passe d’ouverture et choisissez les autorisations à accorder.',
      'Téléchargez le PDF chiffré.',
    ],
    benefits: [
      {
        title: 'Chiffrement AES-256',
        body: 'Utilise le chiffrement le plus robuste défini par la norme PDF, pris en charge par tous les lecteurs PDF récents.',
      },
      {
        title: 'Autorisations détaillées',
        body: 'Autorisez l’impression complète, l’impression en basse qualité uniquement ou aucune impression, et autorisez ou bloquez séparément la copie et la modification.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Protéger un PDF est-il gratuit ?',
        a: 'Oui. L’outil Protéger un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Les restrictions d’autorisation arrêtent-elles tout le monde ?',
        a: 'Adobe Acrobat et la plupart des applications PDF les respectent, mais certains logiciels les ignorent. C’est le mot de passe d’ouverture qui garde un fichier privé ; les restrictions ne sont qu’une couche de courtoisie en plus.',
      },
      {
        q: 'Pouvez-vous récupérer mon mot de passe si je l’oublie ?',
        a: 'Non. Le mot de passe n’est enregistré nulle part. Conservez-le dans un gestionnaire de mots de passe : sans lui, le fichier est impossible à ouvrir.',
      },
    ],
  },
  'unlock-pdf': {
    name: 'Déverrouiller un PDF',
    summary: 'Supprimez le mot de passe d’un PDF que vous êtes autorisé à ouvrir.',
    cta: 'Déverrouiller le fichier',
    seo: {
      title: 'Déverrouiller un PDF — Retirer un mot de passe connu',
      description:
        'Retirez la protection d’un PDF dont vous connaissez le mot de passe. Dans votre navigateur : ni le fichier ni le mot de passe ne sont envoyés.',
      h1: 'Déverrouiller un PDF',
      intro:
        'Marre de saisir le même mot de passe à chaque ouverture ? Si vous le connaissez, créez une copie déverrouillée du PDF. Pour lever les restrictions d’impression, de copie ou de modification, il faut le mot de passe propriétaire (celui des autorisations).',
    },
    howTo: [
      'Ajoutez le PDF protégé par mot de passe.',
      'Saisissez le mot de passe du document.',
      'Téléchargez la copie déverrouillée.',
    ],
    benefits: [
      {
        title: 'Pour vos propres fichiers',
        body: 'Le déverrouillage exige le bon mot de passe. Cet outil ne casse, ne devine ni ne contourne les mots de passe.',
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
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Peut-on déverrouiller un PDF sans le mot de passe ?',
        a: 'Non. Il faut le mot de passe pour retirer le chiffrement. Ne déverrouillez que les documents auxquels vous avez le droit d’accéder.',
      },
      {
        q: 'Pourquoi le mot de passe d’ouverture ne suffit-il pas à lever les restrictions ?',
        a: 'Si l’auteur a aussi bloqué l’impression, la copie ou la modification, retirer le mot de passe lèverait aussi ces restrictions. Cela demande le mot de passe propriétaire (celui des autorisations) défini par l’auteur.',
      },
    ],
  },
  'redact-pdf': {
    name: 'Caviarder un PDF',
    summary: 'Supprimez définitivement le texte et les images sensibles.',
    cta: 'Caviarder',
    seo: {
      title: 'Caviarder un PDF — Supprimer définitivement des données',
      description:
        'Caviardez un PDF dans votre navigateur : supprimez définitivement noms, numéros de compte et données sensibles. Recherchez, vérifiez, puis appliquez.',
      h1: 'Caviarder un PDF',
      intro:
        'Tracer un rectangle noir ne suffit pas : le texte en dessous est toujours là. Le caviardage supprime définitivement ce qui se trouve sous vos marques avant que vous ne partagiez le fichier, et le résultat est contrôlé pour détecter tout texte restant.',
    },
    howTo: [
      'Ouvrez le PDF que vous devez partager.',
      'Marquez les zones à caviarder, ou recherchez des mots et des motifs tels que des adresses e-mail ou des numéros de carte.',
      'Vérifiez les marques, puis appliquez le caviardage pour télécharger une copie nettoyée.',
    ],
    benefits: [
      {
        title: 'Suppression réelle',
        body: 'Les pages comportant des marques sont reconstruites à partir de leur image, les zones marquées étant peintes en noir : le texte, les images et les dessins qui se trouvaient dessous disparaissent du fichier.',
      },
      {
        title: 'Recherche par motif',
        body: 'Retrouvez toutes les occurrences d’un mot ou d’une expression, d’adresses e-mail, de numéros de téléphone ou de numéros de carte sur toutes les pages, puis vérifiez chaque résultat.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Un rectangle noir équivaut-il à un caviardage ?',
        a: 'Non. Un rectangle dessiné masque visuellement le contenu, mais le texte reste dans le fichier. Le caviardage le supprime définitivement.',
      },
      {
        q: 'Puis-je encore faire des recherches dans les pages caviardées ?',
        a: 'Les pages caviardées deviennent des images : leur texte restant n’est donc plus sélectionnable. Appliquez l’outil OCR PDF au résultat pour que le texte visible soit à nouveau interrogeable. Les pages sans marques ne sont pas modifiées.',
      },
      {
        q: 'Que supprime-t-on d’autre ?',
        a: 'Les signets, pièces jointes, champs de formulaire, scripts et métadonnées cachées de l’original ne sont pas conservés. Vous pouvez choisir de garder le titre et l’auteur.',
      },
    ],
  },
  'remove-pdf-metadata': {
    name: 'Supprimer les métadonnées PDF',
    summary: 'Supprimez l’auteur, le titre, le logiciel et les dates d’un PDF.',
    cta: 'Nettoyer le fichier',
    seo: {
      title: 'Supprimer les métadonnées d’un PDF — Auteur et propriétés',
      description:
        'Affichez et supprimez les métadonnées cachées d’un PDF (auteur, logiciel, titre, mots-clés, dates) avant de le partager, en privé dans votre navigateur.',
      h1: 'Supprimer les métadonnées d’un PDF',
      intro:
        'Les PDF contiennent discrètement des informations sur leur auteur, le logiciel utilisé et la date de création. Consultez les propriétés du document et supprimez-les avant d’envoyer le fichier hors de votre organisation.',
    },
    howTo: [
      'Ouvrez le PDF pour voir ses métadonnées actuelles.',
      'Choisissez les champs à effacer ou à modifier.',
      'Téléchargez le PDF nettoyé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Voyez ce qui est caché',
        body: 'Chaque champ d’information du document est listé, et un paquet de métadonnées XMP intégré est signalé, avant que vous ne supprimiez quoi que ce soit.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Supprimer les métadonnées PDF est-il gratuit ?',
        a: 'Oui. L’outil Supprimer les métadonnées PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Quelles métadonnées sont supprimées ?',
        a: 'Le titre, l’auteur, le sujet, les mots-clés, l’application de création, le producteur, les dates de création et de modification, ainsi que le paquet de métadonnées XMP intégré.',
      },
    ],
  },
  'watermark-pdf': {
    name: 'Filigrane PDF',
    summary: 'Apposez un texte tel que CONFIDENTIEL ou BROUILLON sur les pages.',
    cta: 'Ajouter le filigrane',
    seo: {
      title: 'Ajouter un filigrane à un PDF — Tampon de texte',
      description:
        'Ajoutez un filigrane texte (CONFIDENTIEL, BROUILLON, nom de société) sur les pages d’un PDF. Réglez position, angle, taille, couleur et opacité. Gratuit.',
      h1: 'Ajouter un filigrane à un PDF',
      intro:
        'Marquez vos documents comme confidentiels, en brouillon ou protégés par le droit d’auteur. Choisissez le texte, l’angle, l’opacité et la position, visualisez le résultat sur vos pages, puis appliquez-le à tout le document.',
    },
    howTo: [
      'Ouvrez le PDF auquel vous voulez ajouter un filigrane.',
      'Saisissez le texte du filigrane et réglez la taille, la couleur, l’opacité, la rotation et la position.',
      'Sélectionnez « Ajouter le filigrane », puis téléchargez le PDF filigrané.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Discret ou affirmé',
        body: 'Ajustez l’opacité et l’angle pour que le filigrane soit bien visible sans rendre la page difficile à lire.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Filigrane PDF est-il gratuit ?',
        a: 'Oui. L’outil Filigrane PDF est gratuit, sans compte, et n’ajoute que le filigrane que vous choisissez — aucune marque PDF NOVA.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Le filigrane peut-il être supprimé ?',
        a: 'Le filigrane est dessiné dans le contenu de la page. Un utilisateur déterminé et équipé d’un logiciel d’édition peut tout de même le retirer : associez-le donc à l’outil Protéger un PDF pour les fichiers sensibles.',
      },
    ],
  },
  'repair-pdf': {
    name: 'Réparer un PDF',
    summary: 'Récupérez des fichiers PDF endommagés ou corrompus.',
    cta: 'Réparer le fichier',
    seo: {
      title: 'Réparer un PDF corrompu ou endommagé',
      description:
        'Réparez un PDF qui ne s’ouvre pas ou affiche des erreurs, dans votre navigateur. Reconstruit sa structure et récupère un maximum de pages, avec rapport.',
      h1: 'Réparer un PDF endommagé',
      intro:
        'Un téléchargement interrompu, une pièce jointe défaillante ou un export défectueux peuvent rendre un PDF illisible. La réparation reconstruit la structure interne des références croisées et récupère les pages qu’elle peut.',
    },
    howTo: [
      'Ouvrez le PDF endommagé.',
      'Lancez la réparation : le rapport indique ce qui n’allait pas et ce qui a été corrigé.',
      'Vérifiez les pages récupérées et téléchargez le fichier réparé.',
    ],
    benefits: [
      {
        title: 'Reconstruction de la structure',
        body: 'Les tables de références croisées corrompues, les fins de fichier tronquées, les données parasites avant l’en-tête et les listes de pages perdues sont reconstruites afin que les lecteurs puissent rouvrir le fichier.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Tous les PDF peuvent-ils être réparés ?',
        a: 'Pas toujours. Si des parties du fichier manquent complètement, ces pages ne peuvent pas être récupérées, mais le reste du contenu peut généralement l’être.',
      },
    ],
  },
};

export default tools;
