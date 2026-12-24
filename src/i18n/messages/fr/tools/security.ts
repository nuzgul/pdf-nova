import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: 'Protéger un PDF',
    // Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.
    summary:
      'Ajoutez un mot de passe à un fichier PDF, Word ou Excel, et définissez les autorisations d’impression et de copie des PDF.',
    // Protect File
    cta: 'Protéger le fichier',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: 'Protéger un PDF par mot de passe — Chiffrement AES',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description:
        'Protégez un PDF par mot de passe avec un chiffrement AES-256, dans votre navigateur. Limitez l’impression, la copie et la modification.',
      // Password Protect a PDF
      h1: 'Protéger un PDF par mot de passe',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.
      intro:
        'Chiffrez un PDF pour que seules les personnes disposant du mot de passe puissent l’ouvrir. Vous pouvez aussi définir un mot de passe propriétaire qui limite l’impression, la copie du texte et la modification. Les fichiers Word, Excel et PowerPoint (.docx, .xlsx, .pptx) peuvent aussi être protégés par mot de passe ici.',
    },
    howTo: [
      // Add the PDF you want to protect.
      'Ajoutez le PDF à protéger.',
      // Enter an open password and choose which permissions to allow.
      'Saisissez un mot de passe d’ouverture et choisissez les autorisations à accorder.',
      // Download the encrypted PDF.
      'Téléchargez le PDF chiffré.',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: 'Chiffrement AES-256',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: 'Utilise le chiffrement le plus robuste défini par la norme PDF, pris en charge par tous les lecteurs PDF récents.',
      },
      {
        // Granular permissions
        title: 'Autorisations détaillées',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: 'Autorisez l’impression complète, l’impression en basse qualité uniquement ou aucune impression, et autorisez ou bloquez séparément la copie et la modification.',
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
        // Is Protect PDF free?
        q: 'L’outil Protéger un PDF est-il gratuit ?',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Protéger un PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Do permission restrictions stop everyone?
        q: 'Les restrictions d’autorisation arrêtent-elles tout le monde ?',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: 'Adobe Acrobat et la plupart des applications PDF les respectent, mais certains logiciels les ignorent. C’est le mot de passe d’ouverture qui garde un fichier privé ; les restrictions ne sont qu’une couche de courtoisie en plus.',
      },
      {
        // Can you recover my password if I forget it?
        q: 'Pouvez-vous récupérer mon mot de passe si je l’oublie ?',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: 'Non. Le mot de passe n’est enregistré nulle part. Conservez-le dans un gestionnaire de mots de passe : sans lui, le fichier est impossible à ouvrir.',
      },
      {
        // Can I password-protect Word and Excel files too?
        q: 'Puis-je aussi protéger des fichiers Word et Excel par mot de passe ?',
        // Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.
        a: 'Oui. Ajoutez un fichier .docx, .xlsx ou .pptx et choisissez un mot de passe. Il est chiffré en AES-256, comme le fait Microsoft Office : Word, Excel, PowerPoint et LibreOffice demandent le mot de passe pour l’ouvrir. Les autorisations d’impression et de copie n’existent que pour les PDF.',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: 'Déverrouiller un PDF',
    // Remove the password from a PDF you are authorised to open.
    summary: 'Supprimez le mot de passe d’un PDF que vous êtes autorisé à ouvrir.',
    // Unlock File
    cta: 'Déverrouiller le fichier',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: 'Déverrouiller un PDF — Retirer un mot de passe connu',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description:
        'Retirez la protection d’un PDF dont vous connaissez le mot de passe. Dans votre navigateur : ni le fichier ni le mot de passe ne sont envoyés.',
      // Unlock a PDF
      h1: 'Déverrouiller un PDF',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro:
        'Marre de saisir le même mot de passe à chaque ouverture ? Si vous le connaissez, créez une copie déverrouillée du PDF. Pour lever les restrictions d’impression, de copie ou de modification, il faut le mot de passe propriétaire (celui des autorisations).',
    },
    howTo: [
      // Add the password-protected PDF.
      'Ajoutez le PDF protégé par mot de passe.',
      // Enter the document password.
      'Saisissez le mot de passe du document.',
      // Download the unlocked copy.
      'Téléchargez la copie déverrouillée.',
    ],
    benefits: [
      {
        // For files you own
        title: 'Pour vos propres fichiers',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: 'Le déverrouillage exige le bon mot de passe. Cet outil ne casse, ne devine ni ne contourne les mots de passe.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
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
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can you unlock a PDF without the password?
        q: 'Peut-on déverrouiller un PDF sans le mot de passe ?',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: 'Non. Il faut le mot de passe pour retirer le chiffrement. Ne déverrouillez que les documents auxquels vous avez le droit d’accéder.',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: 'Pourquoi le mot de passe d’ouverture ne suffit-il pas à lever les restrictions ?',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: 'Si l’auteur a aussi bloqué l’impression, la copie ou la modification, retirer le mot de passe lèverait aussi ces restrictions. Cela demande le mot de passe propriétaire (celui des autorisations) défini par l’auteur.',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: 'Caviarder un PDF',
    // Permanently remove sensitive text and images.
    summary: 'Supprimez définitivement le texte et les images sensibles.',
    // Redact
    cta: 'Caviarder',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: 'Caviarder un PDF — Supprimer définitivement des données',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description:
        'Caviardez un PDF dans votre navigateur : supprimez définitivement noms, numéros de compte et données sensibles. Recherchez, vérifiez, puis appliquez.',
      // Redact a PDF
      h1: 'Caviarder un PDF',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro:
        'Tracer un rectangle noir ne suffit pas : le texte en dessous est toujours là. Le caviardage supprime définitivement ce qui se trouve sous vos marques avant que vous ne partagiez le fichier, et le résultat est contrôlé pour détecter tout texte restant.',
    },
    howTo: [
      // Open the PDF you need to share.
      'Ouvrez le PDF que vous devez partager.',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      'Marquez les zones à caviarder, ou recherchez des mots et des motifs tels que des adresses e-mail ou des numéros de carte.',
      // Review the marks and apply redaction to download a sanitized copy.
      'Vérifiez les marques, puis appliquez le caviardage pour télécharger une copie nettoyée.',
    ],
    benefits: [
      {
        // True removal
        title: 'Suppression réelle',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: 'Les pages comportant des marques sont reconstruites à partir de leur image, les zones marquées étant peintes en noir : le texte, les images et les dessins qui se trouvaient dessous disparaissent du fichier.',
      },
      {
        // Pattern search
        title: 'Recherche par motif',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: 'Retrouvez toutes les occurrences d’un mot ou d’une expression, d’adresses e-mail, de numéros de téléphone ou de numéros de carte sur toutes les pages, puis vérifiez chaque résultat.',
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
        // Is a black rectangle the same as redaction?
        q: 'Un rectangle noir équivaut-il à un caviardage ?',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: 'Non. Un rectangle dessiné masque visuellement le contenu, mais le texte reste dans le fichier. Le caviardage le supprime définitivement.',
      },
      {
        // Can I still search the redacted pages?
        q: 'Puis-je encore faire des recherches dans les pages caviardées ?',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: 'Les pages caviardées deviennent des images : leur texte restant n’est donc plus sélectionnable. Appliquez l’outil OCR PDF au résultat pour que le texte visible soit à nouveau interrogeable. Les pages sans marques ne sont pas modifiées.',
      },
      {
        // What else is removed?
        q: 'Que supprime-t-on d’autre ?',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: 'Les signets, pièces jointes, champs de formulaire, scripts et métadonnées cachées de l’original ne sont pas conservés. Vous pouvez choisir de garder le titre et l’auteur.',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: 'Supprimer les métadonnées PDF',
    // Strip author, title, software and date information from a PDF.
    summary: 'Supprimez l’auteur, le titre, le logiciel et les dates d’un PDF.',
    // Clean File
    cta: 'Nettoyer le fichier',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: 'Supprimer les métadonnées d’un PDF — Auteur et propriétés',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description:
        'Affichez et supprimez les métadonnées cachées d’un PDF (auteur, logiciel, titre, mots-clés, dates) avant de le partager, en privé dans votre navigateur.',
      // Remove Metadata from a PDF
      h1: 'Supprimer les métadonnées d’un PDF',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro:
        'Les PDF contiennent discrètement des informations sur leur auteur, le logiciel utilisé et la date de création. Consultez les propriétés du document et supprimez-les avant d’envoyer le fichier hors de votre organisation.',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      'Ouvrez le PDF pour voir ses métadonnées actuelles.',
      // Choose which fields to clear or edit.
      'Choisissez les champs à effacer ou à modifier.',
      // Download the cleaned PDF.
      'Téléchargez le PDF nettoyé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // See what is hidden
        title: 'Voyez ce qui est caché',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: 'Chaque champ d’information du document est listé, et un paquet de métadonnées XMP intégré est signalé, avant que vous ne supprimiez quoi que ce soit.',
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
        // Is Remove PDF Metadata free?
        q: 'L’outil Supprimer les métadonnées PDF est-il gratuit ?',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Supprimer les métadonnées PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // What metadata is removed?
        q: 'Quelles métadonnées sont supprimées ?',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: 'Le titre, l’auteur, le sujet, les mots-clés, l’application de création, le producteur, les dates de création et de modification, ainsi que le paquet de métadonnées XMP intégré.',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: 'Filigrane PDF',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: 'Apposez un texte tel que CONFIDENTIEL, ou une image de logo, sur les pages.',
    // Add Watermark
    cta: 'Ajouter le filigrane',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: 'Ajouter un filigrane à un PDF — Tampon texte et image',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description:
        'Ajoutez un filigrane texte ou image (logo, tampon) à un PDF. Réglez position, taille, angle, mosaïque et opacité ; la transparence PNG est conservée. Gratuit.',
      // Add a Watermark to a PDF
      h1: 'Ajouter un filigrane à un PDF',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro:
        'Marquez vos documents comme confidentiels, en brouillon ou protégés par le droit d’auteur, ou apposez votre logo sur chaque page. Choisissez un texte ou une image PNG ou JPG, réglez sa taille, son angle, son opacité et sa position, visualisez le résultat sur vos pages, puis appliquez-le à tout le document.',
    },
    howTo: [
      // Open the PDF you want to watermark.
      'Ouvrez le PDF auquel vous voulez ajouter un filigrane.',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      'Choisissez Texte et saisissez le filigrane, ou choisissez Image et sélectionnez un PNG ou un JPG ; réglez la taille, l’opacité, la rotation et la position.',
      // Select “Add watermark” and download the stamped PDF.
      'Sélectionnez « Ajouter le filigrane », puis téléchargez le PDF filigrané.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Subtle or bold
        title: 'Discret ou affirmé',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: 'Ajustez l’opacité et l’angle pour que le filigrane soit bien visible sans rendre la page difficile à lire.',
      },
      {
        // Logos with transparency
        title: 'Logos avec transparence',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: 'Un filigrane image conserve les parties transparentes d’un PNG, peut se placer dans un coin, au centre ou être répété sur la page, et n’est stocké qu’une seule fois dans le fichier.',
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
        // Is Watermark PDF free?
        q: 'L’outil Filigrane PDF est-il gratuit ?',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Filigrane PDF est gratuit, sans compte, et n’ajoute que le filigrane que vous choisissez — aucune marque PDF NOVA.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can I use my logo as a watermark?
        q: 'Puis-je utiliser mon logo comme filigrane ?',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: 'Oui. Choisissez Image, sélectionnez un PNG (la transparence est conservée) ou un JPG, puis réglez sa taille en proportion de la largeur de la page, son opacité, son angle et sa position. Les autres types d’image sont d’abord convertis en PNG dans votre navigateur.',
      },
      {
        // Can the watermark be removed?
        q: 'Le filigrane peut-il être supprimé ?',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: 'Le filigrane est dessiné dans le contenu de la page. Un utilisateur déterminé et équipé d’un logiciel d’édition peut tout de même le retirer : associez-le donc à l’outil Protéger un PDF pour les fichiers sensibles.',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: 'Réparer un PDF',
    // Recover damaged or corrupted PDF files.
    summary: 'Récupérez des fichiers PDF endommagés ou corrompus.',
    // Repair File
    cta: 'Réparer le fichier',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: 'Réparer un PDF corrompu ou endommagé',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description:
        'Réparez un PDF qui ne s’ouvre pas ou affiche des erreurs, dans votre navigateur. Reconstruit sa structure et récupère un maximum de pages, avec rapport.',
      // Repair a Damaged PDF
      h1: 'Réparer un PDF endommagé',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro:
        'Un téléchargement interrompu, une pièce jointe défaillante ou un export défectueux peuvent rendre un PDF illisible. La réparation reconstruit la structure interne des références croisées et récupère les pages qu’elle peut.',
    },
    howTo: [
      // Open the damaged PDF.
      'Ouvrez le PDF endommagé.',
      // Repair it: the report lists what was wrong and what was fixed.
      'Lancez la réparation : le rapport indique ce qui n’allait pas et ce qui a été corrigé.',
      // Check the recovered pages and download the repaired file.
      'Vérifiez les pages récupérées et téléchargez le fichier réparé.',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: 'Reconstruction de la structure',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: 'Les tables de références croisées corrompues, les fins de fichier tronquées, les données parasites avant l’en-tête et les listes de pages perdues sont reconstruites afin que les lecteurs puissent rouvrir le fichier.',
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
        // Can every PDF be repaired?
        q: 'Tous les PDF peuvent-ils être réparés ?',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: 'Pas toujours. Si des parties du fichier manquent complètement, ces pages ne peuvent pas être récupérées, mais le reste du contenu peut généralement l’être.',
      },
    ],
  },
};

export default tools;
