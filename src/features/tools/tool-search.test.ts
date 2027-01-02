import { describe, expect, it } from 'vitest';
import { matchRanges, normalizeSearch, searchTools } from './tool-search';

const tool = (name: string, extra = '', available = true) => ({
  name,
  terms: normalizeSearch(`${name} ${extra}`),
  available,
});

const TOOLS = [
  tool('Fusionner des PDF', 'Merge PDF combine join assembler regrouper'),
  tool('Compresser un PDF', 'Compress PDF shrink reduce réduire alléger'),
  tool('Sécurité : protéger un PDF', 'Protect PDF password mot de passe'),
  tool('PDF en Word', 'PDF to Word docx'),
  tool('Comparer des PDF', 'Compare PDF diff', false),
  tool('Convertir un PDF', 'Convert PDF compare formats'),
];

const names = (query: string) => searchTools(TOOLS, query).map((t) => t.name);

describe('normalizeSearch', () => {
  it('folds case, accents and punctuation', () => {
    expect(normalizeSearch('  Sécurité : PDF/A  ')).toBe('securite pdf a');
    expect(normalizeSearch('Größe')).toBe('grosse');
  });
  it('folds Arabic vowel marks and alef forms', () => {
    expect(normalizeSearch('أَدَوَات')).toBe(normalizeSearch('ادوات'));
    expect(normalizeSearch('إضافة')).toBe(normalizeSearch('اضافه'));
  });
});

describe('searchTools', () => {
  it('finds a tool by its English name on a French index', () => {
    expect(names('compress')[0]).toBe('Compresser un PDF');
  });
  it('finds a tool by its localized name, by a partial word and without accents', () => {
    expect(names('fusionner')[0]).toBe('Fusionner des PDF');
    expect(names('fus')[0]).toBe('Fusionner des PDF');
    expect(names('securite')[0]).toBe('Sécurité : protéger un PDF');
    expect(names('SÉCURITÉ')[0]).toBe('Sécurité : protéger un PDF');
  });
  it('finds a tool by a synonym', () => {
    expect(names('shrink')).toEqual(['Compresser un PDF']);
    expect(names('alleger')).toEqual(['Compresser un PDF']);
  });
  it('needs every word of the query', () => {
    expect(names('pdf word')[0]).toBe('PDF en Word');
    expect(names('word docx zzz')).toEqual([]);
  });
  it('puts a name match before a description match', () => {
    // "Comparer des PDF" holds the word in its name; "Convertir un PDF" only in its description.
    expect(names('compare')).toEqual(['Comparer des PDF', 'Convertir un PDF']);
  });
  it('puts a tool that is not available yet after an equal match that works', () => {
    const list = [tool('Signer un PDF', '', false), tool('Signer en lot', '')];
    expect(searchTools(list, 'signer').map((t) => t.name)).toEqual(['Signer en lot', 'Signer un PDF']);
  });
  it('gives nothing for an empty query and respects the limit', () => {
    expect(names('   ')).toEqual([]);
    expect(searchTools(TOOLS, 'pdf', 2)).toHaveLength(2);
  });
});

describe('matchRanges', () => {
  const marked = (label: string, query: string) =>
    matchRanges(label, query).map(([a, b]) => label.slice(a, b));
  it('marks the matching part of the original label, accents included', () => {
    expect(marked('Sécurité : protéger un PDF', 'securite')).toEqual(['Sécurité']);
    expect(marked('Fusionner des PDF', 'fus pdf')).toEqual(['Fus', 'PDF']);
    expect(marked('Compresser un PDF', 'press')).toEqual(['press']);
  });
  it('marks nothing when the name does not hold the word', () => {
    expect(marked('Compresser un PDF', 'shrink')).toEqual([]);
    expect(marked('PDF en Word', '')).toEqual([]);
  });
});
