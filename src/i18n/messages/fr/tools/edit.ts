import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "edit" category. Translate every '' from ../../en/tools/edit.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    name: 'Éditeur PDF',
    summary: 'Espace de travail complet pour annoter et ajouter texte, images, formes et signatures.',
    cta: 'Ouvrir l’éditeur',
    seo: {
      title: 'Éditeur PDF en ligne — Annoter, ajouter du texte, signer',
      description:
        'Éditeur PDF dans votre navigateur : texte, images, formes, surlignages, commentaires, liens, signatures. Miniatures, zoom, annulation, sans installation.',
      h1: 'Éditeur PDF en ligne',
      intro:
        'Ouvrez n’importe quel PDF dans un espace d’édition digne d’un logiciel de bureau. Ajoutez zones de texte, images, formes, surlignages, commentaires, liens et signatures, déplacez-les et redimensionnez-les, puis téléchargez le PDF modifié, le tout sur votre appareil.',
    },
    howTo: [
      'Ouvrez un PDF dans l’éditeur.',
      'Choisissez un outil dans la barre d’outils (texte, surlignage, dessin, forme, image ou signature) et cliquez sur la page.',
      'Exportez le PDF modifié lorsque vous avez terminé.',
    ],
    benefits: [
      {
        title: 'Tout au même endroit',
        body: 'Texte, images, formes, surlignages, commentaires, liens, masquage et signatures partagent un même espace de travail, avec annulation et rétablissement.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Dois-je installer un logiciel ?',
        a: 'Non. L’éditeur fonctionne dans les navigateurs récents sous Windows, macOS, Linux, ChromeOS, ainsi que sur iPad et les tablettes Android.',
      },
      {
        q: 'Puis-je modifier le texte existant d’un PDF ?',
        a: 'Vous pouvez remplacer une ligne de texte existante : la ligne d’origine est recouverte de blanc et votre nouveau texte est placé par-dessus, dans une police standard équivalente. Le texte d’origine reste dans le fichier en dessous ; utilisez donc l’outil Caviarder un PDF lorsque du contenu doit être supprimé définitivement.',
      },
    ],
  },
  'edit-pdf': {
    name: 'Modifier le texte d’un PDF',
    summary:
      'Modifiez ou déplacez des paragraphes existants, ajoutez du texte, corrigez les fautes et mettez à jour les informations.',
    cta: 'Lancer l’éditeur',
    seo: {
      title: 'Modifier un PDF en ligne — Changer mots et polices',
      description:
        'Corrigez fautes, dates, noms et prix dans un PDF. Cliquez pour modifier un paragraphe, déplacez-le, ajoutez du texte, ajustez police, taille et couleur.',
      h1: 'Modifier le texte d’un PDF',
      intro:
        'Corrigez une faute, mettez à jour un prix ou changez un nom. Cliquez sur un texte pour modifier tout son paragraphe, ou faites-le glisser ailleurs : l’éditeur conserve la taille, la couleur et les retours à la ligne d’origine et utilise la police disponible la plus proche.',
    },
    howTo: [
      'Ouvrez le PDF à modifier.',
      'Avec « Modifier le texte » sélectionné, cliquez sur un texte pour modifier son paragraphe, ou faites-le glisser pour le déplacer ; ajustez la police, la taille et la couleur dans l’inspecteur.',
      'Enregistrez et téléchargez le PDF mis à jour.',
    ],
    benefits: [
      {
        title: 'Modifiez des paragraphes entiers',
        body: 'Les paragraphes sont détectés sur la page ; cliquez sur l’un d’eux pour le modifier directement, avec sa taille, sa couleur et ses retours à la ligne, ou faites-le glisser pour le déplacer.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Tous les PDF sont-ils modifiables ?',
        a: 'Les PDF créés à partir de texte (par exemple exportés depuis Word) contiennent des paragraphes détectables que vous pouvez modifier ou déplacer. Les PDF numérisés contiennent des images de texte : lancez d’abord l’OCR, ou utilisez le masquage et « Ajouter du texte ».',
      },
      {
        q: 'L’ancien texte est-il supprimé ?',
        a: 'Non. La modification recouvre le texte d’origine avec la couleur de la page et place votre texte par-dessus : la page semble mise à jour, mais le texte d’origine reste dans le fichier (il peut être sélectionné ou extrait). Utilisez l’outil Caviarder un PDF pour supprimer définitivement du contenu.',
      },
    ],
  },
  'annotate-pdf': {
    name: 'Annoter un PDF',
    summary: 'Surlignez, commentez, dessinez, ajoutez formes, flèches et texte sur les pages d’un PDF.',
    cta: 'Annoter',
    seo: {
      title: 'Annoter un PDF — Surligner, commenter, dessiner',
      description:
        'Annotez un PDF : surlignez, commentez, dessinez, ajoutez flèches, formes et texte. Commentaires en annotations PDF standard, lisibles dans tout lecteur.',
      h1: 'Annoter un PDF en ligne',
      intro:
        'Relisez vos documents comme sur papier : surlignez les passages importants, laissez des commentaires, pointez des éléments avec des flèches et griffonnez des notes dans la marge.',
    },
    howTo: [
      'Ouvrez le PDF à relire.',
      'Choisissez Surligner, Commenter, Dessiner, Flèche ou une forme, puis annotez la page.',
      'Téléchargez le PDF annoté pour le partager.',
    ],
    benefits: [
      {
        title: 'Compatible avec tous les lecteurs',
        body: 'Les commentaires sont enregistrés sous forme d’annotations de note PDF standard ; les surlignages, dessins et formes sont tracés directement sur la page, et s’affichent donc partout de la même façon.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Les autres personnes peuvent-elles voir mes commentaires ?',
        a: 'Oui. Tout ce que vous ajoutez est enregistré dans le PDF téléchargé : toute personne qui l’ouvre voit vos surlignages, dessins et commentaires.',
      },
    ],
  },
  'add-page-numbers': {
    name: 'Numéroter les pages',
    summary: 'Numérotez les pages et ajoutez des en-têtes ou pieds de page avec des formats personnalisés.',
    cta: 'Ajouter la numérotation',
    seo: {
      title: 'Numéroter les pages d’un PDF — En-têtes et pieds de page',
      description:
        'Numérotez les pages d’un PDF : position, format et numéro de départ au choix. Ajoutez un texte d’en-tête ou de pied de page (titre, date). Gratuit.',
      h1: 'Numéroter les pages d’un PDF',
      intro:
        'Numérotez les pages pour l’impression, des dossiers juridiques ou des rapports. Choisissez l’emplacement des numéros, le format (1, Page 1, Page 1 sur 10) et le numéro de départ, et ajoutez si vous le souhaitez un texte d’en-tête ou de pied de page.',
    },
    howTo: [
      'Ouvrez le PDF à numéroter.',
      'Choisissez la position, le format, la taille de police, la marge et la page de départ.',
      'Sélectionnez « Ajouter les numéros de page » et téléchargez le résultat.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Formats flexibles',
        body: 'Utilisez de simples numéros, « Page X », « Page X sur Y » ou votre propre modèle, et ignorez la page de couverture si nécessaire.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'L’outil Numéroter les pages est-il gratuit ?',
        a: 'Oui. L’outil Numéroter les pages est gratuit, sans compte, et n’ajoute aucun filigrane à votre fichier.',
      },
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Puis-je commencer la numérotation à une autre page que la 1 ?',
        a: 'Oui. Choisissez la première page à numéroter et le numéro de départ du compteur, ce qui est pratique lorsqu’un document comporte une couverture ou une table des matières.',
      },
    ],
  },
};

export default tools;
