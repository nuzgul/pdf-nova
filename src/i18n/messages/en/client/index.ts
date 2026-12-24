import chrome from './chrome';
import ui from './ui';
import workspace from './workspace';

/**
 * The `client` namespace: the only strings shipped to the browser (through I18nProvider), for client
 * components. Keep it small — page copy belongs in the server namespaces. Phase-2 tool workspace
 * strings should get their own namespace passed by the tool page, not added here.
 */
const client = { chrome, ui, workspace };

export default client;
