import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "ai" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/ai.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'ask-pdf': {
    // Ask PDF
    name: 'Interroger un PDF',
    // Chat with your PDF and get answers with page citations.
    summary: 'Discutez avec votre PDF et obtenez des réponses citant les pages sources.',
    // Start Chat
    cta: 'Démarrer la discussion',
    seo: {
      // Ask PDF — Chat with Your PDF Using AI
      title: 'Interroger un PDF — Discuter avec votre PDF par IA',
      // Ask questions about any PDF and get clear answers with page citations. Find clauses, figures and definitions in long documents in seconds.
      description:
        'Posez vos questions à un PDF et obtenez des réponses claires avec les pages citées. Retrouvez clauses, chiffres et définitions en quelques secondes.',
      // Chat with Your PDF
      h1: 'Discutez avec votre PDF',
      // Ask a question in plain language — “What is the notice period?” or “Summarise section 4” — and get an answer grounded in your document, with links to the exact pages it came from.
      intro:
        'Posez une question en langage courant — « Quel est le préavis ? » ou « Résumez la section 4 » — et obtenez une réponse fondée sur votre document, avec des liens vers les pages exactes dont elle provient.',
    },
    howTo: [
      // Open a PDF.
      'Ouvrez un PDF.',
      // Type a question about the document.
      'Saisissez une question sur le document.',
      // Read the answer and click a citation to jump to the source page.
      'Lisez la réponse et cliquez sur une citation pour accéder à la page source.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Réponses avec citations de pages',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        // Your document stays yours
        title: 'Votre document reste le vôtre',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        // Faster than scrolling
        title: 'Plus rapide que le défilement',
        // Locate definitions, obligations, figures and dates across hundreds of pages without reading every one.
        body: 'Repérez définitions, obligations, chiffres et dates parmi des centaines de pages sans les lire une à une.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Que devient mon document ?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA peut-elle se tromper ?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Cela fonctionne-t-il avec les PDF numérisés ?',
        // The AI reads the text layer of the PDF. For scans, run OCR PDF first so the text is available.
        a: 'L’IA lit la couche de texte du PDF. Pour les documents numérisés, lancez d’abord l’outil OCR PDF afin que le texte soit disponible.',
      },
    ],
  },
  'ask-multiple-pdfs': {
    // Ask Across PDFs
    name: 'Interroger plusieurs PDF',
    // Ask one question across several PDFs at once.
    summary: 'Posez une même question à plusieurs PDF à la fois.',
    // Start Chat
    cta: 'Démarrer la discussion',
    seo: {
      // Chat with Multiple PDFs — Cross-Document AI
      title: 'Interroger plusieurs PDF — IA multi-documents',
      // Ask questions across several PDFs at once. Compare contracts, papers or reports and get answers that cite the document and page for every claim.
      description:
        'Interrogez plusieurs PDF à la fois. Comparez contrats, articles ou rapports et obtenez des réponses citant le document et la page de chaque affirmation.',
      // Ask Questions Across Multiple PDFs
      h1: 'Interrogez plusieurs PDF à la fois',
      // Load a set of contracts, research papers or reports and ask one question across all of them. Answers name the document and page behind every statement.
      intro:
        'Chargez un ensemble de contrats, d’articles de recherche ou de rapports et posez une seule question sur l’ensemble. Les réponses indiquent le document et la page à l’origine de chaque affirmation.',
    },
    howTo: [
      // Add several PDFs.
      'Ajoutez plusieurs PDF.',
      // Ask a question that spans the documents.
      'Posez une question qui porte sur l’ensemble des documents.',
      // Follow the citations to each source.
      'Suivez les citations vers chaque source.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Réponses avec citations de pages',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        // Your document stays yours
        title: 'Votre document reste le vôtre',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        // Compare at a glance
        title: 'Comparaison d’un coup d’œil',
        // Ask how terms, results or figures differ between documents and get a side-by-side answer.
        body: 'Demandez en quoi les conditions, résultats ou chiffres diffèrent d’un document à l’autre et obtenez une réponse comparative.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Que devient mon document ?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA peut-elle se tromper ?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
    ],
  },
  'summarize-pdf': {
    // Summarize PDF
    name: 'Résumer un PDF',
    // Get an overview, key points, decisions and figures with page references.
    summary:
      'Obtenez une vue d’ensemble, les points clés, les décisions et les chiffres avec références de pages.',
    // Summarize File
    cta: 'Résumer le fichier',
    seo: {
      // Summarize PDF with AI — Overview & Key Points
      title: 'Résumer un PDF par IA — Vue d’ensemble et points clés',
      // Generate a PDF overview with key points, decisions and figures. Follow AI page references to verify the summary against your document.
      description:
        'Générez un résumé de PDF : points clés, décisions et chiffres. Suivez les références de pages de l’IA pour vérifier le résumé dans votre document.',
      // Summarize a PDF with AI
      h1: 'Résumer un PDF avec l’IA',
      // Get an overview of a report, paper or contract followed by key points, decisions and figures. Use the page references to check the generated summary against the source.
      intro:
        'Obtenez une vue d’ensemble d’un rapport, d’un article ou d’un contrat, suivie des points clés, des décisions et des chiffres. Servez-vous des références de pages pour comparer le résumé généré à la source.',
    },
    howTo: [
      // Open a PDF with selectable text, or run OCR first.
      'Ouvrez un PDF contenant du texte sélectionnable, ou lancez d’abord l’OCR.',
      // Select Summarize.
      'Sélectionnez Résumer.',
      // Review the page references, then copy or download the summary as Markdown.
      'Consultez les références de pages, puis copiez le résumé ou téléchargez-le au format Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Réponses avec citations de pages',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        // Your document stays yours
        title: 'Votre document reste le vôtre',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        // Overview and key details
        title: 'Vue d’ensemble et détails clés',
        // The summary starts with a short overview, then lists key points, decisions and figures. Copy the result or download it as Markdown.
        body: 'Le résumé commence par une courte vue d’ensemble, puis liste les points clés, les décisions et les chiffres. Copiez le résultat ou téléchargez-le au format Markdown.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Que devient mon document ?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA peut-elle se tromper ?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
      {
        // How long can the PDF be?
        q: 'Quelle peut être la longueur du PDF ?',
        // Each request accepts up to 1.2 million characters of extracted document text. Longer documents are rejected rather than shortened silently; split them into smaller parts first. Scans need OCR before summarization.
        a: 'Chaque requête accepte jusqu’à 1,2 million de caractères de texte extrait du document. Les documents plus longs sont refusés au lieu d’être tronqués en silence ; découpez-les d’abord en parties plus petites. Les documents numérisés nécessitent un OCR avant le résumé.',
      },
    ],
  },
  'translate-pdf': {
    // Translate PDF
    name: 'Traduire un PDF',
    // Translate PDF text into 45 languages and compare side by side.
    summary: 'Traduisez le texte d’un PDF dans 45 langues et comparez côte à côte.',
    // Translate Now
    cta: 'Traduire maintenant',
    seo: {
      // Translate PDF — AI Document Translation
      title: 'Traduire un PDF — Traduction de documents par IA',
      // Translate the text of a PDF into 45 languages with AI. Review the original and the translation side by side, page by page, and download it as a Word document or text.
      description:
        'Traduisez le texte d’un PDF dans 45 langues avec l’IA. Comparez original et traduction côte à côte, page par page, et téléchargez-la en Word ou en texte.',
      // Translate a PDF
      h1: 'Traduire un PDF',
      // Translate contracts, manuals and research papers page by page. Headings, paragraphs and lists are kept, and you can read the original and the translation side by side before downloading it as Word or text.
      intro:
        'Traduisez contrats, manuels et articles de recherche page par page. Les titres, paragraphes et listes sont conservés, et vous pouvez lire l’original et la traduction côte à côte avant de la télécharger en Word ou en texte.',
    },
    howTo: [
      // Open a PDF with selectable text (run OCR PDF first for scans).
      'Ouvrez un PDF contenant du texte sélectionnable (lancez d’abord l’outil OCR PDF pour les documents numérisés).',
      // Choose the language to translate into, and which pages.
      'Choisissez la langue de traduction et les pages à traduire.',
      // Review the side-by-side translation and download it as Word or text.
      'Vérifiez la traduction côte à côte, puis téléchargez-la en Word ou en texte.',
    ],
    benefits: [
      {
        // Your document stays yours
        title: 'Votre document reste le vôtre',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        // Side-by-side review
        title: 'Relecture côte à côte',
        // Each page shows the original and the translation next to each other, so you can check the meaning as you read.
        body: 'Chaque page affiche l’original et la traduction l’un à côté de l’autre, pour vérifier le sens au fil de la lecture.',
      },
      {
        // 45 languages
        title: '45 langues',
        // Translate into major world languages, including right-to-left scripts such as Arabic and Hebrew. The source language is detected automatically.
        body: 'Traduisez dans les principales langues du monde, y compris les écritures de droite à gauche comme l’arabe et l’hébreu. La langue source est détectée automatiquement.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Que devient mon document ?',
        // The text of your PDF is read in your browser and sent in parts through PDF NOVA to Anthropic to translate it; the file itself and its name are not sent. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Le texte de votre PDF est lu dans votre navigateur puis envoyé par morceaux, par l’intermédiaire de PDF NOVA, à Anthropic pour être traduit ; le fichier lui-même et son nom ne sont pas envoyés. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        // Is the page layout kept?
        q: 'La mise en page est-elle conservée ?',
        // Headings, paragraphs and list items are kept and exported as a Word document or plain text. The original page layout, pictures and tables are not recreated.
        a: 'Les titres, paragraphes et éléments de liste sont conservés et exportés dans un document Word ou en texte brut. La mise en page d’origine, les images et les tableaux ne sont pas recréés.',
      },
      {
        // Is machine translation good enough for legal documents?
        q: 'La traduction automatique est-elle suffisante pour des documents juridiques ?',
        // It is useful for understanding content, but important legal or medical documents should be reviewed by a qualified human translator.
        a: 'Elle est utile pour comprendre le contenu, mais les documents juridiques ou médicaux importants doivent être relus par un traducteur humain qualifié.',
      },
    ],
  },
  'pdf-study-guide': {
    // AI Study Guide
    name: 'Guide d’étude IA',
    // Create key concepts, definitions and review questions from a PDF.
    summary: 'Créez concepts clés, définitions et questions de révision à partir d’un PDF.',
    // Start Studying
    cta: 'Commencer à étudier',
    seo: {
      // AI PDF Study Guide — Concepts & Review Questions
      title: 'Guide d’étude PDF par IA — Concepts et questions',
      // Create a study guide from PDF lecture notes or papers: key concepts, definitions and five review questions with answers and page references.
      description:
        'Créez un guide d’étude à partir de cours ou d’articles en PDF : concepts clés, définitions et cinq questions de révision avec réponses et références de pages.',
      // Create a Study Guide from a PDF
      h1: 'Créer un guide d’étude à partir d’un PDF',
      // Open lecture slides, a textbook chapter or a paper to generate key concepts, terms with definitions and five review questions with answers. Check the page references as you study.
      intro:
        'Ouvrez des diapositives de cours, un chapitre de manuel ou un article pour générer concepts clés, termes avec leurs définitions et cinq questions de révision avec réponses. Vérifiez les références de pages pendant que vous étudiez.',
    },
    howTo: [
      // Open your study material.
      'Ouvrez votre support d’étude.',
      // Select Create study guide.
      'Sélectionnez Créer un guide d’étude.',
      // Review the guide and page references, then copy it or download it as Markdown.
      'Consultez le guide et les références de pages, puis copiez-le ou téléchargez-le au format Markdown.',
    ],
    benefits: [
      {
        // Answers with page citations
        title: 'Réponses avec citations de pages',
        // Page references let you open the cited source and check the answer against your document. AI can make mistakes, so verify important details.
        body: 'Les références de page vous permettent d’ouvrir la source citée et de vérifier la réponse dans votre document. L’IA peut se tromper : vérifiez les informations importantes.',
      },
      {
        // Your document stays yours
        title: 'Votre document reste le vôtre',
        // Text is extracted in your browser and sent to Anthropic through PDF NOVA to answer your request. The original PDF is not uploaded to the AI service.
        body: 'Le texte est extrait dans votre navigateur puis envoyé à Anthropic par l’intermédiaire de PDF NOVA pour répondre à votre demande. Le PDF d’origine n’est pas envoyé au service d’IA.',
      },
      {
        // Questions for review
        title: 'Des questions pour réviser',
        // Use the generated questions to review what you have learned, then check the answers and the source document.
        body: 'Utilisez les questions générées pour réviser ce que vous avez appris, puis vérifiez les réponses et le document source.',
      },
    ],
    faqs: [
      {
        // What happens to my document?
        q: 'Que devient mon document ?',
        // The text of your PDF, its file name and your questions are sent through PDF NOVA to Anthropic to generate a response. PDF NOVA does not save this content to a database or application logs. The provider handles submitted data under its own retention and data-use terms.
        a: 'Le texte de votre PDF, son nom de fichier et vos questions sont envoyés par l’intermédiaire de PDF NOVA à Anthropic afin de générer une réponse. PDF NOVA n’enregistre pas ces contenus dans une base de données ni dans les journaux de l’application. Le prestataire traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      },
      {
        // Can the AI make mistakes?
        q: 'L’IA peut-elle se tromper ?',
        // Yes. AI output can be incomplete or wrong, which is why answers include page citations. Always verify important facts against the cited pages.
        a: 'Oui. Les réponses de l’IA peuvent être incomplètes ou erronées, c’est pourquoi elles s’accompagnent de citations de pages. Vérifiez toujours les informations importantes dans les pages citées.',
      },
    ],
  },
  'compare-pdf': {
    // Compare PDF
    name: 'Comparer des PDF',
    // Highlight the differences between two versions of a PDF.
    summary: 'Mettez en évidence les différences entre deux versions d’un PDF.',
    // Compare Files
    cta: 'Comparer les fichiers',
    seo: {
      // Compare PDF Files — Find Differences Online
      title: 'Comparer des PDF — Trouver les différences en ligne',
      // Compare two PDF versions side by side. Additions, deletions and changes are highlighted so you can review contract and document revisions quickly.
      description:
        'Comparez deux versions d’un PDF côte à côte. Ajouts, suppressions et modifications sont surlignés pour relire rapidement les révisions de vos documents.',
      // Compare Two PDF Files
      h1: 'Comparer deux fichiers PDF',
      // Spot what changed between two versions of a contract, policy or report. Text additions and deletions are highlighted side by side, with a list of every change.
      intro:
        'Repérez ce qui a changé entre deux versions d’un contrat, d’une politique ou d’un rapport. Les ajouts et suppressions de texte sont surlignés côte à côte, avec la liste de chaque modification.',
    },
    howTo: [
      // Add the original and the revised PDF.
      'Ajoutez le PDF d’origine et le PDF révisé.',
      // Review highlighted differences page by page.
      'Examinez les différences surlignées page par page.',
      // Export the list of changes.
      'Exportez la liste des modifications.',
    ],
    benefits: [
      {
        // Every change listed
        title: 'Chaque modification listée',
        // A change list lets you step through each insertion and deletion instead of hunting visually.
        body: 'Une liste des modifications permet de parcourir chaque insertion et chaque suppression sans avoir à les chercher à l’œil.',
      },
      {
        // Side-by-side view
        title: 'Vue côte à côte',
        // Read extracted text side by side with additions and deletions highlighted. Images and formatting are not compared.
        body: 'Lisez le texte extrait côte à côte, avec les ajouts et les suppressions surlignés. Les images et la mise en forme ne sont pas comparées.',
      },
    ],
    faqs: [
      {
        // Can I compare scanned documents?
        q: 'Puis-je comparer des documents numérisés ?',
        // Text comparison needs a text layer. Run OCR PDF on scanned versions first.
        a: 'La comparaison de texte nécessite une couche de texte. Lancez d’abord l’outil OCR PDF sur les versions numérisées.',
      },
    ],
  },
};

export default tools;
