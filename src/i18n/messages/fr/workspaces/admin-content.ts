import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-content.ts). Missing or '' keys fall back to English. */
const adminContent: DeepPartial<WorkspaceMessages['admin-content']> = {
  // Content & SEO
  title: 'Contenu et SEO',
  // Overrides on top of the texts in the code and translation files, per language. Save a draft, preview it on the real page, then publish: the live page is regenerated without a deploy. Unpublish or revert to go back to the default.
  intro:
    'Remplacements des textes du code et des fichiers de traduction, par langue. Enregistrez un brouillon, prévisualisez-le sur la vraie page, puis publiez : la page en ligne est régénérée sans déploiement. Dépubliez ou rétablissez pour revenir au texte par défaut.',
  // Content sections
  sectionsLabel: 'Sections du contenu',
  // Language
  languageLabel: 'Langue',
  // Your role can read content but not change it.
  readOnlyRole: 'Votre rôle peut lire le contenu mais pas le modifier.',
  tabs: {
    // Pages SEO
    seo: 'SEO des pages',
    // Tools
    tools: 'Outils',
    // Homepage
    home: 'Page d’accueil',
    // Blog
    blog: 'Blog',
  },
  pages: {
    // Homepage
    home: 'Page d’accueil',
    // All tools
    tools: 'Tous les outils',
    // Pricing
    pricing: 'Tarifs',
    // Blog
    blog: 'Blog',
  },
  status: {
    // Default
    default: 'Par défaut',
    // Draft, not published
    draft: 'Brouillon, non publié',
    // Published · newer draft
    changed: 'Publié · brouillon plus récent',
    // Published
    published: 'Publié',
  },
  entry: {
    // Preview draft
    previewDraft: 'Prévisualiser le brouillon',
    // Publish
    publish: 'Publier',
    // Publish this draft to visitors now? The live page is regenerated within seconds.
    publishConfirm:
      'Publier ce brouillon pour les visiteurs maintenant ? La page en ligne est régénérée en quelques secondes.',
    // Unpublish
    unpublish: 'Dépublier',
    // Visitors see the default text again (the draft is kept).
    unpublishConfirm: 'Les visiteurs revoient le texte par défaut (le brouillon est conservé).',
    // Revert to default
    revert: 'Rétablir le défaut',
    // Delete the draft and the published version of this entry?
    deleteConfirm: 'Supprimer le brouillon et la version publiée de cette entrée ?',
    // Updated {date}
    updated: 'Mis à jour le {date}',
    // first published {date}
    firstPublished: 'première publication le {date}',
    // Save draft
    saveDraft: 'Enregistrer le brouillon',
  },
  actions: {
    // Edit
    edit: 'Modifier',
    // View
    view: 'Voir',
  },
  seo: {
    // Empty or unchanged fields keep the default.
    keepDefault: 'Les champs vides ou inchangés gardent la valeur par défaut.',
    // The homepage title is used as is.
    homeTitleAsIs: 'Le titre de la page d’accueil est utilisé tel quel.',
    // Titles get " | PDF NOVA" appended.
    titleSuffix: 'Les titres sont suivis de « | PDF NOVA ».',
    // Aim for a title up to {title} and a description up to {description} characters.
    aim: 'Visez un titre de {title} caractères maximum et une description de {description} caractères maximum.',
    // Meta title (max {max})
    metaTitle: 'Méta-titre (max. {max})',
    // Meta description (max {max})
    metaDescription: 'Méta-description (max. {max})',
    // Social image URL (https:// or /path; empty = default card)
    image: 'URL de l’image de partage (https:// ou /chemin ; vide = carte par défaut)',
    // Search engines
    searchEngines: 'Moteurs de recherche',
    // Default (indexing policy)
    indexDefault: 'Par défaut (politique d’indexation)',
    // noindex in this language
    noindex: 'noindex dans cette langue',
    // Sitemap
    sitemap: 'Plan du site',
    // Include (default)
    sitemapInclude: 'Inclure (par défaut)',
    // Exclude from sitemap.xml
    sitemapExclude: 'Exclure de sitemap.xml',
    head: [
      // Page
      'Page',
      // Effective title
      'Titre effectif',
      // Title
      'Titre',
      // Description
      'Description',
      // Flags
      'Indicateurs',
      // Status
      'Statut',
      // Actions
      'Actions',
    ],
    // not in sitemap
    notInSitemap: 'hors plan du site',
    // Legal page
    legalPage: 'Page légale',
    // Read-only: legal text needs the owner's approval and ships with a deploy (src/components/legal, one file per language).
    legalReadOnly:
      'Lecture seule : le texte légal nécessite l’accord du propriétaire et part avec un déploiement (src/components/legal, un fichier par langue).',
  },
  tools: {
    // Choose a tool
    choose: 'Choisir un outil',
    // • = has a draft or published text in this language.
    legend: '• = a un brouillon ou un texte publié dans cette langue.',
    // Shown on the tool page; the FAQ also feeds its FAQPage structured data. Keep every answer true for what the tool actually does. Unchanged fields keep the default text.
    intro:
      'Affiché sur la page de l’outil ; la FAQ alimente aussi ses données structurées FAQPage. Chaque réponse doit rester exacte par rapport à ce que fait l’outil. Les champs inchangés gardent le texte par défaut.',
    // H1 (max {max})
    h1: 'H1 (max. {max})',
    // Intro
    introField: 'Introduction',
    // How-to steps (one per line, at most 12)
    howTo: 'Étapes pratiques (une par ligne, 12 au maximum)',
    // FAQ {n} — question
    faqQuestion: 'FAQ {n} — question',
    // FAQ {n} — answer
    faqAnswer: 'FAQ {n} — réponse',
  },
  home: {
    // Homepage text — {name}
    title: 'Textes de la page d’accueil — {name}',
    // Every text of the homepage, by section. {placeholders} such as {count} are filled in by the page; keep them. The homepage title and description are on the Pages SEO tab.
    intro:
      'Tous les textes de la page d’accueil, par section. Les {placeholders} comme {count} sont remplis par la page : conservez-les. Le titre et la description de la page d’accueil se trouvent dans l’onglet SEO des pages.',
    changed: {
      // one: {count} text changed in the draft.
      one: '{count} texte modifié dans le brouillon.',
      // other: {count} texts changed in the draft.
      other: '{count} textes modifiés dans le brouillon.',
    },
    // Homepage sections
    sectionsLabel: 'Sections de la page d’accueil',
  },
  blog: {
    // Delete article
    deleteArticle: 'Supprimer l’article',
    // Articles
    articles: 'Articles',
    head: [
      // Article
      'Article',
      // Language
      'Langue',
      // Status
      'Statut',
      // Updated
      'Mis à jour',
      // Actions
      'Actions',
    ],
    // No articles yet.
    empty: 'Aucun article pour le moment.',
    // New article
    newArticle: 'Nouvel article',
    // One article per language: use the same slug to publish a translation (hreflang links only the languages it is published in). Saving creates a draft; visitors see nothing until you publish.
    newIntro:
      'Un article par langue : utilisez le même slug pour publier une traduction (hreflang ne relie que les langues où il est publié). L’enregistrement crée un brouillon ; les visiteurs ne voient rien tant que vous ne publiez pas.',
    // Create draft
    createDraft: 'Créer le brouillon',
    // Slug (a-z, 0-9, -)
    slug: 'Slug (a-z, 0-9, -)',
    // Language
    language: 'Langue',
    // Read-only
    readOnlyTitle: 'Lecture seule',
    // Your role can read articles but not write them.
    readOnlyBody: 'Votre rôle peut lire les articles mais pas les modifier.',
    // Title / H1 (max {max})
    fieldTitle: 'Titre / H1 (max. {max})',
    // Description (meta and list, max {max})
    fieldDescription: 'Description (méta et liste, max. {max})',
    // Social image URL (optional, https:// or /path)
    fieldImage: 'URL de l’image de partage (facultatif, https:// ou /chemin)',
    // Body — ## heading, ### subheading, - list, 1. list, **bold**, *italic*, [text](https://… or /path). No HTML.
    fieldBody:
      'Corps — ## titre, ### sous-titre, - liste, 1. liste, **gras**, *italique*, [texte](https://… ou /chemin). Pas de HTML.',
  },
};

export default adminContent;
