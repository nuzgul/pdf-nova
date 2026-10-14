import type { IconName } from '@/components/icons/paths';

/**
 * Navigation targets for the Stitch header, footer and app sidebar.
 * Stitch uses href="#" placeholders; these are the real routes.
 */

export interface NavItem {
  label: string;
  href: string;
  icon?: IconName;
  /** Show a PRO pill (derived elsewhere for tools; static for app sections). */
  pro?: boolean;
}

/** Marketing header (homepage) — Stitch order. */
export const MARKETING_NAV: NavItem[] = [
  { label: 'Tools & Features', href: '/tools' },
  { label: 'AI Copilot', href: '/ask-pdf' },
  { label: 'Convert', href: '/tools#convert' },
  { label: 'Edit PDF', href: '/edit-pdf' },
  { label: 'Create PDF', href: '/create-pdf' },
  { label: 'Pricing', href: '/pricing' },
];

/** App sidebar — "Workspace" section. */
export const APP_WORKSPACE_NAV: NavItem[] = [
  { label: 'Home Dashboard', href: '/dashboard', icon: 'grid_view' },
  { label: 'PDF Studio', href: '/pdf-editor', icon: 'edit_document' },
  { label: 'AI Copilot', href: '/ask-pdf', icon: 'neurology', pro: true },
  { label: 'Create PDF', href: '/create-pdf', icon: 'dashboard_customize' },
  { label: 'All Tools', href: '/tools', icon: 'apps' },
  { label: 'Files & Cloud', href: '/files', icon: 'cloud_done' },
];

/** App sidebar — "Tools Studio" quick links (popular tools; internal linking). */
export const APP_TOOLS_NAV: NavItem[] = [
  { label: 'Merge PDF', href: '/merge-pdf', icon: 'call_merge' },
  { label: 'Split PDF', href: '/split-pdf', icon: 'call_split' },
  { label: 'Compress PDF', href: '/compress-pdf', icon: 'compress' },
  { label: 'PDF to JPG', href: '/pdf-to-jpg', icon: 'image' },
  { label: 'Organize Pages', href: '/organize-pdf', icon: 'drag_indicator' },
  { label: 'Unlock PDF', href: '/unlock-pdf', icon: 'lock_open' },
  { label: 'Crop PDF', href: '/crop-pdf', icon: 'crop' },
];

/** App sidebar — "Account" section. */
export const APP_ACCOUNT_NAV: NavItem[] = [
  { label: 'Account', href: '/account', icon: 'account_circle' },
  { label: 'Subscription', href: '/pricing', icon: 'workspace_premium' },
  { label: 'Settings', href: '/settings', icon: 'settings' },
];

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

/** Footer columns (Stitch headings, real destinations). */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Workspace',
    links: [
      { label: 'PDF Editor', href: '/pdf-editor' },
      { label: 'Ask PDF', href: '/ask-pdf' },
      { label: 'AI Summarizer', href: '/summarize-pdf' },
      { label: 'Create PDF', href: '/create-pdf' },
    ],
  },
  {
    title: 'Productivity',
    links: [
      { label: 'Merge PDF', href: '/merge-pdf' },
      { label: 'Split PDF', href: '/split-pdf' },
      { label: 'Compress PDF', href: '/compress-pdf' },
      { label: 'PDF to Word', href: '/pdf-to-word' },
    ],
  },
  {
    title: 'Security & Legal',
    links: [
      { label: 'Protect PDF', href: '/protect-pdf' },
      { label: 'Redact PDF', href: '/redact-pdf' },
      { label: 'Privacy & Files', href: '/privacy' },
      { label: 'All Tools', href: '/tools' },
    ],
  },
];

/** Footer bottom bar: the legal pages the Android app and app stores link to. */
export const LEGAL_LINKS: NavItem[] = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Use', href: '/terms' },
  { label: 'Delete account', href: '/delete-account' },
];
