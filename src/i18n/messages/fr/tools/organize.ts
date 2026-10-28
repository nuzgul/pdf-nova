import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: 'Fusionner des PDF',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: 'Combinez plusieurs PDF en un seul document, dans l’ordre de votre choix.',
    // Merge Files
    cta: 'Fusionner les fichiers',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: 'Fusionner des PDF en ligne — gratuit et privé',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description:
        'Fusionnez plusieurs PDF en un seul document. Réorganisez les fichiers, choisissez les pages, le tout dans votre navigateur, sans inscription ni filigrane.',
      // Merge PDF Files Online
      h1: 'Fusionner des PDF en ligne',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro:
        'Réunissez contrats, rapports, scans et justificatifs dans un seul PDF bien ordonné. Déposez vos fichiers, faites-les glisser dans le bon ordre, choisissez les pages à inclure et téléchargez un seul document fusionné.',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      'Ajoutez au moins deux fichiers PDF, ou déposez-les sur la page.',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      'Faites glisser les fichiers dans l’ordre souhaité. Vous pouvez limiter chaque fichier à une plage de pages, par exemple 1-3, 5.',
      // Select “Merge PDF” and download the combined file.
      'Sélectionnez « Fusionner des PDF » et téléchargez le fichier combiné.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Pick exactly which pages
        title: 'Choisissez exactement les pages',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: 'Utilisez une plage de pages par fichier pour écarter pages de garde, versos vierges ou annexes, sans étape de division séparée.',
      },
      {
        // Keeps pages intact
        title: 'Pages conservées intactes',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: 'Les pages sont copiées telles quelles : le texte reste sélectionnable et les graphiques vectoriels restent nets. Rien n’est rendu à nouveau ni recompressé.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Merge PDF free?
        q: 'L’outil Fusionner des PDF est-il gratuit ?',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Fusionner des PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How many PDFs can I merge at once?
        q: 'Combien de PDF puis-je fusionner à la fois ?',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: 'Il n’y a pas de limite fixe. La fusion se faisant dans votre navigateur, la limite pratique est la mémoire de votre appareil : des dizaines de documents classiques sont fusionnés en quelques secondes.',
      },
      {
        // Can I merge only some pages of each PDF?
        q: 'Puis-je fusionner seulement certaines pages de chaque PDF ?',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: 'Oui. Saisissez une plage de pages pour n’importe quel fichier (par exemple 1-4, 7, 10-12) : seules ces pages sont ajoutées au document fusionné.',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: 'La fusion réduit-elle la qualité de mes PDF ?',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: 'Non. Les pages sont copiées sans être rendues à nouveau : texte, images et polices sont conservés à l’identique.',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: 'Diviser un PDF',
    // Extract page ranges or split every page into its own PDF.
    summary: 'Extrayez des plages de pages ou séparez chaque page dans son propre PDF.',
    // Split Pages
    cta: 'Diviser les pages',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: 'Diviser un PDF — séparer les pages en ligne, gratuit',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description:
        'Divisez un PDF en plusieurs fichiers par plage de pages, blocs de taille fixe ou page par page. Traité dans votre navigateur : aucun envoi de votre document.',
      // Split PDF Online
      h1: 'Diviser un PDF en ligne',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro:
        'Découpez un gros PDF en documents plus petits. Divisez par plages de pages personnalisées, en blocs égaux, ou page par page dans des fichiers séparés, puis téléchargez les parties une à une ou dans un ZIP.',
    },
    howTo: [
      // Choose the PDF you want to split.
      'Choisissez le PDF à diviser.',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      'Choisissez une méthode : plages personnalisées (p. ex. 1-5, 8, 12-24), toutes les N pages, ou un fichier par page.',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      'Sélectionnez « Diviser un PDF » et téléchargez les fichiers obtenus ou une archive ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Flexible split modes
        title: 'Modes de division flexibles',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: 'Plages personnalisées, blocs de taille fixe, pages paires ou impaires, pages seules : les façons courantes de découper un document sont couvertes.',
      },
      {
        // One-click ZIP download
        title: 'Téléchargement ZIP en un clic',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: 'Lorsqu’une division produit plusieurs fichiers, téléchargez-les ensemble dans une seule archive ZIP aux noms de fichiers clairs.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Split PDF free?
        q: 'L’outil Diviser un PDF est-il gratuit ?',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Diviser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How do I write page ranges?
        q: 'Comment saisir les plages de pages ?',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: 'Séparez les plages par des virgules et utilisez un tiret pour une plage : « 1-3, 5, 9-12 » crée trois fichiers contenant les pages 1 à 3, la page 5 et les pages 9 à 12.',
      },
      {
        // Does splitting change the content of my pages?
        q: 'La division modifie-t-elle le contenu de mes pages ?',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: 'Non. Les pages sont copiées sans modification : le texte reste recherchable et les images gardent leur qualité d’origine.',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: 'Organiser un PDF',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: 'Réorganisez, faites pivoter et supprimez des pages grâce à une grille de miniatures.',
    // Organize Pages
    cta: 'Organiser les pages',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: 'Organiser un PDF : réordonner, pivoter, supprimer',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description:
        'Réorganisez les pages d’un PDF par glisser-déposer, faites pivoter les scans couchés, supprimez les pages inutiles. Outil visuel et privé, dans le navigateur.',
      // Organize PDF Pages
      h1: 'Organiser les pages d’un PDF',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro:
        'Visualisez chaque page en miniature, puis faites-les glisser dans un nouvel ordre, faites pivoter celles qui sont de travers et supprimez celles dont vous n’avez pas besoin. Enregistrez le résultat dans un nouveau PDF.',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      'Ouvrez votre PDF : chaque page apparaît sous forme de miniature.',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      'Faites glisser les pages pour les réordonner, utilisez les boutons de rotation pour corriger l’orientation et retirez les pages inutiles.',
      // Select “Save PDF” to download the reorganized document.
      'Sélectionnez « Enregistrer le PDF » et téléchargez le document réorganisé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Visual page grid
        title: 'Grille de pages visuelle',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: 'Travaillez avec de vrais aperçus plutôt que des numéros de page : vous voyez clairement ce que vous déplacez ou supprimez.',
      },
      {
        // Keyboard accessible
        title: 'Accessible au clavier',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: 'Chaque action (déplacer, pivoter, supprimer) est disponible au clavier comme par glisser-déposer.',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: 'L’outil Organiser un PDF est-il gratuit ?',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Organiser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can I undo a change?
        q: 'Puis-je annuler une modification ?',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: 'Oui. Rien n’est écrit tant que vous n’enregistrez pas, et vous pouvez réinitialiser l’ordre des pages à tout moment avant le téléchargement.',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: 'Faire pivoter un PDF',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: 'Faites pivoter toutes les pages ou certaines pages de 90°, 180° ou 270°.',
    // Rotate Pages
    cta: 'Faire pivoter les pages',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: 'Faire pivoter un PDF en ligne : gratuit et définitif',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description:
        'Faites pivoter des pages PDF de façon définitive : toutes ou seulement celles de travers, de 90° ou 180°. Aperçu et téléchargement dans votre navigateur.',
      // Rotate PDF Pages
      h1: 'Faire pivoter les pages d’un PDF',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro:
        'Corrigez pour de bon les scans couchés ou à l’envers. Faites pivoter tout le document d’un coup, ou cliquez sur chaque page pour la tourner, puis enregistrez un PDF qui s’ouvre dans le bon sens partout.',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      'Ouvrez le PDF dont vous voulez faire pivoter les pages.',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      'Faites pivoter toutes les pages en une fois, ou sélectionnez des pages et faites-les pivoter vers la gauche ou vers la droite.',
      // Select “Save PDF” to download the corrected file.
      'Sélectionnez « Enregistrer le PDF » et téléchargez le fichier corrigé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Permanent rotation
        title: 'Rotation définitive',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: 'La rotation est enregistrée dans le fichier lui-même : les pages s’affichent correctement dans tous les lecteurs PDF et à l’impression.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Rotate PDF free?
        q: 'L’outil Faire pivoter un PDF est-il gratuit ?',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Faire pivoter un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Is the rotation permanent?
        q: 'La rotation est-elle définitive ?',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: 'Oui. La rotation des pages est écrite dans le PDF que vous téléchargez, contrairement à l’option temporaire « pivoter la vue » de la plupart des lecteurs.',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: 'Supprimer des pages PDF',
    // Remove unwanted pages from a PDF and save the rest.
    summary: 'Retirez les pages indésirables d’un PDF et enregistrez le reste.',
    // Delete Pages
    cta: 'Supprimer les pages',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: 'Supprimer des pages d’un PDF en ligne et gratuitement',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description:
        'Supprimez des pages d’un PDF en quelques clics : choisissez-les sur les miniatures et téléchargez une copie propre. Privé, gratuit, sans inscription.',
      // Delete Pages from a PDF
      h1: 'Supprimer des pages d’un PDF',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro:
        'Retirez pages de garde, pages blanches, publicités ou sections confidentielles. Sélectionnez les pages visuellement sur les miniatures et enregistrez un nouveau PDF qui ne contient que ce que vous souhaitez conserver.',
    },
    howTo: [
      // Open the PDF you want to edit.
      'Ouvrez le PDF à modifier.',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      'Cliquez sur les pages à retirer (ou saisissez une plage comme 2-4, 9).',
      // Select “Save PDF” to download the document without those pages.
      'Sélectionnez « Enregistrer le PDF » pour télécharger le document sans ces pages.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // See before you delete
        title: 'Vérifiez avant de supprimer',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: 'Les miniatures permettent de confirmer que vous retirez les bonnes pages avant tout enregistrement.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Delete PDF Pages free?
        q: 'L’outil Supprimer des pages PDF est-il gratuit ?',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Supprimer des pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Does deleting pages reduce the file size?
        q: 'Supprimer des pages réduit-il la taille du fichier ?',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: 'En général, oui. Les ressources utilisées uniquement par les pages supprimées, comme leurs images, sont retirées du nouveau fichier.',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: 'Extraire des pages PDF',
    // Pull selected pages out of a PDF into a new document.
    summary: 'Sortez les pages de votre choix d’un PDF dans un nouveau document.',
    // Extract Pages
    cta: 'Extraire les pages',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: 'Extraire des pages d’un PDF et les enregistrer',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description:
        'Extrayez des pages précises d’un PDF dans un nouveau fichier. Choisissez par numéro ou plage et téléchargez aussitôt. Hors ligne dans votre navigateur, gratuit.',
      // Extract Pages from a PDF
      h1: 'Extraire des pages d’un PDF',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro:
        'Vous n’avez besoin que de quelques pages d’un long document ? Choisissez celles que vous voulez, par exemple 3, 7-9, et enregistrez-les dans un nouveau PDF plus léger, sans toucher à l’original.',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      'Ouvrez le PDF qui contient les pages dont vous avez besoin.',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      'Saisissez les pages à extraire, par exemple 1-2, 6, 10-12, ou sélectionnez-les sur les miniatures.',
      // Select “Extract pages” to download them as one new PDF.
      'Sélectionnez « Extraire des pages PDF » pour les télécharger dans un seul nouveau PDF.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Original stays untouched
        title: 'L’original reste intact',
        // A new file is created with the selected pages; your source document is never modified.
        body: 'Un nouveau fichier est créé avec les pages sélectionnées ; votre document source n’est jamais modifié.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Extract PDF Pages free?
        q: 'L’outil Extraire des pages PDF est-il gratuit ?',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Extraire des pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // What is the difference between extract and split?
        q: 'Quelle est la différence entre extraire et diviser ?',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: 'L’extraction enregistre les pages choisies dans un seul nouveau PDF. La division découpe un document en plusieurs fichiers, par exemple un fichier par plage ou par page.',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: 'Supprimer les pages blanches',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: 'Détectez et supprimez les pages vides, idéal pour les scans recto verso.',
    // Remove Blanks
    cta: 'Supprimer les blancs',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: 'Supprimer les pages blanches d’un PDF automatiquement',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description:
        'Repérez et supprimez les pages blanches ou presque vides de vos PDF numérisés. Vérifiez les pages détectées, réglez la sensibilité et téléchargez le fichier.',
      // Remove Blank Pages from PDF
      h1: 'Supprimer les pages blanches d’un PDF',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro:
        'Les scanners recto verso capturent souvent les versos vides des pages imprimées d’un seul côté. Cet outil analyse chaque page, signale les pages blanches pour vérification et les supprime en une seule étape.',
    },
    howTo: [
      // Open a scanned or exported PDF.
      'Ouvrez un PDF numérisé ou exporté.',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      'Vérifiez les pages signalées comme blanches et ajustez la sensibilité si nécessaire : vous pouvez conserver ou supprimer chaque page manuellement.',
      // Select “Remove blank pages” and download the cleaned PDF.
      'Sélectionnez « Supprimer les pages blanches » et téléchargez le PDF nettoyé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Adjustable sensitivity
        title: 'Sensibilité réglable',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: 'Les pages ne contenant que du bruit de scanner, une légère transparence du verso ou une marque isolée peuvent tout de même être détectées en réglant le seuil d’encre.',
      },
      {
        // You stay in control
        title: 'Vous gardez la main',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: 'Les pages détectées vous sont d’abord présentées pour vérification : rien d’important n’est supprimé par erreur.',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: 'L’outil Supprimer les pages blanches est-il gratuit ?',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Supprimer les pages blanches est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How does blank page detection work?
        q: 'Comment fonctionne la détection des pages blanches ?',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: 'Chaque page est rendue en basse résolution dans votre navigateur, puis la proportion de pixels non blancs est mesurée. Les pages situées sous le seuil que vous définissez sont marquées comme blanches.',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: 'Compresser un PDF',
    // Reduce PDF file size by optimising images and file structure.
    summary: 'Réduisez la taille d’un PDF en optimisant les images et la structure du fichier.',
    // Reduce Size
    cta: 'Réduire la taille',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: 'Compresser un PDF — réduire sa taille en ligne',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description:
        'Compressez un PDF pour l’envoyer par e-mail ou le téléverser. Choisissez le niveau, voyez la taille économisée et téléchargez, en privé dans votre navigateur.',
      // Compress PDF Files
      h1: 'Compresser des fichiers PDF',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro:
        'Réduisez les PDF trop volumineux pour être envoyés par e-mail ou téléversés. Les images sont rééchantillonnées et recompressées, la structure du fichier est optimisée, et le texte reste net et sélectionnable.',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      'Ouvrez le PDF à alléger.',
      // Choose a compression level: high quality, balanced or maximum compression.
      'Choisissez un niveau de compression : haute qualité, équilibré ou compression maximale.',
      // Compare the before and after size and download the compressed PDF.
      'Comparez la taille avant et après, puis téléchargez le PDF compressé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Smart image recompression
        title: 'Recompression intelligente des images',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: 'Les grandes photos et les scans sont réduits à une résolution adaptée au niveau choisi ; le texte et les graphiques vectoriels ne sont pas touchés.',
      },
      {
        // Honest results
        title: 'Des résultats honnêtes',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: 'Vous voyez la taille exacte avant et après. Si un fichier est déjà optimisé, nous vous le disons au lieu de produire un fichier plus gros.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Compress PDF free?
        q: 'L’outil Compresser un PDF est-il gratuit ?',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Compresser un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How much smaller will my PDF get?
        q: 'De combien mon PDF sera-t-il allégé ?',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: 'Cela dépend du contenu. Les PDF numérisés ou riches en photos perdent souvent 50 à 90 % de leur taille. Les PDF contenant uniquement du texte sont généralement déjà compacts et diminuent moins.',
      },
      {
        // Will compression make text blurry?
        q: 'La compression rend-elle le texte flou ?',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: 'Non. Le texte et les graphiques vectoriels ne sont ni rastérisés ni rééchantillonnés : seules les images intégrées sont recompressées.',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: 'Rogner un PDF',
    // Trim margins and white space from PDF pages.
    summary: 'Supprimez les marges et les espaces blancs des pages PDF.',
    // Crop Pages
    cta: 'Rogner les pages',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: 'Rogner un PDF — supprimer marges et espaces blancs',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description:
        'Rognez un PDF pour retirer marges, repères d’impression ou espaces blancs. Réglez les marges visuellement ou en mm, sur toutes les pages. Gratuit et privé.',
      // Crop PDF Pages
      h1: 'Rogner les pages d’un PDF',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro:
        'Réduisez les marges superflues pour mieux lire vos documents sur téléphone et tablette, ou éliminez les repères d’impression et les bords de scanner. Prévisualisez la zone de rognage sur vos pages avant d’enregistrer.',
    },
    howTo: [
      // Open the PDF you want to crop.
      'Ouvrez le PDF à rogner.',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      'Réglez les marges haute, basse, gauche et droite à retirer, ou faites glisser la zone de rognage sur l’aperçu.',
      // Apply to all pages or the current page, then download the cropped PDF.
      'Appliquez le rognage à toutes les pages ou à la page courante, puis téléchargez le PDF rogné.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Precise margins
        title: 'Marges précises',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: 'Saisissez des valeurs exactes en millimètres ou en points pour des résultats homogènes sur toutes les pages.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Crop PDF free?
        q: 'L’outil Rogner un PDF est-il gratuit ?',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Rogner un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Does cropping delete the hidden content?
        q: 'Le rognage supprime-t-il le contenu masqué ?',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: 'Le rognage définit la zone visible de chaque page. Le contenu situé hors de la zone de rognage est masqué dans tous les lecteurs PDF, mais pas effacé définitivement : utilisez « Caviarder un PDF » pour supprimer définitivement un contenu sensible.',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: 'Redimensionner les pages PDF',
    // Change page size to A4, US Letter, Legal and more.
    summary: 'Changez le format des pages en A4, US Letter, Legal et plus encore.',
    // Resize Pages
    cta: 'Redimensionner les pages',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: 'Redimensionner un PDF en A4, Letter ou Legal',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description:
        'Changez le format des pages d’un PDF en A4, US Letter, Legal, A3 ou format personnalisé. Le contenu est mis à l’échelle sans déformation, dans votre navigateur.',
      // Resize PDF Pages
      h1: 'Redimensionner les pages d’un PDF',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro:
        'Uniformisez les documents aux formats de page mixtes, ou passez du US Letter à l’A4 avant l’impression. Chaque page est mise à l’échelle proportionnellement et centrée sur le nouveau format.',
    },
    howTo: [
      // Open the PDF you want to resize.
      'Ouvrez le PDF à redimensionner.',
      // Choose a target page size and orientation.
      'Choisissez un format de page cible et une orientation.',
      // Select “Resize PDF” and download the result.
      'Sélectionnez « Redimensionner les pages PDF » et téléchargez le résultat.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Scaled to fit
        title: 'Mise à l’échelle adaptée',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: 'Le contenu est mis à l’échelle proportionnellement et centré : rien n’est étiré ni coupé.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Is Resize PDF free?
        q: 'L’outil Redimensionner les pages PDF est-il gratuit ?',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Redimensionner les pages PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Will the text still be selectable?
        q: 'Le texte restera-t-il sélectionnable ?',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: 'Oui. Les pages sont mises à l’échelle en tant que contenu vectoriel : le texte reste net et sélectionnable.',
      },
    ],
  },
};

export default tools;
