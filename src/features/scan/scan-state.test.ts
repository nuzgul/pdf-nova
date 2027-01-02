import { describe, expect, it } from 'vitest';
import { FULL_QUAD } from '@/lib/scan/types';
import { defaultOcrLanguage, moveCorner } from './scan-state';

describe('scan-state', () => {
  it('maps the page language to an OCR language', () => {
    expect(defaultOcrLanguage('ar')).toBe('ara');
    expect(defaultOcrLanguage('xx')).toBe('eng');
  });
  it('moves a corner, clamps it and refuses a non-convex quad', () => {
    expect(moveCorner(FULL_QUAD, 0, { x: 0.2, y: 0.1 })?.[0]).toEqual({ x: 0.2, y: 0.1 });
    expect(moveCorner(FULL_QUAD, 0, { x: -1, y: 0.1 })?.[0]).toEqual({ x: 0, y: 0.1 });
    expect(moveCorner(FULL_QUAD, 0, { x: 2, y: 2 })).toBeNull();
  });
});
