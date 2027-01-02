import type { Locale } from '@/i18n/config';
import type { LegalDoc } from '../LegalDocument';
import ar from './ar';
import de from './de';
import en from './en';
import es from './es';
import fr from './fr';
import it from './it';

const docs: Record<Locale, LegalDoc> = { en, fr, es, de, it, ar };
export default docs;
