import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const directory: DeepPartial<Messages['directory']> = {
  meta: {
    // All PDF Tools — Merge, Convert, Compress & More
    title: 'Todas las herramientas PDF: unir, convertir, comprimir y más',
    // Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.
    description:
      'Explore {count} herramientas de PDF NOVA y las previstas: herramientas gratuitas en el navegador para unir, editar, convertir, OCR y más, con su disponibilidad.',
  },
  // Tools directory
  eyebrow: 'Directorio de herramientas',
  // {count} tools run in your browser
  localCount: '{count} herramientas se ejecutan en su navegador',
  // PDF Utilities & Tools Directory
  h1: 'Directorio de utilidades y herramientas PDF',
  // Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.
  intro:
    'Explore las herramientas disponibles y las próximas incorporaciones para organizar, editar, convertir, proteger y firmar PDF. Cada tarjeta muestra su disponibilidad y su método de procesamiento.',
  // {count} Available
  availableCount: '{count} disponibles ahora',
  // {count} free to use
  soonCount: '{count} próximamente',
  // Tool categories
  categoriesLabel: 'Categorías de herramientas',
  // Catalog index
  catalogIndex: 'Índice del catálogo',
  // All Tools
  allTools: 'Todas las herramientas',
  // Batch processing
  batchTitle: 'Procesamiento por lotes',
  // Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.
  batchBody:
    'Ejecutar una misma operación en muchos archivos está previsto para PDF NOVA Pro. El procesamiento por lotes aún no está disponible.',
  // See Pro plans
  batchCta: 'Ver los planes Pro',
  // {count} Tools
  categoryCount: '{count} herramientas',
  // No tools match your search. Try a different word, like “merge” or “convert”.
  empty: 'Ninguna herramienta coincide con su búsqueda. Pruebe con otra palabra, como «unir» o «convertir».',
  // Local processing guarantee
  guaranteeTitle: 'Garantía de procesamiento local',
  // Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.
  guaranteeBody:
    'Las herramientas marcadas como «Se ejecuta en su navegador» procesan los archivos en la memoria de su dispositivo. Los archivos nunca se suben.',
  // How it works
  howItWorks: 'Cómo funciona',
  // View planned Pro features
  proFeatures: 'Ver las funciones Pro previstas',
};

export default directory;
