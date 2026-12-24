import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "security" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/security.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'protect-pdf': {
    // Protect PDF
    name: 'Proteger PDF',
    // Add a password to a PDF, Word or Excel file, and set PDF printing and copying permissions.
    summary:
      'Añada una contraseña a un archivo PDF, Word o Excel y defina los permisos de impresión y copia de los PDF.',
    // Protect File
    cta: 'Proteger archivo',
    seo: {
      // Protect PDF with a Password — AES Encryption
      title: 'Proteger PDF con contraseña: cifrado AES',
      // Password-protect a PDF with AES-256 encryption in your browser. Require a password to open the file and restrict printing, copying and editing.
      description:
        'Proteja un PDF con contraseña y cifrado AES-256 en su navegador. Exija una contraseña para abrir el archivo y restrinja la impresión, la copia y la edición.',
      // Password Protect a PDF
      h1: 'Proteger un PDF con contraseña',
      // Encrypt a PDF so only people with the password can open it. You can also set an owner password that restricts printing, copying text and editing. Word, Excel and PowerPoint files (.docx, .xlsx, .pptx) can be password-protected here too.
      intro:
        'Cifre un PDF para que solo quienes tengan la contraseña puedan abrirlo. También puede establecer una contraseña de propietario que restrinja la impresión, la copia de texto y la edición. Los archivos de Word, Excel y PowerPoint (.docx, .xlsx, .pptx) también se pueden proteger con contraseña aquí.',
    },
    howTo: [
      // Add the PDF you want to protect.
      'Añada el PDF que desea proteger.',
      // Enter an open password and choose which permissions to allow.
      'Introduzca una contraseña de apertura y elija los permisos que desea permitir.',
      // Download the encrypted PDF.
      'Descargue el PDF cifrado.',
    ],
    benefits: [
      {
        // AES-256 encryption
        title: 'Cifrado AES-256',
        // Uses the strongest encryption defined by the PDF standard, supported by all modern PDF readers.
        body: 'Utiliza el cifrado más potente definido por el estándar PDF, compatible con todos los lectores de PDF modernos.',
      },
      {
        // Granular permissions
        title: 'Permisos detallados',
        // Allow full printing, low-quality printing only, or none, and separately allow or block copying and editing.
        body: 'Permita la impresión completa, solo la impresión en baja calidad o ninguna, y permita o bloquee por separado la copia y la edición.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
    ],
    faqs: [
      {
        // Is Protect PDF free?
        q: '¿Es gratis Proteger PDF?',
        // Yes. Protect PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Proteger PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Do permission restrictions stop everyone?
        q: '¿Las restricciones de permisos detienen a todo el mundo?',
        // Adobe Acrobat and most PDF apps honour them, but some software ignores them. The open password is what keeps a file private; restrictions are a courtesy layer on top.
        a: 'Adobe Acrobat y la mayoría de las aplicaciones PDF las respetan, pero algunos programas las ignoran. La contraseña de apertura es lo que mantiene privado un archivo; las restricciones son una capa de cortesía adicional.',
      },
      {
        // Can you recover my password if I forget it?
        q: 'Si olvido mi contraseña, ¿pueden recuperarla?',
        // No. The password is not stored anywhere. Keep it in a password manager — without it the file cannot be opened.
        a: 'No. La contraseña no se almacena en ningún sitio. Guárdela en un gestor de contraseñas: sin ella no se puede abrir el archivo.',
      },
      {
        // Can I password-protect Word and Excel files too?
        q: '¿Puedo proteger también archivos de Word y Excel con contraseña?',
        // Yes. Add a .docx, .xlsx or .pptx file and set a password. It is encrypted with AES-256, the same way Microsoft Office does it, so Word, Excel, PowerPoint and LibreOffice ask for the password to open it. Printing and copying permissions exist for PDFs only.
        a: 'Sí. Añada un archivo .docx, .xlsx o .pptx y establezca una contraseña. Se cifra con AES-256, igual que lo hace Microsoft Office, de modo que Word, Excel, PowerPoint y LibreOffice piden la contraseña para abrirlo. Los permisos de impresión y copia solo existen para los PDF.',
      },
    ],
  },
  'unlock-pdf': {
    // Unlock PDF
    name: 'Desbloquear PDF',
    // Remove the password from a PDF you are authorised to open.
    summary: 'Quite la contraseña de un PDF que esté autorizado a abrir.',
    // Unlock File
    cta: 'Desbloquear archivo',
    seo: {
      // Unlock PDF — Remove a Known PDF Password
      title: 'Desbloquear PDF: quite una contraseña conocida',
      // Remove password protection from a PDF when you know the password. Runs in your browser: the file and password are never uploaded.
      description:
        'Quite la protección con contraseña de un PDF cuando conozca la contraseña. Se ejecuta en su navegador: el archivo y la contraseña nunca se suben.',
      // Unlock a PDF
      h1: 'Desbloquear un PDF',
      // Tired of typing the same password every time? If you know the password, create an unlocked copy of the PDF. Removing printing, copying or editing restrictions needs the permissions (owner) password.
      intro:
        '¿Escribir siempre la misma contraseña es un engorro? Si la conoce, cree una copia desbloqueada del PDF. Quitar las restricciones de impresión, copia o edición requiere la contraseña de permisos (de propietario).',
    },
    howTo: [
      // Add the password-protected PDF.
      'Añada el PDF protegido con contraseña.',
      // Enter the document password.
      'Introduzca la contraseña del documento.',
      // Download the unlocked copy.
      'Descargue la copia desbloqueada.',
    ],
    benefits: [
      {
        // For files you own
        title: 'Para archivos que son suyos',
        // Unlocking requires the correct password. This tool does not crack, guess or bypass passwords.
        body: 'Desbloquear requiere la contraseña correcta. Esta herramienta no descifra, adivina ni elude contraseñas.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // No sign-up, no watermark
        title: 'Sin registro y sin marcas de agua',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Abra la página y empiece a trabajar. Los resultados son PDF limpios, sin ninguna marca añadida.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can you unlock a PDF without the password?
        q: '¿Se puede desbloquear un PDF sin la contraseña?',
        // No. You need the password to remove encryption. Only unlock documents you are authorised to access.
        a: 'No. Necesita la contraseña para quitar el cifrado. Desbloquee únicamente los documentos a los que esté autorizado a acceder.',
      },
      {
        // Why is the open password not enough to remove restrictions?
        q: '¿Por qué la contraseña de apertura no basta para quitar las restricciones?',
        // If the author also blocked printing, copying or editing, removing the password would lift those restrictions too. That needs the permissions (owner) password the author set.
        a: 'Si el autor también bloqueó la impresión, la copia o la edición, al quitar la contraseña también se levantarían esas restricciones. Para ello hace falta la contraseña de permisos (de propietario) que estableció el autor.',
      },
    ],
  },
  'redact-pdf': {
    // Redact PDF
    name: 'Censurar PDF',
    // Permanently remove sensitive text and images.
    summary: 'Elimine de forma permanente texto e imágenes confidenciales.',
    // Redact
    cta: 'Censurar',
    seo: {
      // Redact PDF — Permanently Remove Sensitive Data
      title: 'Censurar PDF: elimine datos sensibles de forma permanente',
      // Permanently remove names, account numbers and other sensitive information from PDFs in your browser. Search for words and patterns, review, then redact.
      description:
        'Elimine de forma permanente nombres, números de cuenta y otra información sensible de PDF en su navegador. Busque palabras y patrones, revise y censure.',
      // Redact a PDF
      h1: 'Censurar un PDF',
      // Drawing a black box is not enough — the text underneath is still there. Redaction permanently removes what is under your marks from the file before you share it, and the result is checked for leftover text.
      intro:
        'Dibujar un recuadro negro no basta: el texto de debajo sigue ahí. La censura elimina de forma permanente del archivo lo que hay bajo sus marcas antes de compartirlo, y se comprueba que no quede texto residual.',
    },
    howTo: [
      // Open the PDF you need to share.
      'Abra el PDF que necesita compartir.',
      // Mark areas to redact, or search for words and patterns such as email addresses or card numbers.
      'Marque las áreas que censurar o busque palabras y patrones, como direcciones de correo electrónico o números de tarjeta.',
      // Review the marks and apply redaction to download a sanitized copy.
      'Revise las marcas y aplique la censura para descargar una copia depurada.',
    ],
    benefits: [
      {
        // True removal
        title: 'Eliminación real',
        // Pages with marks are rebuilt from their image with the marked areas painted black, so the text, images and drawings under them are gone from the file.
        body: 'Las páginas con marcas se reconstruyen a partir de su imagen con las áreas marcadas pintadas de negro, de modo que el texto, las imágenes y los dibujos que hay debajo desaparecen del archivo.',
      },
      {
        // Pattern search
        title: 'Búsqueda por patrones',
        // Find every occurrence of a word or phrase, email addresses, phone numbers or card numbers across all pages, then review each match.
        body: 'Encuentre todas las apariciones de una palabra o frase, direcciones de correo electrónico, números de teléfono o números de tarjeta en todas las páginas y revise cada coincidencia.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Is a black rectangle the same as redaction?
        q: '¿Un rectángulo negro equivale a censurar?',
        // No. A drawn rectangle hides content visually but the text remains in the file. Redaction removes it permanently.
        a: 'No. Un rectángulo dibujado oculta el contenido visualmente, pero el texto permanece en el archivo. La censura lo elimina de forma permanente.',
      },
      {
        // Can I still search the redacted pages?
        q: '¿Puedo seguir buscando en las páginas censuradas?',
        // Redacted pages become images, so their remaining text is no longer selectable. Run OCR PDF on the result to make the visible text searchable again. Pages without marks are not changed.
        a: 'Las páginas censuradas se convierten en imágenes, por lo que el texto restante ya no se puede seleccionar. Ejecute OCR de PDF en el resultado para que el texto visible vuelva a ser buscable. Las páginas sin marcas no se modifican.',
      },
      {
        // What else is removed?
        q: '¿Qué más se elimina?',
        // Bookmarks, attachments, form fields, scripts and hidden metadata of the original are not carried over. You can choose to keep the title and author.
        a: 'Los marcadores, los archivos adjuntos, los campos de formulario, los scripts y los metadatos ocultos del original no se trasladan. Puede elegir conservar el título y el autor.',
      },
    ],
  },
  'remove-pdf-metadata': {
    // Remove PDF Metadata
    name: 'Eliminar metadatos de PDF',
    // Strip author, title, software and date information from a PDF.
    summary: 'Elimine del PDF la información de autor, título, software y fechas.',
    // Clean File
    cta: 'Limpiar archivo',
    seo: {
      // Remove PDF Metadata — Clean Author & Properties
      title: 'Eliminar metadatos de PDF: limpie autor y propiedades',
      // View and remove hidden PDF metadata such as author, creator software, title, keywords and dates before sharing. Runs privately in your browser.
      description:
        'Vea y elimine metadatos ocultos del PDF (autor, software, título, palabras clave y fechas) antes de compartirlo. Se ejecuta en privado en su navegador.',
      // Remove Metadata from a PDF
      h1: 'Eliminar los metadatos de un PDF',
      // PDFs quietly carry information about who created them, with which software and when. Inspect the document properties and strip them before you send the file outside your organisation.
      intro:
        'Los PDF llevan información en silencio sobre quién los creó, con qué software y cuándo. Inspeccione las propiedades del documento y elimínelas antes de enviar el archivo fuera de su organización.',
    },
    howTo: [
      // Open the PDF to see its current metadata.
      'Abra el PDF para ver sus metadatos actuales.',
      // Choose which fields to clear or edit.
      'Elija qué campos borrar o editar.',
      // Download the cleaned PDF.
      'Descargue el PDF limpio.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // See what is hidden
        title: 'Vea lo que está oculto',
        // Every document information field is listed, and an embedded XMP metadata packet is flagged, before you remove anything.
        body: 'Se enumeran todos los campos de información del documento y se señala un paquete de metadatos XMP incrustado antes de eliminar nada.',
      },
      {
        // No sign-up, no watermark
        title: 'Sin registro y sin marcas de agua',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Abra la página y empiece a trabajar. Los resultados son PDF limpios, sin ninguna marca añadida.',
      },
    ],
    faqs: [
      {
        // Is Remove PDF Metadata free?
        q: '¿Es gratis Eliminar metadatos de PDF?',
        // Yes. Remove PDF Metadata is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Eliminar metadatos de PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // What metadata is removed?
        q: '¿Qué metadatos se eliminan?',
        // Title, author, subject, keywords, creator application, producer, creation and modification dates, and the embedded XMP metadata packet.
        a: 'Título, autor, asunto, palabras clave, aplicación creadora, productor, fechas de creación y modificación, y el paquete de metadatos XMP incrustado.',
      },
    ],
  },
  'watermark-pdf': {
    // Watermark PDF
    name: 'Marca de agua en PDF',
    // Stamp text such as CONFIDENTIAL, or a logo image, across pages.
    summary: 'Estampe texto como CONFIDENCIAL, o una imagen de logotipo, en las páginas.',
    // Add Watermark
    cta: 'Añadir marca de agua',
    seo: {
      // Add Watermark to PDF — Text and Image Stamps
      title: 'Añadir marca de agua a PDF: sellos de texto e imagen',
      // Add a text or image watermark (logo, stamp) to PDF pages. Control position, size, angle, tiling and opacity; PNG transparency is kept. Free, in your browser.
      description:
        'Añada marcas de agua de texto o imagen (logotipo, sello) a un PDF. Controle posición, tamaño, ángulo, mosaico y opacidad; se conserva la transparencia PNG.',
      // Add a Watermark to a PDF
      h1: 'Añadir una marca de agua a un PDF',
      // Mark documents as confidential, draft or copyrighted, or stamp your logo on every page. Choose text or a PNG or JPG image, set its size, angle, opacity and position, preview it on your pages and apply it to the whole document.
      intro:
        'Marque los documentos como confidenciales, borrador o protegidos por derechos de autor, o estampe su logotipo en cada página. Elija texto o una imagen PNG o JPG, defina su tamaño, ángulo, opacidad y posición, previsualícela en sus páginas y aplíquela a todo el documento.',
    },
    howTo: [
      // Open the PDF you want to watermark.
      'Abra el PDF al que desea añadir la marca de agua.',
      // Choose Text and type the watermark, or choose Image and pick a PNG or JPG; adjust size, opacity, rotation and position.
      'Elija Texto y escriba la marca de agua, o elija Imagen y seleccione un PNG o JPG; ajuste el tamaño, la opacidad, la rotación y la posición.',
      // Select “Add watermark” and download the stamped PDF.
      'Seleccione «Añadir marca de agua» y descargue el PDF con el sello.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Subtle or bold
        title: 'Sutil o llamativa',
        // Tune opacity and angle so the watermark is clearly visible without making the page hard to read.
        body: 'Ajuste la opacidad y el ángulo para que la marca de agua se vea con claridad sin dificultar la lectura de la página.',
      },
      {
        // Logos with transparency
        title: 'Logotipos con transparencia',
        // An image watermark keeps the transparent parts of a PNG, can sit in a corner, in the centre or be repeated across the page, and is stored once in the file.
        body: 'Una marca de agua de imagen conserva las partes transparentes de un PNG, puede colocarse en una esquina, en el centro o repetirse por la página, y se almacena una sola vez en el archivo.',
      },
      {
        // No sign-up, no watermark
        title: 'Sin registro y sin marcas de agua',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Abra la página y empiece a trabajar. Los resultados son PDF limpios, sin ninguna marca añadida.',
      },
    ],
    faqs: [
      {
        // Is Watermark PDF free?
        q: '¿Es gratis Marca de agua en PDF?',
        // Yes. Watermark PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Marca de agua en PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can I use my logo as a watermark?
        q: '¿Puedo usar mi logotipo como marca de agua?',
        // Yes. Choose Image, pick a PNG (transparency is kept) or JPG, and set its size as a share of the page width, its opacity, angle and position. Other image types are converted to PNG in your browser first.
        a: 'Sí. Elija Imagen, seleccione un PNG (se conserva la transparencia) o JPG, y defina su tamaño como proporción del ancho de la página, su opacidad, su ángulo y su posición. Otros tipos de imagen se convierten antes a PNG en su navegador.',
      },
      {
        // Can the watermark be removed?
        q: '¿Se puede quitar la marca de agua?',
        // The watermark is drawn into the page content. Determined users with editing software may still remove it, so combine it with Protect PDF for sensitive files.
        a: 'La marca de agua se dibuja en el contenido de la página. Usuarios decididos con software de edición aún podrían quitarla, así que combínela con Proteger PDF para los archivos sensibles.',
      },
    ],
  },
  'repair-pdf': {
    // Repair PDF
    name: 'Reparar PDF',
    // Recover damaged or corrupted PDF files.
    summary: 'Recupere archivos PDF dañados o corruptos.',
    // Repair File
    cta: 'Reparar archivo',
    seo: {
      // Repair PDF — Fix Corrupted or Damaged PDFs
      title: 'Reparar PDF: arregle PDF dañados o corruptos',
      // Repair PDFs that will not open or show errors, in your browser. Rebuilds the file structure and recovers as many pages as possible, with a report.
      description:
        'Repare en su navegador PDF que no se abren o muestran errores. Reconstruye la estructura del archivo y recupera tantas páginas como sea posible, con un informe.',
      // Repair a Damaged PDF
      h1: 'Reparar un PDF dañado',
      // Interrupted downloads, failed email attachments and faulty exports can leave PDFs unreadable. Repair rebuilds the internal cross-reference structure and recovers the pages it can.
      intro:
        'Las descargas interrumpidas, los adjuntos de correo fallidos y las exportaciones defectuosas pueden dejar PDF ilegibles. Reparar reconstruye la estructura interna de referencias cruzadas y recupera las páginas que puede.',
    },
    howTo: [
      // Open the damaged PDF.
      'Abra el PDF dañado.',
      // Repair it: the report lists what was wrong and what was fixed.
      'Repárelo: el informe enumera lo que estaba mal y lo que se ha corregido.',
      // Check the recovered pages and download the repaired file.
      'Compruebe las páginas recuperadas y descargue el archivo reparado.',
    ],
    benefits: [
      {
        // Structure reconstruction
        title: 'Reconstrucción de la estructura',
        // Broken cross-reference tables, cut-off endings, junk before the header and lost page lists are rebuilt so readers can open the file again.
        body: 'Se reconstruyen las tablas de referencias cruzadas rotas, los finales cortados, la basura anterior a la cabecera y las listas de páginas perdidas para que los lectores puedan volver a abrir el archivo.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can every PDF be repaired?
        q: '¿Se puede reparar cualquier PDF?',
        // Not always. If parts of the file are missing entirely, those pages cannot be recovered, but the remaining content usually can.
        a: 'No siempre. Si faltan por completo partes del archivo, esas páginas no se pueden recuperar, pero normalmente sí el resto del contenido.',
      },
    ],
  },
};

export default tools;
