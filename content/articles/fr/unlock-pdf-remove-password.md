---
title: Déverrouiller un PDF : supprimer un mot de passe connu
description: Supprimez le mot de passe d’un PDF que vous connaissez. Mot de passe d’ouverture ou des autorisations : la différence et les limites du déverrouillage.
image: /blog/unlock-pdf-remove-password/workspace-fr.webp
---
Si un PDF réclame un mot de passe à chaque ouverture et que vous le connaissez, vous pouvez enregistrer une copie déverrouillée et cesser de le saisir. [Déverrouiller un PDF](/unlock-pdf) fait exactement cela : vous fournissez le mot de passe et il écrit un nouveau fichier sans protection.

Il est important de savoir ce qu’il ne fait pas. Il sert pour les fichiers que vous avez le droit d’ouvrir. Il ne devine pas, ne casse pas et ne contourne pas les mots de passe, et il ne peut pas ouvrir un fichier dont plus personne ne se souvient du mot de passe.

## Deux types de mot de passe PDF

Un PDF peut avoir deux mots de passe différents, et l’outil gère les deux.

- Le **mot de passe d’ouverture** est nécessaire avant de pouvoir lire le document.
- Le **mot de passe des autorisations**, aussi appelé mot de passe propriétaire, contrôle les restrictions d’impression, de copie et de modification. Un fichier peut s’ouvrir librement et avoir tout de même ces restrictions.

Quand vous déverrouillez un fichier, le résultat n’a ni l’un ni l’autre : il s’ouvre sans mot de passe et sans restriction. L’outil le vérifie lui-même après avoir écrit le fichier et vous l’indique ; si cette vérification échoue, le fichier n’est pas enregistré.

## Pas à pas

1. Ouvrez [Déverrouiller un PDF](/unlock-pdf) et choisissez le fichier avec **Choisir un PDF**, ou déposez-le sur la page.
2. Lisez le bloc **Protection détectée**. Il indique si un **Mot de passe d’ouverture** est **Requis** ou **Non requis**, le type de **Chiffrement**, et l’état des **Restrictions** d’impression, de copie et de modification. Tant que le fichier n’est pas déverrouillé, certaines valeurs s’affichent « Masqué jusqu’au déverrouillage » ou « Masquée ».
3. Saisissez le mot de passe dans **Mot de passe du document**. Le bouton en forme d’œil permet de vérifier ce que vous avez tapé.
4. Cliquez sur **Déverrouiller et télécharger**.

![La page Déverrouiller un PDF de PDF NOVA avant l’ajout d’un fichier](/blog/unlock-pdf-remove-password/start-fr.webp "La page Déverrouiller un PDF telle qu’elle s’ouvre, avec la possibilité de choisir un PDF")

![L’espace de travail Déverrouiller un PDF avec un PDF protégé chargé](/blog/unlock-pdf-remove-password/workspace-fr.webp "L’espace de travail avec un document protégé chargé, montrant la protection détectée et le champ du mot de passe")

Le résultat indique « Votre PDF est déverrouillé ». Votre fichier d’origine n’est pas touché ; vous recevez une nouvelle copie.

Si le fichier n’a pas de mot de passe, la page indique « Ce PDF n’est pas protégé par mot de passe » et propose **Le protéger à la place**.

## Quel mot de passe saisir ?

L’indication du champ précise qu’il s’agit du mot de passe qui ouvre le PDF, ou de son mot de passe des autorisations (propriétaire). En pratique :

- Si le fichier ne s’ouvre pas, saisissez le mot de passe que vous utilisez pour l’ouvrir.
- S’il s’ouvre mais que vous ne pouvez pas imprimer, copier ou modifier, saisissez le mot de passe des autorisations. La page vous dit « Ce PDF s’ouvre librement mais restreint certaines actions » et le réclame.
- Si le mot de passe saisi ouvre le fichier mais que l’auteur l’a aussi restreint, on vous demande le mot de passe des autorisations pour supprimer toute protection.

Seule la personne qui a protégé le fichier possède normalement le mot de passe des autorisations. Si ce n’est pas vous, demandez-le-lui.

## Ce que Déverrouiller un PDF ne peut pas faire

La page le dit clairement : un mot de passe oublié ne peut être ni récupéré ni deviné ici. Il n’y a aucun mode de craquage et rien n’est conservé qui permettrait de le retrouver plus tard. Il reste donc à retrouver le mot de passe (votre gestionnaire de mots de passe, l’e-mail qui accompagnait le fichier, l’expéditeur) ou à demander à l’expéditeur une copie non protégée.

Ne déverrouillez que des documents auxquels vous avez le droit d’accéder. Retirer la protection d’un fichier que vous n’avez pas le droit d’ouvrir peut être contraire à la loi ou aux conditions du propriétaire du document.

## Erreurs courantes

- **Ce mot de passe n’est pas correct.** Vérifiez la touche Verr. maj., la disposition du clavier et les espaces copiés depuis un e-mail. Si on vous a donné deux mots de passe, essayez l’autre.
- **Ce PDF n’a pas pu être déchiffré. Il est peut-être endommagé.** La structure du fichier est peut-être cassée. Essayez [Réparer un PDF](/repair-pdf), présenté dans [réparer un PDF endommagé](/blog/repair-damaged-pdf). La réparation ne peut pas lire un fichier chiffré : si le fichier est à la fois protégé et endommagé, il vous faut une copie saine ou un autre téléchargement.
- **Ce fichier n’a pas pu être lu comme un PDF.** Le message suggère d’abord Réparer un PDF, pour la même raison.

## Pourquoi déverrouiller un PDF

- Pour ne plus ressaisir le mot de passe d’un fichier que vous utilisez souvent, sur un appareil de confiance.
- Pour fusionner, diviser, modifier ou compresser le fichier. [Fusionner des PDF](/blog/merge-pdf-files-in-order) et [les diviser](/blog/split-pdf-extract-pages) fonctionnent sur une copie déverrouillée.
- Pour imprimer ou copier depuis un document dont vous aviez vous-même défini les restrictions et que vous avez oubliées.

N’oubliez pas qu’une copie déverrouillée est lisible par quiconque la reçoit. Si vous avez encore besoin d’une protection ensuite, ajoutez-la de nouveau avec [Protéger un PDF](/protect-pdf), comme expliqué dans [protéger un PDF par mot de passe](/blog/protect-pdf-with-password). Pour retirer des données cachées comme le nom de l’auteur, voir [supprimer les métadonnées d’un PDF](/blog/remove-pdf-metadata).

## Confidentialité

Déverrouiller un PDF s’exécute sur votre appareil avec le moteur qpdf. La page indique que le fichier et le mot de passe ne quittent jamais votre navigateur : rien n’est envoyé. Pour en savoir plus, voir [les outils PDF en ligne sont-ils sûrs ?](/blog/are-online-pdf-tools-safe)

## FAQ

### Déverrouiller un PDF est-il gratuit ?

Oui. L’outil fonctionne sans compte.

### Peut-il supprimer un mot de passe que j’ai oublié ?

Non. Il lui faut le bon mot de passe et il ne devine ni ne casse rien.

### Le déverrouillage modifie-t-il mon fichier d’origine ?

Non. Vous téléchargez une nouvelle copie déverrouillée.

### Le fichier s’ouvre mais je ne peux pas l’imprimer. Que faire ?

Il a une restriction, pas un mot de passe d’ouverture. Saisissez le mot de passe des autorisations (propriétaire) dans **Mot de passe du document**.
