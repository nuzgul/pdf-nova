import { describe, expect, it } from 'vitest';
import { outputName } from './download';

describe('outputName', () => {
  it('strips a real extension', () => {
    expect(outputName('report.PDF', 'pdf')).toBe('report.pdf');
    expect(outputName('scan.jpeg', 'pdf')).toBe('scan.pdf');
  });

  it('keeps dotted names that are not file extensions', () => {
    expect(outputName('Invoice 2024.05', 'pdf')).toBe('Invoice 2024.05.pdf');
    expect(outputName('Q3.2024', 'pdf')).toBe('Q3.2024.pdf');
  });

  it('sanitises and falls back', () => {
    expect(outputName('a/b:c', 'pdf')).toBe('a-b-c.pdf');
    expect(outputName('', 'zip', 'x')).toBe('x.zip');
  });
});
