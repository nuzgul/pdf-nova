---
title: Pourquoi la police change quand on modifie un PDF
description: Le texte modifié change de police ? Pourquoi un PDF n’intègre qu’une partie de ses polices, comment garder celle d’origine, que faire s’il manque une lettre.
image: /blog/keep-original-font-when-editing-pdf/edited-fr.webp
---
Vous changez un mot dans un PDF et il revient en Arial ou en Times, un peu plus grand ou un peu plus gras que le texte autour. Le reste de la ligne est dans une jolie police à empattements, votre correction a l’air collée par-dessus. C’est le reproche le plus fréquent fait aux éditeurs de PDF, et il a une cause bien précise.

Un PDF contient rarement des polices complètes. Pour garder des fichiers légers et respecter les licences, la plupart des logiciels n’intègrent que les lettres réellement utilisées dans le document : on parle de sous-ensemble de police. Un éditeur qui ne sait pas réutiliser cette police intégrée, ou qui a besoin d’une lettre absente du sous-ensemble, doit écrire votre texte dans une autre police. [Modifier le texte d’un PDF](/edit-pdf), sur PDF NOVA, réutilise la police du document pour toutes les lettres qu’elle contient, n’écrit dans la police la plus proche que les lettres manquantes, et vous dit exactement laquelle il a utilisée.

## Pourquoi la police change quand on modifie un PDF

Trois choses se jouent dans un PDF ordinaire :

- **La police est un sous-ensemble.** Si le mot « chantilly » n’apparaît jamais dans un menu, la lettre « y » peut tout simplement ne pas exister dans le fichier. Tapez-la : il n’y a pas de dessin pour elle.
- **La police n’est pas installée sur votre ordinateur.** Le document a été créé avec une police que vous n’avez jamais installée. Beaucoup d’éditeurs se replient alors sur une police standard comme Helvetica ou Times, pour toute la ligne ou tout le paragraphe.
- **Le texte est placé lettre par lettre.** Taille, espacement des lettres, espacement des mots et échelle horizontale sont enregistrés pour chaque morceau de texte. Un éditeur qui réécrit la ligne avec ses propres réglages les change, même avec la bonne police.

« Garder la police d’origine » veut donc dire trois choses : réutiliser la police intégrée quand c’est possible, trouver la correspondance la plus fidèle pour ce qui manque, et conserver la taille et l’espacement du texte d’origine.

## Comment PDF NOVA choisit la police du texte modifié

Quand vous modifiez du texte, l’éditeur passe par ces options, dans cet ordre :

1. **La police du document.** Si la police intégrée contient tous les caractères de votre nouveau texte, votre texte est écrit avec elle, lettre pour lettre. La plupart des corrections (dates, chiffres, noms composés de lettres déjà présentes) sont dans ce cas.
2. **La même police, d’une autre source.** S’il manque des lettres, l’éditeur cherche la même famille : une police PDF standard de ce nom, une police que vous avez importée, ou une police de sa bibliothèque du même nom ou dessinée pour lui correspondre. Arial est remplacée par Arimo, Times New Roman par Tinos, Courier New par Cousine, Calibri par Carlito, Cambria par Caladea et Georgia par Gelasio. Ces polices ont les mêmes largeurs de lettres : la ligne garde sa longueur.
3. **Le dessin le plus proche disponible.** Ce n’est qu’en l’absence de correspondance qu’il se replie sur une police d’allure voisine, et c’est seulement dans ce cas que l’Inspecteur affiche « Police disponible la plus proche ».

Les lettres que contient la police d’origine restent dans la police d’origine. Seules les lettres manquantes utilisent la correspondance, et l’éditeur conserve dans tous les cas la taille, l’espacement et la couleur du texte d’origine.

## Pas à pas : modifier un texte en gardant sa police

1. Ouvrez [Modifier le texte d’un PDF](/edit-pdf) et choisissez le fichier.
2. Avec l’outil **Modifier le texte** sélectionné, cliquez sur le texte à changer.
3. Lisez la section **Typographie** de l’**Inspecteur** : elle commence par « Police d’origine : » suivi du nom trouvé dans le fichier.
4. Tapez votre modification en surveillant l’Inspecteur. Si toutes les lettres sont disponibles, rien de plus ne s’affiche. Sinon, une ligne comme « Glyphes d’origine conservés ; les caractères absents de la police d’origine (y) utilisent Lora. » liste les caractères manquants et la police utilisée pour eux.
5. Cliquez sur **Télécharger le PDF** quand le résultat vous convient.

![Un menu ouvert dans l’éditeur, une ligne modifiée et l’Inspecteur qui affiche la police d’origine](/blog/keep-original-font-when-editing-pdf/edited-fr.webp "Le plat modifié est écrit avec la police intégrée au menu ; l’Inspecteur affiche son nom")

