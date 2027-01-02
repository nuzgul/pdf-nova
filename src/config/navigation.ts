import type { IconName } from '@/components/icons/paths';
import type { Messages } from '@/i18n/messages/en';

/**
 * Navigation targets for the Stitch header, footer and app sidebar.
 * Stitch uses href="#" placeholders; these are the real routes (locale-free: the Link component adds
 * the locale prefix). Labels are translated: `id` is a key of `nav.items` in src/i18n/messages.
 */

type NavId = keyof Messages['nav']['items'];

export interface NavItem {
  id: NavId;
  href: string;
  icon?: IconName;
  /** Show a PRO pill (derived elsewhere for tools; static for app sections). */
  pro?: boolean;
}

/** Marketing header (homepage) — Stitch order. */
export const MARKETING_NAV: NavItem[] = [
  { id: 'toolsFeatures', href: '/tools' },
  { id: 'aiCopilot', href: '/ask-pdf' },
  { id: 'convert', href: '/tools#convert' },
  { id: 'editPdf', href: '/edit-pdf' },
  { id: 'createPdf', href: '/create-pdf' },
  { id: 'pricing', href: '/pricing' },
];

/** Marketing header drawer — popular tools. */
export const POPULAR_NAV: NavItem[] = [
  { id: 'mergePdf', href: '/merge-pdf' },
  { id: 'splitPdf', href: '/split-pdf' },
  { id: 'compressPdf', href: '/compress-pdf' },
  { id: 'pdfToJpg', href: '/pdf-to-jpg' },
  { id: 'imageToPdf', href: '/image-to-pdf' },
];

/** App sidebar — primary navigation (owner's order). */
export const APP_WORKSPACE_NAV: NavItem[] = [
  { id: 'home', href: '/dashboard', icon: 'home' },
  { id: 'pdfTools', href: '/tools', icon: 'grid_view' },
  { id: 'aiWorkspace', href: '/ask-pdf', icon: 'auto_awesome', pro: true },
  { id: 'createPdf', href: '/create-pdf', icon: 'note_add' },
  { id: 'filesCloud', href: '/files', icon: 'folder' },
];

/** App sidebar — collapsible "Core tools" shortcuts (popular tools; internal linking). */
export const APP_TOOLS_NAV: NavItem[] = [
  // The sidebar is on every page: its editor link goes to /edit-pdf, the page search visitors should land on.
  { id: 'editPdf', href: '/edit-pdf', icon: 'edit_document' },
  { id: 'mergePdf', href: '/merge-pdf', icon: 'call_merge' },
  { id: 'splitPdf', href: '/split-pdf', icon: 'call_split' },
  { id: 'compressPdf', href: '/compress-pdf', icon: 'compress' },
  { id: 'pdfToJpg', href: '/pdf-to-jpg', icon: 'image' },
  { id: 'organizePages', href: '/organize-pdf', icon: 'drag_indicator' },
  { id: 'unlockPdf', href: '/unlock-pdf', icon: 'lock_open' },
  { id: 'cropPdf', href: '/crop-pdf', icon: 'crop' },
];

/** App sidebar — bottom section, always visible. */
export const APP_ACCOUNT_NAV: NavItem[] = [
  { id: 'subscription', href: '/pricing', icon: 'credit_card' },
  { id: 'account', href: '/account', icon: 'account_circle' },
  { id: 'settings', href: '/settings', icon: 'settings' },
  { id: 'helpSupport', href: '/support', icon: 'help' },
];

/** A footer link: a navigation item, or a tool by slug (its translated name is the label). */
type FooterLink = NavItem | { tool: string };

export interface FooterColumn {
  id: keyof Messages['nav']['footer']['columns'];
  links: FooterLink[];
}

/**
 * One footer on every page (home included): the editing, conversion and signing tools people come for, then
 * the workspace pages. Internal links matter for SEO, so the set is the union of the old home and site footers.
 */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: 'editing',
    links: [
      { id: 'editPdf', href: '/edit-pdf' },
      { id: 'pdfEditor', href: '/pdf-editor' },
      { id: 'createPdf', href: '/create-pdf' },
      { tool: 'annotate-pdf' },
      { tool: 'add-header-footer' },
    ],
  },
  {
    id: 'convert',
    links: [
      { id: 'pdfToWord', href: '/pdf-to-word' },
      { id: 'mergePdf', href: '/merge-pdf' },
      { id: 'splitPdf', href: '/split-pdf' },
      { id: 'compressPdf', href: '/compress-pdf' },
      { tool: 'ocr-pdf' },
    ],
  },
  {
    id: 'sign',
    links: [
      { tool: 'sign-pdf' },
      { tool: 'pdf-form-builder' },
      { id: 'protectPdf', href: '/protect-pdf' },
      { id: 'redactPdf', href: '/redact-pdf' },
    ],
  },
  {
    id: 'workspace',
    links: [
      { id: 'allTools', href: '/tools' },
      { id: 'askPdf', href: '/ask-pdf' },
      { id: 'aiSummarizer', href: '/summarize-pdf' },
      { id: 'dashboard', href: '/dashboard' },
      { id: 'filesCloud', href: '/files' },
      { id: 'pricing', href: '/pricing' },
    ],
  },
];

/** Footer bottom bar: the legal pages the Android app and app stores link to. */
export const LEGAL_LINKS: NavItem[] = [
  { id: 'privacyPolicy', href: '/privacy' },
  { id: 'termsOfUse', href: '/terms' },
  { id: 'deleteAccount', href: '/delete-account' },
];
