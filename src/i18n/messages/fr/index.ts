import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';
import account from './account';
import client from './client';
import common from './common';
import directory from './directory';
import home from './home';
import nav from './nav';
import pricing from './pricing';
import privacy from './privacy';
import toolPage from './toolPage';

/** French UI dictionary (same files and keys as ../en; missing or '' keys fall back to English). */
const fr: DeepPartial<Messages> = {
  common,
  nav,
  home,
  directory,
  toolPage,
  pricing,
  privacy,
  account,
  client,
};

export default fr;
