import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const toolPage: DeepPartial<Messages['toolPage']> = {
  breadcrumb: 'Fil d’Ariane',
  toolSection: 'Outil {tool}',
  chips: {
    local: 'Dans votre navigateur — sans envoi',
    hybrid: 'Navigateur + traitement cloud sécurisé',
    cloud: 'Traitement cloud sécurisé',
    pro: 'PDF NOVA Pro',
    free: 'Gratuit — sans inscription',
    notAvailable: 'Pas encore disponible',
  },
  unavailableIntro:
    'L’outil {tool} n’est pas encore disponible sur ce site. Découvrez ci-dessous les alternatives qui fonctionnent.',
  howToTitle: 'Comment utiliser l’outil {tool}',
  whyTitle: 'Pourquoi utiliser {tool} sur {brand} ?',
  privacyLocalTitle: 'Traitement sur votre appareil',
  privacyOtherTitle: 'Comment vos fichiers sont traités',
  privacy: {
    ai: 'Le texte du document, le nom du fichier et vos questions sont transmis par PDF NOVA à Groq pour générer la réponse. Le PDF d’origine reste dans votre navigateur. PDF NOVA n’enregistre pas ce contenu dans une base de données ni dans les journaux de l’application ; le prestataire applique ses propres conditions de conservation et d’utilisation des données.',
    pdfToWord:
      'Le convertisseur intégré au navigateur traite votre PDF sur votre appareil, sans l’envoyer. Si le moteur cloud optionnel est disponible et que vous le choisissez, votre fichier est envoyé au prestataire de conversion configuré, qui applique ses propres conditions de conservation.',
    local:
      'L’outil {tool} traite votre fichier dans votre navigateur, sur votre appareil. Le fichier n’est pas envoyé pour être traité. Téléchargez le résultat pour en garder une copie permanente. Votre PDF actif est enregistré localement dans ce navigateur pour pouvoir être récupéré après une actualisation. « Fermer le document » le supprime ; la récupération expire au bout de 24 heures et les données sont effacées à la prochaine ouverture de PDF NOVA. Les modifications non enregistrées ne sont pas restaurées.',
    cloud:
      'Votre fichier est envoyé au service de conversion configuré pour produire le résultat. PDF NOVA ne conserve aucun historique de documents et n’enregistre pas leur contenu dans ses journaux. Son convertisseur local supprime les fichiers temporaires après chaque requête ; les prestataires externes appliquent leurs propres conditions de conservation.',
  },
  relatedTitle: 'Outils PDF associés',
  guidesTitle: 'Guides pour cet outil',
  video: {
    title: 'Tutoriel vidéo',
    play: 'Lire la vidéo : {title}',
    note: 'La vidéo se charge depuis YouTube (youtube-nocookie.com) seulement quand vous lancez la lecture. Commentaire en anglais.',
  },
  faqTitle: 'Questions fréquentes',
  unavailable: {
    notAvailableTitle: 'L’outil {tool} n’est pas encore disponible',
    comingSoonTitle: 'L’outil {tool} arrive bientôt',
    notAvailableBody:
      'L’outil {tool} n’est pas encore ouvert sur ce site. Essayez l’un des outils disponibles ci-dessous pendant que l’accès à ce service se prépare.',
    comingSoonBody:
      'L’outil {tool} est prévu, mais pas encore développé. Vous pouvez dès aujourd’hui utiliser les outils disponibles ci-dessous.',
    availableToday: 'Disponibles dès aujourd’hui',
    browseAll: 'Voir tous les outils',
  },
  card: {
    info: 'À propos de {tool}',
  },
};

export default toolPage;
