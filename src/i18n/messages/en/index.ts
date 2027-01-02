import account from './account';
import blog from './blog';
import client from './client';
import common from './common';
import directory from './directory';
import home from './home';
import nav from './nav';
import pricing from './pricing';
import toolPage from './toolPage';

/**
 * English UI dictionary — the source for every other locale. Translations live in ../<locale>/ with the
 * same files and keys (missing or empty keys fall back to English). Tool names and landing-page copy are
 * not here: they come from the tool registry (English) and ../<locale>/tools/ (translations).
 * See docs/I18N.md.
 */
const en = { common, nav, home, directory, toolPage, pricing, account, client, blog };

export default en;
export type Messages = typeof en;
export type ClientMessages = Messages['client'];
