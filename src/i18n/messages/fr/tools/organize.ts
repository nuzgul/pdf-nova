import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "organize" category. Translate every '' from ../../en/tools/organize.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    name: 'Fusionner des PDF',
    summary: 'Combinez plusieurs PDF en un seul document, dans l’ordre de votre choix.',
    cta: 'Fusionner les fichiers',
    seo: {
      title: 'Fusionner des PDF en ligne — gratuit et privé',
      description:
        'Fusionnez plusieurs PDF en un seul document. Réorganisez les fichiers, choisissez les pages, le tout dans votre navigateur, sans inscription ni filigrane.',
      h1: 'Fusionner des PDF en ligne',
      intro:
        'Réunissez contrats, rapports, scans et justificatifs dans un seul PDF bien ordonné. Déposez vos fichiers, faites-les glisser dans le bon ordre, choisissez les pages à inclure et téléchargez un seul document fusionné.',
    },
    howTo: [
      'Ajoutez au moins deux fichiers PDF, ou déposez-les sur la page.',
      'Faites glisser les fichiers dans l’ordre souhaité. Vous pouvez limiter chaque fichier à une plage de pages, par exemple 1-3, 5.',
      'Sélectionnez « Fusionner des PDF » et téléchargez le fichier combiné.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Choisissez exactement les pages',
        body: 'Utilisez une plage de pages par fichier pour écarter pages de garde, versos vierges ou annexes, sans étape de division séparée.',
      },
      {
        title: 'Pages conservées intactes',
        body: 'Les pages sont copiées telles quelles : le texte reste sélectionnable et les graphiques vectoriels restent nets. Rien n’est rendu à nouveau ni recompressé.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Fusionner des PDF est-il gratuit ?',
        a: 'Oui. L’outil Fusionner des PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Combien de PDF puis-je fusionner à la fois ?',
        a: 'Il n’y a pas de limite fixe. La fusion se faisant dans votre navigateur, la limite pratique est la mémoire de votre appareil : des dizaines de documents classiques sont fusionnés en quelques secondes.',
      },
      {
        q: 'Puis-je fusionner seulement certaines pages de chaque PDF ?',
        a: 'Oui. Saisissez une plage de pages pour n’importe quel fichier (par exemple 1-4, 7, 10-12) : seules ces pages sont ajoutées au document fusionné.',
      },
      {
        q: 'La fusion réduit-elle la qualité de mes PDF ?',
        a: 'Non. Les pages sont copiées sans être rendues à nouveau : texte, images et polices sont conservés à l’identique.',
      },
    ],
  },
  'split-pdf': {
    name: 'Diviser un PDF',
    summary: 'Extrayez des plages de pages ou séparez chaque page dans son propre PDF.',
    cta: 'Diviser les pages',
    seo: {
      title: 'Diviser un PDF — séparer les pages en ligne, gratuit',
      description:
        'Divisez un PDF en plusieurs fichiers par plage de pages, blocs de taille fixe ou page par page. Traité dans votre navigateur : aucun envoi de votre document.',
      h1: 'Diviser un PDF en ligne',
      intro:
        'Découpez un gros PDF en documents plus petits. Divisez par plages de pages personnalisées, en blocs égaux, ou page par page dans des fichiers séparés, puis téléchargez les parties une à une ou dans un ZIP.',
    },
    howTo: [
      'Choisissez le PDF à diviser.',
      'Choisissez une méthode : plages personnalisées (p. ex. 1-5, 8, 12-24), toutes les N pages, ou un fichier par page.',
      'Sélectionnez « Diviser un PDF » et téléchargez les fichiers obtenus ou une archive ZIP.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Modes de division flexibles',
        body: 'Plages personnalisées, blocs de taille fixe, pages paires ou impaires, pages seules : les façons courantes de découper un document sont couvertes.',
      },
      {
        title: 'Téléchargement ZIP en un clic',
        body: 'Lorsqu’une division produit plusieurs fichiers, téléchargez-les ensemble dans une seule archive ZIP aux noms de fichiers clairs.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Diviser un PDF est-il gratuit ?',
        a: 'Oui. L’outil Diviser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Comment saisir les plages de pages ?',
        a: 'Séparez les plages par des virgules et utilisez un tiret pour une plage : « 1-3, 5, 9-12 » crée trois fichiers contenant les pages 1 à 3, la page 5 et les pages 9 à 12.',
      },
      {
        q: 'La division modifie-t-elle le contenu de mes pages ?',
        a: 'Non. Les pages sont copiées sans modification : le texte reste recherchable et les images gardent leur qualité d’origine.',
      },
    ],
  },
  'organize-pdf': {
    name: 'Organiser un PDF',
    summary: 'Réorganisez, faites pivoter et supprimez des pages grâce à une grille de miniatures.',
    cta: 'Organiser les pages',
    seo: {
      title: 'Organiser un PDF : réordonner, pivoter, supprimer',
      description:
        'Réorganisez les pages d’un PDF par glisser-déposer, faites pivoter les scans couchés, supprimez les pages inutiles. Outil visuel et privé, dans le navigateur.',
      h1: 'Organiser les pages d’un PDF',
      intro:
        'Visualisez chaque page en miniature, puis faites-les glisser dans un nouvel ordre, faites pivoter celles qui sont de travers et supprimez celles dont vous n’avez pas besoin. Enregistrez le résultat dans un nouveau PDF.',
    },
    howTo: [
      'Ouvrez votre PDF : chaque page apparaît sous forme de miniature.',
      'Faites glisser les pages pour les réordonner, utilisez les boutons de rotation pour corriger l’orientation et retirez les pages inutiles.',
      'Sélectionnez « Enregistrer le PDF » et téléchargez le document réorganisé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Grille de pages visuelle',
        body: 'Travaillez avec de vrais aperçus plutôt que des numéros de page : vous voyez clairement ce que vous déplacez ou supprimez.',
      },
      {
        title: 'Accessible au clavier',
        body: 'Chaque action (déplacer, pivoter, supprimer) est disponible au clavier comme par glisser-déposer.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Organiser un PDF est-il gratuit ?',
        a: 'Oui. L’outil Organiser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Puis-je annuler une modification ?',
        a: 'Oui. Rien n’est écrit tant que vous n’enregistrez pas, et vous pouvez réinitialiser l’ordre des pages à tout moment avant le téléchargement.',
      },
    ],
  },
  'rotate-pdf': {
    name: 'Faire pivoter un PDF',
    summary: 'Faites pivoter toutes les pages ou certaines pages de 90°, 180° ou 270°.',
    cta: 'Faire pivoter les pages',
    seo: {
      title: 'Faire pivoter un PDF en ligne : gratuit et définitif',
      description:
        'Faites pivoter des pages PDF de façon définitive : toutes ou seulement celles de travers, de 90° ou 180°. Aperçu et téléchargement dans votre navigateur.',
      h1: 'Faire pivoter les pages d’un PDF',
      intro:
        'Corrigez pour de bon les scans couchés ou à l’envers. Faites pivoter tout le document d’un coup, ou cliquez sur chaque page pour la tourner, puis enregistrez un PDF qui s’ouvre dans le bon sens partout.',
    },
    howTo: [
      'Ouvrez le PDF dont vous voulez faire pivoter les pages.',
      'Faites pivoter toutes les pages en une fois, ou sélectionnez des pages et faites-les pivoter vers la gauche ou vers la droite.',
      'Sélectionnez « Enregistrer le PDF » et téléchargez le fichier corrigé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Rotation définitive',
        body: 'La rotation est enregistrée dans le fichier lui-même : les pages s’affichent correctement dans tous les lecteurs PDF et à l’impression.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Faire pivoter un PDF est-il gratuit ?',
        a: 'Oui. L’outil Faire pivoter un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'La rotation est-elle définitive ?',
        a: 'Oui. La rotation des pages est écrite dans le PDF que vous téléchargez, contrairement à l’option temporaire « pivoter la vue » de la plupart des lecteurs.',
      },
    ],
  },
  'delete-pdf-pages': {
    name: 'Supprimer des pages PDF',
    summary: 'Retirez les pages indésirables d’un PDF et enregistrez le reste.',
    cta: 'Supprimer les pages',
    seo: {
      title: 'Supprimer des pages d’un PDF en ligne et gratuitement',
      description:
        'Supprimez des pages d’un PDF en quelques clics : choisissez-les sur les miniatures et téléchargez une copie propre. Privé, gratuit, sans inscription.',
      h1: 'Supprimer des pages d’un PDF',
      intro:
        'Retirez pages de garde, pages blanches, publicités ou sections confidentielles. Sélectionnez les pages visuellement sur les miniatures et enregistrez un nouveau PDF qui ne contient que ce que vous souhaitez conserver.',
    },
    howTo: [
      'Ouvrez le PDF à modifier.',
      'Cliquez sur les pages à retirer (ou saisissez une plage comme 2-4, 9).',
      'Sélectionnez « Enregistrer le PDF » pour télécharger le document sans ces pages.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Vérifiez avant de supprimer',
        body: 'Les miniatures permettent de confirmer que vous retirez les bonnes pages avant tout enregistrement.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Supprimer des pages PDF est-il gratuit ?',
        a: 'Oui. L’outil Supprimer des pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Supprimer des pages réduit-il la taille du fichier ?',
        a: 'En général, oui. Les ressources utilisées uniquement par les pages supprimées, comme leurs images, sont retirées du nouveau fichier.',
      },
    ],
  },
  'extract-pdf-pages': {
    name: 'Extraire des pages PDF',
    summary: 'Sortez les pages de votre choix d’un PDF dans un nouveau document.',
    cta: 'Extraire les pages',
    seo: {
      title: 'Extraire des pages d’un PDF et les enregistrer',
      description:
        'Extrayez des pages précises d’un PDF dans un nouveau fichier. Choisissez par numéro ou plage et téléchargez aussitôt. Hors ligne dans votre navigateur, gratuit.',
      h1: 'Extraire des pages d’un PDF',
      intro:
        'Vous n’avez besoin que de quelques pages d’un long document ? Choisissez celles que vous voulez, par exemple 3, 7-9, et enregistrez-les dans un nouveau PDF plus léger, sans toucher à l’original.',
    },
    howTo: [
      'Ouvrez le PDF qui contient les pages dont vous avez besoin.',
      'Saisissez les pages à extraire, par exemple 1-2, 6, 10-12, ou sélectionnez-les sur les miniatures.',
      'Sélectionnez « Extraire des pages PDF » pour les télécharger dans un seul nouveau PDF.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'L’original reste intact',
        body: 'Un nouveau fichier est créé avec les pages sélectionnées ; votre document source n’est jamais modifié.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Extraire des pages PDF est-il gratuit ?',
        a: 'Oui. L’outil Extraire des pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Quelle est la différence entre extraire et diviser ?',
        a: 'L’extraction enregistre les pages choisies dans un seul nouveau PDF. La division découpe un document en plusieurs fichiers, par exemple un fichier par plage ou par page.',
      },
    ],
  },
  'remove-blank-pages': {
    name: 'Supprimer les pages blanches',
    summary: 'Détectez et supprimez les pages vides, idéal pour les scans recto verso.',
    cta: 'Supprimer les blancs',
    seo: {
      title: 'Supprimer les pages blanches d’un PDF automatiquement',
      description:
        'Repérez et supprimez les pages blanches ou presque vides de vos PDF numérisés. Vérifiez les pages détectées, réglez la sensibilité et téléchargez le fichier.',
      h1: 'Supprimer les pages blanches d’un PDF',
      intro:
        'Les scanners recto verso capturent souvent les versos vides des pages imprimées d’un seul côté. Cet outil analyse chaque page, signale les pages blanches pour vérification et les supprime en une seule étape.',
    },
    howTo: [
      'Ouvrez un PDF numérisé ou exporté.',
      'Vérifiez les pages signalées comme blanches et ajustez la sensibilité si nécessaire : vous pouvez conserver ou supprimer chaque page manuellement.',
      'Sélectionnez « Supprimer les pages blanches » et téléchargez le PDF nettoyé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Sensibilité réglable',
        body: 'Les pages ne contenant que du bruit de scanner, une légère transparence du verso ou une marque isolée peuvent tout de même être détectées en réglant le seuil d’encre.',
      },
      {
        title: 'Vous gardez la main',
        body: 'Les pages détectées vous sont d’abord présentées pour vérification : rien d’important n’est supprimé par erreur.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Supprimer les pages blanches est-il gratuit ?',
        a: 'Oui. L’outil Supprimer les pages blanches est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Comment fonctionne la détection des pages blanches ?',
        a: 'Chaque page est rendue en basse résolution dans votre navigateur, puis la proportion de pixels non blancs est mesurée. Les pages situées sous le seuil que vous définissez sont marquées comme blanches.',
      },
    ],
  },
  'compress-pdf': {
    name: 'Compresser un PDF',
    summary: 'Réduisez la taille d’un PDF en optimisant les images et la structure du fichier.',
    cta: 'Réduire la taille',
    seo: {
      title: 'Compresser un PDF — réduire sa taille en ligne',
      description:
        'Compressez un PDF pour l’envoyer par e-mail ou le téléverser. Choisissez le niveau, voyez la taille économisée et téléchargez, en privé dans votre navigateur.',
      h1: 'Compresser des fichiers PDF',
      intro:
        'Réduisez les PDF trop volumineux pour être envoyés par e-mail ou téléversés. Les images sont rééchantillonnées et recompressées, la structure du fichier est optimisée, et le texte reste net et sélectionnable.',
    },
    howTo: [
      'Ouvrez le PDF à alléger.',
      'Choisissez un niveau de compression : haute qualité, équilibré ou compression maximale.',
      'Comparez la taille avant et après, puis téléchargez le PDF compressé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Recompression intelligente des images',
        body: 'Les grandes photos et les scans sont réduits à une résolution adaptée au niveau choisi ; le texte et les graphiques vectoriels ne sont pas touchés.',
      },
      {
        title: 'Des résultats honnêtes',
        body: 'Vous voyez la taille exacte avant et après. Si un fichier est déjà optimisé, nous vous le disons au lieu de produire un fichier plus gros.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Compresser un PDF est-il gratuit ?',
        a: 'Oui. L’outil Compresser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'De combien mon PDF sera-t-il allégé ?',
        a: 'Cela dépend du contenu. Les PDF numérisés ou riches en photos perdent souvent 50 à 90 % de leur taille. Les PDF contenant uniquement du texte sont généralement déjà compacts et diminuent moins.',
      },
      {
        q: 'La compression rend-elle le texte flou ?',
        a: 'Non. Le texte et les graphiques vectoriels ne sont ni rastérisés ni rééchantillonnés : seules les images intégrées sont recompressées.',
      },
    ],
  },
  'crop-pdf': {
    name: 'Rogner un PDF',
    summary: 'Supprimez les marges et les espaces blancs des pages PDF.',
    cta: 'Rogner les pages',
    seo: {
      title: 'Rogner un PDF — supprimer marges et espaces blancs',
      description:
        'Rognez un PDF pour retirer marges, repères d’impression ou espaces blancs. Réglez les marges visuellement ou en mm, sur toutes les pages. Gratuit et privé.',
      h1: 'Rogner les pages d’un PDF',
      intro:
        'Réduisez les marges superflues pour mieux lire vos documents sur téléphone et tablette, ou éliminez les repères d’impression et les bords de scanner. Prévisualisez la zone de rognage sur vos pages avant d’enregistrer.',
    },
    howTo: [
      'Ouvrez le PDF à rogner.',
      'Réglez les marges haute, basse, gauche et droite à retirer, ou faites glisser la zone de rognage sur l’aperçu.',
      'Appliquez le rognage à toutes les pages ou à la page courante, puis téléchargez le PDF rogné.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Marges précises',
        body: 'Saisissez des valeurs exactes en millimètres ou en points pour des résultats homogènes sur toutes les pages.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Rogner un PDF est-il gratuit ?',
        a: 'Oui. L’outil Rogner un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Le rognage supprime-t-il le contenu masqué ?',
        a: 'Le rognage définit la zone visible de chaque page. Le contenu situé hors de la zone de rognage est masqué dans tous les lecteurs PDF, mais pas effacé définitivement : utilisez « Caviarder un PDF » pour supprimer définitivement un contenu sensible.',
      },
    ],
  },
  'resize-pdf': {
    name: 'Redimensionner les pages PDF',
    summary: 'Changez le format des pages en A4, US Letter, Legal et plus encore.',
    cta: 'Redimensionner les pages',
    seo: {
      title: 'Redimensionner un PDF en A4, Letter ou Legal',
      description:
        'Changez le format des pages d’un PDF en A4, US Letter, Legal, A3 ou format personnalisé. Le contenu est mis à l’échelle sans déformation, dans votre navigateur.',
      h1: 'Redimensionner les pages d’un PDF',
      intro:
        'Uniformisez les documents aux formats de page mixtes, ou passez du US Letter à l’A4 avant l’impression. Chaque page est mise à l’échelle proportionnellement et centrée sur le nouveau format.',
    },
    howTo: [
      'Ouvrez le PDF à redimensionner.',
      'Choisissez un format de page cible et une orientation.',
      'Sélectionnez « Redimensionner les pages PDF » et téléchargez le résultat.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Mise à l’échelle adaptée',
        body: 'Le contenu est mis à l’échelle proportionnellement et centré : rien n’est étiré ni coupé.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Redimensionner les pages PDF est-il gratuit ?',
        a: 'Oui. L’outil Redimensionner les pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Le texte restera-t-il sélectionnable ?',
        a: 'Oui. Les pages sont mises à l’échelle en tant que contenu vectoriel : le texte reste net et sélectionnable.',
      },
    ],
  },
};

export default tools;
