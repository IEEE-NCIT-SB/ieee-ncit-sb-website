/**
 * Renders CMS body content (HTML or Markdown) as sanitized HTML.
 */

import { contentToSafeHtml } from "@/lib/content";
import { cn } from "@/lib/utils";

export function SafeContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn("prose-ieee prose prose-slate max-w-none", className)}
      dangerouslySetInnerHTML={{ __html: contentToSafeHtml(content) }}
    />
  );
}
