import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Quiénes somos',
    body: (
      <p>
        PDF NOVA está creado y gestionado por Hanoon LABS, un desarrollador independiente con sede en Francia.
        Diseñamos, desarrollamos y mantenemos nosotros mismos el sitio web pdf-nova.com y la aplicación de
        Android PDF NOVA, y también respondemos nosotros mismos a los mensajes de soporte. No hay detrás del
        producto una gran empresa ni inversores: se financia con las suscripciones de PDF NOVA Pro y, en el
        sitio web gratuito, con publicidad.
      </p>
    ),
  },
  {
    id: 'what',
    title: 'Qué hace PDF NOVA',
    body: (
      <>
        <p>
          PDF NOVA reúne en un solo lugar el trabajo diario con PDF: editar texto e imágenes, unir, dividir,
          comprimir, girar y organizar páginas, convertir desde y hacia Word, Excel, PowerPoint e imágenes,
          rellenar y firmar formularios, aplicar OCR a documentos escaneados, proteger o desbloquear archivos
          y hacer preguntas sobre un documento largo con IA. Consulte{' '}
          <Link href="/tools">todas las herramientas</Link>.
        </p>
        <p>
          La mayoría de las herramientas son gratuitas y no requieren cuenta. PDF NOVA Pro añade las
          herramientas de IA y límites más altos; consulte los <Link href="/pricing">precios</Link>. El sitio
          web está disponible en inglés, francés, español, alemán, italiano y árabe.
        </p>
      </>
    ),
  },
  {
    id: 'files',
    title: 'Cómo se tratan sus archivos',
    body: (
      <>
        <p>
          Creamos PDF NOVA para que sus documentos permanezcan con usted siempre que sea técnicamente posible:
        </p>
        <ul>
          <li>
            <strong>Las herramientas del navegador</strong> (unir, dividir, comprimir, editar, firmar, OCR y
            muchas más) se ejecutan por completo en su navegador web. El archivo nunca se sube: no hay nada
            que borrar por nuestra parte.
          </li>
          <li>
            <strong>Las herramientas de servidor</strong> (algunas conversiones de Office y las herramientas
            de IA) necesitan un servidor. Cada herramienta lo indica antes de que nada salga de su navegador.
            Los archivos convertidos se eliminan en cuanto se devuelve el resultado, y no guardamos el texto,
            las preguntas ni las respuestas de las herramientas de IA.
          </li>
          <li>No vendemos datos personales ni usamos sus documentos para entrenar modelos de IA.</li>
        </ul>
        <p>
          Los detalles están en nuestra <Link href="/privacy">Política de privacidad</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'guides',
    title: 'Guías',
    body: (
      <p>
        Nuestro <Link href="/blog">blog</Link> ofrece guías paso a paso para tareas habituales, como hacer que
        un PDF escaneado permita búsquedas, comprimir un PDF para enviarlo por correo o firmar un documento
        sin imprimirlo. Están escritas a partir de las herramientas reales, con sus límites y los problemas
        con los que la gente se encuentra de verdad.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contacto',
    body: (
      <p>
        Preguntas, ideas o un error que comunicar: escriba a <Mail subject="About PDF NOVA" /> o consulte la{' '}
        <Link href="/contact">página de contacto</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Acerca de PDF NOVA',
  description:
    'Quién crea PDF NOVA, qué hacen las herramientas y cómo se tratan sus archivos: la mayoría de las herramientas se ejecutan en su navegador, así que sus documentos permanecen en su dispositivo.',
  eyebrow: 'Acerca de',
  intro: (
    <p>
      PDF NOVA es un conjunto de herramientas PDF en línea pensadas para ser sencillas, rápidas y privadas: la
      mayor parte del trabajo ocurre en su propio navegador, no en nuestros servidores.
    </p>
  ),
  sections,
};
export default doc;
