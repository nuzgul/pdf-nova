import type { ReactNode } from 'react';

export interface OpenTarget {
  slug: string;
  name: string;
  input: 'pdf' | 'image';
  multiple: boolean;
  /** Server-rendered <Icon>. */
  icon: ReactNode;
}
