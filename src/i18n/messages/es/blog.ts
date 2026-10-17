import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'Blog',
    description: 'Artículos y guías para trabajar con archivos PDF, del equipo de PDF NOVA.',
  },
  title: 'Blog',
  intro: 'Guías y novedades sobre PDF NOVA y el trabajo con documentos PDF.',
  empty: 'Todavía no se ha publicado ningún artículo en este idioma.',
  published: 'Publicado el {date}',
  readMore: 'Leer el artículo',
  allArticles: 'Todos los artículos',
};

export default blog;
