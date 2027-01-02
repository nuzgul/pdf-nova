import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'Ayuda con una herramienta o su cuenta',
    body: (
      <p>
        Si una herramienta no funciona como esperaba, o tiene una pregunta sobre su cuenta o un pago, abra una
        solicitud en la página <Link href="/support">Ayuda y soporte</Link>. Puede adjuntar el archivo que
        causa el problema y seguir la respuesta en la misma página.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'Todo lo demás',
    body: (
      <p>
        Para consultas generales, comentarios, colaboraciones o prensa, escriba a <Mail subject="Contact" />.
        Leemos todos los mensajes e intentamos responder en unos pocos días laborables.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Solicitudes de privacidad',
    body: (
      <p>
        Para acceder a sus datos personales, corregirlos o eliminarlos, escriba a{' '}
        <Mail subject="Privacy request" /> o elimine usted mismo su cuenta; consulte{' '}
        <Link href="/delete-account">Eliminar su cuenta de PDF NOVA</Link> y nuestra{' '}
        <Link href="/privacy">Política de privacidad</Link>.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'A quién escribe',
    body: (
      <p>
        PDF NOVA está gestionado por Hanoon LABS, un desarrollador independiente con sede en Francia. Más
        información en la página <Link href="/about">Acerca de</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Contactar con PDF NOVA',
  description:
    'Cómo contactar con PDF NOVA: la página Ayuda y soporte para dudas sobre una herramienta, su cuenta o un pago, y contact@pdf-nova.com para todo lo demás.',
  eyebrow: 'Contacto',
  intro: <p>Nos alegra saber de usted. Elija la opción que mejor se ajuste a su pregunta.</p>,
  sections,
};
export default doc;
