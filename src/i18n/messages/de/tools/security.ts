import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: 'PDF schützen',
    // Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.
    summary:
      'Fügen Sie einer PDF-, Word- oder Excel-Datei ein Passwort hinzu und legen Sie für PDFs Druck- und Kopierberechtigungen fest.',
    // Protect File
    cta: 'Datei schützen',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: 'PDF mit Passwort schützen – AES-Verschlüsselung',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description:
        'Schützen Sie ein PDF im Browser per AES-256-Verschlüsselung. Verlangen Sie ein Passwort zum Öffnen und beschränken Sie Drucken, Kopieren und Bearbeiten.',
      // Password Protect a PDF
      h1: 'PDF mit Passwort schützen',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.
      intro:
        'Verschlüsseln Sie ein PDF, damit nur Personen mit dem Passwort es öffnen können. Sie können außerdem ein Besitzerpasswort festlegen, das Drucken, das Kopieren von Text und das Bearbeiten einschränkt. Auch Word-, Excel- und PowerPoint-Dateien (.docx, .xlsx, .pptx) lassen sich hier mit einem Passwort schützen.',
    },
    howTo: [
      // Add the PDF you want to protect.
      'Fügen Sie das PDF hinzu, das Sie schützen möchten.',
      // Enter an open password and choose which permissions to allow.
      'Geben Sie ein Passwort zum Öffnen ein und wählen Sie, welche Berechtigungen erlaubt sein sollen.',
      // Download the encrypted PDF.
      'Laden Sie das verschlüsselte PDF herunter.',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: 'AES-256-Verschlüsselung',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: 'Verwendet die stärkste im PDF-Standard definierte Verschlüsselung, die von allen modernen PDF-Readern unterstützt wird.',
      },
      {
        // Granular permissions
        title: 'Fein abgestufte Berechtigungen',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: 'Erlauben Sie vollständiges Drucken, nur Drucken in niedriger Qualität oder gar kein Drucken, und erlauben oder sperren Sie Kopieren und Bearbeiten getrennt.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
    ],
    faqs: [
      {
        // Is Protect PDF free?
        q: 'Ist „PDF schützen“ kostenlos?',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF schützen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Do permission restrictions stop everyone?
        q: 'Halten Berechtigungsbeschränkungen jeden auf?',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: 'Adobe Acrobat und die meisten PDF-Apps beachten sie, manche Software ignoriert sie jedoch. Das Passwort zum Öffnen hält eine Datei privat; Beschränkungen sind lediglich eine zusätzliche Ebene auf Vertrauensbasis.',
      },
      {
        // Can you recover my password if I forget it?
        q: 'Können Sie mein Passwort wiederherstellen, falls ich es vergesse?',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: 'Nein. Das Passwort wird nirgends gespeichert. Bewahren Sie es in einem Passwortmanager auf – ohne es lässt sich die Datei nicht öffnen.',
      },
      {
        // Can I password-protect Word and Excel files too?
        q: 'Kann ich auch Word- und Excel-Dateien mit einem Passwort schützen?',
        // Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.
        a: 'Ja. Fügen Sie eine .docx-, .xlsx- oder .pptx-Datei hinzu und legen Sie ein Passwort fest. Sie wird mit AES-256 verschlüsselt, so wie Microsoft Office es tut: Word, Excel, PowerPoint und LibreOffice fragen beim Öffnen nach dem Passwort. Druck- und Kopierberechtigungen gibt es nur für PDFs.',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: 'PDF entsperren',
    // Remove the password from a PDF you are authorised to open.
    summary: 'Das Passwort aus einem PDF entfernen, das Sie öffnen dürfen.',
    // Unlock File
    cta: 'Datei entsperren',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: 'PDF entsperren – bekanntes PDF-Passwort entfernen',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description:
        'Entfernen Sie den Passwortschutz von einem PDF, wenn Sie das Passwort kennen. Läuft in Ihrem Browser: Datei und Passwort werden nie hochgeladen.',
      // Unlock a PDF
      h1: 'Ein PDF entsperren',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro:
        'Es nervt, jedes Mal dasselbe Passwort einzutippen? Wenn Sie das Passwort kennen, erstellen Sie eine entsperrte Kopie des PDFs. Zum Aufheben von Beschränkungen für Drucken, Kopieren oder Bearbeiten wird das Berechtigungspasswort (Besitzerpasswort) benötigt.',
    },
    howTo: [
      // Add the password-protected PDF.
      'Fügen Sie das passwortgeschützte PDF hinzu.',
      // Enter the document password.
      'Geben Sie das Dokumentpasswort ein.',
      // Download the unlocked copy.
      'Laden Sie die entsperrte Kopie herunter.',
    ],
    benefits: [
      {
        // For files you own
        title: 'Für Ihre eigenen Dateien',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: 'Zum Entsperren ist das richtige Passwort erforderlich. Dieses Werkzeug knackt, errät oder umgeht keine Passwörter.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // No sign-up, no watermark
        title: 'Ohne Anmeldung, ohne Wasserzeichen',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Öffnen Sie die Seite und legen Sie los. Sie erhalten saubere PDFs, denen kein Branding hinzugefügt wird.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can you unlock a PDF without the password?
        q: 'Können Sie ein PDF ohne das Passwort entsperren?',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: 'Nein. Sie benötigen das Passwort, um die Verschlüsselung zu entfernen. Entsperren Sie nur Dokumente, auf die Sie zugreifen dürfen.',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: 'Warum reicht das Passwort zum Öffnen nicht aus, um Beschränkungen aufzuheben?',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: 'Hat der Autor auch Drucken, Kopieren oder Bearbeiten gesperrt, würden mit dem Entfernen des Passworts auch diese Beschränkungen fallen. Dafür wird das vom Autor festgelegte Berechtigungspasswort (Besitzerpasswort) benötigt.',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: 'PDF schwärzen',
    // Permanently remove sensitive text and images.
    summary: 'Vertraulichen Text und vertrauliche Bilder dauerhaft entfernen.',
    // Redact
    cta: 'Schwärzen',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: 'PDF schwärzen – Vertrauliche Daten dauerhaft entfernen',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description:
        'Entfernen Sie Namen, Kontonummern und andere vertrauliche Angaben dauerhaft aus PDFs im Browser. Nach Wörtern und Mustern suchen, prüfen, dann schwärzen.',
      // Redact a PDF
      h1: 'Ein PDF schwärzen',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro:
        'Einen schwarzen Kasten zu zeichnen reicht nicht aus – der Text darunter ist weiterhin vorhanden. Beim Schwärzen wird, was unter Ihren Markierungen liegt, vor dem Teilen dauerhaft aus der Datei entfernt, und das Ergebnis wird auf verbliebenen Text geprüft.',
    },
    howTo: [
      // Open the PDF you need to share.
      'Öffnen Sie das PDF, das Sie weitergeben müssen.',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      'Markieren Sie zu schwärzende Bereiche oder suchen Sie nach Wörtern und Mustern wie E-Mail-Adressen oder Kartennummern.',
      // Review the marks and apply redaction to download a sanitized copy.
      'Prüfen Sie die Markierungen und wenden Sie die Schwärzung an, um eine bereinigte Kopie herunterzuladen.',
    ],
    benefits: [
      {
        // True removal
        title: 'Echtes Entfernen',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: 'Seiten mit Markierungen werden aus ihrem Bild neu aufgebaut, wobei die markierten Bereiche schwarz übermalt werden. Text, Bilder und Zeichnungen darunter sind damit nicht mehr in der Datei enthalten.',
      },
      {
        // Pattern search
        title: 'Mustersuche',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: 'Finden Sie jedes Vorkommen eines Worts oder einer Wortgruppe, von E-Mail-Adressen, Telefonnummern oder Kartennummern auf allen Seiten und prüfen Sie dann jeden Treffer.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Is a black rectangle the same as redaction?
        q: 'Ist ein schwarzes Rechteck dasselbe wie Schwärzen?',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: 'Nein. Ein gezeichnetes Rechteck verbirgt Inhalte nur optisch, der Text bleibt in der Datei erhalten. Beim Schwärzen wird er dauerhaft entfernt.',
      },
      {
        // Can I still search the redacted pages?
        q: 'Kann ich die geschwärzten Seiten weiterhin durchsuchen?',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: 'Geschwärzte Seiten werden zu Bildern, ihr verbliebener Text ist daher nicht mehr markierbar. Führen Sie „OCR PDF“ auf dem Ergebnis aus, um den sichtbaren Text wieder durchsuchbar zu machen. Seiten ohne Markierungen werden nicht verändert.',
      },
      {
        // What else is removed?
        q: 'Was wird sonst noch entfernt?',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: 'Lesezeichen, Anhänge, Formularfelder, Skripte und versteckte Metadaten des Originals werden nicht übernommen. Sie können wählen, Titel und Autor beizubehalten.',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: 'PDF-Metadaten entfernen',
    // Strip author, title, software and date information from a PDF.
    summary: 'Angaben zu Autor, Titel, Software und Datum aus einem PDF entfernen.',
    // Clean File
    cta: 'Datei bereinigen',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: 'PDF-Metadaten entfernen – Autor & Eigenschaften bereinigen',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description:
        'Zeigen Sie versteckte PDF-Metadaten wie Autor, Software, Titel, Schlüsselwörter und Datum an und entfernen Sie sie vor dem Teilen. Läuft privat im Browser.',
      // Remove Metadata from a PDF
      h1: 'Metadaten aus einem PDF entfernen',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro:
        'PDFs tragen unbemerkt Informationen darüber mit sich, wer sie wann und mit welcher Software erstellt hat. Prüfen Sie die Dokumenteigenschaften und entfernen Sie sie, bevor Sie die Datei außerhalb Ihrer Organisation versenden.',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      'Öffnen Sie das PDF, um seine aktuellen Metadaten zu sehen.',
      // Choose which fields to clear or edit.
      'Wählen Sie, welche Felder gelöscht oder bearbeitet werden sollen.',
      // Download the cleaned PDF.
      'Laden Sie das bereinigte PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // See what is hidden
        title: 'Sehen, was verborgen ist',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: 'Jedes Feld der Dokumentinformationen wird aufgelistet und ein eingebettetes XMP-Metadatenpaket wird markiert, bevor Sie etwas entfernen.',
      },
      {
        // No sign-up, no watermark
        title: 'Ohne Anmeldung, ohne Wasserzeichen',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Öffnen Sie die Seite und legen Sie los. Sie erhalten saubere PDFs, denen kein Branding hinzugefügt wird.',
      },
    ],
    faqs: [
      {
        // Is Remove PDF Metadata free?
        q: 'Ist „PDF-Metadaten entfernen“ kostenlos?',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF-Metadaten entfernen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // What metadata is removed?
        q: 'Welche Metadaten werden entfernt?',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: 'Titel, Autor, Betreff, Schlüsselwörter, Erstellungsanwendung, Producer, Erstellungs- und Änderungsdatum sowie das eingebettete XMP-Metadatenpaket.',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: 'PDF-Wasserzeichen',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: 'Text wie VERTRAULICH oder ein Logobild auf Seiten stempeln.',
    // Add Watermark
    cta: 'Wasserzeichen hinzufügen',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: 'Wasserzeichen zu PDF hinzufügen – Text- und Bildstempel',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description:
        'Fügen Sie PDFs ein Text- oder Bildwasserzeichen hinzu. Position, Größe, Winkel, Kachelung, Deckkraft einstellbar; PNG-Transparenz bleibt. Kostenlos, im Browser.',
      // Add a Watermark to a PDF
      h1: 'Ein Wasserzeichen zu einem PDF hinzufügen',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro:
        'Kennzeichnen Sie Dokumente als vertraulich, Entwurf oder urheberrechtlich geschützt oder stempeln Sie Ihr Logo auf jede Seite. Wählen Sie Text oder ein PNG- oder JPG-Bild, legen Sie Größe, Winkel, Deckkraft und Position fest, sehen Sie sich die Vorschau auf Ihren Seiten an und wenden Sie es auf das gesamte Dokument an.',
    },
    howTo: [
      // Open the PDF you want to watermark.
      'Öffnen Sie das PDF, dem Sie ein Wasserzeichen hinzufügen möchten.',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      'Wählen Sie „Text“ und geben Sie das Wasserzeichen ein, oder wählen Sie „Bild“ und ein PNG oder JPG; passen Sie Größe, Deckkraft, Drehung und Position an.',
      // Select “Add watermark” and download the stamped PDF.
      'Wählen Sie „Wasserzeichen hinzufügen“ und laden Sie das gestempelte PDF herunter.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
      {
        // Subtle or bold
        title: 'Dezent oder auffällig',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: 'Passen Sie Deckkraft und Winkel so an, dass das Wasserzeichen gut sichtbar ist, ohne die Seite schwer lesbar zu machen.',
      },
      {
        // Logos with transparency
        title: 'Logos mit Transparenz',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: 'Ein Bildwasserzeichen behält die transparenten Bereiche eines PNG, kann in einer Ecke, in der Mitte oder wiederholt über die Seite platziert werden und wird nur einmal in der Datei gespeichert.',
      },
      {
        // No sign-up, no watermark
        title: 'Ohne Anmeldung, ohne Wasserzeichen',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Öffnen Sie die Seite und legen Sie los. Sie erhalten saubere PDFs, denen kein Branding hinzugefügt wird.',
      },
    ],
    faqs: [
      {
        // Is Watermark PDF free?
        q: 'Ist „PDF-Wasserzeichen“ kostenlos?',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: 'Ja. „PDF-Wasserzeichen“ ist ohne Konto kostenlos nutzbar und fügt Ihrer Datei kein zusätzliches Wasserzeichen hinzu.',
      },
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can I use my logo as a watermark?
        q: 'Kann ich mein Logo als Wasserzeichen verwenden?',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: 'Ja. Wählen Sie „Bild“, wählen Sie ein PNG (Transparenz bleibt erhalten) oder JPG und legen Sie Größe als Anteil der Seitenbreite, Deckkraft, Winkel und Position fest. Andere Bildtypen werden zuvor in Ihrem Browser in PNG umgewandelt.',
      },
      {
        // Can the watermark be removed?
        q: 'Kann das Wasserzeichen entfernt werden?',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: 'Das Wasserzeichen wird in den Seiteninhalt gezeichnet. Entschlossene Nutzer mit Bearbeitungssoftware können es unter Umständen dennoch entfernen; kombinieren Sie es bei vertraulichen Dateien daher mit „PDF schützen“.',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: 'PDF reparieren',
    // Recover damaged or corrupted PDF files.
    summary: 'Beschädigte oder defekte PDF-Dateien wiederherstellen.',
    // Repair File
    cta: 'Datei reparieren',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: 'PDF reparieren – Defekte oder beschädigte PDFs beheben',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description:
        'Reparieren Sie PDFs, die sich nicht öffnen lassen oder Fehler zeigen, im Browser: Struktur neu aufbauen, möglichst viele Seiten retten, mit Bericht.',
      // Repair a Damaged PDF
      h1: 'Ein beschädigtes PDF reparieren',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro:
        'Unterbrochene Downloads, fehlgeschlagene E-Mail-Anhänge und fehlerhafte Exporte können PDFs unlesbar machen. Die Reparatur baut die interne Querverweisstruktur neu auf und stellt die Seiten wieder her, die sich retten lassen.',
    },
    howTo: [
      // Open the damaged PDF.
      'Öffnen Sie das beschädigte PDF.',
      // Repair it: the report lists what was wrong and what was fixed.
      'Reparieren Sie es: Der Bericht listet auf, was defekt war und was behoben wurde.',
      // Check the recovered pages and download the repaired file.
      'Prüfen Sie die wiederhergestellten Seiten und laden Sie die reparierte Datei herunter.',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: 'Wiederherstellung der Struktur',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: 'Defekte Querverweistabellen, abgeschnittene Dateienden, Müll vor dem Header und verlorene Seitenlisten werden neu aufgebaut, damit Reader die Datei wieder öffnen können.',
      },
      {
        // Files stay on your device
        title: 'Ihre Dateien bleiben auf Ihrem Gerät',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Die Verarbeitung erfolgt in Ihrem Browser. Ihr Dokument wird nie auf einen Server hochgeladen, sodass Sie danach nichts löschen müssen.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Werden meine Dateien irgendwohin hochgeladen?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Nein. Dieses Werkzeug läuft vollständig in Ihrem Webbrowser mit JavaScript und Web Workers. Die Datei wird von Ihrem Gerät gelesen, im Arbeitsspeicher verarbeitet und wieder auf Ihrem Gerät gespeichert.',
      },
      {
        // Can every PDF be repaired?
        q: 'Lässt sich jedes PDF reparieren?',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: 'Nicht immer. Fehlen Teile der Datei vollständig, lassen sich diese Seiten nicht wiederherstellen, der übrige Inhalt in der Regel aber schon.',
      },
    ],
  },
};

export default tools;
