import { intlLocale } from '@/i18n/intl';

const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
const EN_UNITS = ['B', 'KB', 'MB', 'GB'];

/** "1.5 MB" (en), "1,5 Mo" (fr), "1,5 MB" (de)… — sizes in the page language (`locale` from useI18n). */
export function formatBytes(bytes: number, locale = 'en', fractionDigits = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = unit === 0 || value >= 100 ? 0 : fractionDigits;
  if (locale === 'en') return `${value.toFixed(digits)} ${EN_UNITS[unit]}`;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: 'short',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

export function isImageFile(file: File): boolean {
  return /^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);
}

/** "report.pdf" → "report" */
export function baseName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '');
}

/** "just now", "5 minutes ago", "yesterday", "3 days ago" in the page language (client-side display only). */
export function timeAgo(then: number, locale = 'en', now = Date.now()): string {
  const relative = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: 'auto' });
  const seconds = Math.round((then - now) / 1000);
  if (seconds > -45) return locale === 'en' ? 'just now' : relative.format(0, 'second');
  const minutes = Math.round(seconds / 60);
  if (minutes > -60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, 'hour');
  return relative.format(Math.round(hours / 24), 'day');
}
