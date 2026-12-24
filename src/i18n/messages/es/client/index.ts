import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';
import chrome from './chrome';
import ui from './ui';
import workspace from './workspace';

const client: DeepPartial<Messages['client']> = { chrome, ui, workspace };

export default client;
