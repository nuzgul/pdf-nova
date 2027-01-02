import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'help',
    title: 'Aide pour un outil ou votre compte',
    body: (
      <p>
        Si un outil ne fonctionne pas comme prévu, ou si vous avez une question sur votre compte ou un
        paiement, ouvrez une demande sur la page <Link href="/support">Aide et assistance</Link>. Vous pouvez
        joindre le fichier à l’origine du problème et suivre la réponse sur la même page.
      </p>
    ),
  },
  {
    id: 'email',
    title: 'Tout le reste',
    body: (
      <p>
        Pour les questions générales, les retours, les partenariats ou la presse, écrivez à{' '}
        <Mail subject="Contact" />. Nous lisons chaque message et essayons de répondre sous quelques jours
        ouvrés.
      </p>
    ),
  },
  {
    id: 'privacy',
    title: 'Demandes relatives à la vie privée',
    body: (
      <p>
        Pour accéder à vos données personnelles, les corriger ou les supprimer, écrivez à{' '}
        <Mail subject="Privacy request" /> ou supprimez vous-même votre compte ; voir{' '}
        <Link href="/delete-account">Supprimer votre compte PDF NOVA</Link> et notre{' '}
        <Link href="/privacy">Politique de confidentialité</Link>.
      </p>
    ),
  },
  {
    id: 'who',
    title: 'À qui vous écrivez',
    body: (
      <p>
        PDF NOVA est exploité par Hanoon LABS, un développeur indépendant établi en France. En savoir plus sur
        la page <Link href="/about">À propos</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Contacter PDF NOVA',
  description:
    'Comment joindre PDF NOVA : la page Aide et assistance pour les questions sur un outil, votre compte ou un paiement, et contact@pdf-nova.com pour tout le reste.',
  eyebrow: 'Contact',
  intro: <p>Nous serons ravis de vous lire. Choisissez l’option qui correspond à votre question.</p>,
  sections,
};
export default doc;