![L’Inspecteur liste le caractère absent de la police intégrée et la police utilisée pour lui](/blog/keep-original-font-when-editing-pdf/missing-fr.webp "Une lettre absente du sous-ensemble intégré est signalée dans l’Inspecteur, avec la police utilisée pour elle")

Dans cet exemple, la police du menu est Lora, qui existe aussi dans la bibliothèque de polices de PDF NOVA : la lettre manquante vient donc de la même famille. Avec une police commerciale qui ne peut pas être distribuée, vous obtenez la correspondance de la liste ci-dessus, ou le dessin le plus proche.

## Que faire quand une lettre manque

- **Reformuler.** Cela paraît bête, mais ça marche : « et » au lieu de « & », ou un synonyme, et tout reste dans la police intégrée.
- **Importer la police si vous l’avez.** Dans l’Inspecteur, ouvrez la **Bibliothèque de polices** et choisissez **Importer une police** (TTF, OTF, WOFF ou WOFF2, 5 Mo maximum). Vous devez confirmer que vous avez l’autorisation d’intégrer cette police dans des PDF. La police importée reste sur votre appareil, elle est intégrée au PDF téléchargé, et l’éditeur l’utilise pour les lettres manquantes de cette famille.
- **Accepter la correspondance.** Pour les paires à métriques compatibles comme Calibri et Carlito, la différence se voit à peine à taille de lecture normale.

Le gras et l’italique demandent une vraie police grasse ou italique. L’éditeur ne les imite pas en épaississant ou en penchant les lettres, car ces styles synthétiques ne sont pas exportés. Si vous importez une police, importez aussi le fichier gras ou italique quand vous en avez besoin.

## Taille, espacement et longueur de ligne

La police ne fait que la moitié de l’allure du texte. L’éditeur lit aussi la taille, l’espacement des lettres, l’espacement des mots et l’échelle horizontale de chaque morceau de texte, et les nouvelles lettres reprennent ces valeurs. Quand un nouveau mot est plus large que l’ancien, l’espace qui suit absorbe la différence : le reste de la ligne ne bouge pas, sauf si l’écart devient trop petit. Si vous changez vous-même la taille ou la police dans l’Inspecteur, le paragraphe est recomposé avec vos réglages. Le réglage « Si le texte est trop long » (Auto, Ajuster, Élargir, Retour à la ligne) décide de ce qui se passe quand le nouveau texte ne tient plus dans sa zone.

Après le téléchargement, l’éditeur relit le fichier enregistré. Si le texte, la police ou la position diffèrent de ce que vous avez vu, il le signale : « Le PDF enregistré peut différer de ce que vous voyez », suivi des détails.

## Limites

- Un scan ne contient pas de fichier de police à conserver : l’éditeur estime une police proche à partir de l’image (il peut afficher une police de la bibliothèque, comme Gelasio), le résultat est donc proche de l’original, sans être la police d’origine.
- Le texte arabe est mis en forme paragraphe par paragraphe : une modification y recompose le paragraphe au lieu de changer les lettres une à une.
- Certaines polices ne se lisent pas assez bien pour réécrire le texte sans risque. L’éditeur recouvre alors l’ancien texte au lieu de le supprimer et affiche « Recouvert, original conservé en dessous » avec la raison. Voir [masquer un texte PDF en blanc ne l’efface pas](/blog/edit-pdf-vs-whiteout).
- Une police importée dont la licence interdit l’intégration est refusée, avec un message.

## FAQ

### Peut-on extraire la police du PDF pour l’installer ?

En général, non. La police intégrée est souvent un sous-ensemble limité à quelques lettres, et les polices ont leur propre licence, indépendante des documents qui les utilisent.

### À quoi sert « Utiliser les polices PDF standard » ?

Ce lien passe le texte sélectionné dans l’une des polices intégrées à tous les lecteurs PDF (Helvetica, Times ou Courier). Elles s’affichent partout de la même façon, mais le texte n’utilise plus la police du document.

### Pourquoi le texte modifié n’a-t-il pas exactement le même rendu à l’écran que dans le fichier téléchargé ?

La page affichée pendant la modification est un aperçu dessiné par votre navigateur. C’est le fichier téléchargé qui compte : ouvrez-le dans votre lecteur PDF habituel ; s’il diffère, la vérification faite après l’enregistrement vous dit où.

Pour les corrections du quotidien, voyez [corriger une faute dans un PDF sans Word](/blog/fix-typo-in-pdf-without-word) et le guide général [modifier le texte d’un PDF en ligne](/blog/edit-pdf-text-online).
