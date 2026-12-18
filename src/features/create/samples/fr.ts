import type { SampleSet } from '../templates';

/**
 * Ready-made sample content of the 48 Create PDF templates (French). Every person, company, address and number is
 * fictional (example.com mail, 555-01xx phone numbers). Body syntax: see `contentHint` in the create messages.
 * Only Windows-1252 characters are used (the PDF fonts do not support anything else).
 */
const samples: SampleSet = {
  'letter-classic': {
    title: 'Jordan Ellis',
    subtitle: 'jordan.ellis@example.com | +1 555 0142 | Riverton, OR',
    body: `14 mars 2026

Service Recrutement
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Madame, Monsieur,

Je vous écris pour postuler au poste d’analyste de données publié sur votre page carrières. Fort de trois ans d’expérience dans la transformation de données opérationnelles brutes en rapports clairs et exploitables, je serais ravi de rejoindre l’équipe analytique de Brightline.

Dans mon poste actuel chez Coastal Freight Co., j’ai conçu un tableau de bord hebdomadaire qui a réduit de 40 % le temps consacré aux rapports et permis aux responsables régionaux de repérer les retards de livraison deux jours plus tôt. Je maîtrise SQL, Python et les outils de BI actuels, et j’aime expliquer mes conclusions à des personnes qui ne vivent pas dans les tableurs.

Ce qui m’attire chez Brightline, c’est votre attention portée à des résultats concrets et mesurables pour les petites entreprises. J’apporterais à vos clients la même rigueur et la même clarté.

Je vous remercie de l’attention portée à ma candidature. Je serais heureux d’échanger sur la manière dont mon expérience pourrait servir votre équipe.

Veuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.`,
  },
  'letter-business': {
    title: 'Morgan Avery',
    subtitle: 'Harbor & Pine Interiors | 48 Market Street, Lakeview | hello@example.com | +1 555 0178',
    body: `2 avril 2026

Madame Dana Whitfield
Responsable des achats
Oakline Furniture Supply
75 Industrial Way
Lakeview, CA 90000

Objet : confirmation de notre accord d’approvisionnement

Madame,

Je vous remercie d’avoir rencontré notre équipe la semaine dernière. J’ai le plaisir de vous confirmer qu’à compter du 1er mai 2026, Harbor & Pine Interiors retient Oakline comme fournisseur privilégié de mobilier en bois massif.

Comme convenu, l’accord prévoit :
- Des commandes trimestrielles d’au moins 60 pièces issues de vos collections Heritage et Linea
- Une livraison sous 21 jours après chaque bon de commande, montage sur site compris
- Une remise professionnelle de 12 % et un paiement à 30 jours à compter de la facture

Notre responsable des opérations, Chris Patel, vous enverra le premier bon de commande et le calendrier de livraison d’ici le 20 avril. N’hésitez pas à me signaler tout point à ajuster avant la signature du contrat définitif.

Nous nous réjouissons de ce partenariat durable et fructueux.

Cordialement,`,
  },
  'letter-minimal': {
    title: 'Sam Rivera',
    subtitle: 'sam.rivera@example.com | +1 555 0123',
    body: `9 mai 2026

Madame Okafor,

Je vous remercie du temps que vous m’avez consacré hier au sujet du poste de responsable du succès client. J’ai apprécié de découvrir comment votre équipe accompagne les nouveaux clients durant leurs quatre-vingt-dix premiers jours, et notre échange sur les guides d’intégration m’a donné matière à réflexion.

Notre discussion a encore renforcé mon enthousiasme pour ce poste. Mon expérience à la tête d’une équipe de quatre spécialistes du support, qui a fait passer notre score de satisfaction de 82 % à 94 %, correspond étroitement aux objectifs que vous avez décrits.

N’hésitez pas à me contacter si vous avez besoin d’informations complémentaires. Dans l’attente de votre réponse, je vous prie d’agréer, Madame, mes salutations distinguées.

Avec mes remerciements,`,
  },
  'letter-complaint': {
    title: 'Taylor Brooks',
    subtitle: '16 Cedar Court, Lakeview, CA 90000 | taylor.brooks@example.com | +1 555 0131',
    body: `22 avril 2026

Service Relation Clients
Oakline Home Store
75 Industrial Way
Lakeview, CA 90000

> Objet : commande 48213 du 3 avril 2026 – table de salle à manger endommagée

Madame, Monsieur,

Je vous écris au sujet de la table de salle à manger en chêne (modèle Linea 180) livrée à mon domicile le 18 avril. Lors du déballage par l’équipe de livraison, nous avons constaté une profonde fissure sur le plateau et un pied arrière mal fixé. J’ai pris des photos sur place et le livreur a noté les dégâts sur le bon de livraison.

J’ai payé cette table 1 240,00 € et je m’attendais à la recevoir en parfait état. Je vous demande donc, au choix :
1. De la remplacer par une table intacte sous 14 jours, ou
2. De me rembourser l’intégralité du prix d’achat, frais de livraison de 60,00 € compris.

Vous trouverez ci-joint copie de mon reçu, du bon de livraison et des photos. Merci de me répondre avant le 6 mai 2026 afin que nous puissions régler rapidement ce dossier.

Veuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.`,
  },
  'letter-resignation': {
    title: 'Casey Morgan',
    subtitle: 'casey.morgan@example.com | +1 555 0119',
    body: `30 juin 2026

Monsieur Daniel Reyes
Responsable Marketing
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Monsieur,

Par la présente, je vous informe de ma démission de mon poste de coordinatrice marketing. Conformément à mon préavis de quatre semaines, mon dernier jour de travail sera le 28 juillet 2026.

Je vous suis reconnaissante des opportunités dont j’ai bénéficié ces trois dernières années, en particulier celle de piloter notre première campagne de lancement de produit et d’accompagner deux nouveaux collègues.

Afin de faciliter au mieux la transition, je documenterai mes projets en cours, transmettrai le calendrier des campagnes et participerai à la formation de mon remplaçant dans les semaines à venir.

Je vous remercie encore de votre soutien et de vos conseils, et souhaite à toute l’équipe une pleine réussite.

Veuillez agréer, Monsieur, l’expression de mes salutations distinguées.`,
  },
  'letter-executive': {
    title: 'Elena Marsh',
    subtitle:
      'Marsh & Cole Advisory | 1 Example Plaza, Suite 400, Lakeview | elena.marsh@example.com | +1 555 0190',
    body: `6 mai 2026

Monsieur Victor Lang
Directeur général
Fieldstone Logistics Ltd.
9 Example Road
Lakeview, CA 90000

Monsieur le Directeur général,

Je vous remercie d’avoir invité Marsh & Cole Advisory à soutenir les projets de croissance de Fieldstone. Suite à nos échanges avec votre équipe de direction, j’ai le plaisir de vous présenter notre proposition d’audit opérationnel de douze semaines.

Notre mission viserait trois résultats :
- Une cartographie claire de vos coûts d’entrepôt et d’expédition, par région et par client
- Un plan priorisé pour réduire les délais de livraison d’au moins 15 %
- Un tableau de bord hebdomadaire pour vos responsables, bâti sur vos données existantes

> Investissement : 48 000 € en trois mensualités, avec une réduction de 10 % des honoraires si les économies convenues ne sont pas atteintes sous six mois.

Notre équipe de trois consultants seniors peut démarrer le 1er juin 2026. Je serais ravie de vous présenter le plan détaillé à votre convenance.

Veuillez agréer, Monsieur le Directeur général, l’expression de ma haute considération.`,
  },
  'letter-recommendation': {
    title: 'Adrian Whitlock',
    subtitle: 'Professeur d’économie | Westbrook University | a.whitlock@example.com | +1 555 0104',
    body: `12 janvier 2026

Commission d’admission
École supérieure de politiques publiques
Northfield Institute

Mesdames, Messieurs les membres de la commission,

C’est avec grand plaisir que je recommande Mia Laurent pour votre master en politiques publiques. Je connais Mia depuis trois ans, d’abord comme étudiante de mon séminaire d’économie du développement, puis comme assistante de recherche.

Mia se distingue par sa curiosité et sa rigueur. Pour notre étude sur la microfinance en milieu rural, elle a nettoyé et analysé une base de plus de 9 000 enquêtes auprès des ménages, et ses vérifications minutieuses ont révélé une erreur d’échantillonnage que le reste de l’équipe n’avait pas vue. Son mémoire de fin d’études sur l’accès au crédit des petits agriculteurs a obtenu la meilleure note de sa promotion.

Au-delà de ses capacités académiques, Mia est généreuse de son temps. Elle a organisé chaque semaine un groupe de travail pour les étudiants de première année et a représenté ses camarades au conseil de faculté.

Je recommande Mia sans réserve. Elle sera un membre remarquable de votre programme, et je reste à votre disposition pour toute question.

Veuillez agréer, Mesdames, Messieurs, l’expression de mes salutations distinguées.`,
  },
  'letter-sidebar': {
    title: 'Riley Chen',
    subtitle:
      'Designer de marque | riley.chen@example.com | +1 555 0165 | portfolio.example.com | Portland, OR',
    body: `# Points forts
- 7 ans en design de marque
- Plus de 40 identités lancées
- Figma, Adobe CC, Webflow

# Langues
- Anglais [100%]
- Espagnol [70%]
---
18 mai 2026

Directeur de la création
Studio North
140 River Street
Portland, OR 97000

Madame, Monsieur,

J’ai vu avec enthousiasme que Studio North recherchait un designer de marque senior. Votre récente identité pour le Riverside Food Market, avec son lettrage dessiné à la main et sa palette chaleureuse, est exactement le type de travail que j’aime créer.

Depuis sept ans, je conçois des identités de marque pour des boutiques indépendantes, des restaurants et de jeunes entreprises technologiques. Chez Harbor & Pine Digital, j’ai dirigé la refonte d’une chaîne régionale de boulangeries, des premières esquisses jusqu’aux emballages et à la signalétique, ce qui a fait progresser leurs ventes en ligne de 35 % en un an.

J’aime travailler en étroite collaboration avec les clients, présenter clairement mes idées et transformer les retours en concepts plus solides. Je serais heureux d’apporter cette énergie à votre équipe.

Vous pouvez découvrir une sélection de mes travaux sur portfolio.example.com. Je vous remercie de votre attention.

Cordialement,`,
  },
  'letter-notice': {
    title: 'Jamie Fowler',
    subtitle:
      'Gestionnaire immobilier, Oakridge Residences | 75 Example Avenue, Lakeview | rentals@example.com | +1 555 0110',
    body: `1er avril 2026

Madame Hannah Lee
Appartement 4B, Oakridge Residences
75 Example Avenue
Lakeview, CA 90000

# Renouvellement du bail et révision du loyer

Madame,

Votre bail actuel pour l’appartement 4B prend fin le 30 juin 2026. Nous avons le plaisir de vous proposer un renouvellement de douze mois, du 1er juillet 2026 au 30 juin 2027, aux conditions suivantes :

| Poste | Actuel | À partir du 1er juillet 2026 |
| Loyer mensuel | 1 450,00 € | 1 495,00 € |
| Place de parking | 60,00 € | 60,00 € |
| Total mensuel | 1 510,00 € | 1 555,00 € |

Cette révision tient compte de la hausse des coûts d’assurance et d’entretien de l’immeuble. Toutes les autres clauses de votre bail restent inchangées.

> Merci de confirmer votre renouvellement en signant et en nous retournant l’avenant ci-joint avant le 31 mai 2026.

Pour toute question, ou si vous envisagez de déménager, n’hésitez pas à contacter notre bureau. Nous vous remercions d’être une locataire appréciée d’Oakridge.

Veuillez agréer, Madame, l’expression de mes salutations distinguées.`,
  },
  'letter-pitch': {
    title: 'Noa Bennett',
    subtitle: 'Photographe indépendante | noa@example.com | +1 555 0137 | noabennett.example.com',
    body: `3 mars 2026

Madame Lucia Romero
Fondatrice, Oakridge Coffee Roasters
310 Market Street
Lakeview, CA 90000

# Racontons l’histoire de votre café

Chère Lucia,

Je suis une cliente fidèle de votre café de Market Street depuis deux ans, et chaque visite me rappelle le soin apporté à chaque tasse. J’aimerais vous aider à partager cette histoire avec ceux qui ne vous ont pas encore découverts.

Je suis photographe culinaire et lifestyle, et je vous propose une série photo de printemps pour votre nouveau site web et vos réseaux sociaux :
- 40 photos retouchées de votre équipe, de votre torréfaction et de vos boissons signature
- 6 courtes vidéos verticales prêtes pour Instagram et TikTok
- Une demi-journée de prise de vue au café, planifiée pendant vos heures creuses

> Offre de lancement : 1 200 € pour l’ensemble de la série, toutes les photos étant cédées pour votre propre communication pendant deux ans.

Je me ferai un plaisir de vous présenter mes réalisations récentes pour des boulangeries et restaurants locaux autour d’un café la semaine prochaine.

Très cordialement,`,
  },
  'letter-legal': {
    title: 'Chris Donovan',
    subtitle:
      'Responsable des opérations, Fieldstone Logistics Ltd. | 9 Example Road, Lakeview | legal@example.com | +1 555 0188',
    body: `15 septembre 2026

Brightwater Cleaning Services
Service Comptabilité
48 Example Street
Lakeview, CA 90000

# Résiliation du contrat de prestation de services

Madame, Monsieur,

Nous nous référons au contrat de nettoyage de bureaux conclu entre Fieldstone Logistics Ltd. et Brightwater Cleaning Services en date du 1er février 2024 (le « Contrat »).

Conformément à l’article 11.2 du Contrat, nous vous notifions par la présente sa résiliation.

> Date d’effet de la résiliation : 31 octobre 2026. Le préavis de 45 jours prévu par le Contrat est respecté.

Jusqu’à cette date, nous vous demandons de :
1. Poursuivre l’exécution complète des prestations, telles que définies à l’annexe A
2. Restituer tous les badges d’accès et clés à notre accueil avant le 31 octobre 2026
3. Nous adresser votre facture finale au plus tard le 15 novembre 2026

Merci de nous accuser réception de cette notification par écrit. Nous vous remercions pour vos services au cours des deux dernières années.

Veuillez agréer, Madame, Monsieur, l’expression de nos salutations distinguées.`,
  },
  'letter-gratitude': {
    title: 'Isabel Moreau',
    subtitle: 'Fondatrice, Atelier Lumen | hello@example.com | +1 555 0156 | Lakeview',
    body: `20 décembre 2026

Monsieur et Madame Hartley
22 Willow Lane
Lakeview, CA 90000

Chers Emma et Thomas,

Alors que l’année touche à sa fin, je tenais à vous remercier personnellement d’avoir confié à Atelier Lumen la rénovation de votre maison.

De notre première visite en février jusqu’à la journée de décoration finale en octobre, ce fut un plaisir de travailler avec vous. Votre ouverture à de nouvelles idées, de la cuisine vert profond au coin lecture sous l’escalier, en a fait l’un de nos projets préférés de l’année.

Vous trouverez ci-joint un petit cadeau pour votre nouveau salon, ainsi que le guide d’entretien de vos parquets en chêne et de vos rideaux en lin.

Si nous pouvons un jour vous aider, nous serons toujours heureux de vous lire. Nous vous souhaitons de chaleureuses et joyeuses fêtes dans votre nouvelle maison.

Avec toute notre gratitude,`,
  },

  'resume-classic': {
    title: 'Daniel Price',
    subtitle: 'Analyste financier | daniel.price@example.com | +1 555 0147 | Chicago, IL',
    body: `# Profil
Analyste financier rigoureux, avec cinq ans d’expérience en budgétisation, prévision et analyse des écarts pour des entreprises industrielles de taille moyenne. Reconnu pour la clarté de ses rapports et la fiabilité de ses clôtures mensuelles.

# Expérience
## Analyste financier senior, Granite Ridge Manufacturing | 2022 – Aujourd’hui
- Responsable du budget annuel de 48 M€ de quatre usines et présentation mensuelle des écarts au directeur financier
- Refonte du modèle de prévision, ramenant l’erreur de prévision de 9 % à 4 %
- Automatisation de 30 rapports récurrents avec Power BI et SQL, soit 20 heures gagnées par mois
## Analyste financier, Alder & Finch Consulting | 2019 – 2022
- Création de modèles financiers pour plus de 15 projets clients dans le commerce et la logistique
- Appui à la due diligence de deux acquisitions pour un total de 120 M€

# Formation
## Licence en finance, Westbrook University | 2015 – 2019
Diplômé avec mention ; président du club d’investissement.

# Compétences
Modélisation financière · Prévision · Excel (avancé) · Power BI · SQL · SAP · IFRS

# Certifications
Candidat CFA niveau II · Financial Modeling & Valuation Analyst (FMVA)`,
  },
  'resume-modern': {
    title: 'Priya Nair',
    subtitle: 'Ingénieure logiciel | priya.nair@example.com | +1 555 0128 | github.com/example | Austin, TX',
    body: `# Résumé
Ingénieure logiciel full-stack avec quatre ans d’expérience dans la création d’applications web rapides et accessibles avec TypeScript, React et Node.js. Aime les architectures propres, les bons tests et livrer de petites améliorations chaque semaine.

# Expérience
## Ingénieure logiciel, Lumen Works | 2023 – Aujourd’hui
- Refonte du tableau de bord client en React et TypeScript, avec un temps de chargement amélioré de 45 %
- Conception d’une API REST et webhooks utilisée par plus de 300 intégrations partenaires
- Mise en place de tests de bout en bout avec Playwright, réduisant d’un tiers les bugs en production
## Développeuse junior, Brightline Analytics | 2021 – 2023
- Développement d’outils internes d’import de données et de reporting avec Node.js et PostgreSQL
- Accompagnement de deux stagiaires et rédaction du guide d’intégration de l’équipe

# Projets
## Contributrice open source, Example UI Kit | 2022 – Aujourd’hui
Mainteneuse des composants de sélecteur de date et de tableau (plus de 1 200 étoiles).

# Compétences
- Langages : TypeScript, JavaScript, Python, SQL
- Frameworks : React, Next.js, Node.js, Express
- Outils : PostgreSQL, Docker, AWS, GitHub Actions, Playwright

# Formation
## Licence en informatique, Westbrook University | 2017 – 2021`,
  },
  'resume-graduate': {
    title: 'Lena Fischer',
    subtitle:
      'Diplômée en sciences de l’environnement | lena.fischer@example.com | +1 555 0151 | Seattle, WA',
    body: `# Compétences
- Analyse de données [85%]
- Cartographie SIG [75%]
- Recherche de terrain [80%]
- Rédaction de rapports [90%]

# Langues
- Anglais (langue maternelle)
- Allemand (courant)
- Français (notions)

# Centres d’intérêt
Randonnée, photographie animalière, bénévolat au jardin partagé de la ville.
---
# Profil
Diplômée motivée en sciences de l’environnement, avec une expérience concrète de la recherche de terrain et de solides compétences en données. Recherche un poste de débutant en conseil en développement durable ou en suivi environnemental.

# Formation
## Licence en sciences de l’environnement, Westbrook University | 2022 – 2026
- Mémoire : « Couvert arboré urbain et températures estivales dans les quartiers de Seattle » (mention A)
- Cours principaux : écologie, statistiques, SIG, politique environnementale

# Expérience
## Stagiaire de recherche, Green Valley Conservation Trust | Été 2025
- Prélèvement et analyse d’échantillons de qualité de l’eau sur 12 sites fluviaux
- Création de cartes sous QGIS pour le rapport annuel de la fondation
## Ambassadrice étudiante, Westbrook University | 2023 – 2025
- Animation de visites du campus pour les futurs étudiants et leurs familles

# Projets
## Audit des déchets du campus | 2024
Coordination d’une équipe de 8 étudiants ; nos recommandations ont réduit de 18 % les déchets mis en décharge.`,
  },
  'resume-sales': {
    title: 'Marcus Reed',
    subtitle: 'Directeur commercial | marcus.reed@example.com | +1 555 0170 | Denver, CO',
    body: `# Profil
Directeur commercial orienté résultats, avec huit ans d’expérience en B2B dans le logiciel et le matériel de bureau. Construit des équipes motivées, des pipelines clairs et des relations clients durables.

# Réalisations clés
- Chiffre d’affaires régional passé de 3,2 M€ à 5,1 M€ en deux ans
- Classé meilleur responsable régional trois trimestres de suite
- Cycle de vente moyen ramené de 74 à 51 jours grâce à un nouveau processus de qualification

# Expérience
## Directeur commercial régional, Oakline Office Systems | 2021 – Aujourd’hui
- Dirige une équipe de 9 commerciaux couvrant cinq États
- Mise en place de revues de pipeline hebdomadaires et d’un tableau de bord CRM partagé
- Négociation d’accords-cadres avec 12 grands comptes
## Responsable grands comptes senior, Brightline Software | 2017 – 2021
- Objectif annuel dépassé chaque année, avec 132 % en 2020
- Ouverture de 40 nouveaux comptes dans les secteurs de l’éducation et de la santé

# Formation
## Licence en administration des affaires, Northfield University | 2013 – 2017

# Compétences
Management d’équipe · Négociation · Salesforce · Prévision · Gestion de grands comptes · Prise de parole en public`,
  },
  'resume-nurse': {
    title: 'Grace Thompson, IDE',
    subtitle: 'Infirmière diplômée d’État | grace.thompson@example.com | +1 555 0115 | Portland, OR',
    body: `# Profil
Infirmière diplômée d’État attentionnée, avec six ans d’expérience aux urgences et en médecine-chirurgie. Calme sous pression, rigoureuse et engagée dans l’éducation et la sécurité des patients.

# Expérience
## Infirmière aux urgences, Riverside General Hospital | 2022 – Aujourd’hui
- Triage et prise en charge de 25 à 30 patients par service dans un service d’urgences de 40 lits
- Tutorat des jeunes infirmières diplômées et animation de formations mensuelles sur le sepsis
- Contribution à la réduction de 18 minutes du délai moyen avant consultation médicale
## Infirmière en médecine-chirurgie, Lakeview Community Hospital | 2020 – 2022
- Prise en charge de jusqu’à 6 patients en post-opératoire par service
- Mise à jour des livrets de sortie des patients du service, en langage clair

# Formation
## Licence en sciences infirmières, Westbrook University | 2016 – 2020

# Diplômes et certifications
- Infirmière diplômée, État de l’Oregon (n° de licence RN-000000)
- Basic Life Support (BLS) et Advanced Cardiac Life Support (ACLS)
- Trauma Nursing Core Course (TNCC)

# Compétences
Évaluation clinique · Perfusion IV · Soins des plaies · Dossier patient informatisé · Éducation thérapeutique`,
  },
  'resume-executive': {
    title: 'Victoria Hayes',
    subtitle:
      'Directrice des opérations | victoria.hayes@example.com | +1 555 0193 | linkedin.com/in/example | Boston, MA',
    body: `# Expertise
- Stratégie opérationnelle [95%]
- Chaîne logistique [90%]
- Gestion du compte de résultat [85%]
- Conduite du changement [90%]

# Langues
- Anglais [100%]
- Français [70%]

# Formation
MBA, Northfield Business School
Licence en génie industriel, Westbrook University
---
# Profil
Dirigeante des opérations avec 15 ans d’expérience à la tête de réseaux de distribution et de production. Transforme des opérations complexes en systèmes simples et mesurables, et bâtit des équipes qui les améliorent sans cesse.

# Expérience
## Directrice des opérations, Fieldstone Logistics | 2020 – Aujourd’hui
- Dirige 6 centres de distribution, 850 collaborateurs et un budget d’exploitation de 210 M€
- Baisse de 22 % du coût par commande grâce à la refonte du réseau et à l’automatisation
- Lancement d’un programme de sécurité qui a divisé par deux les accidents avec arrêt en deux ans
## Responsable de la chaîne logistique, Granite Ridge Manufacturing | 2015 – 2020
- Regroupement de 40 fournisseurs en 12 partenaires stratégiques, soit 6,5 M€ d’économies par an
- Mise en place de la planification commerciale et opérationnelle dans quatre usines
## Responsable des opérations, Oakline Office Systems | 2011 – 2015
- Gestion de l’entrepôt central et d’une flotte de 30 véhicules

# Conseil et distinctions
- Membre du conseil, Regional Logistics Association (2022 – Aujourd’hui)
- « Dirigeante des opérations de l’année », Example Supply Chain Awards 2024`,
  },
  'resume-designer': {
    title: 'Ava Lindqvist',
    subtitle: 'Designer produit | ava.lindqvist@example.com | +1 555 0162 | ava.example.com',
    body: `# Compétences
- Recherche utilisateur [90%]
- Design d’interaction [100%]
- Design visuel [80%]
- Prototypage [90%]
- Design systems [80%]

# Outils
Figma, FigJam, Framer, Adobe Illustrator, Maze, Notion

# Langues
- Anglais [100%]
- Suédois [100%]
- Allemand [60%]
---
# À propos
Designer produit avec six ans d’expérience dans la création d’applications sereines et accessibles pour la finance et la santé. J’aime partir des vrais utilisateurs, tester tôt et garder des designs assez simples pour être développés vite.

# Expérience
## Designer produit senior, Lumen Health | 2023 – Aujourd’hui
- Refonte du parcours de prise de rendez-vous, avec un taux de réussite passé de 61 % à 84 %
- Création du design system de l’entreprise, avec 120 composants utilisés par 4 équipes produit
## Designer produit, Brightline Banking | 2020 – 2023
- Conception de la fonctionnalité de budget utilisée par 250 000 utilisateurs actifs par mois
- Réalisation de plus de 40 tests d’utilisabilité, restitués lors de revues mensuelles

# Projets sélectionnés
## Application Calm Money | 2024
Application de finances personnelles pour primo-épargnants ; distinguée aux Example Design Awards.
## Borne d’accueil de clinique | 2023
Enregistrement tactile pour 30 cliniques, conçu en pensant aux patients âgés.

# Formation
## Licence en design d’interaction, Northfield School of Design | 2014 – 2018`,
  },
  'resume-tech': {
    title: 'Omar Haddad',
    subtitle:
      'Responsable ingénierie, plateformes de données | omar.haddad@example.com | +1 555 0179 | github.com/example | Toronto',
    body: `# Impact
! 12 | ingénieurs encadrés dans deux équipes
! 99,95 % | de disponibilité de la plateforme en 2025
! -40 % | de coûts cloud en un an

# Compétences
- Python [95%]
- SQL et dbt [90%]
- Kafka et Spark [85%]
- AWS et Terraform [80%]

# Certifications
- AWS Solutions Architect
- Kubernetes Administrator
---
# Profil
Responsable ingénierie avec neuf ans d’expérience dans la construction de plateformes de données fiables. Allie architecture concrète, coaching des ingénieurs et traduction des questions métier en pipelines robustes.

# Expérience
## Responsable ingénierie, Brightline Analytics | 2022 – Aujourd’hui
- Dirige deux équipes qui construisent la plateforme d’analyse temps réel derrière 30 tableaux de bord clients
- Migration de 200 traitements par lots vers le streaming avec Kafka, ramenant le délai de données de plusieurs heures à quelques secondes
- Mise en place de runbooks d’astreinte et de budgets d’erreur, avec 99,95 % de disponibilité
## Ingénieur de données senior, Fieldstone Logistics | 2018 – 2022
- Conception de l’entrepôt de données de l’entreprise sur Snowflake et dbt
- Création de pipelines d’optimisation des tournées qui économisent 1,2 million de km par an
## Ingénieur de données, Granite Ridge Manufacturing | 2016 – 2018
- Connexion des capteurs d’usine à un data lake central pour la maintenance prédictive

# Open source
## Mainteneur, example-etl | 2019 – Aujourd’hui
Bibliothèque Python légère de validation de données, avec plus de 3 000 étoiles.

# Formation
## Master en informatique, Northfield University | 2014 – 2016`,
  },
  'resume-elegant': {
    title: 'Sophie Laurent',
    subtitle: 'Responsable marketing | sophie.laurent@example.com | +1 555 0144 | New York, NY',
    body: `# Expertise
- Stratégie de marque [90%]
- Marketing de contenu [95%]
- Médias payants [80%]
- Analytics [75%]

# Formation
## Master en marketing, Northfield University
2016 – 2018
## Licence en communication, Westbrook University
2012 – 2016

# Langues
- Anglais [100%]
- Français [100%]
- Italien [60%]
---
# Profil
Responsable marketing avec neuf ans d’expérience dans les marques de beauté et de lifestyle. Allie récit créatif et mesure rigoureuse pour fidéliser les audiences et rentabiliser les campagnes.

# Expérience
## Responsable marketing, Maison Clair Cosmetics | 2021 – Aujourd’hui
- Dirige une équipe de six personnes et un budget annuel de 3,4 M€ sur 12 marchés
- Lancement de la campagne « Skin First », qui a touché 18 millions de personnes et augmenté les ventes de 27 %
- Création du premier programme de fidélité de la marque, qui compte aujourd’hui 140 000 membres
## Spécialiste marque senior, Atelier Lumen | 2018 – 2021
- Gestion de partenariats d’influence avec plus de 60 créateurs
- Abonnés à la newsletter passés de 20 000 à 95 000

# Réalisations
- Example Marketing Awards 2024 – Meilleure campagne intégrée
- Intervenante au Northfield Brand Summit 2025`,
  },
  'resume-bold': {
    title: 'Ethan Brooks',
    subtitle: 'Chef de projet senior, PMP | ethan.brooks@example.com | +1 555 0186 | Phoenix, AZ',
    body: `# Compétences clés
- Delivery agile [95%]
- Gestion des parties prenantes [90%]
- Maîtrise du budget [85%]
- Gestion des risques [85%]

# Certifications
- PMP, Project Management Institute
- Certified ScrumMaster
- PRINCE2 Practitioner

# Outils
Jira, Confluence, MS Project, Smartsheet, Power BI
---
# Profil
Chef de projet senior avec dix ans d’expérience dans la livraison de projets logiciels et d’infrastructure dans les délais et le budget. Apporte de la structure aux programmes complexes et garde les équipes concentrées sur les résultats.

# Expérience
## Chef de projet senior, Fieldstone Logistics | 2021 – Aujourd’hui
- Livraison d’un programme d’automatisation d’entrepôts de 9 M€ sur 4 sites, avec deux semaines d’avance
- Coordination de 5 prestataires et de 60 collaborateurs autour d’un plan intégré unique
- Mise en place de revues mensuelles des bénéfices, confirmant 2,3 M€ d’économies annuelles
## Chef de projet, Brightline Software | 2017 – 2021
- Pilotage de 14 déploiements clients de l’ERP de l’entreprise
- Satisfaction client après la mise en production passée de 7,1 à 8,8 sur 10
## Coordinateur de projet, Granite Ridge Manufacturing | 2015 – 2017
- Appui au déploiement d’un nouveau système qualité dans trois usines

# Formation
## Licence en gestion et systèmes d’information, Westbrook University | 2011 – 2015`,
  },
  'resume-teacher': {
    title: 'Helen Carter',
    subtitle:
      'Professeure de mathématiques, collège et lycée | helen.carter@example.com | +1 555 0108 | Madison, WI',
    body: `# Profil
Professeure de mathématiques enthousiaste, avec huit ans d’expérience dans le secondaire. Rend les idées abstraites concrètes grâce à des exemples tirés de la vie réelle, des routines claires et beaucoup d’encouragements.

# Expérience d’enseignement
## Professeure de mathématiques, Lakeside High School | 2020 – Aujourd’hui
- Enseigne l’algèbre, la géométrie et les statistiques à des classes de 25 à 30 élèves de 13 à 18 ans
- Taux de réussite à l’examen final de l’État passé de 78 % à 91 %
- Coordonne le club de maths après les cours et l’équipe de l’olympiade régionale de mathématiques
## Professeure de mathématiques, Riverside Middle School | 2017 – 2020
- Conception d’une séquence par projet sur le budget, aujourd’hui utilisée par tout le département

> Désignée « Enseignante de l’année » par l’association des parents d’élèves de Lakeside en 2024.

# Formation
## Master en didactique des mathématiques, Westbrook University | 2015 – 2017
## Licence de mathématiques, Westbrook University | 2011 – 2015

# Compétences
- Pédagogie différenciée [90%]
- Outils numériques en classe [80%]
- Conception d’évaluations [90%]
- Communication avec les parents [100%]`,
  },
  'resume-architect': {
    title: 'Julien Moreau',
    subtitle: 'Architecte | julien.moreau@example.com | +1 555 0153 | moreau.example.com | San Francisco, CA',
    body: `# Compétences
- Conception [95%]
- Architecture durable [90%]
- Permis de construire [80%]
- Suivi de chantier [85%]

# Logiciels
Revit, AutoCAD, Rhino, SketchUp, Enscape, Adobe CC

# Langues
- Anglais [100%]
- Français [100%]
- Espagnol [50%]
---
# Profil
Architecte diplômé avec onze ans d’expérience dans des projets résidentiels et culturels. Conçoit des bâtiments lumineux et peu énergivores, respectueux de leur environnement et de leur budget.

# Expérience
## Architecte de projet, Linea Architects | 2019 – Aujourd’hui
- Architecte en chef d’un projet de 48 logements en bois certifié Passivhaus
- Encadre des équipes de conception de 4 à 6 personnes et coordonne ingénieurs et entreprises
- 3 concours remportés sur 5 depuis 2021
## Architecte, Studio North | 2014 – 2019
- Conception de l’extension de la bibliothèque Riverside, livrée dans le budget en 2018
- Préparation de demandes de permis pour plus de 20 maisons individuelles

# Projets sélectionnés
## Extension de la bibliothèque Riverside | 2018
Nouvelle aile de lecture de 1 200 m² avec toit végétalisé et ventilation naturelle.
## Logements Cedar Court | 2024
48 logements abordables en bois lamellé-croisé.

# Formation
## Master d’architecture, Northfield School of Design | 2011 – 2013`,
  },

  'report-business': {
    title: 'Bilan de la fidélisation client',
    subtitle:
      'Constats et recommandations | Préparé pour l’équipe de direction | Bureau de la stratégie | Mars 2026',
    body: `# Synthèse
La fidélisation client est passée de 88 % à 81 % au cours des quatre derniers trimestres. L’essentiel du recul vient des petites entreprises clientes durant leur première année. Ce rapport en explique les causes et propose quatre actions pour ramener la fidélisation au-dessus de 87 % d’ici fin 2026.

# Principaux constats
| Segment | Clients | Fidélisation 2024 | Fidélisation 2025 |
| Grands comptes | 120 | 95 % | 94 % |
| Mid-market | 640 | 90 % | 87 % |
| Petites entreprises | 2 350 | 85 % | 76 % |

- Les deux tiers des petites entreprises perdues n’avaient jamais terminé leur intégration
- Les délais de réponse du support ont doublé pendant la haute saison de novembre
- Les clients qui utilisent trois fonctionnalités ou plus renouvellent 2,4 fois plus souvent

> Améliorer l’intégration des petites entreprises est le moyen le plus rapide de relever la fidélisation globale.

# Recommandations
1. Lancer un programme d’intégration guidée de 30 jours pour les nouvelles petites entreprises clientes
2. Ajouter deux agents de support saisonniers d’octobre à décembre
3. Proposer dans l’application des conseils présentant une nouvelle fonctionnalité chaque semaine
4. Examiner chaque mois les résultats de fidélisation avec l’équipe de direction

# Prochaines étapes
Le Bureau de la stratégie présentera un plan détaillé et son budget lors du comité de direction d’avril.`,
  },
  'report-status': {
    title: 'Refonte du site web – Point d’avancement',
    subtitle: 'Rapport d’avancement n° 6 | Période : 1er–15 avril 2026 | Chef de projet : Ethan Brooks',
    body: `# Synthèse
! Dans les temps | Statut global
! 62 % | Budget consommé
! 7 sur 11 | Jalons atteints

Le projet reste dans les temps pour un lancement le 2 juin. La conception et le contenu sont terminés ; le développement du paiement a une semaine de retard sur le plan, mais pourra être rattrapé pendant la phase de test.

# Jalons
| Jalon | Responsable | Échéance | Statut |
| Design system validé | Ava L. | 6 mars | Terminé |
| Migration du contenu | Sam R. | 3 avril | Terminé |
| Intégration du paiement | Priya N. | 17 avril | En retard |
| Recette utilisateur | Ethan B. | 8 mai | Prévu |
| Lancement | Ethan B. | 2 juin | Prévu |

# Risques et problèmes
> L’accès au bac à sable du prestataire de paiement est arrivé tardivement. Mesure : deux développeurs réaffectés au paiement jusqu’au 24 avril.

- La traduction des pages produits en espagnol nécessite une dernière relecture
- Les tests de charge doivent être réservés auprès de l’hébergeur avant le 25 avril`,
  },
  'report-minutes': {
    title: 'Réunion hebdomadaire de l’équipe produit',
    subtitle: 'Compte rendu | 12 mars 2026, 10 h 00–11 h 00 | Salle 3B et en ligne',
    body: `# Participants
Ava Lindqvist (présidente), Priya Nair, Omar Haddad, Sam Rivera, Grace Thompson (compte rendu)
Excusé : Marcus Reed

# Ordre du jour
1. Point sur les actions de la semaine dernière
2. Version 3.2 de l’application mobile
3. Retours clients de l’enquête de mars
4. Questions diverses

# Discussion
## Version 3.2 de l’application mobile
Priya indique que toutes les fonctionnalités sont terminées. Deux bugs mineurs subsistent en mode hors ligne. L’équipe décide de les corriger avant la sortie plutôt que de la reporter.
## Retours clients
Sam présente l’enquête de mars : 412 réponses, satisfaction de 4,3 sur 5. L’amélioration la plus demandée est un thème sombre, suivie d’une recherche plus rapide.

# Décisions
- La version 3.2 sortira le 19 mars après correction des deux bugs
- Le thème sombre sera ajouté à la feuille de route du deuxième trimestre

# Plan d’actions
| Action | Responsable | Échéance |
| Corriger les bugs de synchronisation hors ligne | Priya Nair | 16 mars |
| Préparer les notes de version | Sam Rivera | 18 mars |
| Rédiger la spécification du thème sombre | Ava Lindqvist | 26 mars |
| Partager les résultats de l’enquête avec le support | Grace Thompson | 15 mars |

Prochaine réunion : 19 mars 2026, 10 h 00, salle 3B.`,
  },
  'report-research': {
    title: 'Télétravail et communication d’équipe',
    subtitle:
      'Enquête auprès de 240 salariés de petites entreprises | R. Okafor et L. Brandt, Westbrook University | Document de travail, février 2026',
    body: `> Résumé. Cet article examine l’effet du télétravail et du travail hybride sur la communication dans les entreprises de moins de 50 salariés. À partir d’une enquête auprès de 240 salariés de 31 entreprises, nous constatons que les équipes qui tiennent des réunions hebdomadaires à rythme fixe déclarent plus de clarté et moins de stress, quel que soit le nombre de jours travaillés à distance.

# Introduction
Depuis 2020, de nombreuses petites entreprises ont adopté le télétravail ou le travail hybride. La plupart des recherches portent sur les grandes organisations, alors que les petites équipes n’ont souvent pas de processus de communication formels. Cette étude cherche à savoir quelles pratiques aident les petites équipes à rester alignées.

# Méthode
Nous avons interrogé 240 salariés entre septembre et novembre 2025. Les répondants ont évalué la clarté de la communication, la charge de travail et le stress sur une échelle à cinq points. Nous avons regroupé les équipes selon leur part de télétravail et leurs pratiques de réunion.

# Résultats
| Organisation du travail | Répondants | Clarté (1–5) | Stress (1–5) |
| Entièrement sur site | 64 | 3,9 | 2,8 |
| Hybride, rythme fixe | 98 | 4,2 | 2,5 |
| Hybride, sans rythme | 47 | 3,3 | 3,4 |
| Entièrement à distance | 31 | 3,8 | 2,7 |

Les équipes à rythme hebdomadaire fixe déclarent la clarté la plus élevée et le stress le plus faible. La part de jours à distance a eu un effet moindre que la présence de réunions d’équipe régulières.`,
  },
  'report-kpi': {
    title: 'Rapport mensuel des indicateurs – mars 2026',
    subtitle: 'Performance e-commerce | Préparé par l’équipe Analytics | 4 avril 2026',
    body: `# Points marquants
! 412 800 € | Chiffre d’affaires (+8 % vs fév.)
! 3,1 % | Taux de conversion
! 68,40 € | Panier moyen
! 4,6 / 5 | Note client

# Ventes par canal
| Canal | Commandes | Chiffre d’affaires | Évolution |
| Boutique en ligne | 4 210 | 287 960 € | +11 % |
| Marketplace | 1 380 | 86 400 € | +4 % |
| Vente en gros | 125 | 38 440 € | -2 % |
| Total | 5 715 | 412 800 € | +8 % |

# Site web
| Indicateur | Février | Mars |
| Sessions | 172 400 | 184 300 |
| Taux de rebond | 41 % | 38 % |
| Part du mobile | 64 % | 66 % |

# Commentaires
- Le lancement de la collection de printemps a porté une seconde quinzaine très forte
- La vente en gros a reculé, un gros client ayant décalé sa commande à avril
- Les retours sont restés stables à 6,2 % des commandes`,
  },
  'report-annual': {
    title: 'Rapport annuel 2025',
    subtitle: 'Grandir ensemble, de façon responsable | Lumen Works Ltd. | Publié en avril 2026',
    body: `# Un message de notre directeur général
2025 a été une année de croissance régulière et responsable. Nous avons accueilli 1 200 nouveaux clients, ouvert notre deuxième bureau et réduit notre empreinte carbone pour la troisième année consécutive. Je remercie nos équipes, nos clients et nos partenaires de leur confiance.

! 18,4 M€ | Chiffre d’affaires (+21 %)
! 3 900 | Clients actifs
! 142 | Collaborateurs
! -18 % | d’émissions de CO2 par collaborateur

# Chiffres financiers clés
| (en milliers d’euros) | 2024 | 2025 | Évolution |
| Chiffre d’affaires | 15 200 | 18 400 | +21 % |
| Marge brute | 9 880 | 12 150 | +23 % |
| Résultat d’exploitation | 1 940 | 2 760 | +42 % |
| Résultat net | 1 410 | 2 030 | +44 % |
| Trésorerie en fin d’année | 4 300 | 5 850 | +36 % |

# Notre année en revue
## Clients
- Lancement de l’intégration en libre-service, utilisée par 70 % des nouveaux clients
- Satisfaction client passée de 4,4 à 4,6 sur 5
## Équipes
- Ouverture de notre nouveau bureau à Riverton et recrutement de 31 collègues
- Chaque collaborateur a suivi au moins 40 heures de formation
## Planète
- 100 % d’électricité renouvelable dans les deux bureaux
- 60 % des vols professionnels remplacés par le train

> Nous investirons chaque année 5 % de notre résultat dans la formation, les communautés locales et les projets climatiques.

# Perspectives 2026
Nous attendons une croissance du chiffre d’affaires de 15 à 18 %, portée par notre nouveau produit d’analyse et notre expansion dans deux régions voisines. Nous continuerons d’investir dans nos équipes et de tenir notre engagement d’atteindre la neutralité carbone d’ici 2030.`,
  },
  'report-proposal': {
    title: 'Proposition de refonte du site web',
    subtitle:
      'Préparé pour Fieldstone Logistics | Harbor & Pine Digital | Proposition n° 2026-018 | 2 avril 2026',
    body: `# Présentation
Le site web de Fieldstone est le premier lieu où vos futurs clients et candidats découvrent votre entreprise. Aujourd’hui, il est lent sur mobile, difficile à mettre à jour et ne reflète pas la qualité de votre service. Nous proposons une refonte complète qui rend votre site rapide, clair et facile à maintenir pour vos équipes.

# Périmètre et calendrier
| Phase | Livrables | Durée |
| Cadrage | Entretiens, analyse des statistiques, plan du site | 2 semaines |
| Design | Mise à jour de l’identité visuelle, maquettes, prototype | 4 semaines |
| Réalisation | Système de gestion de contenu, pages, formulaires | 5 semaines |
| Lancement | Tests, formation, assistance à la mise en ligne | 1 semaine |

# Investissement
| Poste | Montant |
| Cadrage et design | 14 500 € |
| Développement | 21 000 € |
| Formation et assistance au lancement | 2 500 € |
| Total (hors taxes) | 38 000 € |

> Paiement : 40 % à la signature, 40 % à la validation du design, 20 % au lancement.

# Pourquoi Harbor & Pine
! 120+ | sites web lancés
! 4,9 / 5 | note moyenne des clients
! 12 | clients dans la logistique`,
  },
  'report-quarterly': {
    title: 'Bilan d’activité du T1 2026',
    subtitle:
      'Résultats trimestriels et priorités | Brightline Analytics | Préparé pour le conseil, 15 avril 2026',
    body: `# Le trimestre en un coup d’œil
! 4,6 M€ | Chiffre d’affaires (+14 % sur un an)
! 118 % | Rétention nette du chiffre d’affaires
! 37 | Nouveaux clients
! 92 % | Projets livrés dans les délais

# Résultats par produit
| Produit | T1 2025 | T1 2026 | Évolution |
| Analytics Cloud | 2,10 M€ | 2,55 M€ | +21 % |
| Data Services | 1,30 M€ | 1,42 M€ | +9 % |
| Formation | 0,64 M€ | 0,63 M€ | -2 % |
| Total | 4,04 M€ | 4,60 M€ | +14 % |

# Ce qui a bien fonctionné
- Notre plus gros contrat à ce jour, un accord de trois ans avec un distributeur régional
- Délai moyen avant le premier tableau de bord ramené de 21 à 12 jours
- Score d’engagement des collaborateurs passé à 8,1 sur 10

# Ce qui demande de l’attention
- Le chiffre d’affaires de la formation stagne ; nous passerons les cours en ligne au T2
- Le recrutement de deux ingénieurs données seniors est en retard sur le plan

> Priorité du T2 : lancer la bibliothèque de connecteurs en libre-service et atteindre 5 M€ de chiffre d’affaires trimestriel.

# Priorités du T2
1. Lancer la bibliothèque de connecteurs le 15 mai
2. Pourvoir les deux postes d’ingénieurs seniors
3. Démarrer le programme partenaires avec trois cabinets de conseil`,
  },
  'report-whitepaper': {
    title: 'Le guide pratique du bureau sans papier',
    subtitle: 'Livre blanc pour les petites et moyennes entreprises | Lumen Works Research | Mai 2026',
    body: `# Pourquoi le papier coûte plus cher qu’on ne le croit
Un employé de bureau imprime en moyenne environ 10 000 pages par an. Au-delà du papier et de l’encre, les documents imprimés demandent du temps pour être classés, recherchés et partagés. Notre analyse de 50 petites entreprises montre que le passage aux documents numériques fait gagner en moyenne 3,5 heures par employé chaque semaine.

! 3,5 h | gagnées par employé chaque semaine
! 62 % | de pages imprimées en moins après un an
! 9 mois | de retour sur investissement moyen

# Cinq étapes vers le bureau sans papier
1. Recensez les documents que vous créez, recevez et conservez
2. Choisissez un lieu unique, partagé et sécurisé pour chaque type de document
3. Numérisez vos archives par lots, en commençant par les fichiers les plus utilisés
4. Remplacez les signatures et formulaires papier par des versions numériques
5. Formez votre équipe et faites le point chaque trimestre

> Commencez par un seul processus, comme les factures fournisseurs, et étendez-le dès que votre équipe en voit les bénéfices.

# Obstacles courants
| Obstacle | Comment le surmonter |
| « Il nous faut du papier pour des raisons légales » | La plupart des documents peuvent être conservés au format numérique ; vérifiez les règles locales de conservation |
| Vieilles habitudes | Désignez un référent dans chaque équipe et célébrez les premières victoires |
| Questions de sécurité | Utilisez le chiffrement, des droits d’accès et des sauvegardes régulières |

# Conclusion
Passer au sans-papier n’est pas un projet unique, mais une série de petits changements concrets. Les entreprises qui s’y mettent dès maintenant travailleront plus vite, feront des économies et protégeront mieux leurs informations.`,
  },
  'report-marketing': {
    title: 'Plan marketing de la campagne de printemps',
    subtitle: 'Lancement de la collection d’extérieur Linea | Oakline Home Store | Mars – mai 2026',
    body: `# Objectifs
! 250 k€ | objectif de chiffre d’affaires de la campagne
! 15 000 | nouveaux abonnés à la newsletter
! 4,5x | retour sur investissement publicitaire visé

# Public cible
Propriétaires de 28 à 45 ans vivant en banlieue, qui aiment recevoir leurs amis et recherchent du mobilier d’extérieur durable, bien conçu et à un prix juste.

# Message clé
> « Votre jardin, votre deuxième salon. » Un mobilier durable, conçu pour les longues soirées d’été.

# Canaux et budget
| Canal | Activité | Budget |
| Réseaux sociaux | Reels, carrousels et partenariats avec des créateurs | 18 000 € |
| Annonces de recherche | Campagnes produits et marque | 12 000 € |
| E-mail | 6 newsletters et une série de bienvenue | 2 500 € |
| En magasin | Présentoirs et événement de lancement | 7 500 € |
| Total | | 40 000 € |

# Calendrier
## Phase d’amorçage | 1 – 21 mars
- Contenus en coulisses du studio de design
## Lancement | 22 mars – 30 avril
- Événement de lancement le week-end dans trois magasins, mise en ligne des campagnes payantes
## Entretien | Mai
- Photos de clients, avis et guide pour recevoir en été

# Mesure du succès
Nous ferons un point hebdomadaire sur le chiffre d’affaires, les dépenses publicitaires et les abonnés, et ajusterons les budgets entre canaux toutes les deux semaines.`,
  },
  'report-casestudy': {
    title: 'Étude de cas : réduire les délais de livraison de 30 %',
    subtitle: 'Comment Fieldstone Logistics a modernisé son dispatch | Brightline Analytics | 2026',
    body: `! -30 % | de délai moyen de livraison
! 1,2 M km | économisés chaque année
! 6 semaines | du lancement à la mise en production

# Le client
Fieldstone Logistics livre meubles et électroménager pour 40 distributeurs à partir de six centres de distribution. Ses répartiteurs planifiaient les tournées à la main chaque soir avec des tableurs.

# Le défi
- Les tournées étaient planifiées en 3 heures chaque soir, souvent tard dans la nuit
- Les camions n’étaient remplis qu’à 68 % en moyenne
- Les clients recevaient un créneau de livraison d’une journée entière

# La solution
Brightline a relié le système de commandes de Fieldstone à un moteur d’optimisation des tournées et créé un écran de planification simple pour les répartiteurs. Les tournées sont désormais proposées automatiquement en quelques minutes et les répartiteurs ne vérifient que les exceptions.

# Les résultats
| Mesure | Avant | Après |
| Temps de planification par soir | 3 heures | 25 minutes |
| Chargement moyen des camions | 68 % | 86 % |
| Créneau de livraison | Journée entière | 2 heures |
| Délai moyen de livraison | 2,7 jours | 1,9 jour |

> « Nous planifions maintenant en quelques minutes ce qui nous prenait toute la soirée, et nos clients adorent le créneau de livraison de deux heures. » – Victoria Hayes, directrice des opérations, Fieldstone Logistics`,
  },
  'report-board': {
    title: 'Synthèse pour le conseil d’administration',
    subtitle: 'Trimestre clos le 31 mars 2026 | Préparé par le cabinet du directeur général | Confidentiel',
    body: `# Points marquants
! 18,9 M€ | Chiffre d’affaires trimestriel
! 24,5 % | Marge d’EBITDA
! 6,2 M€ | Position de trésorerie

# Performance financière
| (en millions d’euros) | Budget | Réalisé | Écart |
| Chiffre d’affaires | 18,0 | 18,9 | +0,9 |
| Coûts d’exploitation | 13,8 | 14,3 | -0,5 |
| EBITDA | 4,2 | 4,6 | +0,4 |
| Investissements | 1,5 | 1,1 | +0,4 |

# Avancées stratégiques
- Le nouveau centre de distribution de Riverton a ouvert dans les délais en février
- Le taux d’attrition client est tombé à 1,8 % par mois, son plus bas niveau en trois ans
- La facturation numérique couvre désormais 85 % des clients

# Décisions demandées au conseil
1. Approuver un budget d’investissement de 3,2 M€ pour l’automatisation des entrepôts en 2026
2. Approuver la nomination d’un commissaire aux comptes indépendant pour les trois prochaines années
3. Prendre acte du registre des risques mis à jour

> Risque principal : les prix du carburant ont augmenté de 12 % durant le trimestre. Les couvertures protègent 60 % de la consommation prévue jusqu’en décembre.`,
  },

  'invoice-freelance': {
    title: 'Riley Chen Design',
    subtitle: '22 Example Lane, Portland, OR 97000 | riley.chen@example.com | +1 555 0165',
    body: '',
    invoice: {
      number: '2026-014',
      currency: 'EUR',
      issueDate: '3 mars 2026',
      dueDate: '17 mars 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Oakridge Coffee Roasters\nÀ l’attention de : Lucia Romero\n310 Market Street\nLakeview, CA 90000',
      notes:
        'Paiement par virement bancaire sous 14 jours.\nExample Bank · Compte 000-123456-7 · Référence 2026-014\nMerci de votre confiance !',
      items: [
        { description: 'Création du logo – fichiers finaux dans tous les formats', quantity: 1, price: 1200 },
        { description: 'Charte graphique (24 pages)', quantity: 1, price: 850 },
        { description: 'Création d’étiquette pour sachet de café', quantity: 3, price: 240 },
        { description: 'Tours de révision supplémentaires (heures)', quantity: 4, price: 65 },
      ],
    },
  },
  'invoice-consulting': {
    title: 'Avery Strategy Consulting',
    subtitle: '1 Example Plaza, Suite 210, Lakeview, CA 90000 | billing@example.com | N° fiscal 00-0000000',
    body: '',
    invoice: {
      number: 'ASC-0042',
      currency: 'EUR',
      issueDate: '31 mars 2026',
      dueDate: '30 avril 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Fieldstone Logistics Ltd.\nÀ l’attention de : Victor Lang, directeur général\n9 Example Road\nLakeview, CA 90000',
      notes:
        'Heures conformes à la feuille de temps ci-jointe pour mars 2026.\nPaiement sous 30 jours par virement bancaire à Example Bank, compte 000-765432-1.',
      items: [
        { description: 'Atelier stratégique avec l’équipe de direction (heures)', quantity: 6, price: 150 },
        { description: 'Analyse du marché et de la concurrence (heures)', quantity: 14, price: 150 },
        { description: 'Rédaction du rapport et présentation (heures)', quantity: 5.5, price: 150 },
        { description: 'Frais de déplacement (justificatifs joints)', quantity: 1, price: 186.4 },
      ],
    },
  },
  'invoice-product': {
    title: 'Greenleaf Home Goods',
    subtitle: '88 Example Boulevard, Riverton, OR 97000 | orders@example.com | +1 555 0102',
    body: '',
    invoice: {
      number: 'GL-10387',
      currency: 'EUR',
      issueDate: '12 avril 2026',
      dueDate: '26 avril 2026',
      taxRate: 8,
      discount: 5,
      billTo: 'The Corner Pantry\nÀ l’attention de : Mei Tanaka\n14 Harbor Street\nRiverton, OR 97000',
      notes:
        'Les marchandises restent notre propriété jusqu’au paiement intégral.\nRetours acceptés sous 30 jours dans leur emballage d’origine.',
      items: [
        { description: 'Lot de mugs en grès (4 pièces)', quantity: 24, price: 18.5 },
        { description: 'Serviettes en lin, lot de 4', quantity: 30, price: 12 },
        { description: 'Planche de service en bambou, grand modèle', quantity: 12, price: 34 },
        { description: 'Bocal de conservation en verre, 1 litre', quantity: 48, price: 6.75 },
      ],
    },
  },
  'invoice-services': {
    title: 'Brightwater Plumbing & Heating',
    subtitle: '48 Example Street, Lakeview, CA 90000 | service@example.com | +1 555 0133 | Licence n° 000000',
    body: '',
    invoice: {
      number: 'BW-2291',
      currency: 'EUR',
      issueDate: '8 février 2026',
      dueDate: 'À réception',
      taxRate: 7.5,
      discount: 0,
      billTo: 'Hannah Lee\nAppartement 4B, Oakridge Residences\n75 Example Avenue\nLakeview, CA 90000',
      notes:
        'Les pièces sont garanties 12 mois ; la main-d’œuvre, 90 jours.\nNous acceptons carte bancaire, espèces ou virement.',
      items: [
        { description: 'Frais de déplacement en urgence', quantity: 1, price: 85 },
        { description: 'Main-d’œuvre – réparation de chaudière (heures)', quantity: 2.5, price: 70 },
        { description: 'Soupape de pression de remplacement', quantity: 1, price: 48.9 },
        { description: 'Purge des radiateurs et contrôle de l’installation', quantity: 1, price: 40 },
      ],
    },
  },
  'invoice-classic': {
    title: 'Hale & Partners Bookkeeping',
    subtitle: '5 Example Square, Madison, WI 53000 | accounts@example.com | +1 555 0106',
    body: '',
    invoice: {
      number: '000318',
      currency: 'EUR',
      issueDate: '1er mai 2026',
      dueDate: '15 mai 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nÀ l’attention de : Dr Paul Okafor\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Merci de votre confiance renouvelée.\nMerci d’indiquer le numéro de facture avec votre paiement.',
      items: [
        { description: 'Tenue de comptabilité mensuelle – avril 2026', quantity: 1, price: 450 },
        { description: 'Traitement de la paie (salariés)', quantity: 9, price: 18 },
        { description: 'Déclaration trimestrielle de taxe sur les ventes', quantity: 1, price: 120 },
      ],
    },
  },
  'invoice-agency': {
    title: 'Lumen Works Agency',
    subtitle:
      '200 Harbor Road, Riverton, OR 97000 | finance@example.com | +1 555 0197 | lumenworks.example.com',
    body: '',
    invoice: {
      number: 'LW-2026-041',
      currency: 'EUR',
      issueDate: '1er avril 2026',
      dueDate: '15 avril 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Maison Clair Cosmetics\nÀ l’attention de : Sophie Laurent, responsable marketing\n500 Example Avenue, 12e étage\nNew York, NY 10000',
      notes:
        'Période du forfait : avril 2026. Les dépenses publicitaires sont facturées au coût réel, justificatifs dans le rapport mensuel.\nPaiement sous 14 jours à Example Bank, compte 000-246810-3.',
      items: [
        { description: 'Forfait mensuel – contenu et réseaux sociaux', quantity: 1, price: 4800 },
        { description: 'Gestion des médias payants (Meta et Google)', quantity: 1, price: 1500 },
        { description: 'Journée de photographie produit', quantity: 1, price: 1650 },
        { description: 'Dépenses publicitaires – avril (refacturées)', quantity: 1, price: 6200 },
        { description: 'Rapport de performance mensuel', quantity: 1, price: 0 },
      ],
    },
  },
  'invoice-quote': {
    title: 'Fieldstone Builders',
    subtitle: '9 Example Road, Lakeview, CA 90000 | quotes@example.com | +1 555 0181 | Licence n° 000000',
    body: '',
    invoice: {
      number: 'Q-2026-077',
      currency: 'EUR',
      issueDate: '14 avril 2026',
      dueDate: '14 mai 2026',
      taxRate: 10,
      discount: 0,
      billTo: 'Emma et Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        '> Conditions : acompte de 30 % à l’acceptation, 40 % à l’achèvement de la charpente, 30 % à la livraison. Les travaux peuvent débuter sous trois semaines après acceptation.\nLes prix incluent les matériaux et l’évacuation des déchets. Tout travail supplémentaire fera l’objet d’un devis séparé avant son démarrage.',
      items: [
        { description: 'Préparation du terrain et terrassement', quantity: 1, price: 3200 },
        { description: 'Fondations en béton (m²)', quantity: 28, price: 145 },
        { description: 'Ossature bois et isolation (m²)', quantity: 28, price: 310 },
        { description: 'Toiture avec fenêtre de toit', quantity: 1, price: 5400 },
        { description: 'Installation électrique', quantity: 1, price: 2850 },
        { description: 'Finitions intérieures et peinture (m²)', quantity: 28, price: 95 },
      ],
    },
  },
  'invoice-photo': {
    title: 'Noa Bennett Photography',
    subtitle: 'noa@example.com | +1 555 0137 | noabennett.example.com',
    body: '',
    invoice: {
      number: 'NB-0612',
      currency: 'EUR',
      issueDate: '20 juin 2026',
      dueDate: '4 juillet 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emily Carter et James Wood\n7 Orchard Road\nLakeview, CA 90000',
      notes:
        'Mariage du 13 juin 2026. Votre galerie en ligne restera disponible pendant 12 mois.\nAvec tous nos vœux de bonheur pour votre vie à deux !',
      items: [
        {
          description: 'Couverture photo du mariage, journée complète (10 heures)',
          quantity: 1,
          price: 2400,
        },
        { description: 'Second photographe', quantity: 1, price: 600 },
        { description: 'Galerie en ligne retouchée (plus de 500 photos)', quantity: 1, price: 0 },
        { description: 'Album photo relié lin, 30 pages', quantity: 1, price: 480 },
      ],
    },
  },
  'invoice-it': {
    title: 'Brightline IT Services',
    subtitle: '200 Harbor Road, Riverton, OR 97000 | support@example.com | +1 555 0174',
    body: '',
    invoice: {
      number: 'BIT-5530',
      currency: 'EUR',
      issueDate: '1er juin 2026',
      dueDate: '1er juillet 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Lakeside Dental Clinic\nÀ l’attention de : la direction du cabinet\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Période de service : juin 2026. Horaires du support : du lundi au vendredi, de 8 h à 18 h.\nPaiement par prélèvement à la date d’échéance.',
      items: [
        { description: 'Support informatique managé (par appareil)', quantity: 25, price: 32 },
        { description: 'Licences de logiciels bureautiques (par utilisateur)', quantity: 18, price: 12.5 },
        { description: 'Stockage de sauvegarde cloud (par To)', quantity: 2, price: 45 },
        { description: 'Intervention sur site – mise à niveau du réseau (heures)', quantity: 3, price: 95 },
        { description: 'Abonnement de sécurité pare-feu', quantity: 1, price: 60 },
      ],
    },
  },
  'invoice-legal': {
    title: 'Whitlock & Hale Advisors',
    subtitle: '1 Example Plaza, Suite 900, Boston, MA 02000 | accounts@example.com | +1 555 0109',
    body: '',
    invoice: {
      number: 'WH-26-0193',
      currency: 'EUR',
      issueDate: '30 avril 2026',
      dueDate: '30 mai 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Granite Ridge Manufacturing\nÀ l’attention de : service juridique\n400 Example Parkway\nChicago, IL 60000',
      notes:
        'Dossier : renégociation du contrat fournisseur (réf. GR-2026-07).\nLe détail des temps passés est disponible sur demande.',
      items: [
        { description: 'Revue et annotation du contrat (heures)', quantity: 7.5, price: 280 },
        { description: 'Réunions de négociation (heures)', quantity: 4, price: 280 },
        { description: 'Note de recherche juridique', quantity: 1, price: 950 },
        { description: 'Frais de dépôt et de coursier', quantity: 1, price: 64.5 },
      ],
    },
  },
  'invoice-wholesale': {
    title: 'Greenleaf Wholesale',
    subtitle:
      '88 Example Boulevard, Riverton, OR 97000 | trade@example.com | +1 555 0102 | Compte professionnel TA-2201',
    body: '',
    invoice: {
      number: 'GW-77814',
      currency: 'EUR',
      issueDate: '5 mai 2026',
      dueDate: '4 juin 2026',
      taxRate: 0,
      discount: 10,
      billTo: 'Oakline Home Store\nÀ l’attention de : service achats\n75 Industrial Way\nLakeview, CA 90000',
      notes:
        'Remise professionnelle de 10 % appliquée. Livraison par palette sous 5 jours ouvrés.\nAttestation de revente au dossier : aucune taxe sur les ventes facturée.',
      items: [
        { description: 'Assiette plate en grès, lot de 6 (réf. SW-206)', quantity: 40, price: 42 },
        { description: 'Nappe en lin 140 x 240 cm (réf. LN-240)', quantity: 60, price: 28.5 },
        { description: 'Carafe en verre 1 litre (réf. GC-100)', quantity: 120, price: 9.8 },
        { description: 'Set de couverts en bambou (réf. BC-024)', quantity: 80, price: 15.25 },
        { description: 'Livraison par palette', quantity: 2, price: 95 },
      ],
    },
  },
  'invoice-interior': {
    title: 'Atelier Lumen Interiors',
    subtitle: '14 Example Mews, Lakeview, CA 90000 | hello@example.com | +1 555 0156',
    body: '',
    invoice: {
      number: 'AL-2026-09',
      currency: 'EUR',
      issueDate: '15 octobre 2026',
      dueDate: '29 octobre 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emma et Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        'Ce fut un plaisir de concevoir votre maison avec vous.\nPaiement par virement bancaire à Example Bank, compte 000-112233-4.',
      items: [
        {
          description: 'Concept d’architecture d’intérieur et planches d’ambiance',
          quantity: 1,
          price: 2800,
        },
        { description: 'Sélection du mobilier et de l’éclairage (honoraires)', quantity: 1, price: 1900 },
        { description: 'Gestion de projet (heures)', quantity: 22, price: 85 },
        { description: 'Journée de décoration avec accessoires', quantity: 1, price: 750 },
      ],
    },
  },
};

// The ATS-safe resume (Resume Builder) shows the classic one-column sample: same content, plainer design.
samples['resume-ats'] = samples['resume-classic'];

export default samples;
