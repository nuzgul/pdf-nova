import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "ai" category. Translate every '' from ../../en/tools/ai.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    name: 'Interroger un PDF',
    summary: 'Discutez avec votre PDF et obtenez des réponses citant les pages sources.',
    cta: 'Démarrer la discussion',
    seo: {
      title: 'Interroger un PDF — Discuter avec votre PDF par IA',
      description:
        'Posez vos questions à un PDF et obtenez des réponses claires avec les pages citées. Retrouvez clauses, chiffres et définitions en quelques secondes.',
      h1: 'Discutez avec votre PDF',
      intro:
        'Posez une question en langage courant — « Quel est le préavis ? » ou « Résumez la section 4 » — et obtenez une réponse fondée sur votre document, avec des liens vers les pages exactes dont elle provient.',
    },
    howTo: [
      'Ouvrez un PDF.',
      'Saisissez une question sur le document.',
      'Lisez la réponse et cliquez sur une citation pour accéder à la page source.',
    ],
    benefits: [
      {
        title: 'Réponses avec citations de pages',
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        title: 'Votre document reste le vôtre',
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        title: 'Plus rapide que le défilement',
        body: 'Repérez définitions, obligations, chiffres et dates parmi des centaines de pages sans les lire une à une.',
      },
    ],
    faqs: [
      {
        q: 'Que devient mon document ?',
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        q: 'L’IA peut-elle se tromper ?',
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
      {
        q: 'Cela fonctionne-t-il avec les PDF numérisés ?',
        a: 'L’IA lit la couche de texte du PDF. Pour les documents numérisés, lancez d’abord l’outil OCR PDF afin que le texte soit disponible.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    name: 'Interroger plusieurs PDF',
    summary: 'Posez une même question à plusieurs PDF à la fois.',
    cta: 'Démarrer la discussion',
    seo: {
      title: 'Interroger plusieurs PDF — IA multi-documents',
      description:
        'Interrogez plusieurs PDF à la fois. Comparez contrats, articles ou rapports et obtenez des réponses citant le document et la page de chaque affirmation.',
      h1: 'Interrogez plusieurs PDF à la fois',
      intro:
        'Chargez un ensemble de contrats, d’articles de recherche ou de rapports et posez une seule question sur l’ensemble. Les réponses indiquent le document et la page à l’origine de chaque affirmation.',
    },
    howTo: [
      'Ajoutez plusieurs PDF.',
      'Posez une question qui porte sur l’ensemble des documents.',
      'Suivez les citations vers chaque source.',
    ],
    benefits: [
      {
        title: 'Réponses avec citations de pages',
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        title: 'Votre document reste le vôtre',
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        title: 'Comparaison d’un coup d’œil',
        body: 'Demandez en quoi les conditions, résultats ou chiffres diffèrent d’un document à l’autre et obtenez une réponse comparative.',
      },
    ],
    faqs: [
      {
        q: 'Que devient mon document ?',
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        q: 'L’IA peut-elle se tromper ?',
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
    ],
  },
  'summarize-pdf': {
    name: 'Résumer un PDF',
    summary:
      'Obtenez une vue d’ensemble, les points clés, les décisions et les chiffres avec références de pages.',
    cta: 'Résumer le fichier',
    seo: {
      title: 'Résumer un PDF par IA — Vue d’ensemble et points clés',
      description:
        'Générez un résumé de PDF : points clés, décisions et chiffres. Suivez les références de pages de l’IA pour vérifier le résumé dans votre document.',
      h1: 'Résumer un PDF avec l’IA',
      intro:
        'Obtenez une vue d’ensemble d’un rapport, d’un article ou d’un contrat, suivie des points clés, des décisions et des chiffres. Servez-vous des références de pages pour comparer le résumé généré à la source.',
    },
    howTo: [
      'Ouvrez un PDF contenant du texte sélectionnable, ou lancez d’abord l’OCR.',
      'Sélectionnez Résumer.',
      'Consultez les références de pages, puis copiez le résumé ou téléchargez-le au format Markdown.',
    ],
    benefits: [
      {
        title: 'Réponses avec citations de pages',
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        title: 'Votre document reste le vôtre',
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        title: 'Vue d’ensemble et détails clés',
        body: 'Le résumé commence par une courte vue d’ensemble, puis liste les points clés, les décisions et les chiffres. Copiez le résultat ou téléchargez-le au format Markdown.',
      },
    ],
    faqs: [
      {
        q: 'Que devient mon document ?',
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        q: 'L’IA peut-elle se tromper ?',
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
      {
        q: 'Quelle peut être la longueur du PDF ?',
        a: 'Chaque requête accepte jusqu’à 1,2 million de caractères de texte extrait du document. Les documents plus longs sont refusés au lieu d’être tronqués en silence ; découpez-les d’abord en parties plus petites. Les documents numérisés nécessitent un OCR avant le résumé.',
      },
    ],
  },
  'translate-pdf': {
    name: 'Traduire un PDF',
    summary: 'Traduisez le texte d’un PDF dans 45 langues et comparez côte à côte.',
    cta: 'Traduire maintenant',
    seo: {
      title: 'Traduire un PDF — Traduction de documents par IA',
      description:
        'Traduisez le texte d’un PDF dans 45 langues avec l’IA. Comparez original et traduction côte à côte, page par page, et téléchargez-la en Word ou en texte.',
      h1: 'Traduire un PDF',
      intro:
        'Traduisez contrats, manuels et articles de recherche page par page. Les titres, paragraphes et listes sont conservés, et vous pouvez lire l’original et la traduction côte à côte avant de la télécharger en Word ou en texte.',
    },
    howTo: [
      'Ouvrez un PDF contenant du texte sélectionnable (lancez d’abord l’outil OCR PDF pour les documents numérisés).',
      'Choisissez la langue de traduction et les pages à traduire.',
      'Vérifiez la traduction côte à côte, puis téléchargez-la en Word ou en texte.',
    ],
    benefits: [
      {
        title: 'Votre document reste le vôtre',
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        title: 'Relecture côte à côte',
        body: 'Chaque page affiche l’original et la traduction l’un à côté de l’autre, pour vérifier le sens au fil de la lecture.',
      },
      {
        title: '45 langues',
        body: 'Traduisez dans les principales langues du monde, y compris les écritures de droite à gauche comme l’arabe et l’hébreu. La langue source est détectée automatiquement.',
      },
    ],
    faqs: [
      {
        q: 'Que devient mon document ?',
        a: 'Le texte de votre PDF est lu dans votre navigateur puis envoyé par morceaux, par l’intermédiaire de PDF NOVA, à Anthropic pour être traduit ; le fichier lui-même et son nom ne sont pas envoyés. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        q: 'La mise en page est-elle conservée ?',
        a: 'Les titres, paragraphes et éléments de liste sont conservés et exportés dans un document Word ou en texte brut. La mise en page d’origine, les images et les tableaux ne sont pas recréés.',
      },
      {
        q: 'La traduction automatique est-elle suffisante pour des documents juridiques ?',
        a: 'Elle est utile pour comprendre le contenu, mais les documents juridiques ou médicaux importants doivent être relus par un traducteur humain qualifié.',
      },
    ],
  },
  'pdf-study-guide': {
    name: 'Guide d’étude IA',
    summary: 'Créez concepts clés, définitions et questions de révision à partir d’un PDF.',
    cta: 'Commencer à étudier',
    seo: {
      title: 'Guide d’étude PDF par IA — Concepts et questions',
      description:
        'Créez un guide d’étude à partir de cours ou d’articles en PDF : concepts clés, définitions et cinq questions de révision avec réponses et références de pages.',
      h1: 'Créer un guide d’étude à partir d’un PDF',
      intro:
        'Ouvrez des diapositives de cours, un chapitre de manuel ou un article pour générer concepts clés, termes avec leurs définitions et cinq questions de révision avec réponses. Vérifiez les références de pages pendant que vous étudiez.',
    },
    howTo: [
      'Ouvrez votre support d’étude.',
      'Sélectionnez Créer un guide d’étude.',
      'Consultez le guide et les références de pages, puis copiez-le ou téléchargez-le au format Markdown.',
    ],
    benefits: [
      {
        title: 'Réponses avec citations de pages',
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        title: 'Votre document reste le vôtre',
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        title: 'Des questions pour réviser',
        body: 'Utilisez les questions générées pour réviser ce que vous avez appris, puis vérifiez les réponses et le document source.',
      },
    ],
    faqs: [
      {
        q: 'Que devient mon document ?',
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        q: 'L’IA peut-elle se tromper ?',
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
    ],
  },
  'compare-pdf': {
    name: 'Comparer des PDF',
    summary: 'Mettez en évidence les différences entre deux versions d’un PDF.',
    cta: 'Comparer les fichiers',
    seo: {
      title: 'Comparer des PDF — Trouver les différences en ligne',
      description:
        'Comparez deux versions d’un PDF côte à côte. Ajouts, suppressions et modifications sont surlignés pour relire rapidement les révisions de vos documents.',
      h1: 'Comparer deux fichiers PDF',
      intro:
        'Repérez ce qui a changé entre deux versions d’un contrat, d’une politique ou d’un rapport. Les ajouts et suppressions de texte sont surlignés côte à côte, avec la liste de chaque modification.',
    },
    howTo: [
      'Ajoutez le PDF d’origine et le PDF révisé.',
      'Examinez les différences surlignées page par page.',
      'Exportez la liste des modifications.',
    ],
    benefits: [
      {
        title: 'Chaque modification listée',
        body: 'Une liste des modifications permet de parcourir chaque insertion et chaque suppression sans avoir à les chercher à l’œil.',
      },
      {
        title: 'Vue côte à côte',
        body: 'Lisez le texte extrait côte à côte, avec les ajouts et les suppressions surlignés. Les images et la mise en forme ne sont pas comparées.',
      },
    ],
    faqs: [
      {
        q: 'Puis-je comparer des documents numérisés ?',
        a: 'La comparaison de texte nécessite une couche de texte. Lancez d’abord l’outil OCR PDF sur les versions numérisées.',
      },
    ],
  },
};

export default tools;
