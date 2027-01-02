import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const toolPage: DeepPartial<Messages['toolPage']> = {
  // Breadcrumb
  breadcrumb: 'Ruta de navegación',
  // {tool} tool
  toolSection: 'Herramienta {tool}',
  chips: {
    // Runs in your browser — no upload
    local: 'Se ejecuta en su navegador — sin subir archivos',
    // Browser + secure cloud processing
    hybrid: 'Navegador + procesamiento seguro en la nube',
    // Secure cloud processing
    cloud: 'Procesamiento seguro en la nube',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Free — no sign-up
    free: 'Gratis — sin registro',
    // Not available yet
    notAvailable: 'Aún no disponible',
  },
  // {tool} is not available on this site yet. Explore the working alternatives below.
  unavailableIntro:
    '{tool} aún no está disponible en este sitio. Explore a continuación las alternativas que sí funcionan.',
  // How to use {tool}
  howToTitle: 'Cómo usar {tool}',
  // Why use {tool} on {brand}
  whyTitle: 'Por qué usar {tool} en {brand}',
  // Processing on your device
  privacyLocalTitle: 'Procesamiento en su dispositivo',
  // How your files are handled
  privacyOtherTitle: 'Cómo se gestionan sus archivos',
  privacy: {
    // Document text, the file name and your questions are sent through PDF NOVA to Groq to generate the response. The original PDF stays in your browser. PDF NOVA does not save this content to a database or application logs; the provider has its own retention and data-use terms.
    ai: 'El texto del documento, el nombre del archivo y sus preguntas se envían a través de PDF NOVA a Groq para generar la respuesta. El PDF original permanece en su navegador. PDF NOVA no guarda este contenido en una base de datos ni en los registros de la aplicación; el proveedor tiene sus propias condiciones de conservación y de uso de datos.',
    // The in-browser converter processes your PDF on your device without uploading it. If the optional cloud engine is available and you choose it, your file is sent to the configured conversion provider, which has its own retention terms.
    pdfToWord:
      'El convertidor del navegador procesa su PDF en su dispositivo sin subirlo. Si el motor opcional en la nube está disponible y usted lo elige, su archivo se envía al proveedor de conversión configurado, que tiene sus propias condiciones de conservación.',
    // {tool} processes your file in your browser on your device. The file is not uploaded for processing. Download the result to keep a permanent copy. Your active PDF is saved locally in this browser for recovery across refreshes. Close Document removes it; recovery expires after 24 hours and is cleaned up when PDF NOVA next opens. Unsaved changes are not restored.
    local:
      '{tool} procesa su archivo en el navegador, en su dispositivo. El archivo no se sube para procesarlo. Descargue el resultado para conservar una copia permanente. Su PDF activo se guarda localmente en este navegador para poder recuperarlo al recargar la página. Cerrar documento lo elimina; la recuperación caduca a las 24 horas y se limpia la próxima vez que se abra PDF NOVA. Los cambios sin guardar no se restauran.',
    // Your file is sent to the configured conversion service to produce the result. PDF NOVA does not keep a document history or log document contents. Its local converter removes temporary files after each request; external providers have their own retention terms.
    cloud:
      'Su archivo se envía al servicio de conversión configurado para generar el resultado. PDF NOVA no conserva un historial de documentos ni registra su contenido. Su convertidor local elimina los archivos temporales tras cada solicitud; los proveedores externos tienen sus propias condiciones de conservación.',
  },
  // Related PDF tools
  relatedTitle: 'Herramientas PDF relacionadas',
  guidesTitle: 'Guías para esta herramienta',
  video: {
    title: 'Videotutorial',
    play: 'Reproducir el vídeo: {title}',
    note: 'El vídeo se carga desde YouTube (youtube-nocookie.com) solo cuando pulsa reproducir. Narración en inglés.',
  },
  // Frequently asked questions
  faqTitle: 'Preguntas frecuentes',
  unavailable: {
    // {tool} is not available yet
    notAvailableTitle: '{tool} aún no está disponible',
    // {tool} is coming soon
    comingSoonTitle: '{tool} llegará próximamente',
    // {tool} is not open for use on this site yet. Try one of the available tools below while access to this service is being prepared.
    notAvailableBody:
      'La herramienta {tool} todavía no se puede usar en este sitio. Pruebe una de las herramientas disponibles a continuación mientras se prepara el acceso a este servicio.',
    // {tool} is planned but not implemented yet. You can use the available tools below today.
    comingSoonBody:
      'La herramienta {tool} está prevista, pero todavía no se ha implementado. Hoy puede usar las herramientas disponibles a continuación.',
    // Available today
    availableToday: 'Disponibles hoy',
    // Browse all tools
    browseAll: 'Ver todas las herramientas',
  },
  card: {
    // About {tool}
    info: 'Acerca de {tool}',
  },
};

export default toolPage;
