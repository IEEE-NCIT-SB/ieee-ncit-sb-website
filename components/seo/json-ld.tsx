import type { JsonLd } from "@/lib/seo/jsonld";

interface JsonLdScriptProps {
  data: JsonLd | JsonLd[];
}

/**
 * Server-safe React component that renders `<script type="application/ld+json">`.
 * Accepts a single JSON-LD object or an array of objects.
 * Uses `dangerouslySetInnerHTML` only for the JSON content (it's our own
 * generated data, not user input).
 */
export function JsonLdScript({ data }: JsonLdScriptProps) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}
