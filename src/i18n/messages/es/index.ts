import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';
import client from './client';
import common from './common';
import nav from './nav';
import home from './home';
import directory from './directory';
import toolPage from './toolPage';
import pricing from './pricing';
import privacy from './privacy';
import account from './account';

/** es UI dictionary (same files and keys as ../en; missing or '' keys fall back to English). */
const es: DeepPartial<Messages> = {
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

export default es;
