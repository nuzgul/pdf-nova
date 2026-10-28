import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: 'Unir PDF',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: 'Combine varios PDF en un único documento en el orden que elija.',
    // Merge Files
    cta: 'Unir archivos',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: 'Unir archivos PDF en línea: gratis y privado',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description:
        'Combine varios PDF en un documento en segundos. Reordene, elija intervalos de páginas y únalos en su navegador: sin subida, sin registro y sin marcas de agua.',
      // Merge PDF Files Online
      h1: 'Unir archivos PDF en línea',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro:
        'Combine contratos, informes, escaneos y recibos en un único PDF ordenado. Suelte sus archivos, arrástrelos al orden correcto, elija qué páginas incluir y descargue un solo documento unido.',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      'Añada dos o más archivos PDF, o suéltelos en la página.',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      'Arrastre los archivos al orden que desee. Si quiere, limite cada archivo a un intervalo de páginas como 1-3, 5.',
      // Select “Merge PDF” and download the combined file.
      'Seleccione «Unir PDF» y descargue el archivo combinado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Pick exactly which pages
        title: 'Elija exactamente qué páginas',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: 'Use intervalos de páginas por archivo para omitir portadas, reversos en blanco o apéndices sin un paso de división aparte.',
      },
      {
        // Keeps pages intact
        title: 'Mantiene las páginas intactas',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: 'Las páginas se copian tal cual, así que el texto sigue siendo seleccionable y los gráficos vectoriales siguen nítidos. No se vuelve a renderizar ni a comprimir nada.',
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
        // Is Merge PDF free?
        q: '¿Es gratis Unir PDF?',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Unir PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // How many PDFs can I merge at once?
        q: '¿Cuántos PDF puedo unir a la vez?',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: 'No hay un límite fijo. Como la unión se hace en su navegador, el límite práctico es la memoria de su dispositivo: decenas de documentos típicos se unen en unos segundos.',
      },
      {
        // Can I merge only some pages of each PDF?
        q: '¿Puedo unir solo algunas páginas de cada PDF?',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: 'Sí. Introduzca un intervalo de páginas para cualquier archivo (por ejemplo 1-4, 7, 10-12) y solo esas páginas se añaden al documento unido.',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: '¿Unir reducirá la calidad de mis PDF?',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: 'No. Las páginas se copian sin volver a renderizarse, por lo que el texto, las imágenes y las fuentes se conservan exactamente como estaban.',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: 'Dividir PDF',
    // Extract page ranges or split every page into its own PDF.
    summary: 'Extraiga intervalos de páginas o divida cada página en su propio PDF.',
    // Split Pages
    cta: 'Dividir páginas',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: 'Dividir PDF: separe páginas en línea y gratis',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description:
        'Divida un PDF en varios archivos por intervalo de páginas, en bloques fijos o página a página. Se ejecuta en su navegador: su documento nunca se sube.',
      // Split PDF Online
      h1: 'Dividir PDF en línea',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro:
        'Convierta un PDF grande en documentos más pequeños. Divida por intervalos de páginas personalizados, en bloques iguales o separe cada página en su propio archivo, y descargue las partes por separado o en un ZIP.',
    },
    howTo: [
      // Choose the PDF you want to split.
      'Elija el PDF que desea dividir.',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      'Elija una estrategia: intervalos personalizados (p. ej., 1-5, 8, 12-24), cada N páginas o un archivo por página.',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      'Seleccione «Dividir PDF» y descargue los archivos resultantes o un archivo ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Flexible split modes
        title: 'Modos de división flexibles',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: 'Intervalos personalizados, bloques de tamaño fijo, páginas pares/impares o páginas sueltas: las formas habituales de dividir un documento.',
      },
      {
        // One-click ZIP download
        title: 'Descarga ZIP con un clic',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: 'Cuando una división genera varios archivos, descárguelos juntos en un único archivo ZIP con nombres claros.',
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
        // Is Split PDF free?
        q: '¿Es gratis Dividir PDF?',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Dividir PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // How do I write page ranges?
        q: '¿Cómo se escriben los intervalos de páginas?',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: 'Separe los intervalos con comas. Use un guion para un intervalo: «1-3, 5, 9-12» crea tres archivos con las páginas 1–3, la página 5 y las páginas 9–12.',
      },
      {
        // Does splitting change the content of my pages?
        q: '¿Dividir cambia el contenido de mis páginas?',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: 'No. Las páginas se copian sin modificarse, por lo que el texto sigue permitiendo búsquedas y las imágenes conservan su calidad original.',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: 'Organizar PDF',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: 'Reordene, gire y elimine páginas con una cuadrícula visual de miniaturas.',
    // Organize Pages
    cta: 'Organizar páginas',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: 'Organizar páginas de PDF: reordenar, girar y eliminar',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description:
        'Reordene páginas de PDF arrastrando, gire escaneos de lado y quite las que no necesite. Gestor visual que funciona en privado en su navegador.',
      // Organize PDF Pages
      h1: 'Organizar las páginas de un PDF',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro:
        'Vea cada página como una miniatura, arrastre las páginas a un nuevo orden, gire las que estén de lado y elimine las que no necesite. Guarde el resultado como un PDF nuevo.',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      'Abra su PDF: cada página aparece como una miniatura.',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      'Arrastre las páginas para reordenarlas, use los botones de girar para corregir la orientación y quite las páginas que no necesite.',
      // Select “Save PDF” to download the reorganized document.
      'Seleccione «Guardar PDF» para descargar el documento reorganizado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Visual page grid
        title: 'Cuadrícula visual de páginas',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: 'Trabaje con vistas previas reales de las páginas en lugar de números de página, para que sea evidente qué está moviendo o eliminando.',
      },
      {
        // Keyboard accessible
        title: 'Accesible con teclado',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: 'Todas las acciones (mover, girar, eliminar) están disponibles con el teclado, además de arrastrando y soltando.',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: '¿Es gratis Organizar PDF?',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Organizar PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Can I undo a change?
        q: '¿Puedo deshacer un cambio?',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: 'Sí. No se escribe nada hasta que guarda, y puede restablecer el orden de las páginas en cualquier momento antes de descargar.',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: 'Girar PDF',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: 'Gire todas las páginas o páginas concretas 90°, 180° o 270°.',
    // Rotate Pages
    cta: 'Girar páginas',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: 'Girar páginas de PDF en línea: gratis y permanente',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description:
        'Gire páginas de PDF de forma permanente. Gire todas las páginas o solo las de lado 90° o 180°, previsualice el resultado y descargue, todo en su navegador.',
      // Rotate PDF Pages
      h1: 'Girar páginas de PDF',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro:
        'Corrija de una vez los escaneos de lado o boca abajo. Gire todo el documento a la vez o haga clic en páginas concretas para girarlas, y guarde un PDF que se abra con la orientación correcta en todas partes.',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      'Abra el PDF con las páginas que desea girar.',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      'Gire todas las páginas a la vez, o seleccione páginas concretas y gírelas a la izquierda o a la derecha.',
      // Select “Save PDF” to download the corrected file.
      'Seleccione «Guardar PDF» para descargar el archivo corregido.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Permanent rotation
        title: 'Giro permanente',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: 'El giro se guarda en el propio archivo, así que las páginas se muestran correctamente en todos los lectores de PDF y al imprimir.',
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
        // Is Rotate PDF free?
        q: '¿Es gratis Girar PDF?',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Girar PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Is the rotation permanent?
        q: '¿El giro es permanente?',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: 'Sí. El giro de página se escribe en el PDF que descarga, a diferencia de la opción temporal de «girar vista» de la mayoría de los lectores.',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: 'Eliminar páginas de PDF',
    // Remove unwanted pages from a PDF and save the rest.
    summary: 'Quite las páginas no deseadas de un PDF y guarde el resto.',
    // Delete Pages
    cta: 'Eliminar páginas',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: 'Eliminar páginas de un PDF: quítelas en línea',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description:
        'Quite páginas de un PDF en unos clics. Seleccione en las miniaturas las páginas que no necesite y descargue una copia limpia. Privado, gratis y sin registro.',
      // Delete Pages from a PDF
      h1: 'Eliminar páginas de un PDF',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro:
        'Quite portadas, páginas en blanco, anuncios o secciones confidenciales. Seleccione las páginas visualmente en las miniaturas y guarde un PDF nuevo que contenga solo lo que quiere conservar.',
    },
    howTo: [
      // Open the PDF you want to edit.
      'Abra el PDF que desea editar.',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      'Haga clic en las páginas que desea quitar (o escriba un intervalo como 2-4, 9).',
      // Select “Save PDF” to download the document without those pages.
      'Seleccione «Guardar PDF» para descargar el documento sin esas páginas.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // See before you delete
        title: 'Vea antes de eliminar',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: 'Las miniaturas facilitan confirmar que está quitando las páginas correctas antes de guardar nada.',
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
        // Is Delete PDF Pages free?
        q: '¿Es gratis Eliminar páginas de PDF?',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Eliminar páginas de PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Does deleting pages reduce the file size?
        q: '¿Eliminar páginas reduce el tamaño del archivo?',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: 'Normalmente sí. Los recursos que solo usaban las páginas eliminadas, como sus imágenes, se descartan del archivo nuevo.',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: 'Extraer páginas de PDF',
    // Pull selected pages out of a PDF into a new document.
    summary: 'Saque las páginas seleccionadas de un PDF a un documento nuevo.',
    // Extract Pages
    cta: 'Extraer páginas',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: 'Extraer páginas de un PDF: guarde las seleccionadas',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description:
        'Extraiga páginas de un PDF a un archivo nuevo. Elíjalas por número o intervalo y descargue al instante. Funciona sin conexión en su navegador. Gratis.',
      // Extract Pages from a PDF
      h1: 'Extraer páginas de un PDF',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro:
        '¿Necesita solo unas pocas páginas de un documento largo? Elija las páginas que quiere (por ejemplo, 3, 7-9) y guárdelas como un PDF nuevo y más pequeño, sin tocar el original.',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      'Abra el PDF que contiene las páginas que necesita.',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      'Introduzca las páginas que extraer, como 1-2, 6, 10-12, o selecciónelas en las miniaturas.',
      // Select “Extract pages” to download them as one new PDF.
      'Seleccione «Extraer páginas» para descargarlas como un único PDF nuevo.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Original stays untouched
        title: 'El original no se toca',
        // A new file is created with the selected pages; your source document is never modified.
        body: 'Se crea un archivo nuevo con las páginas seleccionadas; su documento de origen nunca se modifica.',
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
        // Is Extract PDF Pages free?
        q: '¿Es gratis Extraer páginas de PDF?',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Extraer páginas de PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // What is the difference between extract and split?
        q: '¿Qué diferencia hay entre extraer y dividir?',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: 'Extraer guarda las páginas que elija en un único PDF nuevo. Dividir separa un documento en varios archivos, por ejemplo uno por intervalo o por página.',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: 'Eliminar páginas en blanco',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: 'Detecte y elimine páginas vacías, ideal para escaneos a doble cara.',
    // Remove Blanks
    cta: 'Quitar páginas en blanco',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: 'Eliminar páginas en blanco de un PDF automáticamente',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description:
        'Detecte y elimine páginas en blanco o casi vacías de PDF escaneados. Revise las detectadas, ajuste la sensibilidad y descargue un archivo limpio.',
      // Remove Blank Pages from PDF
      h1: 'Eliminar páginas en blanco de un PDF',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro:
        'Los escáneres a doble cara suelen capturar los reversos vacíos de las páginas impresas por una sola cara. Esta herramienta analiza cada página, marca las que están en blanco para que las revise y las elimina en un solo paso.',
    },
    howTo: [
      // Open a scanned or exported PDF.
      'Abra un PDF escaneado o exportado.',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      'Revise las páginas marcadas como en blanco y ajuste la sensibilidad si hace falta: puede conservar o eliminar cualquier página manualmente.',
      // Select “Remove blank pages” and download the cleaned PDF.
      'Seleccione «Eliminar páginas en blanco» y descargue el PDF limpio.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Adjustable sensitivity
        title: 'Sensibilidad ajustable',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: 'Las páginas con solo ruido del escáner, transparencias tenues o una marca suelta también pueden detectarse ajustando el umbral de tinta.',
      },
      {
        // You stay in control
        title: 'Usted mantiene el control',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: 'Las páginas detectadas se muestran primero para su revisión, así que no se elimina nada importante por error.',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: '¿Es gratis Eliminar páginas en blanco?',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Eliminar páginas en blanco se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // How does blank page detection work?
        q: '¿Cómo funciona la detección de páginas en blanco?',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: 'Cada página se renderiza en baja resolución en su navegador y se mide la proporción de píxeles no blancos. Las páginas por debajo del umbral que usted defina se marcan como en blanco.',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: 'Comprimir PDF',
    // Reduce PDF file size by optimising images and file structure.
    summary: 'Reduzca el tamaño del archivo PDF optimizando las imágenes y la estructura del archivo.',
    // Reduce Size
    cta: 'Reducir tamaño',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: 'Comprimir PDF: reduzca el tamaño del archivo en línea',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description:
        'Reduzca el tamaño de los PDF para enviarlos o subirlos. Elija el nivel de compresión, vea el ahorro exacto y descargue. Se procesa en privado en su navegador.',
      // Compress PDF Files
      h1: 'Comprimir archivos PDF',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro:
        'Reduzca los PDF demasiado grandes para enviarlos por correo o subirlos. Las imágenes se remuestrean y se vuelven a comprimir y se optimiza la estructura del archivo, mientras el texto sigue nítido y seleccionable.',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      'Abra el PDF que desea hacer más pequeño.',
      // Choose a compression level: high quality, balanced or maximum compression.
      'Elija un nivel de compresión: alta calidad, equilibrado o compresión máxima.',
      // Compare the before and after size and download the compressed PDF.
      'Compare el tamaño antes y después y descargue el PDF comprimido.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Smart image recompression
        title: 'Recompresión inteligente de imágenes',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: 'Las fotos y los escaneos grandes se reducen a una resolución razonable para el nivel elegido; el texto y los gráficos vectoriales no se tocan.',
      },
      {
        // Honest results
        title: 'Resultados honestos',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: 'Verá el tamaño original y el nuevo con exactitud. Si un archivo ya está optimizado, se lo indicamos en lugar de generar uno más grande.',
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
        // Is Compress PDF free?
        q: '¿Es gratis Comprimir PDF?',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Comprimir PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // How much smaller will my PDF get?
        q: '¿Cuánto más pequeño quedará mi PDF?',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: 'Depende del contenido. Los PDF escaneados o con muchas fotos suelen reducirse entre un 50 % y un 90 %. Los PDF de solo texto ya suelen ser compactos y se reducen menos.',
      },
      {
        // Will compression make text blurry?
        q: '¿La compresión hará que el texto se vea borroso?',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: 'No. El texto y los gráficos vectoriales no se rasterizan ni se remuestrean: solo se vuelven a comprimir las imágenes incrustadas.',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: 'Recortar PDF',
    // Trim margins and white space from PDF pages.
    summary: 'Recorte los márgenes y el espacio en blanco de las páginas de un PDF.',
    // Crop Pages
    cta: 'Recortar páginas',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: 'Recortar PDF: quite márgenes y espacio en blanco',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description:
        'Quite márgenes amplios, marcas de impresora o espacio en blanco de las páginas de un PDF. Defina los márgenes en pantalla o en milímetros. Gratis y privado.',
      // Crop PDF Pages
      h1: 'Recortar páginas de PDF',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro:
        'Quite los márgenes sobrantes para que los documentos se lean mejor en teléfonos y tabletas, o elimine marcas de impresora y bordes de escáner. Previsualice el cuadro de recorte en sus páginas antes de guardar.',
    },
    howTo: [
      // Open the PDF you want to crop.
      'Abra el PDF que desea recortar.',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      'Defina los márgenes superior, inferior, izquierdo y derecho que recortar, o arrastre el cuadro de recorte en la vista previa.',
      // Apply to all pages or the current page, then download the cropped PDF.
      'Aplíquelo a todas las páginas o a la página actual y descargue el PDF recortado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Precise margins
        title: 'Márgenes precisos',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: 'Introduzca valores exactos en milímetros o puntos para obtener resultados uniformes en todas las páginas.',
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
        // Is Crop PDF free?
        q: '¿Es gratis Recortar PDF?',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Recortar PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Does cropping delete the hidden content?
        q: '¿Recortar elimina el contenido oculto?',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: 'Recortar define el área visible de cada página. El contenido fuera del cuadro de recorte queda oculto en todos los lectores de PDF, pero no se borra de forma permanente: use Censurar PDF para eliminar de forma permanente el contenido sensible.',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: 'Cambiar tamaño de páginas PDF',
    // Change page size to A4, US Letter, Legal and more.
    summary: 'Cambie el tamaño de página a A4, US Letter, Legal y más.',
    // Resize Pages
    cta: 'Cambiar tamaño',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: 'Cambiar el tamaño de páginas PDF a A4, Letter o Legal',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description:
        'Cambie el tamaño de página de un PDF a A4, US Letter, Legal, A3 o personalizado. El contenido se escala sin deformarse. Se ejecuta en su navegador.',
      // Resize PDF Pages
      h1: 'Cambiar tamaño de páginas PDF',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro:
        'Unifique documentos con páginas de tamaños distintos, o convierta entre US Letter y A4 antes de imprimir. Cada página se escala proporcionalmente y se centra en el nuevo tamaño de página.',
    },
    howTo: [
      // Open the PDF you want to resize.
      'Abra el PDF cuyo tamaño desea cambiar.',
      // Choose a target page size and orientation.
      'Elija un tamaño de página de destino y la orientación.',
      // Select “Resize PDF” and download the result.
      'Seleccione «Cambiar tamaño de PDF» y descargue el resultado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Scaled to fit
        title: 'Escalado para ajustarse',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: 'El contenido se escala proporcionalmente y se centra, así que no se estira ni se corta nada.',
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
        // Is Resize PDF free?
        q: '¿Es gratis Cambiar tamaño de páginas PDF?',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Cambiar tamaño de páginas PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Will the text still be selectable?
        q: '¿Se podrá seguir seleccionando el texto?',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: 'Sí. Las páginas se escalan como contenido vectorial, así que el texto sigue nítido y seleccionable.',
      },
    ],
  },
};

export default tools;
