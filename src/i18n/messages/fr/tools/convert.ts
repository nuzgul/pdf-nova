import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: 'PDF en Word',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: 'Convertissez vos PDF en documents Word (DOCX) modifiables.',
    // Convert to DOCX
    cta: 'Convertir en DOCX',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: 'Convertir un PDF en Word — DOCX modifiable',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description:
        'Convertissez un PDF en Word dans votre navigateur. Paragraphes, titres, listes, gras, italique et images deviennent un DOCX que vous pouvez modifier.',
      // Convert PDF to Word
      h1: 'Convertir un PDF en Word',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro:
        'Transformez un PDF en document Word modifiable. Le texte est reconstruit en vrais paragraphes, titres et listes, et les images intégrées sont copiées : vous pouvez ainsi retravailler le contenu au lieu de le retaper.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Ouvrez le PDF à convertir.',
      // Choose the pages and whether to include images.
      'Choisissez les pages et indiquez si les images doivent être incluses.',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      'Téléchargez le document Word et ouvrez-le dans Word, Google Docs ou LibreOffice.',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: 'Du texte modifiable, pas des zones de texte',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: 'Les lignes sont regroupées en paragraphes fluides ; titres, listes à puces, gras et italique sont reconstruits sous forme de mise en forme Word.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Works with Word and Google Docs
        title: 'Compatible avec Word et Google Docs',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: 'Le fichier DOCX s’ouvre dans Microsoft Word, LibreOffice, Pages et Google Docs.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Will the Word file look exactly like the PDF?
        q: 'Le fichier Word sera-t-il identique au PDF ?',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: 'Le texte, les titres, les listes, le gras/italique et les images sont conservés. Les tableaux, les couleurs de texte, les mises en page à plusieurs colonnes et les positions exactes ne sont pas reproduits par le convertisseur intégré au navigateur : le texte s’écoule à la place en paragraphes Word classiques.',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: 'Puis-je convertir un PDF numérisé en Word ?',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: 'Les PDF numérisés contiennent des images de texte. Lancez d’abord l’outil OCR PDF pour que le texte soit reconnu, puis convertissez le résultat en Word.',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: 'Word en PDF',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: 'Convertissez vos fichiers DOC et DOCX en PDF qui s’affichent partout de la même façon.',
    // Create PDF
    cta: 'Créer le PDF',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: 'Word en PDF — Convertir un DOCX en PDF en ligne',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description:
        'Convertissez vos documents Word (DOC, DOCX, ODT, RTF) en PDF en conservant polices, images et mise en page. Un rendu identique sur chaque appareil.',
      // Convert Word to PDF
      h1: 'Convertir un document Word en PDF',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro:
        'Transformez vos documents Word en PDF qui s’affichent et s’impriment de la même façon sur tous les écrans et toutes les imprimantes. Le texte, les images, les tableaux et la mise en page sont conservés, et les polices utilisées sont intégrées au PDF.',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      'Envoyez un fichier DOC, DOCX, ODT ou RTF.',
      // Wait a moment while it is converted.
      'Patientez pendant la conversion.',
      // Download your PDF.
      'Téléchargez votre PDF.',
    ],
    benefits: [
      {
        // Print-ready output
        title: 'Prêt pour l’impression',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: 'Le format de page, les marges et les polices sont figés dans le PDF : le document s’imprime de la même façon partout.',
      },
      {
        // Secure cloud processing
        title: 'Traitement cloud sécurisé',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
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
        // Is Word to PDF free?
        q: 'L’outil Word en PDF est-il gratuit ?',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Word en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Is it safe to upload my document?
        q: 'Est-il sûr d’envoyer mon document ?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
      {
        // Which formats are supported?
        q: 'Quels formats sont pris en charge ?',
        // DOC, DOCX, ODT and RTF files.
        a: 'Les fichiers DOC, DOCX, ODT et RTF.',
      },
      {
        // Why does a font look different?
        q: 'Pourquoi une police est-elle différente ?',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: 'Si un document utilise une police indisponible sur le serveur de conversion, une police similaire, avec le même espacement, est utilisée à la place. Intégrez les polices dans Word (Fichier › Options › Enregistrer) pour obtenir une correspondance exacte.',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: 'PDF en JPG',
    // Convert each PDF page into a high-resolution JPG image.
    summary: 'Convertissez chaque page d’un PDF en image JPG haute résolution.',
    // Convert to JPG
    cta: 'Convertir en JPG',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: 'Convertir un PDF en JPG — Pages en images',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description:
        'Convertissez un PDF en JPG à 72, 150 ou 300 DPI. Choisissez les pages et la qualité, puis téléchargez les images ou un ZIP. Dans votre navigateur, sans envoi.',
      // Convert PDF to JPG
      h1: 'Convertir un PDF en JPG',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro:
        'Enregistrez des pages de PDF en images JPG pour des diaporamas, des publications sur les réseaux sociaux, des sites web ou des messageries. Choisissez la résolution et la qualité, puis convertissez les pages sélectionnées ou tout le document.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Ouvrez le PDF à convertir.',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      'Choisissez la résolution (DPI), la qualité JPG et les pages à convertir.',
      // Download each image or all images as a ZIP file.
      'Téléchargez chaque image ou toutes les images dans un fichier ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Up to 300 DPI
        title: 'Jusqu’à 300 DPI',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
        body: 'Obtenez des images nettes pour l’impression et les présentations, ou des images plus légères de 72 à 150 DPI pour le web.',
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
        // Is PDF to JPG free?
        q: 'L’outil PDF en JPG est-il gratuit ?',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil PDF en JPG est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Which resolution should I choose?
        q: 'Quelle résolution choisir ?',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: '72 à 96 DPI suffisent pour l’écran et l’e-mail, 150 DPI convient à la plupart des documents, et 300 DPI est idéal pour imprimer ou zoomer sur les détails.',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: 'PDF en PNG',
    // Convert PDF pages into lossless PNG images.
    summary: 'Convertissez des pages de PDF en images PNG sans perte.',
    // Convert to PNG
    cta: 'Convertir en PNG',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: 'Convertir un PDF en PNG — Images sans perte',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description:
        'Convertissez un PDF en PNG : pages en images sans perte, texte et tracés nets. Choisissez DPI et pages, téléchargez un ZIP. Traitement sur votre appareil.',
      // Convert PDF to PNG
      h1: 'Convertir un PDF en PNG',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro:
        'Le PNG garde le texte, les schémas et les captures d’écran parfaitement nets, sans artefacts de compression. Convertissez des documents entiers ou des pages choisies, à la résolution voulue.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Ouvrez le PDF à convertir.',
      // Choose the resolution and pages to export.
      'Choisissez la résolution et les pages à exporter.',
      // Download the PNG images individually or as a ZIP.
      'Téléchargez les images PNG une par une ou dans un fichier ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Crisp text and diagrams
        title: 'Texte et schémas nets',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
        body: 'La sortie PNG sans perte évite les bords flous que le JPG peut introduire autour du texte et des tracés.',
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
        // Is PDF to PNG free?
        q: 'L’outil PDF en PNG est-il gratuit ?',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil PDF en PNG est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // PNG or JPG — which should I use?
        q: 'PNG ou JPG : lequel choisir ?',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: 'Utilisez le PNG pour le texte, les graphiques et les schémas, quand la netteté compte. Utilisez le JPG pour les pages riches en photos, quand un fichier plus léger compte davantage.',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: 'Image en PDF',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: 'Regroupez des images JPG, PNG et WebP dans un seul PDF.',
    // Create PDF
    cta: 'Créer le PDF',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: 'Image en PDF — Convertir JPG et PNG en PDF',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description:
        'Convertissez des images (JPG, PNG, WebP) en un seul PDF. Réorganisez-les, choisissez le format de page, l’orientation et les marges. Gratuit et privé.',
      // Convert Images to PDF
      h1: 'Convertir des images en PDF',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro:
        'Transformez photos, captures d’écran et pages numérisées en un seul PDF. Classez les images dans l’ordre, choisissez un format de page et une marge, puis téléchargez un document facile à partager ou à imprimer.',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      'Ajoutez vos images (JPG, PNG, WebP, GIF ou BMP).',
      // Drag them into order and choose page size, orientation and margins.
      'Faites-les glisser dans l’ordre voulu et choisissez le format de page, l’orientation et les marges.',
      // Select “Create PDF” to download the document.
      'Sélectionnez « Créer le PDF » pour télécharger le document.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Fit to any page size
        title: 'S’adapte à tous les formats de page',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
        body: 'Gardez chaque image à sa taille naturelle ou ajustez-la sur des pages A4 ou US Letter avec des marges régulières.',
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
        // Is Image to PDF free?
        q: 'L’outil Image en PDF est-il gratuit ?',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Image en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Which image formats can I use?
        q: 'Quels formats d’image puis-je utiliser ?',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: 'JPG/JPEG, PNG, WebP, GIF (première image) et BMP. Les images JPG sont intégrées sans recompression pour préserver la qualité.',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: 'PDF en Excel',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: 'Extrayez les tableaux d’un PDF vers des feuilles de calcul Excel modifiables.',
    // Convert to XLSX
    cta: 'Convertir en XLSX',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: 'Convertir un PDF en Excel — Tableaux en XLSX',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description:
        'Convertissez un PDF en Excel dans votre navigateur : les tableaux sont détectés et les nombres deviennent de vraies cellules, à additionner et à trier.',
      // Convert PDF to Excel
      h1: 'Convertir un PDF en Excel',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro:
        'Fini les chiffres retapés à la main depuis des relevés bancaires, des factures et des rapports. Les tableaux sont détectés d’après l’alignement du texte et exportés en lignes et colonnes dans un classeur Excel, sur votre appareil.',
    },
    howTo: [
      // Open the PDF containing tables.
      'Ouvrez le PDF contenant des tableaux.',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      'Choisissez une feuille par page ou une seule feuille pour l’ensemble, ainsi que les pages à convertir.',
      // Check the preview and download the XLSX workbook.
      'Vérifiez l’aperçu et téléchargez le classeur XLSX.',
    ],
    benefits: [
      {
        // Real cells, not images
        title: 'De vraies cellules, pas des images',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: 'Les nombres arrivent dans des cellules séparées sous forme de vrais nombres (1,250.00, (300) et 12 % compris), si bien que formules, tri et filtres fonctionnent immédiatement.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Does it work with scanned statements?
        q: 'Cela fonctionne-t-il avec des relevés numérisés ?',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: 'Les PDF numérisés nécessitent d’abord un OCR pour que les chiffres puissent être lus. Les PDF créés numériquement sont convertis directement.',
      },
      {
        // Will merged cells and borders be kept?
        q: 'Les cellules fusionnées et les bordures seront-elles conservées ?',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: 'Non. Les colonnes sont déterminées d’après l’alignement du texte ; les bordures de cellules, les couleurs et les cellules fusionnées ne sont pas copiées. Le texte situé hors des tableaux est conservé dans la colonne A, dans l’ordre de lecture.',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: 'Excel en PDF',
    // Convert spreadsheets into print-ready PDF pages.
    summary: 'Convertissez vos feuilles de calcul en pages PDF prêtes à imprimer.',
    // Create PDF
    cta: 'Créer le PDF',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: 'Excel en PDF — Convertir un fichier XLSX en PDF',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description:
        'Convertissez vos classeurs Excel (XLS, XLSX, ODS, CSV) en PDF en gardant quadrillage, mise en forme et sauts de page. Un fichier lisible par tous.',
      // Convert Excel to PDF
      h1: 'Convertir Excel en PDF',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro:
        'Partagez vos feuilles de calcul sous forme de PDF qui s’ouvrent partout et ne risquent pas d’être modifiés par accident. La mise en forme, la largeur des colonnes et les sauts de page de votre classeur sont respectés.',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      'Envoyez un fichier XLS, XLSX, ODS ou CSV.',
      // Wait for the conversion.
      'Patientez pendant la conversion.',
      // Download the PDF.
      'Téléchargez le PDF.',
    ],
    benefits: [
      {
        // Respects print settings
        title: 'Respecte les paramètres d’impression',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: 'Les zones d’impression, l’orientation des pages et la mise à l’échelle définies dans le classeur sont utilisées pour les pages du PDF.',
      },
      {
        // Secure cloud processing
        title: 'Traitement cloud sécurisé',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: 'L’outil Excel en PDF est-il gratuit ?',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Excel en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Is it safe to upload my document?
        q: 'Est-il sûr d’envoyer mon document ?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: 'PDF en PowerPoint',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: 'Transformez les pages d’un PDF en diapositives PowerPoint avec des zones de texte modifiables.',
    // Convert to PPTX
    cta: 'Convertir en PPTX',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: 'Convertir un PDF en PowerPoint — PPTX modifiable',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description:
        'Convertissez un PDF en PowerPoint dans votre navigateur. Le texte redevient modifiable, avec sa taille, sa graisse, sa couleur et sa position d’origine.',
      // Convert PDF to PowerPoint
      h1: 'Convertir un PDF en PowerPoint',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro:
        'Vous n’avez qu’un PDF de votre présentation ? Transformez chaque page en diapositive : le texte est placé dans de vraies zones de texte modifiables, tandis que les images et les arrière-plans restent exactement où ils étaient. La conversion s’effectue sur votre appareil.',
    },
    howTo: [
      // Open the PDF presentation.
      'Ouvrez la présentation PDF.',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      'Choisissez un texte modifiable ou une image exacte de chaque page, ainsi que les pages à convertir.',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      'Téléchargez le PPTX et ouvrez-le dans PowerPoint, Keynote ou Google Slides.',
    ],
    benefits: [
      {
        // Editable slides
        title: 'Diapositives modifiables',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: 'Le texte est extrait de la page puis replacé dans des zones de texte avec la taille, la graisse et la couleur d’origine : vous pouvez changer la formulation sans reconstruire les diapositives.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Are pictures, charts and shapes editable too?
        q: 'Les images, graphiques et formes sont-ils modifiables eux aussi ?',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: 'Non. Le texte devient des zones de texte modifiables ; les images, formes, graphiques et arrière-plans restent regroupés en une seule image derrière le texte. Choisissez « Aspect exact » si vous voulez seulement présenter les pages.',
      },
      {
        // Will the fonts match?
        q: 'Les polices seront-elles identiques ?',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: 'Les polices intégrées au PDF sont remplacées par la police la plus proche installée avec PowerPoint (par exemple, Helvetica devient Arial) ; la largeur des lignes peut donc différer légèrement de l’original.',
      },
      {
        // Does it work with scanned PDFs?
        q: 'Cela fonctionne-t-il avec les PDF numérisés ?',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: 'Les pages numérisées sont conservées sous forme d’images. Lancez d’abord l’outil OCR PDF si vous avez besoin que leur texte soit modifiable.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: 'PowerPoint en PDF',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: 'Publiez vos présentations PPT et PPTX sous forme de diapositives PDF nettes.',
    // Create PDF
    cta: 'Créer le PDF',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: 'PowerPoint en PDF — Convertir un PPTX en PDF',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description:
        'Convertissez vos présentations PowerPoint (PPT, PPTX, ODP) en PDF. Les diapositives gardent polices, images et mise en page : idéal pour le partage.',
      // Convert PowerPoint to PDF
      h1: 'Convertir PowerPoint en PDF',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro:
        'Partagez vos présentations sous forme de PDF qui s’affichent de la même façon sur tous les appareils, même sans PowerPoint installé. Chaque diapositive devient une page PDF nette.',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      'Envoyez un fichier PPT, PPTX ou ODP.',
      // Wait for the conversion.
      'Patientez pendant la conversion.',
      // Download the PDF.
      'Téléchargez le PDF.',
    ],
    benefits: [
      {
        // One slide per page
        title: 'Une diapositive par page',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: 'Chaque diapositive est convertie en une page au texte vectoriel : elle reste nette au zoom comme à l’impression.',
      },
      {
        // Secure cloud processing
        title: 'Traitement cloud sécurisé',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: 'L’outil PowerPoint en PDF est-il gratuit ?',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil PowerPoint en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Is it safe to upload my document?
        q: 'Est-il sûr d’envoyer mon document ?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: 'HTML en PDF',
    // Convert an uploaded HTML file into a PDF.
    summary: 'Convertissez un fichier HTML envoyé en PDF.',
    // Convert Page
    cta: 'Convertir la page',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: 'HTML en PDF — Convertir un fichier HTML',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description:
        'Envoyez un fichier HTML et convertissez-le en PDF via le service de conversion configuré. Format de page et marges : valeurs par défaut du prestataire.',
      // Convert HTML to PDF
      h1: 'Convertir du HTML en PDF',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro:
        'Convertissez un fichier HTML enregistré en PDF pour le partager ou le lire hors ligne. Envoyez le fichier au service de conversion configuré ; la capture d’une URL et les réglages de page personnalisés ne sont pas encore disponibles.',
    },
    howTo: [
      // Upload an HTML file.
      'Envoyez un fichier HTML.',
      // Select Convert & Download to use the provider defaults.
      'Sélectionnez « Convertir et télécharger » pour utiliser les valeurs par défaut du prestataire.',
      // Review the downloaded PDF.
      'Vérifiez le PDF téléchargé.',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: 'Un PDF à partir de HTML enregistré',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: 'Convertissez un fichier HTML local sans installer de convertisseur de bureau. Les images, polices et styles externes dépendent de ce que le service de conversion peut atteindre.',
      },
      {
        // Secure cloud processing
        title: 'Traitement cloud sécurisé',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: 'L’outil HTML en PDF est-il gratuit ?',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil HTML en PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Is it safe to upload my document?
        q: 'Est-il sûr d’envoyer mon document ?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: 'PDF en texte',
    // Extract the text from a PDF as plain text or Markdown.
    summary: 'Extrayez le texte d’un PDF en texte brut ou en Markdown.',
    // Extract Text
    cta: 'Extraire le texte',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: 'PDF en texte — Extraire le texte d’un PDF en ligne',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description:
        'Extrayez le texte d’un PDF en texte brut ou en Markdown, page par page. Copiez-le ou téléchargez un fichier .txt/.md. Traitement local, dans votre navigateur.',
      // Extract Text from PDF
      h1: 'Extraire le texte d’un PDF',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro:
        'Récupérez le texte d’un PDF pour le réutiliser dans vos notes, e-mails, code ou outils d’IA. Choisissez le texte brut ou le Markdown, conservez les sauts de page si nécessaire, puis copiez ou téléchargez le résultat.',
    },
    howTo: [
      // Open the PDF.
      'Ouvrez le PDF.',
      // Choose plain text or Markdown and whether to include page separators.
      'Choisissez le texte brut ou le Markdown, et indiquez si les séparateurs de page doivent être inclus.',
      // Copy the extracted text or download it as a file.
      'Copiez le texte extrait ou téléchargez-le sous forme de fichier.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Copy-ready output
        title: 'Résultat prêt à copier',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
        body: 'Le texte est regroupé en lignes et en paragraphes lisibles, au lieu des fragments décousus d’un copier-coller classique.',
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
        // Is PDF to Text free?
        q: 'L’outil PDF en texte est-il gratuit ?',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil PDF en texte est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Why is no text found in my PDF?
        q: 'Pourquoi aucun texte n’est-il trouvé dans mon PDF ?',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: 'Le PDF est probablement une numérisation : il contient des images plutôt que du texte. Utilisez d’abord l’outil OCR PDF pour reconnaître le texte.',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: 'Extraire les images d’un PDF',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: 'Enregistrez les images contenues dans un PDF sous forme de fichiers JPG ou PNG.',
    // Extract Images
    cta: 'Extraire les images',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: 'Extraire les images d’un PDF — JPG et PNG',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description:
        'Extrayez les images d’un PDF dans votre navigateur. Les JPEG sont conservés tels quels, les autres images en PNG avec transparence. Une par une ou en ZIP.',
      // Extract Images from a PDF
      h1: 'Extraire les images d’un PDF',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro:
        'Récupérez les photos, logos et numérisations d’un PDF à leur taille d’origine. Chaque image est listée une seule fois avec un aperçu, sa taille et les pages où elle apparaît ; choisissez celles que vous voulez et téléchargez-les une par une ou dans un ZIP.',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      'Ouvrez le PDF et choisissez les pages à lire.',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      'Sélectionnez « Extraire les images » et parcourez les aperçus. Masquez les petites icônes avec le filtre de taille.',
      // Tick the pictures you want and download them one by one or as a ZIP file.
      'Cochez les images voulues et téléchargez-les une par une ou dans un fichier ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // JPEGs are not re-encoded
        title: 'Les JPEG ne sont pas ré-encodés',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
        body: 'Une image JPEG est enregistrée octet pour octet telle qu’elle figure dans le PDF, sans seconde passe de compression. Les autres images sont écrites sans perte au format PNG, avec leur transparence.',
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
        // Is Extract Images from PDF free?
        q: 'L’outil Extraire les images d’un PDF est-il gratuit ?',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Extraire les images d’un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Which pictures can be extracted?
        q: 'Quelles images peuvent être extraites ?',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: 'Les images stockées dans le fichier : photos, logos, numérisations et images avec masque, y compris celles dessinées dans des modèles de page. Les graphiques vectoriels, les diagrammes tracés avec des lignes et le texte ne sont pas des images et ne sont pas listés ; les images intégrées directement dans le flux de contenu d’une page (images en ligne) ne sont pas extraites.',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: 'Pourquoi une image est-elle un PNG et non un JPG ?',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: 'Seules les images que le PDF stocke sous forme de données JPEG RVB ou en niveaux de gris ordinaires peuvent être copiées sans modification. Les images CMJN, en couleurs indexées, en noir et blanc, JPEG 2000, ainsi que les images masquées ou transparentes, sont d’abord décodées puis enregistrées en PNG. Les couleurs CMJN sont converties en RVB ; elles peuvent donc différer légèrement des couleurs imprimées.',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: 'Pourquoi un PDF numérisé donne-t-il une seule grande image par page ?',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: 'Une numérisation stocke chaque page sous la forme d’une seule image de la page entière. Son extraction renvoie cette image de page ; utilisez l’outil OCR PDF si vous voulez le texte.',
      },
      {
        // Are there limits?
        q: 'Y a-t-il des limites ?',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: 'Les images qui doivent être décodées sont ignorées au-delà de 80 mégapixels, et le décodage s’arrête lorsque le résultat atteint environ 600 Mo afin que le navigateur ne manque pas de mémoire — extrayez alors les pages restantes avec un intervalle de pages personnalisé. Les JPEG copiés sans modification n’ont aucune limite de taille. Les PDF protégés par mot de passe doivent d’abord être déverrouillés.',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: 'PDF en CSV',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: 'Transformez les tableaux, relevés et reçus d’un PDF en fichiers CSV.',
    // Convert to CSV
    cta: 'Convertir en CSV',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: 'PDF en CSV — Extraire tableaux et reçus',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description:
        'Convertissez tableaux, relevés et reçus d’un PDF en CSV dans votre navigateur. Un fichier par tableau ou page, virgule ou point-virgule, prêt pour Excel.',
      // Convert PDF Tables to CSV
      h1: 'Convertir des tableaux PDF en CSV',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro:
        'Extrayez les tableaux, relevés et reçus d’un PDF en CSV pour Excel, Google Sheets ou un outil de comptabilité. Les tableaux sont détectés d’après l’alignement du texte, affichés dans un aperçu et exportés à raison d’un fichier par tableau ou par page.',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      'Ouvrez le PDF. Les tableaux de chaque page sont détectés sur votre appareil.',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      'Vérifiez l’aperçu, choisissez un CSV par tableau ou par page, puis réglez le séparateur et le format des nombres.',
      // Download the selected tables as a single CSV or as a ZIP.
      'Téléchargez les tableaux sélectionnés sous la forme d’un seul CSV ou d’un ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Excel-ready files
        title: 'Fichiers prêts pour Excel',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
        body: 'Les champs sont correctement entre guillemets, l’UTF-8 peut inclure une marque d’ordre d’octets facultative pour que les accents survivent dans Excel, et vous choisissez le séparateur (virgule ou point-virgule) ainsi que le point ou la virgule décimale.',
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
        // Is PDF to CSV free?
        q: 'L’outil PDF en CSV est-il gratuit ?',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil PDF en CSV est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How are tables found?
        q: 'Comment les tableaux sont-ils détectés ?',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: 'Les colonnes sont détectées d’après l’alignement du texte sur la page, avec la même méthode que PDF en Excel. Les lignes comportant au moins deux colonnes alignées forment un tableau ; un grand écart vertical en commence un nouveau. Les bordures, les couleurs et les cellules fusionnées ne sont pas utilisées : vérifiez donc l’aperçu.',
      },
      {
        // Does it work with scanned receipts and photos?
        q: 'Cela fonctionne-t-il avec des reçus numérisés et des photos ?',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: 'Pas directement : une numérisation contient une image, pas du texte. Lancez d’abord l’outil OCR PDF pour ajouter une couche de texte, puis ouvrez le résultat ici.',
      },
      {
        // What happens to numbers?
        q: 'Que deviennent les nombres ?',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: 'Par défaut, les nombres tels que 1,250.00, (84.20) ou $1,200 sont écrits comme de simples nombres (1250, -84.2, 1200) afin qu’un tableur puisse les additionner ; désactivez cette option pour conserver le texte tel qu’il est imprimé. Les cellules qui commencent par = + - ou @ et ne sont pas des nombres reçoivent une apostrophe initiale afin qu’un tableur ne les exécute pas comme des formules.',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: 'Lire un PDF à voix haute',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: 'Écoutez un PDF lu à voix haute, phrase par phrase, avec les voix de votre navigateur.',
    // Read Aloud
    cta: 'Lire à voix haute',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: 'Lire un PDF à voix haute — Synthèse vocale',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description:
        'Écoutez un PDF avec les voix de votre navigateur. Choisissez langue et voix, réglez la vitesse, naviguez par phrase ou page et suivez le surlignage. Sans envoi.',
      // Read a PDF Aloud
      h1: 'Lire un PDF à voix haute',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro:
        'Faites-vous lire un document pendant que vous faites autre chose. Le texte est extrait du PDF dans l’ordre de lecture et prononcé phrase par phrase avec les voix de votre appareil ; la phrase en cours de lecture est surlignée, et vous pouvez mettre en pause, avancer ou reculer, changer la vitesse et aller à n’importe quelle page.',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      'Ouvrez le PDF. Son texte est extrait sur votre appareil.',
      // Choose a language, a voice and a speed.
      'Choisissez une langue, une voix et une vitesse.',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
      'Appuyez sur Lecture. Utilisez les boutons d’avance ou sélectionnez une phrase pour vous déplacer ; la phrase en cours est surlignée.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Your own voices
        title: 'Vos propres voix',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
        body: 'La voix provient des voix installées dans votre navigateur ou votre système d’exploitation, dans toutes les langues qu’ils proposent, avec une vitesse réglable. PDF NOVA n’a aucun service de synthèse vocale.',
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
        // Is Read PDF Aloud free?
        q: 'L’outil Lire un PDF à voix haute est-il gratuit ?',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Lire un PDF à voix haute est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Is anything sent to a speech service?
        q: 'Quelque chose est-il envoyé à un service vocal ?',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: 'PDF NOVA n’envoie jamais le document. Les voix qui fonctionnent sur votre appareil le lisent localement. Certains navigateurs proposent aussi des voix en ligne (marquées « online » dans la liste), qui envoient chaque phrase au fournisseur vocal du navigateur ; choisissez une voix sans cette mention pour tout garder sur l’appareil.',
      },
      {
        // Why is there no voice to choose?
        q: 'Pourquoi n’y a-t-il aucune voix à choisir ?',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: 'Votre navigateur ou votre système n’a aucune voix de synthèse vocale installée. Ajoutez une voix dans les paramètres vocaux de votre système, ou essayez un autre navigateur récent, puis rechargez la page.',
      },
      {
        // Why does it say there is no text?
        q: 'Pourquoi indique-t-il qu’il n’y a pas de texte ?',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: 'Le PDF est probablement une numérisation, qui contient des images de pages plutôt que du texte. Lancez d’abord l’outil OCR PDF pour reconnaître le texte, puis ouvrez le résultat ici.',
      },
      {
        // Where does it resume after a pause?
        q: 'Où la lecture reprend-elle après une pause ?',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: 'Au début de la phrase qui était en cours de lecture, car tous les navigateurs ne savent pas se mettre en pause au milieu d’une phrase.',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: 'PDF en PDF/A',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: 'Convertissez des PDF en PDF/A pour l’archivage à long terme.',
    // Convert to PDF/A
    cta: 'Convertir en PDF/A',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: 'Convertir un PDF en PDF/A — PDF d’archivage',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description:
        'Convertissez un PDF en PDF/A-2b via le service Gotenberg configuré. Vérifiez le résultat selon les exigences de votre archive avant de le transmettre.',
      // Convert PDF to PDF/A
      h1: 'Convertir un PDF en PDF/A',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro:
        'Créez un PDF visant le format d’archivage PDF/A-2b grâce à Gotenberg. Cet outil utilise un niveau de conformité fixe ; vérifiez le résultat au regard des exigences de l’archive ou du service destinataire.',
    },
    howTo: [
      // Upload your PDF.
      'Envoyez votre PDF.',
      // Select Convert & Download to target PDF/A-2b.
      'Sélectionnez « Convertir et télécharger » pour viser le PDF/A-2b.',
      // Validate the downloaded PDF against your archival requirements.
      'Validez le PDF téléchargé au regard de vos exigences d’archivage.',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: 'Cible PDF/A-2b',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: 'Le service de conversion est configuré pour le PDF/A-2b. PDF NOVA ne certifie pas lui-même la conformité du résultat à la norme.',
      },
      {
        // Secure cloud processing
        title: 'Traitement cloud sécurisé',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Cet outil envoie votre fichier à un service de conversion configuré. PDF NOVA ne conserve aucun historique de documents ; le prestataire choisi applique ses propres conditions de traitement et de conservation des données.',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: 'Est-il sûr d’envoyer mon document ?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Votre fichier est envoyé au prestataire de conversion configuré pour produire le résultat. PDF NOVA n’enregistre pas les fichiers envoyés dans une base de documents ni dans les journaux de l’application. Son service de conversion local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
      },
      {
        // Can I choose another PDF/A level?
        q: 'Puis-je choisir un autre niveau de PDF/A ?',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: 'Cet outil vise actuellement uniquement le PDF/A-2b. Vérifiez le niveau exigé par l’archive ou le service destinataire ; les niveaux PDF/A-1b et PDF/A-3b ne sont pas sélectionnables ici.',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: 'OCR PDF',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary:
      'Reconnaissez le texte des PDF numérisés et des images : anglais, français, arabe, espagnol, allemand, italien.',
    // Recognise Text
    cta: 'Reconnaître le texte',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: 'OCR PDF — Reconnaître le texte des scans',
      // Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.
      description:
        'OCR gratuit dans votre navigateur : reconnaissez le texte de scans et de photos en six langues et obtenez un PDF interrogeable ou du texte brut. Sans envoi.',
      // OCR PDF — Recognise Text in Scans
      h1: 'OCR PDF : reconnaître le texte des scans',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro:
        'Les documents numérisés ne sont que des images de texte. L’OCR (reconnaissance optique de caractères) lit les mots et ajoute une couche de texte invisible : vous pouvez alors rechercher, sélectionner et copier le texte, ou l’exporter en texte brut. La reconnaissance s’effectue sur votre appareil.',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      'Ouvrez un PDF numérisé, ou des photos/scans de pages (JPG, PNG, WebP).',
      // Choose the document language(s) — up to three.
      'Choisissez la ou les langues du document (jusqu’à trois).',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      'Lancez l’OCR, vérifiez le niveau de confiance par page, puis téléchargez le PDF interrogeable ou le texte.',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: 'PDF interrogeables',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: 'Chaque page conserve son aspect d’origine ; une couche de texte invisible est ajoutée par-dessus, ce qui rend le PDF interrogeable et copiable.',
      },
      {
        // Six languages
        title: 'Six langues',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: 'Anglais, français, arabe, espagnol, allemand et italien, avec les accents et l’arabe de droite à gauche.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // How accurate is OCR?
        q: 'Quelle est la précision de l’OCR ?',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: 'Les scans propres et droits à 300 DPI sont généralement reconnus avec une très bonne précision. Les photos en basse résolution, l’écriture manuscrite, les pages inclinées ou tournées et les polices décoratives réduisent la précision ; les mots à faible niveau de confiance sont surlignés pour que vous puissiez les vérifier.',
      },
      {
        // Why is the first run slower?
        q: 'Pourquoi la première exécution est-elle plus lente ?',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: 'Le moteur de reconnaissance et le modèle de langue (1 à 3 Mo par langue) sont téléchargés une seule fois, puis conservés en cache par votre navigateur.',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: 'Rendre un PDF interrogeable',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary:
      'Ajoutez une couche de texte invisible aux PDF numérisés pour rechercher, sélectionner et copier le texte.',
    // Make Searchable
    cta: 'Rendre interrogeable',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: 'Rendre un PDF interrogeable — Texte sur les scans',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description:
        'Rendez un PDF numérisé interrogeable : l’OCR ajoute une couche de texte invisible pour rechercher et copier le texte. Gratuit, privé, dans votre navigateur.',
      // Make a Scanned PDF Searchable
      h1: 'Rendre un PDF numérisé interrogeable',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro:
        'Ctrl+F ne trouve rien dans un PDF numérisé, car les pages sont des images. Cet outil reconnaît le texte et l’ajoute sous forme de couche invisible, exactement au-dessus des mots : la recherche, la sélection et la copie fonctionnent alors, tandis que les pages restent visuellement inchangées.',
    },
    howTo: [
      // Open the scanned PDF.
      'Ouvrez le PDF numérisé.',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      'Choisissez la ou les langues du document et laissez cochée l’option « Ignorer les pages avec du texte » pour ne pas toucher aux pages numériques.',
      // Run OCR and download the searchable PDF.
      'Lancez l’OCR et téléchargez le PDF interrogeable.',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: 'Aspect strictement identique',
        // The original page content is kept; only an invisible text layer is added.
        body: 'Le contenu d’origine de la page est conservé ; seule une couche de texte invisible est ajoutée.',
      },
      {
        // Skips digital pages
        title: 'Ignore les pages numériques',
        // Pages that already contain real text are detected and left as they are.
        body: 'Les pages qui contiennent déjà du vrai texte sont détectées et laissées telles quelles.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Will the file get much bigger?
        q: 'Le fichier sera-t-il beaucoup plus volumineux ?',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: 'Seulement légèrement : la couche de texte représente quelques kilo-octets par page. Les images des pages ne sont pas réencodées.',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: 'Numériser en PDF',
    // Turn photos of documents into straight, clean, scanner-quality PDFs.
    summary: 'Transformez des photos de documents en PDF droits, nets et de qualité scanner.',
    // Scan Document
    cta: 'Numériser un document',
    seo: {
      // Scan to PDF Online — Turn Photos into Scanned PDFs
      title: 'Numériser en PDF en ligne — Photo vers PDF scanné',
      // Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.
      description:
        'Scanner de documents gratuit. Photo ou appareil photo : page détectée, redressée, ombres atténuées, enregistrée en PDF. Rien n’est envoyé.',
      // Scan Photos to PDF — Online Document Scanner
      h1: 'Numériser des photos en PDF — Scanner de documents en ligne',
      // Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.
      intro:
        'Importez la photo d’un document ou prenez-la avec votre appareil. PDF NOVA repère la page, même sur un bureau sombre ou un tissu à motifs, supprime le bureau autour, corrige la perspective, atténue les ombres et la lumière jaune, puis enregistre un PDF propre, dans votre navigateur, sans installer d’application.',
    },
    howTo: [
      // Upload one or more photos of your pages, or take them with your camera.
      'Importez une ou plusieurs photos de vos pages, ou prenez-les avec l’appareil photo.',
      // Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.
      'Vérifiez le recadrage automatique (faites glisser un coin si besoin, surtout si l’outil vous le demande), lisez l’éventuelle remarque sur la photo et choisissez un filtre.',
      // Download one PDF with all pages, searchable if you turn on text recognition.
      'Téléchargez un seul PDF avec toutes les pages, avec texte recherchable si vous activez la reconnaissance du texte.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Finds and flattens the page
        title: 'Repère et redresse la page',
        // The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.
        body: 'Les quatre coins sont détectés, l’arrière-plan est rogné et la perspective corrigée : une page photographiée de biais ressort rectangulaire.',
      },
      {
        // Clean, readable scans
        title: 'Des numérisations nettes et lisibles',
        // Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.
        body: 'Ombres, éclairage irrégulier et teinte jaune sont atténués. Des filtres couleur, niveaux de gris, noir et blanc et ticket conservent signatures et tampons.',
      },
      {
        // Tells you when a photo falls short
        title: 'Vous dit quand une photo ne suffit pas',
        // If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.
        body: 'Si un reflet, une ombre noire ou du flou a rendu une partie de la page illisible sur la photo, le scanner vous le dit au lieu d’inventer le texte, et vous demande de vérifier les coins lorsqu’il n’est pas sûr du contour de la page.',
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
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Do I need a scanner or an app?
        q: 'Ai-je besoin d’un scanner ou d’une application ?',
        // No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.
        a: 'Non. Un téléphone, une tablette ou un ordinateur portable avec un navigateur suffit : importez une photo ou utilisez l’appareil photo. Rien n’est installé.',
      },
      {
        // How is this different from Image to PDF?
        q: 'En quoi est-ce différent de Image en PDF ?',
        // Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.
        a: 'Image en PDF place les images sur les pages telles quelles. Numériser en PDF traite une photo de document : il repère la page, supprime ce qui l’entoure, corrige la perspective et nettoie le papier, pour un rendu de numérisation.',
      },
      {
        // What if the page is not detected correctly?
        q: 'Et si la page n’est pas détectée correctement ?',
        // When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.
        a: 'Quand les bords sont difficiles à voir (papier blanc sur table blanche, page en partie hors de la photo), l’outil vous demande de vérifier les coins. Placez-les avec la loupe ; vous pouvez toujours revenir au résultat automatique.',
      },
      {
        // Can it remove every shadow?
        q: 'Peut-il supprimer toutes les ombres ?',
        // Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.
        a: 'Les ombres légères comme profondes, l’éclairage inégal et les dominantes de couleur sont atténués. Un reflet qui a effacé une partie de la page, une ombre noire ou une photo floue peuvent faire perdre du texte dans la photo elle-même : le scanner vous le signale au lieu de l’inventer ; reprenez alors la photo sous une lumière uniforme.',
      },
      {
        // Does it work on a dark desk, patterned cloth or a folded sheet?
        q: 'Cela fonctionne-t-il sur un bureau sombre, un tissu à motifs ou une feuille pliée ?',
        // Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.
        a: 'Oui. La page est repérée sur un bureau sombre ou un tissu à motifs, et une feuille pliée convient. Une page gondolée est aplatie avec des bords droits.',
      },
      {
        // What if my photo has glare?
        q: 'Et si ma photo a des reflets ?',
        // If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.
        a: 'Si un reflet a effacé une partie de la page, le scanner vous indique que la photo elle-même a perdu ce texte, au lieu de l’inventer. Reprenez la photo sous un angle légèrement différent ou sous une lumière uniforme.',
      },
      {
        // Why did my cream paper turn white?
        q: 'Pourquoi mon papier crème est-il devenu blanc ?',
        // In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.
        a: 'En mode Auto, le papier crème ou teinté devient blanc. Choisissez « Couleurs améliorées » pour conserver la couleur du papier.',
      },
      {
        // Can I make the PDF searchable?
        q: 'Puis-je rendre le PDF recherchable ?',
        // Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.
        a: 'Oui. Choisissez le type de PDF « Recherchable » puis la langue. La reconnaissance du texte s’exécute sur votre appareil et ajoute une couche de texte invisible en anglais, français, espagnol, allemand, italien ou arabe. La reconnaissance n’est pas parfaite, surtout pour l’écriture manuscrite.',
      },
      {
        // Which photos work best?
        q: 'Quelles photos donnent les meilleurs résultats ?',
        // The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.
        a: 'La page entière dans le cadre, sur une surface plus foncée que le papier, sous un éclairage uniforme, avec l’appareil à peu près au-dessus de la page. Les formats JPG, PNG et WebP sont acceptés ; le HEIC s’ouvre dans les navigateurs capables de le décoder, comme Safari.',
      },
    ],
  },
};

export default tools;
