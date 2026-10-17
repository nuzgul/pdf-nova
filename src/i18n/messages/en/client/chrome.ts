/** Client-side site chrome: language switcher and mobile navigation drawer. */
const chrome = {
  /** Label of the language switcher (button aria-label prefix and drawer heading). */
  language: 'Language',
  /** aria-label of the switcher button. {language} = the current language in its own name. */
  currentLanguage: 'Language: {language}',
  /** Tooltip of the language switcher button. */
  changeLanguage: 'Change language',
  /** Mobile navigation drawer. */
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  siteNavigation: 'Site navigation',
  /** aria-label of the drawer's <nav>. */
  mobileNavigation: 'Mobile',
  /** Small label above an ad slot (Google AdSense) shown to Free-plan visitors. */
  advertisement: 'Advertisement',
};

export default chrome;
