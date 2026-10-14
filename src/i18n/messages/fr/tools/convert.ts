import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "convert" category. Translate every '' from ../../en/tools/convert.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    name: 'PDF en Word',
    summary: 'Convertissez vos PDF en documents Word (DOCX) modifiables.',
    cta: 'Convertir en DOCX',
    seo: {
      title: 'Convertir un PDF en Word — DOCX modifiable',
      description:
        'Convertissez un PDF en Word dans votre navigateur. Paragraphes, titres, listes, gras, italique et images deviennent un DOCX que vous pouvez modifier.',
      h1: 'Convertir un PDF en Word',
      intro:
        'Transformez un PDF en document Word modifiable. Le texte est reconstruit en vrais paragraphes, titres et listes, et les images intégrées sont copiées : vous pouvez ainsi retravailler le contenu au lieu de le retaper.',
    },
    howTo: [
      'Ouvrez le PDF à convertir.',
      'Choisissez les pages et indiquez si les images doivent être incluses.',
      'Téléchargez le document Word et ouvrez-le dans Word, Google Docs ou LibreOffice.',
    ],
    benefits: [
      {
        title: 'Du texte modifiable, pas des zones de texte',
        body: 'Les lignes sont regroupées en paragraphes fluides ; titres, listes à puces, gras et italique sont reconstruits sous forme de mise en forme Word.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Compatible avec Word et Google Docs',
        body: 'Le fichier DOCX s’ouvre dans Microsoft Word, LibreOffice, Pages et Google Docs.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Le fichier Word sera-t-il identique au PDF ?',
        a: 'Le texte, les titres, les listes, le gras/italique et les images sont conservés. Les tableaux, les couleurs de texte, les mises en page à plusieurs colonnes et les positions exactes ne sont pas reproduits par le convertisseur intégré au navigateur : le texte s’écoule à la place en paragraphes Word classiques.',
      },
      {
        q: 'Puis-je convertir un PDF numérisé en Word ?',
        a: 'Les PDF numérisés contiennent des images de texte. Lancez d’abord l’outil OCR PDF pour que le texte soit reconnu, puis convertissez le résultat en Word.',
      },
    ],
  },
  'word-to-pdf': {
    name: 'Word en PDF',
    summary: 'Convertissez vos fichiers DOC et DOCX en PDF qui s’affichent partout de la même façon.',
    cta: 'Créer le PDF',
    seo: {
      title: 'Word en PDF — Convertir un DOCX en PDF en ligne',
      description:
        'Convertissez vos documents Word (DOC, DOCX, ODT, RTF) en PDF en conservant polices, images et mise en page. Un rendu identique sur chaque appareil.',
      h1: 'Convertir un document Word en PDF',
      intro:
        'Transformez vos documents Word en PDF qui s’affichent et s’impriment de la même façon sur tous les écrans et toutes les imprimantes. Le texte, les images, les tableaux et la mise en page sont conservés, et les polices utilisées sont intégrées au PDF.',
    },
    howTo: [
      'Envoyez un fichier DOC, DOCX, ODT ou RTF.',
      'Patientez pendant la conversion.',
      'Téléchargez votre PDF.',
    ],
    benefits: [
      {
        title: 'Prêt pour l’impression',
        body: 'Le format de page, les marges et les polices sont figés dans le PDF : le document s’imprime de la même façon partout.',
      },
      {
        title: 'Traitement cloud sécurisé',
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Word en PDF est-il gratuit ?',
        a: 'Oui. L’outil Word en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Est-il sûr d’envoyer mon document ?',
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
      {
        q: 'Quels formats sont pris en charge ?',
        a: 'Les fichiers DOC, DOCX, ODT et RTF.',
      },
      {
        q: 'Pourquoi une police est-elle différente ?',
        a: 'Si un document utilise une police indisponible sur le serveur de conversion, une police similaire, avec le même espacement, est utilisée à la place. Intégrez les polices dans Word (Fichier › Options › Enregistrer) pour obtenir une correspondance exacte.',
      },
    ],
  },
  'pdf-to-jpg': {
    name: 'PDF en JPG',
    summary: 'Convertissez chaque page d’un PDF en image JPG haute résolution.',
    cta: 'Convertir en JPG',
    seo: {
      title: 'Convertir un PDF en JPG — Pages en images',
      description:
        'Convertissez un PDF en JPG à 72, 150 ou 300 DPI. Choisissez les pages et la qualité, puis téléchargez les images ou un ZIP. Dans votre navigateur, sans envoi.',
      h1: 'Convertir un PDF en JPG',
      intro:
        'Enregistrez des pages de PDF en images JPG pour des diaporamas, des publications sur les réseaux sociaux, des sites web ou des messageries. Choisissez la résolution et la qualité, puis convertissez les pages sélectionnées ou tout le document.',
    },
    howTo: [
      'Ouvrez le PDF à convertir.',
      'Choisissez la résolution (DPI), la qualité JPG et les pages à convertir.',
      'Téléchargez chaque image ou toutes les images dans un fichier ZIP.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Jusqu’à 300 DPI',
        body: 'Obtenez des images nettes pour l’impression et les présentations, ou des images plus légères de 72 à 150 DPI pour le web.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil PDF en JPG est-il gratuit ?',
        a: 'Oui. L’outil PDF en JPG est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Quelle résolution choisir ?',
        a: '72 à 96 DPI suffisent pour l’écran et l’e-mail, 150 DPI convient à la plupart des documents, et 300 DPI est idéal pour imprimer ou zoomer sur les détails.',
      },
    ],
  },
  'pdf-to-png': {
    name: 'PDF en PNG',
    summary: 'Convertissez des pages de PDF en images PNG sans perte.',
    cta: 'Convertir en PNG',
    seo: {
      title: 'Convertir un PDF en PNG — Images sans perte',
      description:
        'Convertissez un PDF en PNG : pages en images sans perte, texte et tracés nets. Choisissez DPI et pages, téléchargez un ZIP. Traitement sur votre appareil.',
      h1: 'Convertir un PDF en PNG',
      intro:
        'Le PNG garde le texte, les schémas et les captures d’écran parfaitement nets, sans artefacts de compression. Convertissez des documents entiers ou des pages choisies, à la résolution voulue.',
    },
    howTo: [
      'Ouvrez le PDF à convertir.',
      'Choisissez la résolution et les pages à exporter.',
      'Téléchargez les images PNG une par une ou dans un fichier ZIP.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Texte et schémas nets',
        body: 'La sortie PNG sans perte évite les bords flous que le JPG peut introduire autour du texte et des tracés.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil PDF en PNG est-il gratuit ?',
        a: 'Oui. L’outil PDF en PNG est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'PNG ou JPG : lequel choisir ?',
        a: 'Utilisez le PNG pour le texte, les graphiques et les schémas, quand la netteté compte. Utilisez le JPG pour les pages riches en photos, quand un fichier plus léger compte davantage.',
      },
    ],
  },
  'image-to-pdf': {
    name: 'Image en PDF',
    summary: 'Regroupez des images JPG, PNG et WebP dans un seul PDF.',
    cta: 'Créer le PDF',
    seo: {
      title: 'Image en PDF — Convertir JPG et PNG en PDF',
      description:
        'Convertissez des images (JPG, PNG, WebP) en un seul PDF. Réorganisez-les, choisissez le format de page, l’orientation et les marges. Gratuit et privé.',
      h1: 'Convertir des images en PDF',
      intro:
        'Transformez photos, captures d’écran et pages numérisées en un seul PDF. Classez les images dans l’ordre, choisissez un format de page et une marge, puis téléchargez un document facile à partager ou à imprimer.',
    },
    howTo: [
      'Ajoutez vos images (JPG, PNG, WebP, GIF ou BMP).',
      'Faites-les glisser dans l’ordre voulu et choisissez le format de page, l’orientation et les marges.',
      'Sélectionnez « Créer le PDF » pour télécharger le document.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'S’adapte à tous les formats de page',
        body: 'Gardez chaque image à sa taille naturelle ou ajustez-la sur des pages A4 ou US Letter avec des marges régulières.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Image en PDF est-il gratuit ?',
        a: 'Oui. L’outil Image en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Quels formats d’image puis-je utiliser ?',
        a: 'JPG/JPEG, PNG, WebP, GIF (première image) et BMP. Les images JPG sont intégrées sans recompression pour préserver la qualité.',
      },
    ],
  },
  'pdf-to-excel': {
    name: 'PDF en Excel',
    summary: 'Extrayez les tableaux d’un PDF vers des feuilles de calcul Excel modifiables.',
    cta: 'Convertir en XLSX',
    seo: {
      title: 'Convertir un PDF en Excel — Tableaux en XLSX',
      description:
        'Convertissez un PDF en Excel dans votre navigateur : les tableaux sont détectés et les nombres deviennent de vraies cellules, à additionner et à trier.',
      h1: 'Convertir un PDF en Excel',
      intro:
        'Fini les chiffres retapés à la main depuis des relevés bancaires, des factures et des rapports. Les tableaux sont détectés d’après l’alignement du texte et exportés en lignes et colonnes dans un classeur Excel, sur votre appareil.',
    },
    howTo: [
      'Ouvrez le PDF contenant des tableaux.',
      'Choisissez une feuille par page ou une seule feuille pour l’ensemble, ainsi que les pages à convertir.',
      'Vérifiez l’aperçu et téléchargez le classeur XLSX.',
    ],
    benefits: [
      {
        title: 'De vraies cellules, pas des images',
        body: 'Les nombres arrivent dans des cellules séparées sous forme de vrais nombres (1,250.00, (300) et 12 % compris), si bien que formules, tri et filtres fonctionnent immédiatement.',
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
        q: 'Cela fonctionne-t-il avec des relevés numérisés ?',
        a: 'Les PDF numérisés nécessitent d’abord un OCR pour que les chiffres puissent être lus. Les PDF créés numériquement sont convertis directement.',
      },
      {
        q: 'Les cellules fusionnées et les bordures seront-elles conservées ?',
        a: 'Non. Les colonnes sont déterminées d’après l’alignement du texte ; les bordures de cellules, les couleurs et les cellules fusionnées ne sont pas copiées. Le texte situé hors des tableaux est conservé dans la colonne A, dans l’ordre de lecture.',
      },
    ],
  },
  'excel-to-pdf': {
    name: 'Excel en PDF',
    summary: 'Convertissez vos feuilles de calcul en pages PDF prêtes à imprimer.',
    cta: 'Créer le PDF',
    seo: {
      title: 'Excel en PDF — Convertir un fichier XLSX en PDF',
      description:
        'Convertissez vos classeurs Excel (XLS, XLSX, ODS, CSV) en PDF en gardant quadrillage, mise en forme et sauts de page. Un fichier lisible par tous.',
      h1: 'Convertir Excel en PDF',
      intro:
        'Partagez vos feuilles de calcul sous forme de PDF qui s’ouvrent partout et ne risquent pas d’être modifiés par accident. La mise en forme, la largeur des colonnes et les sauts de page de votre classeur sont respectés.',
    },
    howTo: [
      'Envoyez un fichier XLS, XLSX, ODS ou CSV.',
      'Patientez pendant la conversion.',
      'Téléchargez le PDF.',
    ],
    benefits: [
      {
        title: 'Respecte les paramètres d’impression',
        body: 'Les zones d’impression, l’orientation des pages et la mise à l’échelle définies dans le classeur sont utilisées pour les pages du PDF.',
      },
      {
        title: 'Traitement cloud sécurisé',
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Excel en PDF est-il gratuit ?',
        a: 'Oui. L’outil Excel en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Est-il sûr d’envoyer mon document ?',
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    name: 'PDF en PowerPoint',
    summary: 'Transformez les pages d’un PDF en diapositives PowerPoint avec des zones de texte modifiables.',
    cta: 'Convertir en PPTX',
    seo: {
      title: 'Convertir un PDF en PowerPoint — PPTX modifiable',
      description:
        'Convertissez un PDF en PowerPoint dans votre navigateur. Le texte redevient modifiable, avec sa taille, sa graisse, sa couleur et sa position d’origine.',
      h1: 'Convertir un PDF en PowerPoint',
      intro:
        'Vous n’avez qu’un PDF de votre présentation ? Transformez chaque page en diapositive : le texte est placé dans de vraies zones de texte modifiables, tandis que les images et les arrière-plans restent exactement où ils étaient. La conversion s’effectue sur votre appareil.',
    },
    howTo: [
      'Ouvrez la présentation PDF.',
      'Choisissez un texte modifiable ou une image exacte de chaque page, ainsi que les pages à convertir.',
      'Téléchargez le PPTX et ouvrez-le dans PowerPoint, Keynote ou Google Slides.',
    ],
    benefits: [
      {
        title: 'Diapositives modifiables',
        body: 'Le texte est extrait de la page puis replacé dans des zones de texte avec la taille, la graisse et la couleur d’origine : vous pouvez changer la formulation sans reconstruire les diapositives.',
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
        q: 'Les images, graphiques et formes sont-ils modifiables eux aussi ?',
        a: 'Non. Le texte devient des zones de texte modifiables ; les images, formes, graphiques et arrière-plans restent regroupés en une seule image derrière le texte. Choisissez « Aspect exact » si vous voulez seulement présenter les pages.',
      },
      {
        q: 'Les polices seront-elles identiques ?',
        a: 'Les polices intégrées au PDF sont remplacées par la police la plus proche installée avec PowerPoint (par exemple, Helvetica devient Arial) ; la largeur des lignes peut donc différer légèrement de l’original.',
      },
      {
        q: 'Cela fonctionne-t-il avec les PDF numérisés ?',
        a: 'Les pages numérisées sont conservées sous forme d’images. Lancez d’abord l’outil OCR PDF si vous avez besoin que leur texte soit modifiable.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    name: 'PowerPoint en PDF',
    summary: 'Publiez vos présentations PPT et PPTX sous forme de diapositives PDF nettes.',
    cta: 'Créer le PDF',
    seo: {
      title: 'PowerPoint en PDF — Convertir un PPTX en PDF',
      description:
        'Convertissez vos présentations PowerPoint (PPT, PPTX, ODP) en PDF. Les diapositives gardent polices, images et mise en page : idéal pour le partage.',
      h1: 'Convertir PowerPoint en PDF',
      intro:
        'Partagez vos présentations sous forme de PDF qui s’affichent de la même façon sur tous les appareils, même sans PowerPoint installé. Chaque diapositive devient une page PDF nette.',
    },
    howTo: [
      'Envoyez un fichier PPT, PPTX ou ODP.',
      'Patientez pendant la conversion.',
      'Téléchargez le PDF.',
    ],
    benefits: [
      {
        title: 'Une diapositive par page',
        body: 'Chaque diapositive est convertie en une page au texte vectoriel : elle reste nette au zoom comme à l’impression.',
      },
      {
        title: 'Traitement cloud sécurisé',
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        q: 'L’outil PowerPoint en PDF est-il gratuit ?',
        a: 'Oui. L’outil PowerPoint en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Est-il sûr d’envoyer mon document ?',
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'html-to-pdf': {
    name: 'HTML en PDF',
    summary: 'Convertissez un fichier HTML envoyé en PDF.',
    cta: 'Convertir la page',
    seo: {
      title: 'HTML en PDF — Convertir un fichier HTML',
      description:
        'Envoyez un fichier HTML et convertissez-le en PDF via le service de conversion configuré. Format de page et marges : valeurs par défaut du prestataire.',
      h1: 'Convertir du HTML en PDF',
      intro:
        'Convertissez un fichier HTML enregistré en PDF pour le partager ou le lire hors ligne. Envoyez le fichier au service de conversion configuré ; la capture d’une URL et les réglages de page personnalisés ne sont pas encore disponibles.',
    },
    howTo: [
      'Envoyez un fichier HTML.',
      'Sélectionnez « Convertir et télécharger » pour utiliser les valeurs par défaut du prestataire.',
      'Vérifiez le PDF téléchargé.',
    ],
    benefits: [
      {
        title: 'Un PDF à partir de HTML enregistré',
        body: 'Convertissez un fichier HTML local sans installer de convertisseur de bureau. Les images, polices et styles externes dépendent de ce que le service de conversion peut atteindre.',
      },
      {
        title: 'Traitement cloud sécurisé',
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        q: 'L’outil HTML en PDF est-il gratuit ?',
        a: 'Oui. L’outil HTML en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Est-il sûr d’envoyer mon document ?',
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'pdf-to-text': {
    name: 'PDF en texte',
    summary: 'Extrayez le texte d’un PDF en texte brut ou en Markdown.',
    cta: 'Extraire le texte',
    seo: {
      title: 'PDF en texte — Extraire le texte d’un PDF en ligne',
      description:
        'Extrayez le texte d’un PDF en texte brut ou en Markdown, page par page. Copiez-le ou téléchargez un fichier .txt/.md. Traitement local, dans votre navigateur.',
      h1: 'Extraire le texte d’un PDF',
      intro:
        'Récupérez le texte d’un PDF pour le réutiliser dans vos notes, e-mails, code ou outils d’IA. Choisissez le texte brut ou le Markdown, conservez les sauts de page si nécessaire, puis copiez ou téléchargez le résultat.',
    },
    howTo: [
      'Ouvrez le PDF.',
      'Choisissez le texte brut ou le Markdown, et indiquez si les séparateurs de page doivent être inclus.',
      'Copiez le texte extrait ou téléchargez-le sous forme de fichier.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Résultat prêt à copier',
        body: 'Le texte est regroupé en lignes et en paragraphes lisibles, au lieu des fragments décousus d’un copier-coller classique.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil PDF en texte est-il gratuit ?',
        a: 'Oui. L’outil PDF en texte est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Pourquoi aucun texte n’est-il trouvé dans mon PDF ?',
        a: 'Le PDF est probablement une numérisation : il contient des images plutôt que du texte. Utilisez d’abord l’outil OCR PDF pour reconnaître le texte.',
      },
    ],
  },
  'pdf-to-pdfa': {
    name: 'PDF en PDF/A',
    summary: 'Convertissez des PDF en PDF/A pour l’archivage à long terme.',
    cta: 'Convertir en PDF/A',
    seo: {
      title: 'Convertir un PDF en PDF/A — PDF d’archivage',
      description:
        'Convertissez un PDF en PDF/A-2b via le service Gotenberg configuré. Vérifiez le résultat selon les exigences de votre archive avant de le transmettre.',
      h1: 'Convertir un PDF en PDF/A',
      intro:
        'Créez un PDF visant le format d’archivage PDF/A-2b grâce à Gotenberg. Cet outil utilise un niveau de conformité fixe ; vérifiez le résultat au regard des exigences de l’archive ou du service destinataire.',
    },
    howTo: [
      'Envoyez votre PDF.',
      'Sélectionnez « Convertir et télécharger » pour viser le PDF/A-2b.',
      'Validez le PDF téléchargé au regard de vos exigences d’archivage.',
    ],
    benefits: [
      {
        title: 'Cible PDF/A-2b',
        body: 'Le service de conversion est configuré pour le PDF/A-2b. PDF NOVA ne certifie pas lui-même la conformité du résultat à la norme.',
      },
      {
        title: 'Traitement cloud sécurisé',
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        q: 'Est-il sûr d’envoyer mon document ?',
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
      {
        q: 'Puis-je choisir un autre niveau de PDF/A ?',
        a: 'Cet outil vise actuellement uniquement le PDF/A-2b. Vérifiez le niveau exigé par l’archive ou le service destinataire ; les niveaux PDF/A-1b et PDF/A-3b ne sont pas sélectionnables ici.',
      },
    ],
  },
  'ocr-pdf': {
    name: 'OCR PDF',
    summary:
      'Reconnaissez le texte des PDF numérisés et des images : anglais, français, arabe, espagnol, allemand, italien.',
    cta: 'Reconnaître le texte',
    seo: {
      title: 'OCR PDF — Reconnaître le texte des scans',
      description:
        'OCR gratuit dans votre navigateur : reconnaissez le texte de scans et de photos en six langues et obtenez un PDF interrogeable ou du texte brut. Sans envoi.',
      h1: 'OCR PDF : reconnaître le texte des scans',
      intro:
        'Les documents numérisés ne sont que des images de texte. L’OCR (reconnaissance optique de caractères) lit les mots et ajoute une couche de texte invisible : vous pouvez alors rechercher, sélectionner et copier le texte, ou l’exporter en texte brut. La reconnaissance s’effectue sur votre appareil.',
    },
    howTo: [
      'Ouvrez un PDF numérisé, ou des photos/scans de pages (JPG, PNG, WebP).',
      'Choisissez la ou les langues du document (jusqu’à trois).',
      'Lancez l’OCR, vérifiez le niveau de confiance par page, puis téléchargez le PDF interrogeable ou le texte.',
    ],
    benefits: [
      {
        title: 'PDF interrogeables',
        body: 'Chaque page conserve son aspect d’origine ; une couche de texte invisible est ajoutée par-dessus, ce qui rend le PDF interrogeable et copiable.',
      },
      {
        title: 'Six langues',
        body: 'Anglais, français, arabe, espagnol, allemand et italien, avec les accents et l’arabe de droite à gauche.',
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
        q: 'Quelle est la précision de l’OCR ?',
        a: 'Les scans propres et droits à 300 DPI sont généralement reconnus avec une très bonne précision. Les photos en basse résolution, l’écriture manuscrite, les pages inclinées ou tournées et les polices décoratives réduisent la précision ; les mots à faible niveau de confiance sont surlignés pour que vous puissiez les vérifier.',
      },
      {
        q: 'Pourquoi la première exécution est-elle plus lente ?',
        a: 'Le moteur de reconnaissance et le modèle de langue (1 à 3 Mo par langue) sont téléchargés une seule fois, puis conservés en cache par votre navigateur.',
      },
    ],
  },
  'searchable-pdf': {
    name: 'Rendre un PDF interrogeable',
    summary:
      'Ajoutez une couche de texte invisible aux PDF numérisés pour rechercher, sélectionner et copier le texte.',
    cta: 'Rendre interrogeable',
    seo: {
      title: 'Rendre un PDF interrogeable — Texte sur les scans',
      description:
        'Rendez un PDF numérisé interrogeable : l’OCR ajoute une couche de texte invisible pour rechercher et copier le texte. Gratuit, privé, dans votre navigateur.',
      h1: 'Rendre un PDF numérisé interrogeable',
      intro:
        'Ctrl+F ne trouve rien dans un PDF numérisé, car les pages sont des images. Cet outil reconnaît le texte et l’ajoute sous forme de couche invisible, exactement au-dessus des mots : la recherche, la sélection et la copie fonctionnent alors, tandis que les pages restent visuellement inchangées.',
    },
    howTo: [
      'Ouvrez le PDF numérisé.',
      'Choisissez la ou les langues du document et laissez cochée l’option « Ignorer les pages avec du texte » pour ne pas toucher aux pages numériques.',
      'Lancez l’OCR et téléchargez le PDF interrogeable.',
    ],
    benefits: [
      {
        title: 'Aspect strictement identique',
        body: 'Le contenu d’origine de la page est conservé ; seule une couche de texte invisible est ajoutée.',
      },
      {
        title: 'Ignore les pages numériques',
        body: 'Les pages qui contiennent déjà du vrai texte sont détectées et laissées telles quelles.',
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
        q: 'Le fichier sera-t-il beaucoup plus volumineux ?',
        a: 'Seulement légèrement : la couche de texte représente quelques kilo-octets par page. Les images des pages ne sont pas réencodées.',
      },
    ],
  },
  'scan-to-pdf': {
    name: 'Numériser en PDF',
    summary: 'Capturez des documents avec votre appareil photo et enregistrez-les en PDF.',
    cta: 'Numériser un document',
    seo: {
      title: 'Numériser en PDF — Votre appareil photo en scanner',
      description:
        'Numérisez des documents papier avec l’appareil photo de votre téléphone ou PC. Rognez, pivotez et améliorez chaque page, puis enregistrez un PDF multipage.',
      h1: 'Numériser des documents en PDF',
      intro:
        'Utilisez votre téléphone ou votre webcam comme scanner de documents. Capturez les pages, rognez leurs bords, renforcez le contraste pour la lisibilité et regroupez le tout dans un seul PDF.',
    },
    howTo: [
      'Autorisez l’accès à l’appareil photo et capturez chaque page.',
      'Ajustez le rognage, la rotation et l’amélioration de chaque page.',
      'Enregistrez toutes les pages dans un seul PDF.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Résultats lisibles',
        body: 'Le renforcement du contraste et les réglages en niveaux de gris améliorent la lisibilité de vos pages capturées.',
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
        q: 'Ai-je besoin d’un scanner ?',
        a: 'Non. L’appareil photo d’un téléphone, d’une tablette ou d’un ordinateur portable suffit. Un bon éclairage et un fond sombre donnent les meilleurs résultats.',
      },
    ],
  },
};

export default tools;
