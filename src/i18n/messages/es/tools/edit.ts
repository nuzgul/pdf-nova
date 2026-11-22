import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: 'Editor de PDF',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary: 'Espacio de trabajo completo para anotar y añadir texto, imágenes, formas y firmas.',
    // Open Editor
    cta: 'Abrir el editor',
    seo: {
      // Free Online PDF Editor — Edit PDF, Add Text & Sign
      title: 'Editor de PDF en línea: anotar, añadir texto y firmar',
      // Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.
      description:
        'Edite PDF en línea gratis: cambie texto, mueva o sustituya imágenes, retoque escaneos, añada formas y firmas. En su navegador, sin instalar nada.',
      // Online PDF Editor
      h1: 'Editor de PDF en línea',
      // Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.
      intro:
        'Abra un PDF en un espacio de edición propio de un programa de escritorio. Añada cuadros de texto, imágenes, formas, resaltados, comentarios, enlaces y firmas, muévalos y cambie su tamaño, y mueva, sustituya o elimine las imágenes que ya están en la página, también en un escaneo. Después descargue el PDF editado, todo en su dispositivo.',
    },
    howTo: [
      // Open a PDF in the editor.
      'Abra un PDF en el editor.',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      'Elija una herramienta en la barra de herramientas (texto, resaltado, dibujo, forma, imagen o firma) y haga clic en la página.',
      // To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.
      'Para cambiar una imagen que ya está en el PDF, haga clic en ella con «Seleccionar y mover» y luego muévala, cambie su tamaño, sustitúyala o elimínela. En una página escaneada, el clic separa primero la imagen de la página.',
      // Export the edited PDF when you are done.
      'Exporte el PDF editado cuando termine.',
    ],
    benefits: [
      {
        // Everything in one place
        title: 'Todo en un solo lugar',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: 'Texto, imágenes, formas, resaltados, comentarios, enlaces, corrector blanco y firmas comparten un mismo espacio de trabajo con deshacer y rehacer.',
      },
      {
        // Works on scans and pictures
        title: 'Funciona con escaneos e imágenes',
        // Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.
        body: 'Haga clic en una imagen que ya está en el PDF para moverla, cambiar su tamaño, sustituirla o eliminarla. En una página escaneada, «Corrector blanco» reconstruye el papel a partir del papel que rodea la zona en lugar de dejar un recuadro blanco, y las líneas de pauta que la cruzan se conservan.',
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
        // Do I need to install software?
        q: '¿Necesito instalar algún programa?',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: 'No. El editor se ejecuta en navegadores modernos en Windows, macOS, Linux, ChromeOS, iPad y tabletas Android.',
      },
      {
        // Can I edit the existing text in a PDF?
        q: '¿Puedo editar el texto que ya existe en un PDF?',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: 'Sí. Haga clic en el texto para editar todo su párrafo. El texto nuevo usa la fuente del propio PDF cuando contiene todos los caracteres; si no, una fuente equivalente o la más parecida disponible (el editor indica cuál). Al guardar, el texto original se elimina de la página; cuando eso no es seguro (por ejemplo, texto dentro de un objeto de página compartido), se cubre en su lugar y permanece en el archivo por debajo, y el editor se lo indica.',
      },
      {
        // Can I move or replace an image in a PDF?
        q: '¿Puedo mover o sustituir una imagen en un PDF?',
        // Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.
        a: 'Sí. Con «Seleccionar y mover», haga clic en una de las imágenes de la página y luego muévala, cambie su tamaño, sustitúyala o elimínela. Una imagen movida se guarda como la misma imagen, sin volver a comprimirla. En una página escaneada, al hacer clic en una foto, un logotipo o un sello se separa de la página para que pueda hacer lo mismo.',
      },
      {
        // Can I remove something from a scanned PDF?
        q: '¿Puedo quitar algo de un PDF escaneado?',
        // Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.
        a: 'Sí. «Corrector blanco» limpia una zona y reconstruye el papel a partir del papel que la rodea, sin recuadro blanco; las líneas de pauta que cruzan la zona se conservan. Los cambios en un escaneo se dibujan sobre el escaneo y el original sigue en el archivo por debajo, así que no es una censura: use «Censurar PDF» para eliminar contenido de forma definitiva. El reconocimiento de texto puede equivocarse, así que revise lo que cambie.',
      },
      {
        // What if the PDF’s font lacks a letter I type?
        q: '¿Qué pasa si la fuente del PDF no tiene una letra que escribo?',
        // A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.
        a: 'Se usa una fuente muy parecida. En Chrome y Edge de escritorio puede dejar que el editor use en su lugar la misma fuente de su equipo: elija «Usar las fuentes de este equipo» y acepte el permiso que pide el navegador.',
      },
      {
        // Is PDF Editor free?
        q: '¿El Editor PDF es gratuito?',
        // Yes. PDF Editor is free to use without an account and does not add a watermark to your file.
        a: 'Sí. El Editor PDF es gratuito, no requiere cuenta y no añade ninguna marca de agua a su archivo.',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: 'Editar texto de PDF',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary: 'Edite o mueva párrafos existentes, añada texto nuevo, corrija erratas y actualice datos.',
    // Launch Editor
    cta: 'Abrir el editor',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: 'Editar texto de PDF en línea: cambie palabras y fuentes',
      // Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.
      description:
        'Corrija erratas y actualice fechas, nombres y precios en un PDF, también escaneados. Edite un párrafo entero, muévalo, añada texto y ajuste fuente y color. En su navegador.',
      // Edit PDF Text
      h1: 'Editar texto de PDF',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.
      intro:
        'Corrija una errata, actualice un precio o cambie un nombre. Haga clic en cualquier texto para editar todo su párrafo, o arrástrelo a otro sitio: el editor conserva el tamaño, el color y los saltos de línea originales y usa la fuente disponible más parecida. Las páginas escaneadas también sirven: el editor las lee en su dispositivo.',
    },
    howTo: [
      // Open the PDF you need to change.
      'Abra el PDF que necesita modificar.',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      'Con Editar texto seleccionado, haga clic en el texto para editar su párrafo o arrástrelo para moverlo; ajuste la fuente, el tamaño y el color en el Inspector.',
      // On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.
      'En un escaneo, haga clic en una línea de texto para cambiarla, o en una imagen para separarla de la página y moverla, sustituirla o eliminarla.',
      // Save and download the updated PDF.
      'Guarde y descargue el PDF actualizado.',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: 'Edite párrafos completos',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: 'Los párrafos se detectan en la página; haga clic en uno para editarlo en su sitio con su tamaño, color y saltos de línea, o arrástrelo para moverlo.',
      },
      {
        // Works on scanned pages too
        title: 'También funciona en páginas escaneadas',
        // On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.
        body: 'En un escaneo, haga clic en una línea para cambiarla, en una imagen para moverla o sustituirla, o use «Corrector blanco» para limpiar una zona: el papel se reconstruye a partir del papel que la rodea, sin recuadro blanco.',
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
        // Can every PDF be edited?
        q: '¿Se puede editar cualquier PDF?',
        // Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.
        a: 'La mayoría, sí. Los PDF creados a partir de texto (por ejemplo, exportados desde Word) tienen párrafos que puedes editar o mover. En una página escaneada, el editor lee las líneas en tu dispositivo (OCR): haz clic en una línea para cambiarla; las palabras nuevas se dibujan para parecerse al escaneo y las que no tocas conservan sus píxeles. Las palabras antiguas siguen en la imagen debajo y el OCR puede equivocarse, así que revisa la línea que cambias. El texto convertido en formas (contornos) no se puede editar como texto.',
      },
      {
        // Is the old text removed?
        q: '¿Se elimina el texto antiguo?',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: 'Normalmente sí: al guardar, el texto original de un párrafo que haya reemplazado se elimina del contenido de la página, por lo que ya no se puede seleccionar, buscar ni extraer. El texto que el editor no puede reescribir de forma segura (dentro de un objeto de página compartido, texto que además recorta la página o fuentes que no puede leer) se cubre con el color de la página y permanece en el archivo por debajo: el editor muestra «Covered, original kept underneath» antes de guardar. Use Censurar PDF cuando el contenido deba eliminarse de forma permanente, también de las imágenes.',
      },
      {
        // Can I edit text inside a scanned picture on a normal page?
        q: '¿Puedo editar el texto de una imagen escaneada en una página normal?',
        // Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.
        a: 'Sí. En una página que tiene texto real y una imagen escaneada, haga clic en el texto de la imagen: el editor lo lee en su dispositivo y después lo edita como el texto de un escaneo. Puede leer mal, así que revise la línea que cambie.',
      },
      {
        // Can I move or remove a picture in a scanned PDF?
        q: '¿Puedo mover o quitar una imagen en un PDF escaneado?',
        // Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.
        a: 'Sí. Haga clic en una foto, un logotipo o un sello de una página escaneada y se separa de la página, así que puede moverlo, cambiar su tamaño, sustituirlo por otra imagen o eliminarlo. En un PDF basado en texto, haga clic en una de las imágenes de la página con «Seleccionar y mover» para las mismas opciones; una imagen movida se guarda como la misma imagen, sin volver a comprimirla.',
      },
      {
        // Is the original removed when I change a scan?
        q: '¿Se elimina el original cuando cambio un escaneo?',
        // No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.
        a: 'No. Los cambios en un escaneo se dibujan sobre el escaneo y el original sigue en el archivo por debajo, así que no es una censura. Use «Censurar PDF» cuando el contenido deba eliminarse de forma definitiva.',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: 'Anotar PDF',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: 'Resalte, comente, dibuje y añada formas, flechas y texto en las páginas de un PDF.',
    // Annotate
    cta: 'Anotar',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: 'Anotar PDF: resaltar, comentar y dibujar',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description:
        'Resalte texto, añada notas adhesivas, dibuje a mano alzada e inserte flechas, formas y texto. Los comentarios son anotaciones PDF que abre cualquier lector.',
      // Annotate PDF Online
      h1: 'Anotar PDF en línea',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro:
        'Revise documentos como lo haría en papel: resalte los pasajes clave, deje comentarios, señale cosas con flechas y haga bocetos de notas en el margen.',
    },
    howTo: [
      // Open the PDF you want to review.
      'Abra el PDF que desea revisar.',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      'Elija Resaltar, Comentario, Dibujar, Flecha o una forma, y marque la página.',
      // Download the annotated PDF to share it.
      'Descargue el PDF anotado para compartirlo.',
    ],
    benefits: [
      {
        // Works in every reader
        title: 'Funciona en cualquier lector',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: 'Los comentarios se guardan como anotaciones de nota PDF estándar; los resaltados, los dibujos y las formas se dibujan sobre la página, así que se ven igual en todas partes.',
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
        // Can other people see my comments?
        q: '¿Otras personas pueden ver mis comentarios?',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: 'Sí. Todo lo que añada se guarda en el PDF descargado, así que cualquiera que lo abra verá sus resaltados, dibujos y comentarios.',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: 'Añadir números de página',
    // Number pages and add headers or footers with custom formats.
    summary: 'Numere las páginas y añada encabezados o pies de página con formatos personalizados.',
    // Add Numbers
    cta: 'Añadir números',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: 'Añadir números de página a un PDF: encabezados y pies',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description:
        'Inserte números de página en un PDF eligiendo posición, formato y número inicial. Añada texto de encabezado o pie, como un título o una fecha. Gratis.',
      // Add Page Numbers to a PDF
      h1: 'Añadir números de página a un PDF',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro:
        'Numere las páginas para imprimir, presentar escritos legales o elaborar informes. Elija dónde aparecen los números, el formato (1, Página 1, Página 1 de 10) y desde dónde empieza la numeración, y añada texto opcional de encabezado o pie.',
    },
    howTo: [
      // Open the PDF you want to number.
      'Abra el PDF que desea numerar.',
      // Choose the position, format, font size, margin and the page to start from.
      'Elija la posición, el formato, el tamaño de fuente, el margen y la página desde la que empezar.',
      // Select “Add page numbers” and download the result.
      'Seleccione «Añadir números de página» y descargue el resultado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Flexible formats
        title: 'Formatos flexibles',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
        body: 'Use números sencillos, «Página X», «Página X de Y» o su propio patrón, y omita la portada si lo necesita.',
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
        // Is Add Page Numbers free?
        q: '¿Es gratis la herramienta Añadir números de página?',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Añadir números de página se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can I start numbering from a page other than 1?
        q: '¿Puedo empezar a numerar desde una página distinta de la 1?',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: 'Sí. Elija la primera página que numerar y el número desde el que empezar a contar; resulta útil cuando un documento tiene portada o índice.',
      },
    ],
  },
  'add-header-footer': {
    // Add Header & Footer
    name: 'Añadir encabezado y pie de página',
    // Add headers and footers with text, page numbers, dates or a logo.
    summary: 'Añada encabezados y pies de página con texto, números de página, fechas o un logotipo.',
    // Add Header & Footer
    cta: 'Añadir encabezado y pie',
    seo: {
      // Add Header and Footer to PDF — Free & Private
      title: 'Añadir encabezado y pie de página a un PDF — Gratis y privado',
      // Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.
      description:
        'Añada encabezados y pies de página a un PDF: texto, números de página, título, fecha, nombre de archivo o logotipo en seis posiciones. Omita la primera página o elija un rango. Gratis.',
      // Add a Header and Footer to a PDF
      h1: 'Añadir encabezado y pie de página a un PDF',
      // Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.
      intro:
        'Ponga un título, el nombre de la empresa, un aviso de confidencialidad, la fecha o un logotipo en la parte superior o inferior de cada página. Elija izquierda, centro o derecha, una primera página distinta y qué páginas lo llevan.',
    },
    howTo: [
      // Open the PDF you want to add a header or footer to.
      'Abra el PDF al que quiere añadir un encabezado o pie de página.',
      // Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.
      'Rellene las zonas del encabezado y del pie con texto, números de página, la fecha o un logotipo, o empiece con una plantilla.',
      // Select “Apply header & footer” and download the result.
      'Seleccione «Aplicar encabezado y pie de página» y descargue el resultado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Six zones, full control
        title: 'Seis zonas, control total',
        // Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.
        body: 'Izquierda, centro y derecha en el encabezado y el pie, cada una con su texto, fuente, tamaño y color, además de una primera página distinta y rangos de páginas.',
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
        // Is Add Header & Footer free?
        q: '¿Añadir encabezado y pie de página es gratis?',
        // Yes. Add Header & Footer is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Añadir encabezado y pie de página es gratis, sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can I leave the cover page without a header?
        q: '¿Puedo dejar la portada sin encabezado?',
        // Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.
        a: 'Sí. Active una primera página distinta y deje sus zonas vacías, o elija un rango de páginas para que solo algunas lleven el encabezado y el pie.',
      },
    ],
  },
};

export default tools;
