// Blog guides kept in the repo (content/articles/<locale>/<slug>.md) and published into Content & SEO.
//
// Publish (Git Bash, from the repo root; upserts every article as published, keeps first-publication dates, and
// leaves unchanged articles alone so their modification date stays true):
//   node scripts/articles.mjs | ssh -i ~/.ssh/saber_vps debian@vps-f0163614.vps.ovh.net \
//     'sudo docker exec -i pdf-nova-app-1 node --input-type=module -'
// Pages regenerate within 5 minutes (ISR). Validation: src/services/content/articles.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ARTICLES_DIR = fileURLToPath(new URL('../content/articles', import.meta.url));

/**
 * Every article file as the Content & SEO `article` data.
 * @returns {{ locale: string; slug: string; data: { title: string; description: string; body: string; image?: string } }[]}
 */
export function loadArticles(dir = ARTICLES_DIR) {
  return readdirSync(dir).flatMap((locale) =>
    readdirSync(join(dir, locale))
      .filter((f) => f.endsWith('.md'))
      .map((file) => {
        const source = readFileSync(join(dir, locale, file), 'utf8').replace(/\r\n?/g, '\n');
        const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
        if (!match) throw new Error(`${locale}/${file}: missing front matter`);
        const meta = Object.fromEntries(
          match[1].split('\n').map((line) => {
            const i = line.indexOf(':');
            return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
          }),
        );
        /** @type {{ title: string; description: string; body: string; image?: string }} */
        const data = { title: meta.title, description: meta.description, body: match[2].trim() };
        if (meta.image) data.image = meta.image;
        return { locale, slug: file.slice(0, -3), data };
      }),
  );
}

/** A self-contained program for the app container: writes the articles into the accounts database. */
function program(articles) {
  return `import { DatabaseSync } from 'node:sqlite';
const articles = ${JSON.stringify(articles)};
const db = new DatabaseSync(process.env.AUTH_DB_PATH || './data/auth.sqlite');
const now = Date.now();
const upsert = db.prepare(\`INSERT INTO content_entry
  (kind, key, locale, draft, published, status, updated_at, updated_by, published_at, published_by)
  VALUES ('article', ?, ?, ?, ?, 'published', ?, 'repo', ?, 'repo')
  ON CONFLICT(kind, key, locale) DO UPDATE SET draft = excluded.draft, published = excluded.published,
    status = 'published', updated_at = excluded.updated_at, updated_by = 'repo',
    published_at = COALESCE(content_entry.published_at, excluded.published_at),
    published_by = COALESCE(content_entry.published_by, 'repo')
  WHERE content_entry.published IS NOT excluded.published OR content_entry.status IS NOT 'published'\`);
let changed = 0;
db.exec('BEGIN');
for (const a of articles) {
  const json = JSON.stringify(a.data);
  changed += Number(upsert.run(a.slug, a.locale, json, json, now, now).changes);
}
db.exec('COMMIT');
console.log('articles', articles.length, 'new or changed', changed);
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.stdout.write(program(loadArticles()));
}
