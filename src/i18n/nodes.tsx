import { Fragment, type ReactNode } from 'react';

/**
 * `fmt` for React: `{placeholders}` replaced by nodes (links, <strong>…), the rest kept as text, so a sentence
 * with a link stays one translatable string: `fmtNodes(t.tip, { rotate: <Link …>{t.rotate}</Link> })`.
 */
export function fmtNodes(template: string, values: Record<string, ReactNode>): ReactNode[] {
  return template.split(/(\{\w+\})/).map((part, i) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    return name && name in values ? <Fragment key={i}>{values[name]}</Fragment> : part;
  });
}
