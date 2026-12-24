import { describe, expect, it } from 'vitest';
import { cloudLimitMb } from './CloudShared';

describe('cloudLimitMb (size check before a cloud upload)', () => {
  it('uses the plan limit, capped at the 100 MB the server holds in memory', () => {
    expect(cloudLimitMb('free')).toBe(50);
    expect(cloudLimitMb('pro')).toBe(100);
    expect(cloudLimitMb('enterprise')).toBe(100);
    // Unknown answer: the largest limit (the server still refuses what the real plan does not allow).
    expect(cloudLimitMb(undefined)).toBe(100);
    expect(cloudLimitMb('constructor')).toBe(100);
  });
});
