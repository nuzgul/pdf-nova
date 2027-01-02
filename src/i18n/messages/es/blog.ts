import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Guías PDF: editar, convertir y firmar (tutoriales)',
    description: 'Artículos y guías para trabajar con archivos PDF, del equipo de PDF NOVA.',
  },
  title: 'Guías y tutoriales PDF',
  intro: 'Guías y novedades sobre PDF NOVA y el trabajo con documentos PDF.',
  empty: 'Todavía no se ha publicado ningún artículo en este idioma.',
  published: 'Publicado el {date}',
  readMore: 'Leer el artículo',
  allArticles: 'Todos los artículos',
  updated: 'Actualizado el {date}',
  readingTime: '{n} min de lectura',
  topicsLabel: 'Explorar por tema',
  topics: {
    edit: 'Editar, firmar y formularios',
    convert: 'Convertir PDF',
    organize: 'Organizar y comprimir',
    scan: 'Escaneos y OCR',
    security: 'Seguridad y privacidad',
    ai: 'Herramientas de IA',
    guides: 'Consejos y solución de problemas',
  },
  ctaTitle: '¿Quieres probarlo?',
  ctaButton: 'Abrir {tool}',
  ctaInline: 'Abrir {tool} ahora',
  related: 'Guías relacionadas',
};

export default blog;
