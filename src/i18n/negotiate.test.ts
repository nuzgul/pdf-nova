import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '@/proxy';
import { parsePreferences } from '@/services/auth/session';
import { pickLocale } from './config';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/141.0 Safari/537.36';

function visit(path: string, headers: Record<string, string> = {}) {
  const response = proxy(
    new NextRequest(`https://pdf-nova.com${path}`, { headers: { 'user-agent': CHROME, ...headers } }),
  );
  return { status: response.status, location: response.headers.get('location') };
}

describe('pickLocale', () => {
  it('picks the best published language by q-value', () => {
    expect(pickLocale('fr-FR,fr;q=0.9,en;q=0.8')).toBe('fr');
    expect(pickLocale('en-US,en;q=0.9,de;q=0.8')).toBe('en');
    expect(pickLocale('de;q=0.5, ar;q=0.9')).toBe('ar');
    expect(pickLocale('pt-BR, es-MX;q=0.7')).toBe('es');
  });
  it('returns null when nothing matches or the header is missing', () => {
    expect(pickLocale('pt-BR,ja;q=0.8')).toBeNull();
    expect(pickLocale('fr;q=0')).toBeNull();
    expect(pickLocale(null)).toBeNull();
    expect(pickLocale('*')).toBeNull();
  });
});

describe('proxy language redirect', () => {
  it('sends a first-time French visitor of an English URL to the French page (307, not cached)', () => {
    expect(visit('/merge-pdf?x=1', { 'accept-language': 'fr-FR,fr;q=0.9' })).toEqual({
      status: 307,
      location: 'https://pdf-nova.com/fr/merge-pdf?x=1',
    });
    expect(visit('/', { 'accept-language': 'ar' }).location).toBe('https://pdf-nova.com/ar');
  });
  it('a saved choice beats the browser language', () => {
    expect(visit('/merge-pdf', { 'accept-language': 'fr', cookie: 'pdfnova-lang=en' }).status).toBe(200);
    expect(visit('/tools', { 'accept-language': 'en', cookie: 'pdfnova-lang=de' }).location).toBe(
      'https://pdf-nova.com/de/tools',
    );
    // A forged cookie value is ignored.
    expect(visit('/tools', { 'accept-language': 'en', cookie: 'pdfnova-lang=xx' }).status).toBe(200);
  });
  it('never redirects prefixed URLs, crawlers, prefetches or in-app navigations', () => {
    expect(visit('/fr/merge-pdf', { 'accept-language': 'de', cookie: 'pdfnova-lang=it' }).status).toBe(200);
    expect(visit('/merge-pdf', { 'accept-language': 'fr', 'user-agent': 'Googlebot/2.1' }).status).toBe(200);
    expect(visit('/merge-pdf', { 'accept-language': 'fr', rsc: '1' }).status).toBe(200);
    expect(visit('/merge-pdf', { 'accept-language': 'fr', 'next-router-prefetch': '1' }).status).toBe(200);
    expect(visit('/merge-pdf').status).toBe(200);
  });
  it('never sends a visitor to an admin language that does not exist (no redirect loop)', () => {
    expect(visit('/admin/users', { 'accept-language': 'de' }).status).toBe(200);
    expect(visit('/de/admin/users').location).toBe('https://pdf-nova.com/admin/users');
    expect(visit('/admin', { 'accept-language': 'fr' }).location).toBe('https://pdf-nova.com/fr/admin');
  });
  it('keeps the canonical English redirect', () => {
    expect(visit('/en/merge-pdf', { 'accept-language': 'fr' })).toEqual({
      status: 308,
      location: 'https://pdf-nova.com/merge-pdf',
    });
  });
});

describe('saved preferences', () => {
  it('accepts only known values', () => {
    expect(parsePreferences({ locale: 'fr', theme: 'dark' })).toEqual({ locale: 'fr', theme: 'dark' });
    expect(parsePreferences({ locale: 'xx', theme: 'blue' })).toEqual({ locale: null, theme: null });
    expect(parsePreferences({})).toEqual({ locale: null, theme: null });
  });
});
