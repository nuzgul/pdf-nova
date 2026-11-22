import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: 'Éditeur PDF',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary: 'Espace de travail complet pour annoter et ajouter texte, images, formes et signatures.',
    // Open Editor
    cta: 'Ouvrir l’éditeur',
    seo: {
      // Free Online PDF Editor — Edit PDF, Add Text & Sign
      title: 'Modifier un PDF en ligne gratuitement — Éditeur PDF',
      // Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.
      description:
        'Modifiez un PDF en ligne gratuitement : texte, images à déplacer ou remplacer, scans retouchés, formes et signatures. Dans le navigateur, sans installation.',
      // Online PDF Editor
      h1: 'Éditeur PDF en ligne',
      // Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.
      intro:
        'Ouvrez un PDF dans un espace d’édition digne d’un logiciel de bureau. Ajoutez zones de texte, images, formes, surlignages, commentaires, liens et signatures, déplacez-les et redimensionnez-les, et déplacez, remplacez ou supprimez les images déjà présentes sur la page, même sur un scan. Puis téléchargez le PDF modifié, le tout sur votre appareil.',
    },
    howTo: [
      // Open a PDF in the editor.
      'Ouvrez un PDF dans l’éditeur.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'Choisissez un outil dans la barre d’outils (texte, surlignage, dessin, forme, image ou signature) et cliquez sur la page.',
      // To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.
      'Pour modifier une image déjà présente dans le PDF, cliquez dessus avec « Sélectionner et déplacer », puis déplacez-la, redimensionnez-la, remplacez-la ou supprimez-la. Sur une page numérisée, le clic détache d’abord l’image de la page.',
      // Export the edited PDF when you are done.
      'Exportez le PDF modifié lorsque vous avez terminé.',
    ],
    benefits: [
      {
        // Everything in one place
        title: 'Tout au même endroit',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: 'Texte, images, formes, surlignages, commentaires, liens, masquage et signatures partagent un même espace de travail, avec annulation et rétablissement.',
      },
      {
        // Works on scans and pictures
        title: 'Fonctionne sur les scans et les images',
        // Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.
        body: 'Cliquez sur une image déjà présente dans le PDF pour la déplacer, la redimensionner, la remplacer ou la supprimer. Sur une page numérisée, « Masquage » reconstitue le papier à partir du papier environnant au lieu de laisser un rectangle blanc, et les lignes de réglure qui traversent la zone sont conservées.',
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
        // Do I need to install software?
        q: 'Dois-je installer un logiciel ?',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: 'Non. L’éditeur fonctionne dans les navigateurs récents sous Windows, macOS, Linux, ChromeOS, ainsi que sur iPad et les tablettes Android.',
      },
      {
        // Can I edit the existing text in a PDF?
        q: 'Puis-je modifier le texte existant d’un PDF ?',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: 'Oui. Cliquez sur un texte pour modifier tout son paragraphe. Votre nouveau texte utilise la police du PDF lorsqu’elle contient tous les caractères, sinon une police équivalente ou la plus proche disponible (l’éditeur indique laquelle). À l’enregistrement, le texte d’origine est supprimé de la page ; lorsque ce n’est pas sûr (par exemple un texte dans un objet de page partagé), il est recouvert à la place et reste dans le fichier en dessous, et l’éditeur vous le signale.',
      },
      {
        // Can I move or replace an image in a PDF?
        q: 'Puis-je déplacer ou remplacer une image dans un PDF ?',
        // Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.
        a: 'Oui. Avec « Sélectionner et déplacer », cliquez sur l’une des images de la page, puis déplacez-la, redimensionnez-la, remplacez-la ou supprimez-la. Une image déplacée est enregistrée comme la même image, sans être compressée à nouveau. Sur une page numérisée, un clic sur une photo, un logo ou un tampon la détache de la page pour que vous puissiez faire de même.',
      },
      {
        // Can I remove something from a scanned PDF?
        q: 'Puis-je effacer un élément d’un PDF numérisé ?',
        // Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.
        a: 'Oui. « Masquage » efface une zone et reconstitue le papier à partir du papier environnant, sans rectangle blanc ; les lignes de réglure qui traversent la zone sont conservées. Les modifications sur un scan sont dessinées par-dessus le scan et l’original reste dans le fichier en dessous : ce n’est donc pas un caviardage. Utilisez « Caviarder un PDF » pour supprimer définitivement un contenu. La reconnaissance de texte peut se tromper : vérifiez ce que vous modifiez.',
      },
      {
        // What if the PDF’s font lacks a letter I type?
        q: 'Que se passe-t-il si la police du PDF n’a pas une lettre que je saisis ?',
        // A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.
        a: 'Une police très proche est utilisée. Dans Chrome et Edge sur ordinateur, vous pouvez demander à l’éditeur d’utiliser plutôt la même police de votre ordinateur : choisissez « Utiliser les polices de cet ordinateur » et acceptez l’autorisation demandée par le navigateur.',
      },
      {
        // Is PDF Editor free?
        q: 'L’éditeur PDF est-il gratuit ?',
        // Yes. PDF Editor is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’éditeur PDF est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: 'Modifier le texte d’un PDF',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary:
      'Modifiez ou déplacez des paragraphes existants, ajoutez du texte, corrigez les fautes et mettez à jour les informations.',
    // Launch Editor
    cta: 'Lancer l’éditeur',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: 'Modifier le texte d’un PDF en ligne — Mots et polices',
      // Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.
      description:
        'Corrigez fautes, dates, noms et prix dans un PDF, scans compris. Modifiez un paragraphe, déplacez-le, ajoutez du texte, ajustez police et couleur. Dans votre navigateur.',
      // Edit PDF Text
      h1: 'Modifier le texte d’un PDF',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.
      intro:
        'Corrigez une faute, mettez à jour un prix ou changez un nom. Cliquez sur un texte pour modifier tout son paragraphe, ou faites-le glisser ailleurs : l’éditeur conserve la taille, la couleur et les retours à la ligne d’origine et utilise la police disponible la plus proche. Les pages numérisées fonctionnent aussi : l’éditeur les lit sur votre appareil.',
    },
    howTo: [
      // Open the PDF you need to change.
      'Ouvrez le PDF à modifier.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'Avec « Modifier le texte » sélectionné, cliquez sur un texte pour modifier son paragraphe, ou faites-le glisser pour le déplacer ; ajustez la police, la taille et la couleur dans l’inspecteur.',
      // On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.
      'Sur un scan, cliquez sur une ligne de texte pour la modifier, ou sur une image pour la détacher de la page et la déplacer, la remplacer ou la supprimer.',
      // Save and download the updated PDF.
      'Enregistrez et téléchargez le PDF mis à jour.',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: 'Modifiez des paragraphes entiers',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: 'Les paragraphes sont détectés sur la page ; cliquez sur l’un d’eux pour le modifier directement, avec sa taille, sa couleur et ses retours à la ligne, ou faites-le glisser pour le déplacer.',
      },
      {
        // Works on scanned pages too
        title: 'Fonctionne aussi sur les pages numérisées',
        // On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.
        body: 'Sur un scan, cliquez sur une ligne pour la modifier, sur une image pour la déplacer ou la remplacer, ou utilisez « Masquage » pour effacer une zone : le papier est reconstitué à partir du papier environnant, sans rectangle blanc.',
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
        // Can every PDF be edited?
        q: 'Tous les PDF sont-ils modifiables ?',
        // Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.
        a: 'La plupart, oui. Les PDF créés à partir de texte (par exemple exportés depuis Word) contiennent des paragraphes que vous pouvez modifier ou déplacer. Sur une page numérisée, l’éditeur lit les lignes sur votre appareil (OCR) : cliquez sur une ligne pour la modifier ; les nouveaux mots sont dessinés pour ressembler au scan et les mots que vous ne touchez pas gardent leurs pixels. Les anciens mots restent dans l’image en dessous et l’OCR peut se tromper : vérifiez la ligne modifiée. Le texte converti en formes (contours) ne se modifie pas comme du texte.',
      },
      {
        // Is the old text removed?
        q: 'L’ancien texte est-il supprimé ?',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'En général, oui : à l’enregistrement, le texte d’origine du paragraphe remplacé est supprimé du contenu de la page ; il ne peut plus être sélectionné, recherché ni extrait. Le texte que l’éditeur ne peut pas réécrire en toute sécurité (dans un objet de page partagé, texte qui sert aussi de masque, ou police illisible) est recouvert de la couleur de la page et reste dans le fichier en dessous — l’éditeur l’indique avant l’enregistrement (« Recouvert, original conservé en dessous »). Utilisez Caviarder un PDF lorsque le contenu doit aussi être supprimé définitivement des images.',
      },
      {
        // Can I edit text inside a scanned picture on a normal page?
        q: 'Puis-je modifier le texte d’une image numérisée dans une page normale ?',
        // Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.
        a: 'Oui. Sur une page qui contient du vrai texte et une image numérisée, cliquez sur le texte dans l’image : l’éditeur le lit sur votre appareil, puis vous le modifiez comme le texte d’un scan. Il peut se tromper : vérifiez la ligne modifiée.',
      },
      {
        // Can I move or remove a picture in a scanned PDF?
        q: 'Puis-je déplacer ou supprimer une image dans un PDF numérisé ?',
        // Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.
        a: 'Oui. Cliquez sur une photo, un logo ou un tampon d’une page numérisée : il se détache de la page et vous pouvez le déplacer, le redimensionner, le remplacer par une autre image ou le supprimer. Dans un PDF basé sur du texte, cliquez sur l’une des images de la page avec « Sélectionner et déplacer » pour les mêmes choix ; une image déplacée est enregistrée comme la même image, sans être compressée à nouveau.',
      },
      {
        // Is the original removed when I change a scan?
        q: 'L’original est-il supprimé quand je modifie un scan ?',
        // No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.
        a: 'Non. Les modifications sur un scan sont dessinées par-dessus le scan et l’original reste dans le fichier en dessous : ce n’est donc pas un caviardage. Utilisez « Caviarder un PDF » pour supprimer définitivement un contenu.',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: 'Annoter un PDF',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: 'Surlignez, commentez, dessinez, ajoutez formes, flèches et texte sur les pages d’un PDF.',
    // Annotate
    cta: 'Annoter',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: 'Annoter un PDF — Surligner, commenter, dessiner',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description:
        'Annotez un PDF : surlignez, commentez, dessinez, ajoutez flèches, formes et texte. Commentaires en annotations PDF standard, lisibles dans tout lecteur.',
      // Annotate PDF Online
      h1: 'Annoter un PDF en ligne',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro:
        'Relisez vos documents comme sur papier : surlignez les passages importants, laissez des commentaires, pointez des éléments avec des flèches et griffonnez des notes dans la marge.',
    },
    howTo: [
      // Open the PDF you want to review.
      'Ouvrez le PDF à relire.',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      'Choisissez Surligner, Commenter, Dessiner, Flèche ou une forme, puis annotez la page.',
      // Download the annotated PDF to share it.
      'Téléchargez le PDF annoté pour le partager.',
    ],
    benefits: [
      {
        // Works in every reader
        title: 'Compatible avec tous les lecteurs',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: 'Les commentaires sont enregistrés sous forme d’annotations de note PDF standard ; les surlignages, dessins et formes sont tracés directement sur la page, et s’affichent donc partout de la même façon.',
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
        // Can other people see my comments?
        q: 'Les autres personnes peuvent-elles voir mes commentaires ?',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: 'Oui. Tout ce que vous ajoutez est enregistré dans le PDF téléchargé : toute personne qui l’ouvre voit vos surlignages, dessins et commentaires.',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: 'Numéroter les pages',
    // Number pages and add headers or footers with custom formats.
    summary: 'Numérotez les pages et ajoutez des en-têtes ou pieds de page avec des formats personnalisés.',
    // Add Numbers
    cta: 'Ajouter la numérotation',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: 'Numéroter les pages d’un PDF — En-têtes et pieds de page',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description:
        'Numérotez les pages d’un PDF : position, format et numéro de départ au choix. Ajoutez un texte d’en-tête ou de pied de page (titre, date). Gratuit.',
      // Add Page Numbers to a PDF
      h1: 'Numéroter les pages d’un PDF',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro:
        'Numérotez les pages pour l’impression, des dossiers juridiques ou des rapports. Choisissez l’emplacement des numéros, le format (1, Page 1, Page 1 sur 10) et le numéro de départ, et ajoutez si vous le souhaitez un texte d’en-tête ou de pied de page.',
    },
    howTo: [
      // Open the PDF you want to number.
      'Ouvrez le PDF à numéroter.',
      // Choose the position, format, font size, margin and the page to start from.
      'Choisissez la position, le format, la taille de police, la marge et la page de départ.',
      // Select “Add page numbers” and download the result.
      'Sélectionnez « Ajouter les numéros de page » et téléchargez le résultat.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Flexible formats
        title: 'Formats flexibles',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
        body: 'Utilisez de simples numéros, « Page X », « Page X sur Y » ou votre propre modèle, et ignorez la page de couverture si nécessaire.',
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
        // Is Add Page Numbers free?
        q: 'L’outil Numéroter les pages est-il gratuit ?',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: 'Oui. L’outil Numéroter les pages est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can I start numbering from a page other than 1?
        q: 'Puis-je commencer la numérotation à une autre page que la 1 ?',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: 'Oui. Choisissez la première page à numéroter et le numéro de départ du compteur, ce qui est pratique lorsqu’un document comporte une couverture ou une table des matières.',
      },
    ],
  },
  'add-header-footer': {
    // Add Header & Footer
    name: 'Ajouter en-tête et pied de page',
    // Add headers and footers with text, page numbers, dates or a logo.
    summary: 'Ajoutez des en-têtes et pieds de page : texte, numéros de page, dates ou logo.',
    // Add Header & Footer
    cta: 'Ajouter en-tête et pied',
    seo: {
      // Add Header and Footer to PDF — Free & Private
      title: 'Ajouter un en-tête et un pied de page à un PDF — Gratuit et privé',
      // Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.
      description:
        'Ajoutez un en-tête et un pied de page à un PDF : texte, numéros de page, titre, date, nom du fichier ou logo, en six positions. Sans la première page ou sur une plage. Gratuit.',
      // Add a Header and Footer to a PDF
      h1: 'Ajouter un en-tête et un pied de page à un PDF',
      // Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.
      intro:
        'Placez un titre, un nom d’entreprise, une mention de confidentialité, une date ou un logo en haut ou en bas de chaque page. Choisissez gauche, centre ou droite, une première page différente et les pages concernées.',
    },
    howTo: [
      // Open the PDF you want to add a header or footer to.
      'Ouvrez le PDF auquel ajouter un en-tête ou un pied de page.',
      // Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.
      'Remplissez les zones d’en-tête et de pied de page avec du texte, les numéros de page, la date ou un logo, ou partez d’un modèle.',
      // Select “Apply header & footer” and download the result.
      'Sélectionnez « Appliquer l’en-tête et le pied de page » et téléchargez le résultat.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Six zones, full control
        title: 'Six zones, contrôle total',
        // Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.
        body: 'Gauche, centre et droite en en-tête et en pied de page, chacune avec son texte, sa police, sa taille et sa couleur, plus une première page différente et des plages de pages.',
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
        // Is Add Header & Footer free?
        q: 'L’outil Ajouter en-tête et pied de page est-il gratuit ?',
        // Yes. Add Header & Footer is free to use without an account and does not add a watermark to your file.
        a: 'Oui. Ajouter en-tête et pied de page est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can I leave the cover page without a header?
        q: 'Puis-je laisser la page de couverture sans en-tête ?',
        // Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.
        a: 'Oui. Activez une première page différente et laissez ses zones vides, ou choisissez une plage de pages pour que seules certaines pages reçoivent l’en-tête et le pied de page.',
      },
    ],
  },
};

export default tools;
