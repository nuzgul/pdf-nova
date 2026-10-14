import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const privacy: DeepPartial<Messages['privacy']> = {
  meta: {
    title: 'Comment PDF NOVA traite vos fichiers',
    description:
      'Quels outils de PDF NOVA traitent vos fichiers dans votre navigateur, lesquels passent par nos serveurs, et ce qu’il advient de vos documents dans chaque cas.',
  },
  breadcrumb: 'Confidentialité et fichiers',
  badge: 'Confidentialité par l’architecture',
  heading: 'Comment {name} traite vos fichiers',
  intro:
    '{count} outils proposent actuellement un traitement sur votre appareil. L’annuaire comprend aussi des outils prévus et des outils qui dépendent d’un prestataire. Voici comment chaque type d’outil traite les documents.',
  sections: [
    {
      title: 'Les outils qui s’exécutent dans votre navigateur',
      body: [
        'Les outils locaux — dont Fusionner des PDF, l’OCR, la protection par mot de passe et le convertisseur PDF en Word intégré au navigateur — traitent votre fichier sur votre propre appareil.',
        'Les fichiers ne sont pas envoyés pour le traitement local. Le PDF actif et sa dernière révision enregistrée sont conservés localement dans IndexedDB afin de pouvoir être récupérés après une actualisation de la page. Cette copie de récupération expire au bout de 24 heures et est supprimée à la prochaine ouverture de PDF NOVA, ou immédiatement lorsque vous choisissez « Fermer le document ». Les modifications non enregistrées ne sont pas restaurées après une actualisation. Les copies que vous téléchargez restent sur votre appareil.',
      ],
    },
    {
      title: 'Les outils qui nécessitent un serveur',
      body: [
        'La conversion de documents Office et certaines autres conversions de format nécessitent un serveur ou un prestataire configuré. PDF en Word propose aussi un moteur cloud facultatif lorsque ce prestataire est configuré. L’espace de travail indique quand un fichier sera envoyé.',
        'PDF NOVA ne conserve pas les fichiers envoyés dans une base de données de documents et n’enregistre ni les noms ni le contenu des fichiers dans des journaux. Le convertisseur LibreOffice local supprime son répertoire temporaire après chaque requête. Les prestataires externes appliquent leurs propres conditions de conservation ; cette application ne garantit pas la suppression immédiate des fichiers par ces prestataires.',
      ],
    },
    {
      title: 'Les fonctions d’IA',
      body: [
        'Lorsqu’elles sont configurées, les fonctions Interroger un PDF, Interroger plusieurs PDF, les résumés et les guides d’étude envoient le texte extrait, les noms de fichiers des documents et vos questions à Anthropic, par l’intermédiaire de PDF NOVA. Le PDF d’origine n’est pas envoyé au prestataire d’IA. La traduction n’est pas encore disponible.',
        'PDF NOVA n’enregistre pas le contenu des requêtes d’IA dans une base de données ni dans les journaux de l’application. Anthropic traite les données transmises selon ses propres conditions de conservation et d’utilisation des données.',
      ],
    },
    {
      title: 'Les comptes',
      body: [
        'Les outils locaux gratuits fonctionnent sans compte. Les comptes, les abonnements et le stockage dans le cloud ne sont pas encore disponibles. La liste des fichiers récents est conservée dans la mémoire de cet onglet. La copie de récupération du document actif, distincte de cette liste, reste dans ce navigateur pendant 24 heures au maximum ; « Fermer le document » la supprime. Les signatures enregistrées ne sont conservées que si vous le choisissez, et vous pouvez les supprimer depuis le Coffre de signatures.',
      ],
    },
  ],
  footer:
    'Cette page décrit la manière dont le produit traite les fichiers. Retrouvez tous les outils, et le fonctionnement de chacun, dans l’{link}.',
  footerLink: 'annuaire des outils',
};

export default privacy;
