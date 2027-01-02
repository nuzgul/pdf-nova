import { serializeJsonLd, type JsonLdObject } from '@/lib/seo/jsonld';

/** Renders structured data. Pass `null` entries freely — they are skipped. */
export function JsonLd({ data }: { data: (JsonLdObject | null)[] | JsonLdObject }) {
  const items = (Array.isArray(data) ? data : [data]).filter((d): d is JsonLdObject => d !== null);
  if (items.length === 0) return null;
  return (
    <script
      type="application/ld+json"
      // Content is generated from our own static config and escaped by serializeJsonLd.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(items.length === 1 ? items[0] : items) }}
    />
  );
}
