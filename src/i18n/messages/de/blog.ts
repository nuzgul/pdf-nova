import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const blog: DeepPartial<Messages['blog']> = {
  meta: {
    title: 'PDF-Anleitungen: bearbeiten, umwandeln, signieren',
    description: 'Artikel und Anleitungen zur Arbeit mit PDF-Dateien vom PDF NOVA-Team.',
  },
  title: 'PDF-Anleitungen und Tutorials',
  intro: 'Anleitungen und Neuigkeiten zu PDF NOVA und zur Arbeit mit PDF-Dokumenten.',
  empty: 'In dieser Sprache wurden noch keine Artikel veröffentlicht.',
  published: 'Veröffentlicht am {date}',
  readMore: 'Artikel lesen',
  allArticles: 'Alle Artikel',
  updated: 'Aktualisiert am {date}',
  readingTime: '{n} Min. Lesezeit',
  topicsLabel: 'Nach Thema durchsuchen',
  topics: {
    edit: 'Bearbeiten, unterschreiben, Formulare',
    convert: 'PDF umwandeln',
    organize: 'Organisieren und komprimieren',
    scan: 'Scans und OCR',
    security: 'Sicherheit und Datenschutz',
    ai: 'KI-Werkzeuge',
    guides: 'Tipps und Problemlösung',
  },
  ctaTitle: 'Gleich ausprobieren?',
  ctaButton: '{tool} öffnen',
  ctaInline: '{tool} jetzt öffnen',
  related: 'Passende Anleitungen',
};

export default blog;
