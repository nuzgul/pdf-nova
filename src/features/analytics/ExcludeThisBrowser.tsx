'use client';

import { useEffect } from 'react';
import { excludeThisBrowser } from './beacon';

/** Rendered on admin pages: the browser an admin uses is never counted in analytics again. */
export function ExcludeThisBrowser() {
  useEffect(excludeThisBrowser, []);
  return null;
}
