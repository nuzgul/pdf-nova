'use client';

import { useSearchParams } from 'next/navigation';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { ADMIN_LOCALES } from './locales';

/** en / fr / ar menu in the admin header: the same admin page and filters (query string) in another language. */
export function AdminLanguageSwitcher({ label }: { label: string }) {
  const query = useSearchParams().toString();
  return <LanguageSwitcher locales={ADMIN_LOCALES} query={query ? `?${query}` : ''} label={label} />;
}
