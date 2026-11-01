import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Qui sommes-nous',
    body: (
      <p>
        PDF NOVA est conçu et exploité par Hanoon LABS, un développeur indépendant établi en France. Nous
        concevons, développons et maintenons nous-mêmes le site pdf-nova.com et l’application Android PDF
        NOVA, et nous répondons aussi nous-mêmes aux messages d’assistance. Il n’y a ni grande entreprise ni
        investisseur derrière le produit : il est financé par les abonnements PDF NOVA Pro et, sur le site
        gratuit, par la publicité.
      </p>
    ),
  },
  {
    id: 'what',
    title: 'Ce que fait PDF NOVA',
    body: (
      <>
        <p>
          PDF NOVA réunit au même endroit le travail quotidien sur les PDF : modifier le texte et les images,
          fusionner, diviser, compresser, faire pivoter et organiser les pages, convertir depuis et vers Word,
          Excel, PowerPoint et des images, remplir et signer des formulaires, appliquer l’OCR aux documents
          numérisés, protéger ou déverrouiller des fichiers, et poser des questions sur un long document grâce
          à l’IA. Voir <Link href="/tools">tous les outils</Link>.
        </p>
        <p>
          La plupart des outils sont gratuits et ne demandent aucun compte. PDF NOVA Pro ajoute les outils
          d’IA et des limites plus élevées ; voir <Link href="/pricing">les tarifs</Link>. Le site est
          disponible en anglais, français, espagnol, allemand, italien et arabe.
        </p>
      </>
    ),
  },
  {
    id: 'files',
    title: 'Comment vos fichiers sont traités',
    body: (
      <>
        <p>
          Nous avons conçu PDF NOVA pour que vos documents restent chez vous chaque fois que c’est
          techniquement possible :
        </p>
        <ul>
          <li>
            <strong>Les outils du navigateur</strong> (fusion, division, compression, modification, signature,
            OCR et bien d’autres) fonctionnent entièrement dans votre navigateur. Le fichier n’est jamais
            envoyé : il n’y a rien à supprimer de notre côté.
          </li>
          <li>
            <strong>Les outils serveur</strong> (certaines conversions Office et les outils d’IA) ont besoin
            d’un serveur. Chaque outil l’indique avant que quoi que ce soit ne quitte votre navigateur. Les
            fichiers convertis sont supprimés dès que le résultat est renvoyé, et nous ne conservons ni le
            texte, ni les questions, ni les réponses des outils d’IA.
          </li>
          <li>
            Nous ne vendons pas de données personnelles et n’utilisons pas vos documents pour entraîner des
            modèles d’IA.
          </li>
        </ul>
        <p>
          Les détails figurent dans notre <Link href="/privacy">Politique de confidentialité</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'guides',
    title: 'Guides',
    body: (
      <p>
        Notre <Link href="/blog">blog</Link> propose des guides pas à pas pour les tâches courantes, comme
        rendre un PDF numérisé consultable, compresser un PDF pour l’envoyer par e-mail ou signer un document
        sans l’imprimer. Ils sont rédigés à partir des outils réels, avec leurs limites et les problèmes que
        les gens rencontrent vraiment.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Une question, une idée ou un bug à signaler : écrivez à <Mail subject="About PDF NOVA" /> ou consultez
        la <Link href="/contact">page de contact</Link>.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'À propos de PDF NOVA',
  description:
    'Qui crée PDF NOVA, ce que font les outils et comment vos fichiers sont traités : la plupart des outils fonctionnent dans votre navigateur, vos documents restent donc sur votre appareil.',
  eyebrow: 'À propos',
  intro: (
    <p>
      PDF NOVA est un ensemble d’outils PDF en ligne conçus pour être simples, rapides et privés : l’essentiel
      du travail se fait dans votre propre navigateur, pas sur nos serveurs.
    </p>
  ),
  sections,
};
export default doc;
