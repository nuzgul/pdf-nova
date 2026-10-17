import type { ReactNode } from 'react';
import Link from '@/i18n/Link';

/**
 * The article body format of Content & SEO: a small, safe Markdown subset rendered to React elements.
 * Blocks: `## ` / `### ` headings, `- ` / `* ` bullet lists, `1. ` numbered lists, paragraphs (blank-line
 * separated). Inline: **bold**, *italic*, [text](https://… or /path). Everything else is plain text: raw HTML
 * is shown as text (React escapes it), and a link whose target is not https:// or a site path (javascript:,
 * data:, http:, //host …) is rendered as its text only. Internal paths are locale-free (`/merge-pdf`); the
 * Link component adds the page's language.
 */

type Block = { type: 'h2' | 'h3' | 'p'; text: string } | { type: 'ul' | 'ol'; items: string[] };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    if (list) blocks.push(list);
    paragraph = [];
    list = null;
  };
  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d{1,3}[.)]\s+(.+)$/.exec(line);
    if (!line) flush();
    else if (heading) {
      flush();
      blocks.push({ type: heading[1].length === 2 ? 'h2' : 'h3', text: heading[2] });
    } else if (bullet || numbered) {
      const type = bullet ? 'ul' : 'ol';
      if (paragraph.length || (list && list.type !== type)) flush();
      list ??= { type, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

/** A link target that may be rendered: https:// URLs and site paths only. */
export function safeHref(href: string): { href: string; external: boolean } | null {
  if (/^\/(?!\/)[^\s\\]*$/.test(href)) return { href, external: false };
  try {
    const url = new URL(href);
    if (url.protocol === 'https:' && !url.username && !url.password)
      return { href: url.href, external: true };
  } catch {
    // not a URL
  }
  return null;
}

const INLINE = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function renderInline(text: string, keyPrefix = ''): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) out.push(text.slice(last, index));
    const key = `${keyPrefix}${index}`;
    if (match[1] !== undefined) out.push(<strong key={key}>{match[1]}</strong>);
    else if (match[2] !== undefined) out.push(<em key={key}>{match[2]}</em>);
    else {
      const target = safeHref(match[4]);
      if (!target) out.push(match[3]);
      else if (target.external)
        out.push(
          <a key={key} href={target.href} rel="noopener noreferrer" target="_blank">
            {match[3]}
          </a>,
        );
      else
        out.push(
          <Link key={key} href={target.href}>
            {match[3]}
          </Link>,
        );
    }
    last = index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseBlocks(source).map((block, i) => {
        if ('items' in block) {
          const List = block.type;
          return (
            <List key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item, `${i}-${j}-`)}</li>
              ))}
            </List>
          );
        }
        const Tag = block.type;
        return <Tag key={i}>{renderInline(block.text, `${i}-`)}</Tag>;
      })}
    </>
  );
}
