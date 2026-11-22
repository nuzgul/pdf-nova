import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: 'PDF a Word',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: 'Convierta PDF en documentos de Word (DOCX) editables.',
    // Convert to DOCX
    cta: 'Convertir a DOCX',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: 'Conversor de PDF a Word: DOCX editable',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description:
        'Convierta un PDF en un documento de Word editable en su navegador. Párrafos, títulos, listas, negrita, cursiva e imágenes pasan a un DOCX que puede editar.',
      // Convert PDF to Word
      h1: 'Convertir PDF a Word',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro:
        'Convierta un PDF de nuevo en un documento de Word editable. El texto se reconstruye como párrafos, títulos y listas reales, y las imágenes incrustadas se copian, para que pueda revisar el contenido en lugar de reescribirlo.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Abra el PDF que desea convertir.',
      // Choose the pages and whether to include images.
      'Elija las páginas y si desea incluir las imágenes.',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      'Descargue el documento de Word y ábralo en Word, Google Docs o LibreOffice.',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: 'Texto editable, no cuadros de texto',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: 'Las líneas se unen en párrafos fluidos, y los títulos, las listas con viñetas, la negrita y la cursiva se reconstruyen como formato de Word.',
      },
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Works with Word and Google Docs
        title: 'Funciona con Word y Google Docs',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: 'El DOCX resultante se abre en Microsoft Word, LibreOffice, Pages y Google Docs.',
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
        // Will the Word file look exactly like the PDF?
        q: '¿El archivo de Word será idéntico al PDF?',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: 'Se conservan el texto, los títulos, las listas, los estilos de negrita y cursiva y las imágenes. El conversor del navegador no reproduce las tablas, los colores del texto, los diseños de varias columnas ni las posiciones exactas; el texto fluye como párrafos normales de Word.',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: '¿Puedo convertir un PDF escaneado a Word?',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: 'Los PDF escaneados contienen imágenes de texto. Ejecute primero OCR de PDF para reconocer el texto y luego convierta el resultado a Word.',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: 'Word a PDF',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: 'Convierta archivos DOC y DOCX en PDF que se ven igual en todas partes.',
    // Create PDF
    cta: 'Crear PDF',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: 'Conversor de Word a PDF: DOCX a PDF en línea',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description:
        'Convierta documentos de Word (DOC, DOCX, ODT, RTF) a PDF conservando fuentes, imágenes y diseño. Comparta documentos idénticos en todos los dispositivos.',
      // Convert Word to PDF
      h1: 'Convertir Word a PDF',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro:
        'Convierta documentos de Word en PDF que se ven igual en cualquier pantalla e impresora. Se conservan el texto, las imágenes, las tablas y el diseño de página, y las fuentes utilizadas se incrustan en el PDF.',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      'Suba un archivo DOC, DOCX, ODT o RTF.',
      // Wait a moment while it is converted.
      'Espere un momento mientras se convierte.',
      // Download your PDF.
      'Descargue su PDF.',
    ],
    benefits: [
      {
        // Print-ready output
        title: 'Resultado listo para imprimir',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: 'El tamaño de página, los márgenes y las fuentes quedan fijados en el PDF, de modo que el documento se imprime igual en todas partes.',
      },
      {
        // Secure cloud processing
        title: 'Procesamiento seguro en la nube',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Esta herramienta envía su archivo a un servicio de conversión configurado. PDF NOVA no conserva un historial de documentos; el proveedor seleccionado tiene sus propias condiciones de tratamiento y conservación de datos.',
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
        // Is Word to PDF free?
        q: '¿Es gratis Word a PDF?',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Word a PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Is it safe to upload my document?
        q: '¿Es seguro subir mi documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Su archivo se envía al proveedor de conversión configurado para generar el resultado. PDF NOVA no guarda las subidas en una base de datos de documentos ni en los registros de la aplicación. Su servicio de conversión local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
      },
      {
        // Which formats are supported?
        q: '¿Qué formatos se admiten?',
        // DOC, DOCX, ODT and RTF files.
        a: 'Archivos DOC, DOCX, ODT y RTF.',
      },
      {
        // Why does a font look different?
        q: '¿Por qué una fuente se ve diferente?',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: 'Si un documento usa una fuente que no está disponible en el servidor de conversión, se usa en su lugar una fuente similar con el mismo espaciado. Incruste las fuentes en Word (Archivo › Opciones › Guardar) para obtener una coincidencia exacta.',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: 'PDF a JPG',
    // Convert each PDF page into a high-resolution JPG image.
    summary: 'Convierta cada página de un PDF en una imagen JPG de alta resolución.',
    // Convert to JPG
    cta: 'Convertir a JPG',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: 'PDF a JPG: convierta páginas de PDF en imágenes',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description:
        'Convierta páginas de PDF en imágenes JPG a 72, 150 o 300 DPI. Elija páginas y calidad y descargue imágenes sueltas o un ZIP. En su navegador, sin subida.',
      // Convert PDF to JPG
      h1: 'Convertir PDF a JPG',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro:
        'Guarde las páginas de un PDF como imágenes JPG para presentaciones, publicaciones en redes sociales, sitios web o aplicaciones de mensajería. Elija la resolución y la calidad, y convierta páginas seleccionadas o el documento completo.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Abra el PDF que desea convertir.',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      'Elija la resolución (DPI), la calidad del JPG y las páginas que convertir.',
      // Download each image or all images as a ZIP file.
      'Descargue cada imagen o todas las imágenes en un archivo ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Up to 300 DPI
        title: 'Hasta 300 DPI',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
        body: 'Genere imágenes nítidas aptas para imprimir y presentar, o imágenes más pequeñas de 72–150 DPI para la web.',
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
        // Is PDF to JPG free?
        q: '¿Es gratis PDF a JPG?',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: 'Sí. PDF a JPG se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Which resolution should I choose?
        q: '¿Qué resolución debería elegir?',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: '72–96 DPI bastan para pantallas y correo electrónico, 150 DPI sirven para la mayoría de los documentos y 300 DPI es lo mejor para imprimir o ampliar detalles.',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: 'PDF a PNG',
    // Convert PDF pages into lossless PNG images.
    summary: 'Convierta páginas de PDF en imágenes PNG sin pérdida.',
    // Convert to PNG
    cta: 'Convertir a PNG',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: 'PDF a PNG: imágenes de página sin pérdida en línea',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description:
        'Convierta páginas de PDF en imágenes PNG sin pérdida con texto y líneas nítidos. Elija DPI y páginas y descargue un ZIP. Todo se procesa en su dispositivo.',
      // Convert PDF to PNG
      h1: 'Convertir PDF a PNG',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro:
        'El PNG mantiene el texto, los diagramas y las capturas de pantalla perfectamente nítidos, sin artefactos de compresión. Convierta documentos completos o páginas seleccionadas con la resolución que necesite.',
    },
    howTo: [
      // Open the PDF you want to convert.
      'Abra el PDF que desea convertir.',
      // Choose the resolution and pages to export.
      'Elija la resolución y las páginas que exportar.',
      // Download the PNG images individually or as a ZIP.
      'Descargue las imágenes PNG por separado o en un ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Crisp text and diagrams
        title: 'Texto y diagramas nítidos',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
        body: 'La salida PNG sin pérdida evita los bordes borrosos que el JPG puede introducir alrededor del texto y de los dibujos de línea.',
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
        // Is PDF to PNG free?
        q: '¿Es gratis PDF a PNG?',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: 'Sí. PDF a PNG se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // PNG or JPG — which should I use?
        q: '¿PNG o JPG: cuál debería usar?',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: 'Use PNG para texto, gráficos y diagramas en los que importa la nitidez. Use JPG para páginas con muchas fotos, en las que importa más un tamaño de archivo menor.',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: 'Imagen a PDF',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: 'Combine imágenes JPG, PNG y WebP en un único PDF.',
    // Create PDF
    cta: 'Crear PDF',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: 'Imagen a PDF: convierta JPG y PNG a PDF',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description:
        'Convierta imágenes JPG, PNG, WebP y otras en un solo PDF. Reordene las imágenes y elija tamaño de página, orientación y márgenes. Gratis, rápido y privado.',
      // Convert Images to PDF
      h1: 'Convertir imágenes a PDF',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro:
        'Convierta fotos, capturas de pantalla y páginas escaneadas en un único PDF. Ordene las imágenes, elija el tamaño de página y el margen y descargue un documento fácil de compartir o imprimir.',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      'Añada sus imágenes (JPG, PNG, WebP, GIF o BMP).',
      // Drag them into order and choose page size, orientation and margins.
      'Arrástrelas para ordenarlas y elija el tamaño de página, la orientación y los márgenes.',
      // Select “Create PDF” to download the document.
      'Seleccione «Crear PDF» para descargar el documento.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Fit to any page size
        title: 'Se adapta a cualquier tamaño de página',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
        body: 'Mantenga cada imagen en su tamaño natural o ajústela a páginas A4 o US Letter con márgenes uniformes.',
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
        // Is Image to PDF free?
        q: '¿Es gratis Imagen a PDF?',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Imagen a PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Which image formats can I use?
        q: '¿Qué formatos de imagen puedo usar?',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: 'JPG/JPEG, PNG, WebP, GIF (primer fotograma) y BMP. Las imágenes JPG se incrustan sin recomprimir para conservar la calidad.',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: 'PDF a Excel',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: 'Extraiga tablas de PDF a hojas de cálculo de Excel editables.',
    // Convert to XLSX
    cta: 'Convertir a XLSX',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: 'Conversor de PDF a Excel: tablas a XLSX',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description:
        'Convierta tablas de PDF en hojas de Excel editables en su navegador. Se detectan filas y columnas y los números son celdas reales que puede sumar y ordenar.',
      // Convert PDF to Excel
      h1: 'Convertir PDF a Excel',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro:
        'Deje de volver a teclear números de extractos bancarios, facturas e informes. Las tablas se detectan por cómo se alinea el texto y se exportan como filas y columnas en un libro de Excel, en su dispositivo.',
    },
    howTo: [
      // Open the PDF containing tables.
      'Abra el PDF que contiene tablas.',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      'Elija una hoja por página o una hoja para todo, y las páginas que convertir.',
      // Check the preview and download the XLSX workbook.
      'Revise la vista previa y descargue el libro XLSX.',
    ],
    benefits: [
      {
        // Real cells, not images
        title: 'Celdas reales, no imágenes',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: 'Los números se colocan en celdas separadas como números reales (incluidos 1,250.00, (300) y 12%), de modo que las fórmulas, la ordenación y el filtrado funcionan de inmediato.',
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
        // Does it work with scanned statements?
        q: '¿Funciona con extractos escaneados?',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: 'Los PDF escaneados necesitan OCR primero para poder leer los números. Los PDF creados digitalmente se convierten directamente.',
      },
      {
        // Will merged cells and borders be kept?
        q: '¿Se conservarán las celdas combinadas y los bordes?',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: 'No. Las columnas se detectan por cómo se alinea el texto; no se copian los bordes de celda, los colores ni las celdas combinadas. El texto fuera de las tablas se conserva en la columna A en orden de lectura.',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: 'Excel a PDF',
    // Convert spreadsheets into print-ready PDF pages.
    summary: 'Convierta hojas de cálculo en páginas PDF listas para imprimir.',
    // Create PDF
    cta: 'Crear PDF',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: 'Conversor de Excel a PDF: XLSX a PDF',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description:
        'Convierta libros de Excel (XLS, XLSX, ODS, CSV) a PDF con cuadrículas, formato y saltos de página intactos. Hojas de cálculo que cualquiera puede abrir.',
      // Convert Excel to PDF
      h1: 'Convertir Excel a PDF',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro:
        'Comparta hojas de cálculo como PDF que se abren en cualquier parte y no se pueden editar por accidente. Se respetan el formato, los anchos de columna y los saltos de página de su libro.',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      'Suba un archivo XLS, XLSX, ODS o CSV.',
      // Wait for the conversion.
      'Espere a que termine la conversión.',
      // Download the PDF.
      'Descargue el PDF.',
    ],
    benefits: [
      {
        // Respects print settings
        title: 'Respeta los ajustes de impresión',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: 'Las áreas de impresión, la orientación de página y el escalado definidos en el libro se usan para las páginas del PDF.',
      },
      {
        // Secure cloud processing
        title: 'Procesamiento seguro en la nube',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Esta herramienta envía su archivo a un servicio de conversión configurado. PDF NOVA no conserva un historial de documentos; el proveedor seleccionado tiene sus propias condiciones de tratamiento y conservación de datos.',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: '¿Es gratis Excel a PDF?',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Excel a PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Is it safe to upload my document?
        q: '¿Es seguro subir mi documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Su archivo se envía al proveedor de conversión configurado para generar el resultado. PDF NOVA no guarda las subidas en una base de datos de documentos ni en los registros de la aplicación. Su servicio de conversión local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: 'PDF a PowerPoint',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: 'Convierta páginas de PDF en diapositivas de PowerPoint con cuadros de texto editables.',
    // Convert to PPTX
    cta: 'Convertir a PPTX',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: 'PDF a PowerPoint: convierta un PDF en PPTX editable',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description:
        'Convierta páginas de PDF en diapositivas de PowerPoint en su navegador. El texto vuelve en cuadros editables con su tamaño, grosor, color y posición originales.',
      // Convert PDF to PowerPoint
      h1: 'Convertir PDF a PowerPoint',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro:
        '¿Tiene una presentación solo en PDF? Convierta cada página en una diapositiva con el texto en cuadros de texto reales que puede editar, mientras las imágenes y los fondos se quedan exactamente donde estaban. La conversión se ejecuta en su dispositivo.',
    },
    howTo: [
      // Open the PDF presentation.
      'Abra la presentación en PDF.',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      'Elija texto editable o una imagen exacta de cada página, y las páginas que convertir.',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      'Descargue el PPTX y ábralo en PowerPoint, Keynote o Google Slides.',
    ],
    benefits: [
      {
        // Editable slides
        title: 'Diapositivas editables',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: 'El texto se extrae de la página y se vuelve a colocar en cuadros de texto con el tamaño, el grosor y el color originales, para que pueda cambiar la redacción sin reconstruir las diapositivas.',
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
        // Are pictures, charts and shapes editable too?
        q: '¿También se pueden editar las imágenes, los gráficos y las formas?',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: 'No. El texto se convierte en cuadros de texto editables; las imágenes, las formas, los gráficos y los fondos permanecen juntos como una sola imagen detrás del texto. Elija «Aspecto exacto» si solo necesita presentar las páginas.',
      },
      {
        // Will the fonts match?
        q: '¿Coincidirán las fuentes?',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: 'Las fuentes incrustadas en el PDF se sustituyen por la fuente más parecida instalada con PowerPoint (por ejemplo, Helvetica pasa a ser Arial), por lo que el ancho de las líneas puede diferir ligeramente del original.',
      },
      {
        // Does it work with scanned PDFs?
        q: '¿Funciona con PDF escaneados?',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: 'Las páginas escaneadas se conservan como imágenes. Ejecute primero OCR de PDF si necesita que su texto sea editable.',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: 'PowerPoint a PDF',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: 'Publique presentaciones PPT y PPTX como diapositivas PDF nítidas.',
    // Create PDF
    cta: 'Crear PDF',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: 'PowerPoint a PDF: convierta PPTX a PDF',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description:
        'Convierta presentaciones de PowerPoint (PPT, PPTX, ODP) a PDF. Las diapositivas conservan fuentes, imágenes y diseño: ideal para repartir copias y dosieres.',
      // Convert PowerPoint to PDF
      h1: 'Convertir PowerPoint a PDF',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro:
        'Comparta presentaciones como PDF que se ven igual en todos los dispositivos, incluso sin PowerPoint instalado. Cada diapositiva se convierte en una página PDF nítida.',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      'Suba un archivo PPT, PPTX u ODP.',
      // Wait for the conversion.
      'Espere a que termine la conversión.',
      // Download the PDF.
      'Descargue el PDF.',
    ],
    benefits: [
      {
        // One slide per page
        title: 'Una diapositiva por página',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: 'Cada diapositiva se convierte en una página con texto vectorial, por lo que se mantiene nítida al ampliar o imprimir.',
      },
      {
        // Secure cloud processing
        title: 'Procesamiento seguro en la nube',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Esta herramienta envía su archivo a un servicio de conversión configurado. PDF NOVA no conserva un historial de documentos; el proveedor seleccionado tiene sus propias condiciones de tratamiento y conservación de datos.',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: '¿Es gratis PowerPoint a PDF?',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. PowerPoint a PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Is it safe to upload my document?
        q: '¿Es seguro subir mi documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Su archivo se envía al proveedor de conversión configurado para generar el resultado. PDF NOVA no guarda las subidas en una base de datos de documentos ni en los registros de la aplicación. Su servicio de conversión local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: 'HTML a PDF',
    // Convert an uploaded HTML file into a PDF.
    summary: 'Convierta un archivo HTML subido en un PDF.',
    // Convert Page
    cta: 'Convertir página',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: 'HTML a PDF: convierta un archivo HTML',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description:
        'Suba un archivo HTML y conviértalo a PDF con el servicio de conversión configurado. Tamaño de página y márgenes con los valores predeterminados del proveedor.',
      // Convert HTML to PDF
      h1: 'Convertir HTML a PDF',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro:
        'Convierta un archivo HTML guardado en un PDF para compartirlo o leerlo sin conexión. Suba el archivo al servicio de conversión configurado; la captura de URL y los ajustes de página personalizados aún no están disponibles.',
    },
    howTo: [
      // Upload an HTML file.
      'Suba un archivo HTML.',
      // Select Convert & Download to use the provider defaults.
      'Seleccione Convertir y descargar para usar los valores predeterminados del proveedor.',
      // Review the downloaded PDF.
      'Revise el PDF descargado.',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: 'PDF a partir de HTML guardado',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: 'Convierta un archivo HTML local sin instalar un conversor de escritorio. Las imágenes, fuentes y estilos externos dependen de lo que el servicio de conversión pueda alcanzar.',
      },
      {
        // Secure cloud processing
        title: 'Procesamiento seguro en la nube',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Esta herramienta envía su archivo a un servicio de conversión configurado. PDF NOVA no conserva un historial de documentos; el proveedor seleccionado tiene sus propias condiciones de tratamiento y conservación de datos.',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: '¿Es gratis HTML a PDF?',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. HTML a PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Is it safe to upload my document?
        q: '¿Es seguro subir mi documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Su archivo se envía al proveedor de conversión configurado para generar el resultado. PDF NOVA no guarda las subidas en una base de datos de documentos ni en los registros de la aplicación. Su servicio de conversión local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: 'PDF a texto',
    // Extract the text from a PDF as plain text or Markdown.
    summary: 'Extraiga el texto de un PDF como texto sin formato o Markdown.',
    // Extract Text
    cta: 'Extraer texto',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: 'PDF a texto: extraiga el texto de un PDF en línea',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description:
        'Extraiga el texto de un PDF como texto sin formato o Markdown, página a página. Cópielo o descargue un .txt/.md. Se ejecuta en local en su navegador.',
      // Extract Text from PDF
      h1: 'Extraer texto de un PDF',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro:
        'Saque el texto de un PDF para reutilizarlo en notas, correos, código o herramientas de IA. Elija texto sin formato o Markdown, conserve los saltos de página si los necesita y copie o descargue el resultado.',
    },
    howTo: [
      // Open the PDF.
      'Abra el PDF.',
      // Choose plain text or Markdown and whether to include page separators.
      'Elija texto sin formato o Markdown y si desea incluir separadores de página.',
      // Copy the extracted text or download it as a file.
      'Copie el texto extraído o descárguelo como archivo.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Copy-ready output
        title: 'Resultado listo para copiar',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
        body: 'El texto se une en líneas y párrafos legibles en lugar de los fragmentos rotos que se obtienen al copiar y pegar.',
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
        // Is PDF to Text free?
        q: '¿Es gratis PDF a texto?',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: 'Sí. PDF a texto se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Why is no text found in my PDF?
        q: '¿Por qué no se encuentra texto en mi PDF?',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: 'Probablemente el PDF sea un escaneo, que contiene imágenes en lugar de texto. Use OCR de PDF para reconocer el texto primero.',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: 'Extraer imágenes de PDF',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: 'Guarde las imágenes almacenadas en un PDF como archivos JPG o PNG.',
    // Extract Images
    cta: 'Extraer imágenes',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: 'Extraer imágenes de PDF: JPG y PNG',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description:
        'Extraiga las imágenes de un PDF en su navegador. Los JPEG se guardan tal como están incrustados y las demás como PNG con transparencia. Una a una o en ZIP.',
      // Extract Images from a PDF
      h1: 'Extraer imágenes de un PDF',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro:
        'Saque las fotos, los logotipos y los escaneos de un PDF con su tamaño original. Cada imagen aparece una sola vez con una vista previa, su tamaño y las páginas en las que figura; elija las que desee y descárguelas una a una o en un ZIP.',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      'Abra el PDF y elija qué páginas leer.',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      'Seleccione «Extraer imágenes» y examine las vistas previas. Oculte los iconos diminutos con el filtro de tamaño.',
      // Tick the pictures you want and download them one by one or as a ZIP file.
      'Marque las imágenes que desee y descárguelas una a una o en un archivo ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // JPEGs are not re-encoded
        title: 'Los JPEG no se vuelven a codificar',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
        body: 'Una imagen JPEG se guarda byte a byte tal como está almacenada en el PDF, así que no hay una segunda ronda de compresión. Las demás imágenes se escriben sin pérdida como PNG, con su transparencia.',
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
        // Is Extract Images from PDF free?
        q: '¿Es gratis Extraer imágenes de PDF?',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Extraer imágenes de PDF se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Which pictures can be extracted?
        q: '¿Qué imágenes se pueden extraer?',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: 'Las imágenes almacenadas en el archivo: fotos, logotipos, escaneos e imágenes con máscara, incluidas las dibujadas dentro de plantillas de página. Los gráficos vectoriales, los gráficos trazados con líneas y el texto no son imágenes y no se enumeran; las imágenes incrustadas directamente en el flujo de contenido de una página (imágenes en línea) no se extraen.',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: '¿Por qué una imagen sale en PNG y no en JPG?',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: 'Solo las imágenes que el PDF almacena como datos JPEG RGB o de grises normales se pueden copiar sin cambios. Las imágenes CMYK, de color indexado, en blanco y negro, JPEG 2000, con máscara o transparentes se decodifican primero y se guardan como PNG. Los colores CMYK se convierten a RGB, por lo que pueden diferir ligeramente de los colores impresos.',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: '¿Por qué un PDF escaneado da una imagen grande por página?',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: 'Un escaneo almacena cada página como una única imagen de toda la página. Al extraerla se obtiene esa imagen de página; use OCR de PDF si quiere el texto.',
      },
      {
        // Are there limits?
        q: '¿Hay límites?',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: 'Las imágenes que hay que decodificar se omiten por encima de 80 megapíxeles, y la decodificación se detiene cuando la salida alcanza unos 600 MB para que el navegador no se quede sin memoria: extraiga las páginas restantes con un intervalo de páginas personalizado. Los JPEG que se copian sin cambios no tienen límite de tamaño. Los PDF protegidos con contraseña deben desbloquearse primero.',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: 'PDF a CSV',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: 'Convierta tablas, extractos y recibos de un PDF en archivos CSV.',
    // Convert to CSV
    cta: 'Convertir a CSV',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: 'PDF a CSV: extraiga tablas y recibos',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description:
        'Convierta tablas, extractos y recibos de un PDF a CSV en su navegador. Un archivo por tabla o página, con coma o punto y coma, listo para Excel. Sin subida.',
      // Convert PDF Tables to CSV
      h1: 'Convertir tablas de PDF a CSV',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro:
        'Saque tablas, extractos y recibos de un PDF como CSV para Excel, Google Sheets o una herramienta de contabilidad. Las tablas se detectan por cómo se alinea el texto, se muestran en una vista previa y se exportan un archivo por tabla o por página.',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      'Abra el PDF. Las tablas de cada página se detectan en su dispositivo.',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      'Revise la vista previa, elija un CSV por tabla o por página y defina el delimitador y el formato de los números.',
      // Download the selected tables as a single CSV or as a ZIP.
      'Descargue las tablas seleccionadas como un único CSV o como un ZIP.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Excel-ready files
        title: 'Archivos listos para Excel',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
        body: 'Los campos se entrecomillan correctamente, el UTF-8 incluye una marca de orden de bytes opcional para que los acentos se conserven en Excel, y puede elegir delimitadores de coma o punto y coma y un punto o una coma decimal.',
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
        // Is PDF to CSV free?
        q: '¿Es gratis PDF a CSV?',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: 'Sí. PDF a CSV se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // How are tables found?
        q: '¿Cómo se encuentran las tablas?',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: 'Las columnas se detectan por cómo se alinea el texto en la página, con el mismo método que PDF a Excel. Las líneas con dos o más columnas alineadas forman una tabla; un gran espacio vertical inicia otra nueva. No se usan bordes, colores ni celdas combinadas, así que revise la vista previa.',
      },
      {
        // Does it work with scanned receipts and photos?
        q: '¿Funciona con recibos escaneados y fotos?',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: 'No directamente: un escaneo contiene una imagen, no texto. Ejecute primero OCR de PDF para añadir una capa de texto y luego abra aquí el resultado.',
      },
      {
        // What happens to numbers?
        q: '¿Qué pasa con los números?',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: 'De forma predeterminada, los números como 1,250.00, (84.20) o $1,200 se escriben como números simples (1250, -84.2, 1200) para que una hoja de cálculo pueda sumarlos; desactive esta opción para conservar el texto tal como está impreso. Las celdas que empiezan por = + - o @ y no son números reciben un apóstrofo inicial para que una hoja de cálculo no las ejecute como fórmulas.',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: 'Leer PDF en voz alta',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: 'Escuche un PDF leído en voz alta, frase a frase, con las voces de su navegador.',
    // Read Aloud
    cta: 'Leer en voz alta',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: 'Leer PDF en voz alta: texto a voz para PDF',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description:
        'Escuche un PDF con las voces integradas de su navegador. Elija idioma y voz, ajuste la velocidad, salte por frases o páginas y siga el resaltado. Sin subida.',
      // Read a PDF Aloud
      h1: 'Leer un PDF en voz alta',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro:
        'Haga que le lean un documento mientras hace otra cosa. El texto se toma del PDF en orden de lectura y se pronuncia frase a frase con las voces de su dispositivo; la frase que se está leyendo aparece resaltada, y puede pausar, saltar, cambiar la velocidad e ir a cualquier página.',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      'Abra el PDF. Su texto se extrae en su dispositivo.',
      // Choose a language, a voice and a speed.
      'Elija un idioma, una voz y una velocidad.',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
      'Pulse Reproducir. Use los botones de salto o seleccione una frase para moverse; la frase actual aparece resaltada.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Your own voices
        title: 'Sus propias voces',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
        body: 'La voz proviene de las voces instaladas en su navegador o sistema operativo, en todos los idiomas que ofrezcan, con velocidad ajustable. PDF NOVA no tiene ningún servicio de voz.',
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
        // Is Read PDF Aloud free?
        q: '¿Es gratis Leer PDF en voz alta?',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: 'Sí. Leer PDF en voz alta se puede usar gratis y sin cuenta, y no añade ninguna marca de agua a su archivo.',
      },
      {
        // Are my files uploaded anywhere?
        q: '¿Mis archivos se suben a algún sitio?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'No. Esta herramienta se ejecuta íntegramente en su navegador web mediante JavaScript y Web Workers. El archivo se lee desde su dispositivo, se procesa en memoria y se guarda de nuevo en su dispositivo.',
      },
      {
        // Is anything sent to a speech service?
        q: '¿Se envía algo a un servicio de voz?',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: 'PDF NOVA nunca sube el documento. Las voces que se ejecutan en su dispositivo lo leen en local. Algunos navegadores también ofrecen voces en línea (marcadas como «online» en la lista), que envían cada frase al proveedor de voz del navegador; elija una voz sin esa marca para mantenerlo todo en el dispositivo.',
      },
      {
        // Why is there no voice to choose?
        q: '¿Por qué no hay ninguna voz para elegir?',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: 'Su navegador o sistema no tiene voces de texto a voz instaladas. Añada una voz en los ajustes de voz de su sistema, o pruebe con otro navegador actual, y vuelva a cargar la página.',
      },
      {
        // Why does it say there is no text?
        q: '¿Por qué dice que no hay texto?',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: 'Probablemente el PDF sea un escaneo, que contiene imágenes de páginas en lugar de texto. Ejecute primero OCR de PDF para reconocer el texto y luego abra aquí el resultado.',
      },
      {
        // Where does it resume after a pause?
        q: '¿Por dónde se reanuda tras una pausa?',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: 'Por el principio de la frase que se estaba leyendo, porque no todos los navegadores pueden pausar a mitad de una frase.',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: 'PDF a PDF/A',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: 'Convierta PDF a PDF/A para archivado a largo plazo.',
    // Convert to PDF/A
    cta: 'Convertir a PDF/A',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: 'Conversor de PDF a PDF/A: PDF para archivo',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description:
        'Convierta un PDF a PDF/A-2b mediante el servicio Gotenberg configurado. Verifique el resultado con los requisitos de su archivo o registro antes de presentarlo.',
      // Convert PDF to PDF/A
      h1: 'Convertir PDF a PDF/A',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro:
        'Cree un PDF que apunte al formato de archivo PDF/A-2b usando Gotenberg. Esta herramienta usa un nivel de conformidad fijo; compruebe el resultado con los requisitos del archivo o servicio que lo reciba.',
    },
    howTo: [
      // Upload your PDF.
      'Suba su PDF.',
      // Select Convert & Download to target PDF/A-2b.
      'Seleccione Convertir y descargar para apuntar a PDF/A-2b.',
      // Validate the downloaded PDF against your archival requirements.
      'Valide el PDF descargado con sus requisitos de archivado.',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: 'Objetivo PDF/A-2b',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: 'El servicio de conversión está configurado para PDF/A-2b. PDF NOVA no certifica de forma independiente el resultado con respecto al estándar.',
      },
      {
        // Secure cloud processing
        title: 'Procesamiento seguro en la nube',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: 'Esta herramienta envía su archivo a un servicio de conversión configurado. PDF NOVA no conserva un historial de documentos; el proveedor seleccionado tiene sus propias condiciones de tratamiento y conservación de datos.',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: '¿Es seguro subir mi documento?',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: 'Su archivo se envía al proveedor de conversión configurado para generar el resultado. PDF NOVA no guarda las subidas en una base de datos de documentos ni en los registros de la aplicación. Su servicio de conversión local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
      },
      {
        // Can I choose another PDF/A level?
        q: '¿Puedo elegir otro nivel de PDF/A?',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: 'Esta herramienta solo apunta actualmente a PDF/A-2b. Consulte el nivel exigido por el archivo o servicio receptor; PDF/A-1b y PDF/A-3b no se pueden seleccionar aquí.',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: 'OCR de PDF',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary:
      'Reconozca texto en PDF escaneados e imágenes: inglés, francés, árabe, español, alemán, italiano.',
    // Recognise Text
    cta: 'Reconocer texto',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: 'OCR de PDF: reconozca texto en escaneos e imágenes',
      // Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.
      description:
        'OCR en su navegador: reconozca texto de escaneos y fotos en inglés, francés, árabe, español, alemán e italiano. PDF con texto buscable o texto, sin subida.',
      // OCR PDF — Recognise Text in Scans
      h1: 'OCR de PDF: reconozca texto en escaneos',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro:
        'Los documentos escaneados son solo imágenes de texto. El OCR (reconocimiento óptico de caracteres) lee las palabras y añade una capa de texto invisible, de modo que puede buscar, seleccionar y copiar texto, o exportarlo como texto sin formato. El reconocimiento se ejecuta en su dispositivo.',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      'Abra un PDF escaneado, o fotos/escaneos de páginas (JPG, PNG, WebP).',
      // Choose the document language(s) — up to three.
      'Elija el idioma o idiomas del documento (hasta tres).',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      'Ejecute el OCR, compruebe la confianza de cada página y descargue el PDF con texto buscable o el texto.',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: 'PDF con texto buscable',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: 'Cada página conserva su aspecto original; se añade encima una capa de texto invisible, con lo que el PDF admite búsquedas y copia de texto.',
      },
      {
        // Six languages
        title: 'Seis idiomas',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: 'Inglés, francés, árabe, español, alemán e italiano, con acentos y árabe de derecha a izquierda incluidos.',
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
        // How accurate is OCR?
        q: '¿Qué precisión tiene el OCR?',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: 'Los escaneos limpios y rectos a 300 DPI suelen reconocerse con mucha precisión. Las fotos de baja resolución, la escritura a mano, las páginas torcidas o de lado y las fuentes decorativas reducen la precisión; las palabras con baja confianza se resaltan para que pueda revisarlas.',
      },
      {
        // Why is the first run slower?
        q: '¿Por qué la primera ejecución es más lenta?',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: 'El motor de reconocimiento y el modelo de idioma (1–3 MB por idioma) se descargan una vez y después el navegador los guarda en caché.',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: 'Hacer buscable un PDF',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary: 'Añada una capa de texto oculta a los PDF escaneados para buscar, seleccionar y copiar texto.',
    // Make Searchable
    cta: 'Hacer buscable',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: 'Hacer buscable un PDF: añada capa de texto a escaneos',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description:
        'Convierta PDF escaneados en PDF buscables. El OCR añade una capa de texto invisible para encontrar palabras y copiar texto. Gratis, privado, en su navegador.',
      // Make a Scanned PDF Searchable
      h1: 'Hacer buscable un PDF escaneado',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro:
        'Ctrl+F no encuentra nada en un PDF escaneado porque las páginas son imágenes. Esta herramienta reconoce el texto y lo añade como una capa invisible justo sobre las palabras, de modo que la búsqueda, la selección y la copia funcionan mientras las páginas se ven igual.',
    },
    howTo: [
      // Open the scanned PDF.
      'Abra el PDF escaneado.',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      'Elija el idioma o idiomas del documento y mantenga «Omitir páginas con texto» para dejar intactas las páginas digitales.',
      // Run OCR and download the searchable PDF.
      'Ejecute el OCR y descargue el PDF con texto buscable.',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: 'Se ve exactamente igual',
        // The original page content is kept; only an invisible text layer is added.
        body: 'Se conserva el contenido original de la página; solo se añade una capa de texto invisible.',
      },
      {
        // Skips digital pages
        title: 'Omite las páginas digitales',
        // Pages that already contain real text are detected and left as they are.
        body: 'Las páginas que ya contienen texto real se detectan y se dejan como están.',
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
        // Will the file get much bigger?
        q: '¿El archivo crecerá mucho?',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: 'Solo un poco: la capa de texto ocupa unos pocos kilobytes por página. Las imágenes de las páginas no se vuelven a codificar.',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: 'Escanear a PDF',
    // Turn photos of documents into straight, clean, scanner-quality PDFs.
    summary: 'Convierta fotos de documentos en PDF rectos, limpios y con calidad de escáner.',
    // Scan Document
    cta: 'Escanear documento',
    seo: {
      // Scan to PDF Online — Turn Photos into Scanned PDFs
      title: 'Escanear a PDF online: convierta fotos en PDF escaneados',
      // Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.
      description:
        'Escáner de documentos gratis. Suba una foto o use la cámara: se detecta la página, se endereza, se quitan las sombras y se guarda como PDF. No se sube nada.',
      // Scan Photos to PDF — Online Document Scanner
      h1: 'Escanear fotos a PDF: escáner de documentos online',
      // Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.
      intro:
        'Suba una foto de un documento o hágala con la cámara. PDF NOVA encuentra la página, incluso sobre un escritorio oscuro o una tela con estampado, quita el fondo que la rodea, corrige la perspectiva, suaviza las sombras y la luz amarillenta y guarda un PDF limpio, en su navegador y sin instalar ninguna aplicación.',
    },
    howTo: [
      // Upload one or more photos of your pages, or take them with your camera.
      'Suba una o varias fotos de sus páginas, o hágalas con la cámara.',
      // Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.
      'Revise el recorte automático (arrastre una esquina si hace falta, sobre todo cuando la herramienta se lo pida), lea cualquier aviso sobre la foto y elija un filtro.',
      // Download one PDF with all pages, searchable if you turn on text recognition.
      'Descargue un único PDF con todas las páginas, con texto buscable si activa el reconocimiento de texto.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Finds and flattens the page
        title: 'Encuentra y endereza la página',
        // The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.
        body: 'Se detectan las cuatro esquinas, se recorta el fondo y se corrige la perspectiva, de modo que una página fotografiada en ángulo sale rectangular.',
      },
      {
        // Clean, readable scans
        title: 'Escaneos limpios y legibles',
        // Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.
        body: 'Se atenúan las sombras, la luz irregular y el tono amarillento. Los filtros de color, escala de grises, blanco y negro y recibos conservan firmas y sellos.',
      },
      {
        // Tells you when a photo falls short
        title: 'Le avisa cuando una foto no basta',
        // If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.
        body: 'Si un reflejo, una sombra negra o el desenfoque han dejado ilegible parte de la página en la foto, el escáner se lo dice en lugar de inventar el texto, y le pide que revise las esquinas cuando no está seguro del contorno de la página.',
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
        // Do I need a scanner or an app?
        q: '¿Necesito un escáner o una aplicación?',
        // No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.
        a: 'No. Basta un teléfono, una tableta o un portátil con navegador: suba una foto o use la cámara. No se instala nada.',
      },
      {
        // How is this different from Image to PDF?
        q: '¿En qué se diferencia de Imagen a PDF?',
        // Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.
        a: 'Imagen a PDF coloca las imágenes en las páginas tal cual. Escanear a PDF procesa una foto de un documento: encuentra la página, recorta lo que la rodea, corrige la perspectiva y limpia el papel, de modo que el resultado parece escaneado.',
      },
      {
        // What if the page is not detected correctly?
        q: '¿Y si la página no se detecta bien?',
        // When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.
        a: 'Cuando los bordes apenas se distinguen (papel blanco sobre una mesa blanca, o una página que sale en parte de la foto), la herramienta le pide que revise las esquinas. Arrástrelas a su sitio con la lupa; siempre puede volver al resultado automático.',
      },
      {
        // Can it remove every shadow?
        q: '¿Puede quitar todas las sombras?',
        // Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.
        a: 'Las sombras suaves y las profundas, la iluminación desigual y los tintes de color se igualan. Un reflejo que ha borrado parte de la página, una sombra negra o una foto desenfocada pueden hacer que se pierda texto en la propia foto: el escáner se lo indica en lugar de inventarlo, así que repita la foto con luz uniforme.',
      },
      {
        // Does it work on a dark desk, patterned cloth or a folded sheet?
        q: '¿Funciona sobre un escritorio oscuro, una tela con estampado o una hoja doblada?',
        // Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.
        a: 'Sí. La página se encuentra sobre escritorios oscuros y telas con estampado, y una hoja doblada funciona. Una página combada se aplana con los bordes rectos.',
      },
      {
        // What if my photo has glare?
        q: '¿Y si mi foto tiene reflejos?',
        // If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.
        a: 'Si un reflejo ha borrado parte de la página, el escáner le dice que la propia foto ha perdido ese texto, en lugar de inventarlo. Repita la foto desde un ángulo ligeramente distinto o con luz uniforme.',
      },
      {
        // Why did my cream paper turn white?
        q: '¿Por qué mi papel crema se ha vuelto blanco?',
        // In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.
        a: 'En Auto, el papel crema o de color claro se vuelve blanco. Elija «Color mejorado» para conservar el color del papel.',
      },
      {
        // Can I make the PDF searchable?
        q: '¿Puedo hacer que el PDF tenga texto buscable?',
        // Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.
        a: 'Sí. Active «Con texto buscable» y elija el idioma. El reconocimiento de texto se ejecuta en su dispositivo y añade una capa de texto invisible en inglés, francés, español, alemán, italiano o árabe. El reconocimiento no es perfecto, sobre todo con la escritura a mano.',
      },
      {
        // Which photos work best?
        q: '¿Qué fotos funcionan mejor?',
        // The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.
        a: 'La página entera dentro del encuadre, sobre una superficie más oscura que el papel, con luz uniforme y la cámara más o menos sobre la página. Se aceptan JPG, PNG y WebP; HEIC se abre en los navegadores que pueden descodificarlo, como Safari.',
      },
    ],
  },
};

export default tools;
