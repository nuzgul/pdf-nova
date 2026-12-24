import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: 'Rellenar formulario PDF',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary:
      'Complete formularios PDF rellenables: campos de texto, casillas de verificación y listas desplegables.',
    // Fill Form
    cta: 'Rellenar formulario',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: 'Rellenar formularios PDF en línea: gratis y privado',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description:
        'Rellene formularios PDF en línea: escriba en los campos de texto, marque casillas y elija opciones, y guarde o aplane el formulario completado. Sin imprimir.',
      // Fill PDF Forms Online
      h1: 'Rellenar formularios PDF en línea',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro:
        'Complete formularios de solicitud, impuestos y contratos sin imprimir. Los campos interactivos se detectan automáticamente; escriba sus respuestas y descargue el PDF completado.',
    },
    howTo: [
      // Open a fillable PDF form.
      'Abra un formulario PDF rellenable.',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      'Rellene los campos de texto, las casillas de verificación, los botones de opción y las listas desplegables detectados.',
      // Download the completed form — optionally flattened so it cannot be changed.
      'Descargue el formulario completado, aplanado si lo desea para que no se pueda modificar.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Optional flattening
        title: 'Aplanado opcional',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
        body: 'Aplane el formulario para convertir sus respuestas en contenido normal de la página que los destinatarios no puedan editar.',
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
        // What if my PDF has no fillable fields?
        q: '¿Qué pasa si mi PDF no tiene campos rellenables?',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: 'Use Editar PDF para escribir texto, añadir marcas de verificación y firmar en cualquier parte de la página.',
      },
      {
        // Which forms are supported?
        q: '¿Qué formularios se admiten?',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: 'Formularios PDF interactivos estándar (AcroForm): campos de texto, casillas de verificación, botones de opción, listas desplegables y listas. Los formularios dinámicos solo XFA necesitan Adobe Acrobat o Reader. Las respuestas se escriben con una fuente latina, por lo que aún no se admiten otros alfabetos.',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: 'Firmar PDF',
    // Draw, type or upload your signature and place it on the PDF.
    summary: 'Dibuje, escriba o suba su firma y colóquela en el PDF.',
    // Sign Document
    cta: 'Firmar documento',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: 'Firmar PDF en línea: añada su firma gratis',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description:
        'Firme documentos PDF en línea. Dibuje, escriba o suba una firma, colóquela donde quiera en la página, añada la fecha y descargue el PDF firmado.',
      // Sign a PDF Online
      h1: 'Firmar un PDF en línea',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro:
        'Firme contratos, formularios y cartas sin imprimir ni escanear. Cree su firma dibujándola, escribiéndola o subiendo una imagen y luego arrástrela a su sitio en la página.',
    },
    howTo: [
      // Open the PDF you need to sign.
      'Abra el PDF que necesita firmar.',
      // Create your signature — draw it, type it or upload an image.
      'Cree su firma: dibújela, escríbala o suba una imagen.',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
      'Colóquela y cambie su tamaño en la página, añada una fecha si hace falta y descargue el PDF firmado.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Los archivos permanecen en su dispositivo',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'El procesamiento se realiza en su navegador. Su documento nunca se sube a un servidor, así que después no hay nada que borrar.',
      },
      {
        // Draw, type or upload
        title: 'Dibuje, escriba o suba',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
        body: 'Use un ratón, un panel táctil, un lápiz óptico o el dedo, o escriba su nombre con una tipografía manuscrita.',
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
        // Is an electronic signature legally binding?
        q: '¿Es legalmente vinculante una firma electrónica?',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: 'En muchas jurisdicciones (incluidas la ley estadounidense ESIGN y el reglamento europeo eIDAS), las firmas electrónicas simples son legalmente válidas para la mayoría de los acuerdos. Algunos documentos exigen firmas avanzadas o cualificadas: compruebe los requisitos de su documento.',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: '¿Qué diferencia hay entre una imagen de firma y una firma digital?',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: 'Una imagen de firma muestra su firma en la página, que es lo que añade esta herramienta. Una firma digital criptográfica demuestra además que el documento no ha cambiado desde que se firmó; la firma basada en certificados aún no está disponible.',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: 'Creador de formularios PDF',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary:
      'Añada campos de texto, casillas de verificación y listas desplegables rellenables a cualquier PDF.',
    // Build Form
    cta: 'Crear formulario',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: 'Crear formularios PDF rellenables: Creador de formularios',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description:
        'Convierta cualquier PDF en un formulario rellenable: añada campos de texto, casillas, botones de opción y listas para que cualquiera pueda completarlo.',
      // Create a Fillable PDF Form
      h1: 'Crear un formulario PDF rellenable',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro:
        'Convierta un PDF plano en un formulario interactivo. Arrastre campos a la página, póngales nombre, defina campos obligatorios y valores predeterminados, y descargue un AcroForm estándar que funciona en los lectores compatibles con AcroForms.',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      'Abra el PDF que desea convertir en formulario.',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      'Arrastre campos de texto, casillas de verificación, grupos de botones de opción y listas desplegables a la página.',
      // Configure each field and download the fillable PDF.
      'Configure cada campo y descargue el PDF rellenable.',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: 'AcroForms estándar',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
        body: 'Los campos son campos de formulario PDF estándar, compatibles con Acrobat, Vista previa, los navegadores y las aplicaciones PDF móviles.',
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
        // Can recipients fill the form without special software?
        q: '¿Pueden los destinatarios rellenar el formulario sin software especial?',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: 'Sí. Cualquier lector de PDF moderno, incluido el integrado en los navegadores web, puede rellenar formularios PDF estándar.',
      },
    ],
  },
};

export default tools;
