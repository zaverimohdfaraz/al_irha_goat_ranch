import { renderMarkdown } from "@/lib/markdown";

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const html = renderMarkdown(source);
  if (!html) return null;
  return <div className={`prose-farm ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
